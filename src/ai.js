// AI 选题助手：抓取用户给的链接 → 调当前 DSH 默认模型 → 产出可采纳的选题建议。
// 只用宿主服务（ctx.get('llm') / ctx.get('web') / ctx.get('agentDefaultModel')），不额外配密钥。
import { randomUUID } from 'node:crypto'
import { composeSearchPrompt, composeTopicPrompt, loadPromptTemplates } from './prompts.js'
import {
  isValidProjectKey,
  mergeMaterialSources,
  readMaterialCache,
  summarizeMaterials,
  writeMaterialCache,
} from './cache.js'

const MAX_URLS = 6
const MAX_PAGE_CHARS = 7000
const MAX_TOTAL_CHARS = 28000
const MAX_MANUAL_CHARS = 12000
const FETCH_TIMEOUT_MS = 25000
const CALL_TIMEOUT_MS = 150000
const MAX_SUGGESTIONS = 5

const fail = (status, message, extra) => Object.assign(new Error(message), { status }, extra || {})

/** 模型路由：跟随 DSH 的默认模型设置。 */
export function modelSelection(ctx) {
  try {
    const selection = ctx.get('agentDefaultModel')?.currentSelection()
    if (selection?.provider && selection?.model) {
      return { provider: selection.provider, model: selection.model }
    }
  } catch {
    /* 服务缺失时按不可用处理 */
  }
  return null
}

export async function aiStatus(ctx) {
  const llm = ctx.get('llm')
  const webService = ctx.get('web')
  const selection = modelSelection(ctx)
  let webSearch = false
  let webFetch = false
  try {
    if (webService && typeof webService.listProviders === 'function') {
      const providers = await withTimeout(Promise.resolve(webService.listProviders()), 4000, '读取联网服务')
      webSearch = Array.isArray(providers?.search) && providers.search.length > 0
      webFetch = Array.isArray(providers?.fetch) && providers.fetch.length > 0
    }
  } catch {
    /* 联网服务不可用就当没有 */
  }
  return {
    llm: Boolean(llm),
    web: Boolean(webService),
    webSearch,
    webFetch,
    provider: selection ? selection.provider : null,
    model: selection ? selection.model : null,
  }
}

function withTimeout(promise, ms, label) {
  return Promise.race([
    promise,
    new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error((label || '请求') + '超时')), ms)
      if (timer.unref) timer.unref()
    }),
  ])
}

/**
 * 列出可选的模型路线，并给出 DSH 默认模型。
 * 设计目标：**快速返回**。提供方列表 3 秒、每个提供方的模型列表并行 4 秒；读不到就带上错误继续，
 * 绝不因为某个提供方的网络请求让整个选择器一直转圈。
 * @returns {Promise<{default: object|null, providers: object[], error?: string, elapsedMs?: number}>}
 */
export async function listModelCatalog(ctx) {
  const startedAt = Date.now()
  const llm = ctx.get('llm')
  const fallback = modelSelection(ctx)
  if (!llm) return { default: fallback, providers: [], error: '当前没有可用的模型服务' }
  let providers = []
  try {
    providers = await withTimeout(Promise.resolve(llm.listProviders()), 3000, '读取模型提供方')
  } catch (err) {
    return { default: fallback, providers: [], error: err.message || String(err) }
  }
  const rows = await Promise.all(
    (Array.isArray(providers) ? providers : []).map(async (provider) => {
      const entry = { id: provider.id, name: provider.name || provider.id, models: [], error: '' }
      try {
        const models = await withTimeout(llm.listModels(provider.id), 4000, `读取 ${provider.name || provider.id} 模型`)
        entry.models = (Array.isArray(models) ? models : []).map((model) => ({
          id: model.id,
          name: model.name || model.id,
          description: model.description || '',
        }))
      } catch (err) {
        entry.error = err.message || String(err)
      }
      return entry
    }),
  )
  // 默认模型即使不在目录里，也保证可以作为选项出现
  if (fallback) {
    const provider = rows.find((row) => row.id === fallback.provider)
    if (provider) {
      if (!provider.models.some((model) => model.id === fallback.model)) {
        provider.models.unshift({ id: fallback.model, name: fallback.model, description: '' })
      }
    } else {
      rows.push({
        id: fallback.provider,
        name: fallback.provider,
        models: [{ id: fallback.model, name: fallback.model, description: '' }],
        error: '',
      })
    }
  }
  rows.sort((a, b) => {
    if (fallback) {
      if (a.id === fallback.provider) return -1
      if (b.id === fallback.provider) return 1
    }
    return 0
  })
  return { default: fallback, providers: rows, elapsedMs: Date.now() - startedAt }
}

/** 候选模型路线：用户在工作台选的优先，失败时回退到 DSH 默认模型。 */
function candidateSelections(ctx, requested) {
  const list = []
  if (requested && typeof requested === 'object' && requested.provider && requested.model) {
    list.push({ provider: String(requested.provider), model: String(requested.model), explicit: true })
  }
  const fallback = modelSelection(ctx)
  if (fallback && !list.some((row) => row.provider === fallback.provider && row.model === fallback.model)) {
    list.push({ ...fallback, explicit: false })
  }
  return list
}

/**
 * 调一次模型并收集完整文本。
 * @param {object} ctx
 * @param {{system: string, user: string, maxTokens?: number, timeoutMs?: number, temperature?: number, selection?: {provider?: string, model?: string}}} request
 */
export async function callModel(ctx, request) {
  const llm = ctx.get('llm')
  if (!llm) throw fail(503, '当前没有可用的模型服务')
  const candidates = candidateSelections(ctx, request.selection)
  if (!candidates.length) throw fail(503, '没有配置默认模型，请先在设置里选择模型')
  const temperature = typeof request.temperature === 'number' ? request.temperature : undefined
  const effort = typeof request.reasoningEffort === 'string' && request.reasoningEffort ? request.reasoningEffort : undefined

  /** 只有「这条路线本身不可用」才回退默认模型；额度/限流/超时/上下文过长等错误直接报给用户。 */
  const routeUnavailable = (message) =>
    /not found|unknown model|no such|unsupported|not support|does not exist|invalid model|model_not_found|404|不可用|未找到|不存在|不支持的模型/i.test(message)
  const failures = []
  const decorate = (err) => {
    const message = err && err.message ? String(err.message) : '模型调用失败'
    const error = err instanceof Error ? err : fail(502, message)
    if (failures.length === 1) error.message = `${message}（${failures[0]}）`
    else if (failures.length > 1) error.message = `${message}（已尝试：${failures.join('；')}）`
    error.failures = failures
    return error
  }

  let lastError = null
  // 温度、推理强度都属于「调用配置」：必须放进 prepareCall，dispatch 时不能再改。
  // 适配器不接受某一项时，同一条路线逐级去掉再试（先保温度，再去推理强度）。
  const plans = []
  const addPlan = (useTemperature, useEffort) => {
    if (!plans.some((row) => row.useTemperature === useTemperature && row.useEffort === useEffort)) {
      plans.push({ useTemperature, useEffort })
    }
  }
  addPlan(temperature !== undefined, effort !== undefined)
  if (temperature !== undefined) addPlan(false, effort !== undefined)
  if (effort !== undefined) addPlan(temperature !== undefined, false)
  if (temperature !== undefined && effort !== undefined) addPlan(false, false)
  for (let index = 0; index < candidates.length; index += 1) {
    const route = candidates[index]
    for (let attempt = 0; attempt < plans.length; attempt += 1) {
      const { useTemperature, useEffort } = plans[attempt]
      const controller = new AbortController()
      // 结构化任务也支持浏览器断开后中止；否则分镜/长篇生成会在后台继续烧 token。
      let clientAborted = false
      const forwardAbort = () => {
        clientAborted = true
        controller.abort(request.signal && request.signal.reason)
      }
      if (request.signal) {
        if (request.signal.aborted) throw fail(499, '已取消')
        request.signal.addEventListener('abort', forwardAbort, { once: true })
      }
      const timer = setTimeout(() => controller.abort(), request.timeoutMs || CALL_TIMEOUT_MS)
      try {
        const prepareConfig = { provider: route.provider, model: route.model }
        // 不主动设置 maxTokens：由提供方/适配器的默认输出上限决定。
        // 以前为了「省成本」给各任务拍上限，结果推理模型的 thinking 也计入这个上限，
        // 上限一紧就把预算全花在思维链上、正文为空——这正是「模型没有返回内容」的根因。
        if (Number.isFinite(request.maxTokens) && request.maxTokens > 0) prepareConfig.maxTokens = request.maxTokens
        if (useTemperature) prepareConfig.temperature = temperature
        if (useEffort) prepareConfig.reasoningEffort = effort
        const call = await llm.prepareCall(prepareConfig, controller.signal)
        let text = ''
        let reasoning = ''
        let finishKind = ''
        let usage = null
        const toolCalls = new Map()
        // 注意：除了 system/messages/tools/sessionId/signal 这些请求字段，不要改 call.config 里的任何调用配置。
        const streamOptions = {
          ...call.config,
          system: request.system,
          messages: [{ role: 'user', content: [{ type: 'text', text: request.user }], source: { kind: 'finance-media-desk' } }],
          // 默认每次调用一个独立会话（不共享上下文）；同一任务的多次调用可显式传同一个 sessionId。
          sessionId: request.sessionId || `finance-media-desk-call-${randomUUID()}`,
          signal: controller.signal,
        }
        // 结构化输出：把结果 schema 当作工具交给模型，参数由提供方保证是合法 JSON。
        if (request.tool) streamOptions.tools = [request.tool]
        for await (const chunk of call.stream(streamOptions)) {
          if (chunk.type === 'reasoning-delta') reasoning += chunk.text
          if (chunk.type === 'text-delta') text += chunk.text
          if (chunk.type === 'tool-call-delta') {
            const key = String(chunk.id || chunk.name || 'tool-0')
            const entry = toolCalls.get(key) || { name: '', args: '' }
            if (chunk.name) entry.name = String(chunk.name)
            if (chunk.argumentsDelta) entry.args += chunk.argumentsDelta
            toolCalls.set(key, entry)
          }
          if (chunk.type === 'block-end' && chunk.block && chunk.block.type === 'tool-call') {
            const key = String(chunk.block.id || chunk.block.name || 'tool-0')
            const entry = toolCalls.get(key) || { name: '', args: '' }
            entry.name = entry.name || String(chunk.block.name || '')
            entry.args = entry.args || String(chunk.block.arguments || '')
            toolCalls.set(key, entry)
          }
          if (chunk.type === 'usage') usage = chunk.usage
          if (chunk.type === 'finish') {
            finishKind = chunk.reason?.kind || ''
            if (chunk.reason?.kind === 'error' || chunk.reason?.kind === 'aborted') {
              throw fail(502, chunk.reason.failure?.message || '模型调用失败')
            }
          }
        }
        const structured = parseToolArgs(toolCalls)
        if (!text.trim() && structured === undefined) {
          const usageText = usage && Number.isFinite(usage.outputTokens) ? `，输出 ${usage.outputTokens} tokens` : ''
          // 推理（thinking）也计入输出上限：上限被思维链用完时不会有任何正文，这是可恢复错误，
          // 由 callModelWithBudgetRetry 自动提高上限并降低推理强度重试。
          if (finishKind === 'max-tokens') {
            const limitText = Number.isFinite(request.maxTokens) && request.maxTokens > 0
              ? `本次上限 ${request.maxTokens} tokens`
              : '使用提供方默认上限'
            throw fail(
              502,
              `模型的推理过程用完了输出上限（${limitText}${usageText}），没有留下正文/结果`,
              { truncated: true, finishKind },
            )
          }
          if (reasoning.trim()) {
            throw fail(
              502,
              `模型只返回了思维链（${reasoning.length.toLocaleString('en-US')} 字${usageText}），没有给出正文或结构化结果；请降低推理强度或换一个模型`,
            )
          }
          if (toolCalls.size) {
            throw fail(502, '模型调用了工具，但提交的参数不是合法 JSON（可能被输出上限截断）')
          }
          throw fail(
            502,
            `模型没有返回内容（输入约 ${request.user.length.toLocaleString('en-US')} 字，finish=${finishKind || 'unknown'}${usageText}）。这不是上下文长度问题，通常是该模型/提供方限流、额度用尽或服务异常；请换一个模型或稍后重试`,
          )
        }
        return {
          text,
          structured,
          reasoning,
          toolUsed: structured !== undefined,
          finishKind,
          model: route.model,
          provider: route.provider,
          // 用户显式选了模型但实际用了回退路线（仅路线不可用时才会发生）
          selectionFallback: Boolean(
            request.selection && request.selection.provider && request.selection.model,
          ) && index > 0,
          requested: request.selection || null,
        }
      } catch (err) {
        if (clientAborted) throw fail(499, '已取消')
        lastError = err
        const message = String(err && err.message ? err.message : '')
        failures.push(`${route.provider}/${route.model}: ${message || '调用失败'}`)
        const controlRejected = /config|temperature|reasoning|effort|unsupported|not support|invalid/i.test(message)
          && !isToolInputError(err)
        // 这一档控制项（温度 / 推理强度）被拒：去掉它再试一次。
        if ((useTemperature || useEffort) && controlRejected) continue
        // 用户显式选的模型：只有「路线不可用」才换默认模型；其它错误（额度/限流/超时/上下文过长）直接抛。
        if (route.explicit && index + 1 < candidates.length && routeUnavailable(message)) break
        throw decorate(err)
      } finally {
        clearTimeout(timer)
        if (request.signal) request.signal.removeEventListener('abort', forwardAbort)
      }
    }
  }
  throw decorate(lastError || fail(502, '模型调用失败'))
}

/**
 * 调一次模型；如果「推理过程把输出上限用完、没有任何正文/结果」，
 * 自动提高输出上限并降低推理强度重试一次（兼容那些默认上限很小的提供方）。
 * 正常情况下调用方不设 maxTokens，提供方默认足够大，这里只是兜底。
 */
export async function callModelWithBudgetRetry(ctx, request) {
  try {
    return await callModel(ctx, request)
  } catch (err) {
    if (!err || !err.truncated) throw err
    const current = Number.isFinite(request.maxTokens) && request.maxTokens > 0 ? request.maxTokens : 32000
    const bigger = Math.min(Math.max(current * 3, 24000), 64000)
    const retries = [
      { ...request, maxTokens: bigger, reasoningEffort: 'low' },
      { ...request, maxTokens: bigger },
    ]
    let lastError = err
    for (const retry of retries) {
      try {
        return await callModel(ctx, retry)
      } catch (next) {
        lastError = next
        if (!next || !next.truncated) throw next
      }
    }
    throw lastError
  }
}

/**
 * 流式调用（文案阶段「共写」用）：把推理链与正文增量交给调用方，最后返回完整文本。
 * - `onDelta(type, data)`：type 为 reasoning / text / usage；用于 SSE 实时展示思维链。
 * - `request.signal`：浏览器断开时中止模型调用。
 * - `request.reasoningEffort`：可选的推理强度；模型不支持时自动去掉重试一次。
 * @returns {Promise<{text: string, reasoning: string, usage: object|null, finishKind: string, model: string, provider: string, selectionFallback: boolean, requested: object|null}>}
 */
export async function callModelStream(ctx, request) {
  const llm = ctx.get('llm')
  if (!llm) throw fail(503, '当前没有可用的模型服务')
  const candidates = candidateSelections(ctx, request.selection)
  if (!candidates.length) throw fail(503, '没有配置默认模型，请先在设置里选择模型')
  const temperature = typeof request.temperature === 'number' ? request.temperature : undefined
  const onDelta = typeof request.onDelta === 'function' ? request.onDelta : () => {}

  const routeUnavailable = (message) =>
    /not found|unknown model|no such|unsupported|not support|does not exist|invalid model|model_not_found|404|不可用|未找到|不存在|不支持的模型/i.test(message)
  const controlRejected = (message) =>
    /reasoning|effort|temperature|config|unsupported|not support|invalid/i.test(String(message || ''))
    && !isToolInputError({ message })
  const failures = []
  const decorate = (err) => {
    const message = err && err.message ? String(err.message) : '模型调用失败'
    const error = err instanceof Error ? err : fail(502, message)
    if (failures.length === 1) error.message = `${message}（${failures[0]}）`
    else if (failures.length > 1) error.message = `${message}（已尝试：${failures.join('；')}）`
    error.failures = failures
    return error
  }

  let lastError = null
  for (let index = 0; index < candidates.length; index += 1) {
    const route = candidates[index]
    // 控制项被提供方拒绝时逐项去掉：温度、推理强度都可能是提供方不接受的。
    const controlAttempts = []
    controlAttempts.push({ temperature, reasoningEffort: request.reasoningEffort })
    if (temperature !== undefined) controlAttempts.push({ temperature: undefined, reasoningEffort: request.reasoningEffort })
    if (request.reasoningEffort) controlAttempts.push({ temperature, reasoningEffort: undefined })
    if (temperature !== undefined && request.reasoningEffort) {
      controlAttempts.push({ temperature: undefined, reasoningEffort: undefined })
    }
    for (let attempt = 0; attempt < controlAttempts.length; attempt += 1) {
      const controls = controlAttempts[attempt]
      const controller = new AbortController()
      let clientAborted = false
      const forwardAbort = () => {
        clientAborted = true
        controller.abort(request.signal && request.signal.reason)
      }
      if (request.signal) {
        if (request.signal.aborted) throw fail(499, '已取消')
        request.signal.addEventListener('abort', forwardAbort, { once: true })
      }
      const timer = setTimeout(() => controller.abort(new Error('模型调用超时')), request.timeoutMs || CALL_TIMEOUT_MS)
      try {
        const prepareConfig = { provider: route.provider, model: route.model, maxTokens: request.maxTokens || 3000 }
        if (controls.temperature !== undefined) prepareConfig.temperature = controls.temperature
        if (controls.reasoningEffort !== undefined) prepareConfig.reasoningEffort = controls.reasoningEffort
        const call = await llm.prepareCall(prepareConfig, controller.signal)
        let text = ''
        let reasoning = ''
        let finishKind = ''
        let usage = null
        const streamOptions = {
          ...call.config,
          system: request.system,
          messages: [{ role: 'user', content: [{ type: 'text', text: request.user }], source: { kind: 'finance-media-desk' } }],
          sessionId: request.sessionId || `finance-media-desk-call-${randomUUID()}`,
          signal: controller.signal,
        }
        for await (const chunk of call.stream(streamOptions)) {
          if (chunk.type === 'reasoning-delta') {
            reasoning += chunk.text
            onDelta('reasoning', { text: chunk.text })
          }
          if (chunk.type === 'text-delta') {
            text += chunk.text
            onDelta('text', { text: chunk.text })
          }
          if (chunk.type === 'usage') {
            usage = chunk.usage
            onDelta('usage', { usage })
          }
          if (chunk.type === 'finish') {
            finishKind = chunk.reason?.kind || ''
            if (chunk.reason?.kind === 'error' || chunk.reason?.kind === 'aborted') {
              throw fail(502, chunk.reason.failure?.message || '模型调用失败')
            }
          }
        }
        if (!text.trim()) {
          if (reasoning.trim()) {
            throw fail(
              502,
              `模型只返回了思维链（${reasoning.length.toLocaleString('en-US')} 字），没有给出正文；请换一个模型或降低思考强度后重试`,
            )
          }
          const usageText = usage && Number.isFinite(usage.outputTokens) ? `，输出 ${usage.outputTokens} tokens` : ''
          throw fail(
            502,
            `模型没有返回内容（输入约 ${request.user.length.toLocaleString('en-US')} 字，finish=${finishKind || 'unknown'}${usageText}）。通常是该模型/提供方限流、额度用尽或服务异常；请换一个模型或稍后重试`,
          )
        }
        return {
          text,
          reasoning,
          usage,
          finishKind,
          model: route.model,
          provider: route.provider,
          selectionFallback: Boolean(request.selection && request.selection.provider && request.selection.model) && index > 0,
          requested: request.selection || null,
        }
      } catch (err) {
        if (clientAborted || (request.signal && request.signal.aborted)) throw fail(499, '已取消')
        if (controller.signal.aborted) {
          throw fail(504, `模型调用超时（${Math.round((request.timeoutMs || CALL_TIMEOUT_MS) / 1000)} 秒）；可以换模型或稍后重试`)
        }
        lastError = err
        const message = String(err && err.message ? err.message : '')
        failures.push(`${route.provider}/${route.model}: ${message || '调用失败'}`)
        // 控制项被拒：去掉这一项再试；其余错误按原逻辑处理。
        if (attempt + 1 < controlAttempts.length && controlRejected(message)) continue
        if (route.explicit && index + 1 < candidates.length && routeUnavailable(message)) break
        throw decorate(err)
      } finally {
        clearTimeout(timer)
        if (request.signal) request.signal.removeEventListener('abort', forwardAbort)
      }
    }
  }
  throw decorate(lastError || fail(502, '模型调用失败'))
}

/** 读取一条模型路线的推理强度与上下文信息（共写助手的模型下拉用）。 */
export async function modelRouteInfo(ctx, provider, model) {
  const llm = ctx.get('llm')
  if (!llm) throw fail(503, '当前没有可用的模型服务')
  if (!provider || !model) throw fail(400, '缺少 provider 或 model')
  if (typeof llm.resolveModelInfo !== 'function') throw fail(503, '当前模型服务不支持读取模型信息')
  const info = await withTimeout(Promise.resolve(llm.resolveModelInfo(provider, model)), 6000, '读取模型信息')
  return {
    ok: true,
    provider,
    model,
    contextWindow: info && info.context ? info.context.contextWindow || 0 : 0,
    maxTokens: info && info.defaultMaxTokens ? info.defaultMaxTokens : 0,
    reasoning: info && info.reasoning
      ? {
          defaultEffort: info.reasoning.defaultEffort || '',
          efforts: (info.reasoning.efforts || []).map((effort) => ({
            id: String(effort.id || ''),
            name: String(effort.name || effort.id || ''),
            description: String(effort.description || ''),
          })),
        }
      : null,
  }
}

/** 取第一个能解析的工具参数对象；参数被截断或不是 JSON 时返回 undefined。 */
function parseToolArgs(toolCalls) {
  for (const entry of toolCalls.values()) {
    if (!entry.args) continue
    const parsed = parseLooseJson(entry.args)
    if (parsed !== undefined && parsed !== null) return parsed
  }
  return undefined
}

/** 提供方在流式工具调用阶段报「参数不是合法 JSON」：可以退回纯文本 JSON，而不是整轮失败。 */
function isToolInputError(err) {
  return /tool input is invalid json|invalid tool|tool call.*json|工具.*(?:JSON|参数).*(?:非法|无效)|工具参数/i.test(
    String(err && err.message ? err.message : err || ''),
  )
}

/** 工具调用不可用时的纯文本 JSON 提交说明。 */
function textJsonSuffix() {
  return '\n\n## 提交方式（重要）\n本次不要调用任何工具。只输出上面「输出契约」里的那一个 JSON 对象，不要代码块、不要解释；确保 JSON 合法（引号转义、无尾逗号、不要多个对象）。'
}

/**
 * 结构化调用（研究/文案统一入口）：
 * 1. 优先让模型调用 request.tool 提交参数（和 harness 的 Agent 工具调用同一套机制）；
 * 2. 工具参数不是合法 JSON（DeepSeek Messages 常见）时，退回纯文本 JSON 调用，不让整轮失败；
 * 3. 没调工具时退回解析回答正文里的 JSON；再失败就重试一次。
 * @returns {Promise<{data: any, used: object, toolUsed: boolean, retried: boolean}>}
 */
export async function callModelStructured(ctx, request) {
  if (!request || !request.tool || !request.tool.name) throw fail(400, '缺少结构化输出工具定义')
  const label = request.label || '模型'
  // 有些提供方（实测 DeepSeek Messages）会把复杂的工具参数流截成非法 JSON；
  // 需要稳定性的任务可以显式要求「纯文本 JSON」，完全绕开工具调用。
  if (request.textOnly === true) {
    const textRequest = { ...request, tool: undefined, user: `${request.user}${textJsonSuffix()}` }
    const first = await callModelWithBudgetRetry(ctx, textRequest)
    const parsed = tryParse(first.text)
    if (parsed !== null) return { data: parsed, used: first, toolUsed: false, retried: false }
    const retry = await callModelWithBudgetRetry(ctx, {
      ...textRequest,
      temperature: Math.min(typeof request.temperature === 'number' ? request.temperature : 0.3, 0.2),
      user: `${textRequest.user}\n\n## 上一次没有输出合法 JSON（重要）\n这次只输出一个 JSON 对象：不要代码块、不要解释、不要多个对象；确保引号转义与括号配平。`,
    })
    const fromRetryText = tryParse(retry.text)
    if (fromRetryText !== null) return { data: fromRetryText, used: retry, toolUsed: false, retried: true }
    throw fail(502, `${label}没有返回可解析的结构化结果`, {
      detail: clip(retry.text || first.text, 1500).text,
    })
  }
  let first = null
  let toolUsed = false
  try {
    first = await callModelWithBudgetRetry(ctx, { ...request, tool: request.tool })
    toolUsed = true
  } catch (err) {
    if (!isToolInputError(err)) throw err
    first = await callModelWithBudgetRetry(ctx, {
      ...request,
      tool: undefined,
      user: `${request.user}${textJsonSuffix()}`,
    })
  }
  if (first.structured !== undefined) return { data: first.structured, used: first, toolUsed, retried: false }
  const fromText = tryParse(first.text)
  if (fromText !== null) return { data: fromText, used: first, toolUsed: false, retried: false }
  const retryRequest = toolUsed
    ? {
        ...request,
        tool: request.tool,
        temperature: Math.min(typeof request.temperature === 'number' ? request.temperature : 0.3, 0.2),
        user: `${request.user}\n\n## 提交方式（重要）\n上一次没有通过工具提交结果。这一次必须调用 \`${request.tool.name}\` 工具提交，参数就是上面「输出契约」里的那个对象；不要用普通文本输出 JSON。如果本轮工具不可用，就退回只输出该 JSON 对象本身（不要代码块、不要解释）。`,
      }
    : {
        ...request,
        tool: undefined,
        temperature: Math.min(typeof request.temperature === 'number' ? request.temperature : 0.3, 0.2),
        user: `${request.user}${textJsonSuffix()}`,
      }
  let retry = null
  try {
    retry = await callModelWithBudgetRetry(ctx, retryRequest)
  } catch (err) {
    if (toolUsed && isToolInputError(err)) {
      retry = await callModelWithBudgetRetry(ctx, {
        ...request,
        tool: undefined,
        temperature: Math.min(typeof request.temperature === 'number' ? request.temperature : 0.3, 0.2),
        user: `${request.user}${textJsonSuffix()}`,
      })
    } else {
      throw err
    }
  }
  if (retry.structured !== undefined) return { data: retry.structured, used: retry, toolUsed: true, retried: true }
  const fromRetryText = tryParse(retry.text)
  if (fromRetryText !== null) return { data: fromRetryText, used: retry, toolUsed: false, retried: true }
  throw fail(502, `${label}没有返回可解析的结构化结果`, {
    detail: clip(retry.text || first.text, 1500).text,
  })
}

/** 轻量模型连通性测试：只让模型回复 OK，用于判断是模型/提供方问题还是研究任务问题。 */
export async function pingModel(ctx, request) {
  const startedAt = Date.now()
  // tool: true 时顺手验证「工具调用（结构化输出）」这条路是否可用
  const probeTool = request && request.tool === true
  const tool = probeTool
    ? {
        name: 'submit_result',
        description: '提交连通性测试结果',
        parameters: {
          type: 'object',
          properties: { ok: { type: 'string', description: '固定填 yes' } },
          required: ['ok'],
        },
      }
    : undefined
  try {
    const result = await callModel(ctx, {
      system: probeTool
        ? '你是一个模型连通性测试。调用 submit_result 工具，参数 {"ok":"yes"}；不要用普通文本回答。'
        : '你是一个模型连通性测试。只回复两个字符：OK。',
      user: 'ping',
      temperature: 0,
      timeoutMs: 30000,
      selection: request && request.selection,
      tool,
    })
    return {
      ok: true,
      text: result.text.trim().slice(0, 80),
      toolUsed: result.toolUsed,
      structured: result.structured === undefined ? null : result.structured,
      model: result.model,
      provider: result.provider,
      elapsedMs: Date.now() - startedAt,
    }
  } catch (err) {
    return {
      ok: false,
      error: err.message || String(err),
      tool: Boolean(probeTool),
      elapsedMs: Date.now() - startedAt,
    }
  }
}

function parseLooseJson(value) {
  const text = String(value || '').replace(/^\uFEFF/, '').trim()
  if (!text) return undefined
  try {
    return JSON.parse(text)
  } catch {
    /* 继续尝试容错 */
  }
  try {
    // 去掉对象/数组结尾多余逗号
    return JSON.parse(text.replace(/,\s*([}\]])/g, '$1'))
  } catch {
    return undefined
  }
}

/** 扫描文本里所有配平的 JSON 片段（正确跳过字符串内的括号）。 */
function balancedJsonCandidates(source, limit = 6) {
  const rows = []
  let start = -1
  let depth = 0
  let inString = false
  let escaping = false
  for (let index = 0; index < source.length; index += 1) {
    const ch = source[index]
    if (inString) {
      if (escaping) {
        escaping = false
      } else if (ch === '\\') {
        escaping = true
      } else if (ch === '"') {
        inString = false
      }
      continue
    }
    if (ch === '"') {
      inString = true
      continue
    }
    if (ch === '{' || ch === '[') {
      if (depth === 0) start = index
      depth += 1
      continue
    }
    if (ch === '}' || ch === ']') {
      if (depth === 0) continue
      depth -= 1
      if (depth === 0 && start >= 0) {
        rows.push(source.slice(start, index + 1))
        start = -1
        if (rows.length >= limit) break
      }
    }
  }
  return rows
}

/**
 * 从模型输出里取 JSON：容忍代码块、前后说明、多个 JSON 对象、结尾多余逗号。
 * 这解决「模型输出了两个对象/带解释文字，导致首尾截取拼接后无法解析」的问题。
 */
export function extractJson(text) {
  const source = String(text || '')
  const bodies = []
  for (const match of source.matchAll(/```(?:json)?\s*([\s\S]*?)```/gi)) bodies.push(match[1])
  bodies.push(source)
  for (const body of bodies) {
    for (const candidate of [body, ...balancedJsonCandidates(body)]) {
      const parsed = parseLooseJson(candidate)
      if (parsed !== undefined) return parsed
    }
  }
  const hasJsonShape = source.search(/[{[]/) >= 0
  throw fail(502, hasJsonShape ? '模型返回的 JSON 无法解析' : '模型没有返回 JSON')
}

function decodeEntities(text) {
  return String(text || '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d{1,7});/g, (all, code) => {
      const value = Number(code)
      return Number.isFinite(value) ? String.fromCodePoint(value) : all
    })
}

/** 极简 HTML → 纯文本：去掉脚本/样式，块级标签转换行，压缩空白。 */
export function htmlToText(html) {
  const source = String(html || '')
  const titleMatch = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(source)
  const title = titleMatch ? decodeEntities(titleMatch[1]).replace(/\s+/g, ' ').trim() : ''
  const stripped = source
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|noscript|svg|template)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<(br|\/p|\/div|\/section|\/article|\/li|\/h[1-6]|\/tr)[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
  const text = decodeEntities(stripped)
    .replace(/[ \t\f\v]+/g, ' ')
    .replace(/\s*\n\s*/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
  return { title, text }
}

/** 规整 URL 列表：去重、只保留 http(s)、最多 6 个。 */
export function normalizeUrlList(value) {
  const rows = Array.isArray(value) ? value : String(value || '').split(/\s+/)
  const seen = new Set()
  const urls = []
  for (const row of rows) {
    const text = String(row || '').trim()
    if (!text) continue
    let parsed
    try {
      parsed = new URL(text)
    } catch {
      continue
    }
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') continue
    const key = parsed.href
    if (seen.has(key)) continue
    seen.add(key)
    urls.push(key)
    if (urls.length >= MAX_URLS) break
  }
  return urls
}

async function fetchWithTimeout(url, timeoutMs) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const response = await fetch(url, {
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'user-agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
        accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,text/plain;q=0.8,*/*;q=0.5',
        'accept-language': 'zh-CN,zh;q=0.9,en;q=0.6',
      },
    })
    const raw = await response.text()
    return { statusCode: response.status, contentType: response.headers.get('content-type') || '', raw }
  } finally {
    clearTimeout(timer)
  }
}

function clip(text, limit) {
  const value = String(text || '')
  if (value.length <= limit) return { text: value, truncated: false }
  return { text: value.slice(0, limit), truncated: true }
}

/**
 * 抓取一个链接：优先用 DSH 的 web 抓取服务，失败或不可用时退回直接 HTTP 抓取。
 * @returns {Promise<{url: string, ok: boolean, title?: string, statusCode?: number, chars?: number, truncated?: boolean, via?: string, error?: string, text?: string}>}
 */
export async function fetchSource(ctx, url) {
  const web = ctx.get('web')
  if (web && typeof web.fetch === 'function') {
    try {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS)
      try {
        const result = await web.fetch({ url }, controller.signal)
        const isHtml = result.body && result.body.kind === 'html'
        const parsed = isHtml ? htmlToText(result.body.content) : { title: '', text: result.body ? result.body.content : '' }
        const clipped = clip(parsed.text, MAX_PAGE_CHARS)
        const ok = result.statusCode >= 200 && result.statusCode < 300 && clipped.text.trim().length > 0
        return {
          url,
          ok,
          title: parsed.title || url,
          statusCode: result.statusCode,
          chars: clipped.text.length,
          truncated: clipped.truncated || Boolean(result.truncated),
          via: 'dsh-web',
          error: ok ? undefined : `抓取结果为空或状态码 ${result.statusCode}`,
          text: clipped.text,
        }
      } finally {
        clearTimeout(timer)
      }
    } catch (err) {
      // 继续走下面的直接抓取
    }
  }

  try {
    const result = await fetchWithTimeout(url, FETCH_TIMEOUT_MS)
    const isHtml = /html|xml/i.test(result.contentType)
    const parsed = isHtml ? htmlToText(result.raw) : { title: '', text: result.raw }
    const clipped = clip(parsed.text, MAX_PAGE_CHARS)
    const ok = result.statusCode >= 200 && result.statusCode < 300 && clipped.text.trim().length > 0
    return {
      url,
      ok,
      title: parsed.title || url,
      statusCode: result.statusCode,
      chars: clipped.text.length,
      truncated: clipped.truncated,
      via: 'http',
      error: ok ? undefined : `状态码 ${result.statusCode} 或正文为空`,
      text: clipped.text,
    }
  } catch (err) {
    return { url, ok: false, error: err.name === 'AbortError' ? '抓取超时' : err.message || String(err) }
  }
}

/* ---------------- 联网补充素材 ---------------- */

const MAX_SEARCH_QUERIES = 4
const MAX_SEARCH_FETCH = 5

/** 规整模型输出的检索词。 */
export function normalizeSearchQueries(raw) {
  const list = Array.isArray(raw) ? raw : raw && Array.isArray(raw.queries) ? raw.queries : []
  return list
    .map((row) => (typeof row === 'string' ? row : row && row.query ? row.query : ''))
    .map((row) => String(row || '').trim().slice(0, 160))
    .filter(Boolean)
    .slice(0, MAX_SEARCH_QUERIES)
}

/** 生成检索词：用户手填优先，否则让模型按选题/反馈/上一版生成。 */
export async function deriveSearchQueries(ctx, request) {
  const manual = String(request.searchQuery || '')
    .split(/[\n,，;；]/)
    .map((row) => row.trim())
    .filter(Boolean)
  if (manual.length) return { queries: manual.slice(0, MAX_SEARCH_QUERIES), source: 'manual' }
  const hasBasis = Boolean(
    (request.project && (request.project.title || request.project.topic)) ||
      String(request.brief || '').trim() ||
      String(request.feedback || '').trim() ||
      (Array.isArray(request.previous) && request.previous.length) ||
      normalizeUrlList(request.urls).length,
  )
  if (!hasBasis) throw fail(400, '没有可用于联网搜索的线索：先给链接、粘贴原文，或写一句补充要求')
  const templates = await loadPromptTemplates('search')
  const prompt = composeSearchPrompt(templates, {
    project: request.project,
    brief: request.brief,
    feedback: request.feedback,
    previous: request.previous,
    links: normalizeUrlList(request.urls),
  })
  const result = await callModel(ctx, {
    system: prompt.system,
    user: prompt.user,
    temperature: 0.4,
    selection: request.selection,
    sessionId: request.sessionId,
  })
  const queries = normalizeSearchQueries(tryParse(result.text))
  if (!queries.length) throw fail(502, '没有生成可用的搜索关键词')
  return { queries, source: 'ai' }
}

/**
 * 联网搜索并抓取结果正文；抓不到正文的用搜索摘要兜底。
 * 任何失败都只记录在 searches 里，不影响主流程。
 */
async function collectSearchMaterials(ctx, queries, llmProvider, maxFetch = MAX_SEARCH_FETCH) {
  const web = ctx.get('web')
  if (!web || typeof web.search !== 'function') {
    return { sources: [], searches: [], skipped: '当前没有可用的联网搜索服务' }
  }
  const searches = []
  const candidates = []
  const seen = new Set()
  for (const query of queries) {
    try {
      const result = await web.search({ query, maxResults: 6, llmProvider })
      const sources = Array.isArray(result.sources) ? result.sources : []
      searches.push({ query, count: sources.length })
      for (const source of sources) {
        if (!source || typeof source.url !== 'string' || seen.has(source.url)) continue
        seen.add(source.url)
        candidates.push({
          url: source.url,
          title: source.title || source.url,
          snippet: source.snippet || source.summary || '',
          query,
        })
      }
    } catch (err) {
      searches.push({ query, count: 0, error: err.message || String(err) })
    }
  }
  const picked = candidates.slice(0, Math.max(1, Number(maxFetch) || MAX_SEARCH_FETCH))
  const fetched = await Promise.all(
    picked.map(async (candidate) => {
      const full = await fetchSource(ctx, candidate.url)
      if (full.ok) return { ...full, via: 'search', query: candidate.query, title: full.title || candidate.title }
      if (candidate.snippet) {
        return {
          url: candidate.url,
          title: candidate.title,
          ok: true,
          text: candidate.snippet,
          chars: candidate.snippet.length,
          truncated: false,
          via: 'search',
          query: candidate.query,
          snippetOnly: true,
        }
      }
      return { ...full, via: 'search', query: candidate.query, title: candidate.title }
    }),
  )
  return { sources: fetched.filter((row) => row.ok), searches, skipped: '' }
}

/**
 * 给文案共写助手用的轻量联网检索：最多 3 个来源，返回 W1、W2… 的摘要与链接。
 * 不落盘、不分配 M 编号；只作为本轮「联网补充」进入提示词。
 * @returns {Promise<{sources: {id:string,title:string,url:string,snippet:string,chars:number,query:string,snippetOnly:boolean}[], searches: object[], skipped: string}>}
 */
export async function searchWebSources(ctx, queries, options = {}) {
  const list = (Array.isArray(queries) ? queries : [])
    .map((query) => String(query || '').trim().slice(0, 120))
    .filter(Boolean)
    .slice(0, Number(options.maxQueries) || 2)
  if (!list.length) return { sources: [], searches: [], skipped: '没有可用的检索词' }
  const result = await collectSearchMaterials(
    ctx,
    list,
    options.selection && options.selection.provider,
    Number(options.maxFetch) || 3,
  )
  const sources = result.sources.slice(0, Number(options.limit) || 3).map((row, index) => ({
    id: `W${index + 1}`,
    title: String(row.title || row.url || '').slice(0, 200),
    url: String(row.url || '').slice(0, 1200),
    snippet: String(row.text || '').replace(/\s+/g, ' ').trim().slice(0, 1200),
    chars: Number(row.chars) || 0,
    query: String(row.query || '').slice(0, 120),
    snippetOnly: row.snippetOnly === true,
  }))
  return { sources, searches: result.searches, skipped: result.skipped }
}

// 提示词模板在 prompts/*.md，由 src/prompts.js 负责加载、渲染与版本号。

function normalizeSuggestion(raw) {
  const isObject = raw && typeof raw === 'object' && !Array.isArray(raw)
  if (!isObject) return null
  const str = (value, limit) => String(value === undefined || value === null ? '' : value).trim().slice(0, limit)
  const priority = ['high', 'medium', 'low'].includes(raw.priority) ? raw.priority : 'medium'
  const suggestion = {
    title: str(raw.title, 160),
    titles: Array.isArray(raw.titles) ? raw.titles.map((item) => str(item, 160)).filter(Boolean).slice(0, 5) : [],
    event: str(raw.event, 600),
    question: str(raw.question, 400),
    angle: str(raw.angle, 500),
    hook: str(raw.hook, 500),
    conclusion: str(raw.conclusion, 600),
    evidence: str(raw.evidence, 800),
    risk: str(raw.risk, 600),
    fit: str(raw.fit, 400),
    priority,
    change: str(raw.change, 200),
  }
  if (!suggestion.title && !suggestion.question && !suggestion.conclusion) return null
  return suggestion
}

/**
 * 选题建议主流程：抓取（或复用缓存素材）→ 组提示词 → 调模型 → 解析 JSON。
 * 「按反馈再出一版」可以不带链接：此时复用上一轮缓存的素材正文。
 * @param {object} ctx
 * @param {{urls?: unknown, text?: string, brief?: string, project?: object, count?: number, previous?: object[], feedback?: string, selection?: object, projectId?: string, reuseMaterials?: boolean}} request
 */
export async function suggestTopics(ctx, request) {
  const conversationId = `finance-media-desk-topic-${randomUUID()}`
  const urls = normalizeUrlList(request.urls)
  const manualText = clip(String(request.text || '').trim(), MAX_MANUAL_CHARS)
  const refining = Boolean(String(request.feedback || '').trim())
  const projectKey = isValidProjectKey(request.projectId) ? request.projectId : ''
  const reuseAllowed = request.reuseMaterials !== false

  // 1) 抓新素材（如果给了链接/原文）；联网补充与链接抓取并行，减少等待
  const webSearchWanted = request.webSearch === true
  const searchPromise = webSearchWanted
    ? (async () => {
        try {
          const derived = await deriveSearchQueries(ctx, { ...request, urls, sessionId: conversationId })
          const collected = await collectSearchMaterials(
            ctx,
            derived.queries,
            request.selection && request.selection.provider ? request.selection.provider : undefined,
          )
          return { queries: derived.queries, querySource: derived.source, ...collected }
        } catch (err) {
          return {
            queries: [],
            querySource: '',
            searches: [],
            sources: [],
            skipped: err.message || String(err),
          }
        }
      })()
    : Promise.resolve(null)
  const fetched = await Promise.all(urls.map((url) => fetchSource(ctx, url)))
  const failed = fetched.filter((item) => !item.ok)
  let fresh = fetched.filter((item) => item.ok)
  const searchResult = webSearchWanted ? await searchPromise : null
  if (searchResult && searchResult.sources.length) {
    fresh = mergeMaterialSources(fresh, searchResult.sources)
  }
  if (manualText.text) {
    fresh.push({
      url: 'manual://pasted',
      title: '创作者手动粘贴的内容',
      text: manualText.text,
      chars: manualText.text.length,
      ok: true,
      manual: true,
      via: 'manual',
      truncated: manualText.truncated,
    })
  }

  // 2) 这一轮没给新材料、又是在改稿：复用上一轮缓存的正文
  let reused = false
  let usable = fresh
  if (!usable.length && refining && reuseAllowed && projectKey) {
    const cached = await readMaterialCache(projectKey)
    if (cached && cached.sources.length) {
      usable = cached.sources
      reused = true
    }
  }
  if (!usable.length) {
    const error = fail(
      refining
        ? 400
        : 422,
      refining
        ? '这一轮没有新材料，上一轮素材缓存也不可用（可能已过期），请再给一个链接或粘贴一段原文'
        : failed.length
          ? `这些链接都没能读到正文（${failed.map((item) => `${item.url}：${item.error || '失败'}`).join('；').slice(0, 500)}）`
          : '至少给一个链接，或粘贴一段原文',
    )
    error.sources = fetched.map(({ text, ...meta }) => meta)
    throw error
  }
  if (projectKey) await writeMaterialCache(projectKey, usable)

  const summaries = summarizeMaterials(usable, { reused })
  const mergedSummaries = summaries.concat(
    fetched
      .filter((item) => !item.ok)
      .map((item) => ({
        url: item.url,
        title: item.title || item.url,
        ok: false,
        chars: 0,
        error: item.error || '抓取失败',
        via: item.via || 'http',
        fromCache: false,
      })),
  )

  // 3) 控制总长度，避免超出上下文
  let budget = MAX_TOTAL_CHARS
  const packed = []
  for (const source of usable) {
    if (budget <= 0) break
    const part = clip(source.text, Math.min(MAX_PAGE_CHARS, budget))
    budget -= part.text.length
    packed.push({ ...source, text: part.text, truncated: Boolean(source.truncated) || part.truncated })
  }

  // 每次调用都重新读提示词（按 mtime 缓存），所以改 prompts/*.md 不需要重启宿主。
  const templates = await loadPromptTemplates('topic')
  const prompt = composeTopicPrompt(templates, {
    sources: packed,
    brief: request.brief,
    project: request.project,
    count: request.count,
    previous: Array.isArray(request.previous) ? request.previous : [],
    feedback: request.feedback,
  })
  let parsed
  let used = null
  try {
    const first = await callModel(ctx, {
      system: prompt.system,
      user: prompt.user,
      temperature: 0.65,
      selection: request.selection,
      sessionId: conversationId,
    })
    used = first
    parsed = tryParse(first.text)
    if (!parsed) {
      // 格式重试：降低温度，并要求只输出 JSON；仍然失败才报错
      const retry = await callModel(ctx, {
        system: prompt.system,
        user: `${prompt.user}\n\n注意：上一次输出不是合法 JSON。这次只输出 JSON 对象本身，不要代码块、不要解释。`,
        temperature: 0.2,
        selection: request.selection,
        sessionId: conversationId,
      })
      used = retry
      parsed = tryParse(retry.text)
      if (!parsed) throw fail(502, '模型两次都没有返回可解析的选题 JSON', { detail: clip(retry.text, 800).text })
    }
  } catch (err) {
    err.sources = mergedSummaries
    throw err
  }

  const list = Array.isArray(parsed) ? parsed : parsed && Array.isArray(parsed.suggestions) ? parsed.suggestions : []
  const suggestions = list.map(normalizeSuggestion).filter(Boolean).slice(0, MAX_SUGGESTIONS)
  if (!suggestions.length) throw fail(502, '模型没有产出有效选题')

  return {
    suggestions,
    sources: mergedSummaries,
    materialsFromCache: reused,
    search: searchResult
      ? {
          queries: searchResult.queries || [],
          querySource: searchResult.querySource || '',
          searches: searchResult.searches || [],
          skipped: searchResult.skipped || '',
          fetched: (searchResult.sources || []).length,
        }
      : null,
    failed: failed.map(({ text, ...meta }) => meta),
    model: used ? used.model : '',
    provider: used ? used.provider : '',
    selectionFallback: used ? used.selectionFallback : false,
    promptVersion: prompt.version,
    mode: prompt.refined ? 'refine' : 'fresh',
    at: new Date().toISOString(),
  }
}

function tryParse(text) {
  try {
    return extractJson(text)
  } catch {
    return null
  }
}
