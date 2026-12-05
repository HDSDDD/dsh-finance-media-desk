// 结构化输出契约：不再让模型「在回答正文里手写 JSON」，而是通过 DSH llm 的 tools（function calling）
// 提交结果——和 harness 里 Agent 调工具走同一套机制，由提供方保证参数是合法 JSON。
//
// 每个契约都只有一个工具 `submit_result`，参数结构就是原来提示词里的 JSON 契约。
// 这样提示词只负责「做什么」，格式由工具 schema 约束；模型即使退化成纯文本，ai.js 仍会按文本 JSON 兜底解析。

export const SUBMIT_TOOL = 'submit_result'

const str = (description) => ({ type: 'string', description })
const strList = (description) => ({ type: 'array', items: { type: 'string' }, description })
const object = (description, properties, required = []) => ({
  type: 'object',
  description,
  properties,
  required,
})

/** 用统一工具名 + 本轮参数结构造一个结构化输出工具。 */
function submitTool(description, properties, required = []) {
  return {
    name: SUBMIT_TOOL,
    description: `${description} 只调用一次，参数就是本轮要求的结构化结果；不要用普通文本输出 JSON。`,
    parameters: object('本轮结构化结果', properties, required),
  }
}

/** 研究大纲。 */
export const OUTLINE_CONTRACT = submitTool(
  '提交研究大纲：多视角清单、6—10 个可按顺序回答的小节、资料缺口、给创作者的话。',
  {
    angles: strList('4—6 个研究视角，每个都是一个具体角度（不是话题词）'),
    sections: {
      type: 'array',
      description: '6—10 个研究小节，按展示顺序排列；后续任务用 Q1、Q2… 按顺序引用，不要写编号字段',
      items: object('一个小节', {
        title: str('小节标题，写成可回答的问题'),
        kind: { type: 'string', description: '类型：background/question/data/policy/company/industry/view/risk' },
        note: str('这一节要回答什么（≤300 字）'),
        priority: { type: 'string', description: 'high / normal / low' },
        queries: strList('2—4 条可直接搜索的检索词'),
      }),
    },
    gaps: strList('当前资料缺口'),
    reply: str('给创作者的一句话说明（≤800 字）'),
    change: str('本次相对上一版改了什么；首版写「首版」'),
  },
  [],
)

/** 资料提炼（信息表）。 */
export const FINDINGS_CONTRACT = submitTool(
  '提交本轮资料提炼的信息表：结论 + 数值口径 + 素材编号 + 逐字引文 + 置信度，以及冲突与缺口。',
  {
    findings: {
      type: 'array',
      description: '结论条目，每行只放一个口径；同一指标多版本分行并列',
      items: object('一条结论', {
        section: str('所属小节，写 Q1 / Q2… 这类编号'),
        statement: str('结论句（≤300 字）'),
        metric: str('指标名，可为空'),
        value: str('数值，可为空'),
        unit: str('单位，可为空'),
        period: str('期间，可为空'),
        source: str('素材编号，如 M01'),
        quote: str('从该素材逐字复制的引文（≤500 字）'),
        confidence: { type: 'string', description: 'high / medium / low' },
        status: { type: 'string', description: '已核实 / 待核 / 存疑' },
        note: str('备注：口径差异、疑问、译注等，可为空'),
      }),
    },
    conflicts: {
      type: 'array',
      description: '资料之间或结论之间的矛盾与差异',
      items: object('一条冲突', {
        statement: str('矛盾是什么'),
        sources: strList('涉及的素材编号'),
        note: str('差异来自口径、时间还是主体'),
      }),
    },
    gaps: strList('还没有证据、需要补资料的问题'),
    queries: strList('建议的下一步检索词（0—4 条）'),
    reply: str('给创作者的一句话说明（≤800 字）'),
  },
  [],
)

/** AI 整理资料卡片。 */
export const ORGANIZE_CONTRACT = submitTool(
  '提交资料卡片：每份资料的标题、一句话摘要、2—4 条要点、来源性质、归属小节。',
  {
    items: {
      type: 'array',
      description: '本轮要整理的资料卡片，一份资料一条',
      items: object('一份资料的卡片', {
        source: str('素材编号，如 M01'),
        title: str('可读标题，≤60 字'),
        summary: str('一句话摘要，≤200 字'),
        keyPoints: strList('2—4 条要点，每条 ≤60 字'),
        reliability: { type: 'string', description: '一手 / 权威第三方 / 媒体 / 研报观点 / 社媒 / 未知' },
        sections: strList('归属的小节，写 Q1 / Q2… 这类编号，0—3 个'),
      }),
    },
    note: str('给创作者的整体提示（≤200 字）'),
    reply: str('给创作者的一句话说明（≤400 字）'),
  },
  [],
)

/** 长资料分段摘要。 */
export const DIGEST_SEGMENT_CONTRACT = submitTool(
  '提交这一段的精读备忘：标题、内容摘要、要点、结论、关键数据、主题。',
  {
    title: str('这一段的小标题（≤40 字）'),
    summary: str('这一段讲了什么（≤300 字）'),
    keyPoints: strList('3—8 条要点'),
    conclusions: strList('这一段能支撑的结论'),
    dataPoints: {
      type: 'array',
      description: '关键数据，每条一个口径',
      items: object('一个数据点', {
        metric: str('指标'),
        value: str('数值'),
        unit: str('单位'),
        period: str('期间'),
        quote: str('原文引文（逐字，≤200 字）'),
        where: str('在原文中的位置提示（可空）'),
      }),
    },
    topics: strList('主题标签'),
  },
  ['title', 'summary'],
)

/** 长资料整份摘要（归并各段）。 */
export const DIGEST_REDUCE_CONTRACT = submitTool(
  '提交整份资料的摘要卡片：在分段备忘的基础上归并出标题、摘要、要点、结论、关键数据、主题与建议小节。',
  {
    title: str('资料标题（≤40 字）'),
    summary: str('整份资料讲了什么（≤500 字）'),
    keyPoints: strList('3—8 条要点'),
    conclusions: strList('这份资料能支撑的结论'),
    dataPoints: {
      type: 'array',
      description: '关键数据，每条一个口径并标注来自第几段',
      items: object('一个数据点', {
        metric: str('指标'),
        value: str('数值'),
        unit: str('单位'),
        period: str('期间'),
        quote: str('原文引文（逐字，≤200 字）'),
        where: str('在原文中的位置提示（可空）'),
        segment: { type: 'number', description: '来自第几段（从 1 开始）' },
      }),
    },
    topics: strList('主题标签'),
    sections: strList('建议归到哪些研究小节（Q1、Q2…）'),
  },
  ['title', 'summary'],
)

/** 按摘要挑选要精读的分段。 */
export const SELECT_CONTRACT = submitTool(
  '提交本轮要精读的分段选择：哪些资料的哪些段值得读全文，哪些整份通读，还有哪些缺口。',
  {
    selections: {
      type: 'array',
      description: '需要精读分段的资料',
      items: object('一份资料的选择', {
        source: str('素材编号，如 M01'),
        segments: { type: 'array', items: { type: 'number' }, description: '要精读的段号（从 1 开始）' },
        why: str('为什么读这几段'),
      }),
    },
    readAll: strList('需要整份通读的资料编号（Mxx）'),
    gaps: strList('摘要里就能看出的资料缺口'),
  },
  [],
)

/** 大纲阶段（0.7.0）：本期视频大纲——从选题和少量参考资料直接梳理叙事骨架。 */
export const EPISODE_OUTLINE_CONTRACT = submitTool(
  '提交本期视频大纲：一句话主张、开场策略、6—9 个口播小节（每节的写作任务、要点、参考编号、目标字数、叙事类型）、给创作者的话。',
  {
    thesis: str('全片一句话主张（≤120 字）：这期视频要让观众带走的判断'),
    hook: str('开场策略：前 30 秒用什么画面/问题/反差抓住观众（≤200 字）'),
    sections: {
      type: 'array',
      description: '6—9 个口播小节，按播放顺序排列',
      items: object('一个口播小节', {
        title: str('小节标题（口语化，不要写成报告标题）'),
        brief: str('这一节必须完成什么（≤200 字）：讲清哪个问题、推进到哪一步'),
        keyPoints: strList('2—5 个必须讲到的点'),
        refs: strList('要引用的参考资料编号 Rxx；没有参考或不需要引用就留空'),
        targetChars: { type: 'number', description: '这一节目标口播字数（按 240—280 字/分钟换算）' },
        kind: {
          type: 'string',
          description: 'hook 开场 / context 背景 / question 问题 / data 数据 / turn 转折 / counter 反方 / conclusion 结论 / close 收尾',
        },
      }),
    },
    totalChars: { type: 'number', description: '全片目标口播字数' },
    reply: str('给创作者的一句话说明（≤800 字：这个结构的取舍与风险）'),
    change: str('本次相对上一版改了什么；首版写「首版」'),
  },
  ['thesis', 'sections'],
)

/** 文案口播大纲（0.6.x 遗留）：把研究底稿翻译成 10—15 分钟的叙事结构。 */
export const SCRIPT_OUTLINE_CONTRACT = submitTool(
  '提交口播大纲：一句话主张、开场策略、6—9 个口播小节（每节的写作任务、要点、证据编号、目标字数）、给创作者的话。',
  {
    thesis: str('全片一句话主张（≤120 字，必须能被研究证据支撑）'),
    hook: str('开场策略：前 30 秒用什么画面/问题/反差抓住观众（≤200 字）'),
    sections: {
      type: 'array',
      description: '6—9 个口播小节，按播放顺序排列',
      items: object('一个口播小节', {
        title: str('小节标题（口语化，不要写成报告标题）'),
        brief: str('这一节必须完成什么（≤200 字）：讲清哪个问题、推进到哪一步'),
        keyPoints: strList('2—5 个必须讲到的点'),
        evidence: strList('应挂的素材编号 Mxx 或结论编号 Fxx，没有就留空'),
        targetChars: { type: 'number', description: '这一节目标口播字数（按 240—280 字/分钟换算）' },
        kind: {
          type: 'string',
          description: 'hook 开场 / context 背景 / question 问题 / data 数据 / turn 转折 / counter 反方 / conclusion 结论 / close 收尾',
        },
      }),
    },
    totalChars: { type: 'number', description: '全片目标口播字数' },
    reply: str('给创作者的一句话说明（≤800 字：这个结构的取舍与风险）'),
    change: str('本次相对上一版改了什么；首版写「首版」'),
  },
  ['thesis', 'sections'],
)

/** 分镜：把一节口播拆成镜头组；数字/图表/来源/提示词都要能直接执行。 */
export const BOARD_CONTRACT = submitTool(
  '提交这一节的分镜镜头组：每组的旁白原文、内容类型、制作路线、证据性质、画面/动效/上屏、数字与图表、提示词、来源。',
  {
    plan: str('本节镜头计划（≤300 字）：几组、覆盖哪些信息、哪几个数字必须上屏；不要复述台词'),
    shots: {
      type: 'array',
      description: '按播放顺序的镜头组；8—14 组较常见，长节最多 20 组',
      items: object('一个镜头组', {
        narration: str('这一组对应的口播原文，必须逐字从给定原文复制，不改标点/数字，不合并两句'),
        kind: { type: 'string', description: 'data 数字 / broll 空镜 / icon 意象/新闻 / document 文件原页 / diagram 机制图 / portrait 人物引语 / transition 转场' },
        route: { type: 'string', description: 'chart 动态图表 / card 图卡 / ai-image AI 生图 / ai-video AI 视频 / stock 素材库 / archive 新闻原片 / screenshot 原页截图' },
        evidenceNature: { type: 'string', description: 'official 公告 / media 报道 / report 研报 / data 数据 / social 社媒 / analysis 作者分析 / gap 研究缺口' },
        shotSize: { type: 'string', description: 'wide 远 / medium 中 / close 近 / detail 特写；可留空' },
        camera: { type: 'string', description: 'static 固定 / push 推 / pull 拉 / pan 摇 / tilt 俯仰 / follow 跟 / zoom 变焦；可留空' },
        visual: str('画面与切点（≤800 字）；多画面用「① … → ② …」写清；不要写“展示相关画面”这类空话'),
        motion: str('动效/运镜（≤300 字）'),
        audio: str('音乐/音效/留白提示（≤150 字），没有就留空'),
        onScreenText: str('完整上屏文字（≤500 字）；数字必须完整，带单位/期间；没有就留空'),
        numbers: {
          type: 'array',
          description: '本组上屏的数字；口播里的金额/百分比/倍数/数量必须在这里或 chart.data 里',
          items: object('一个数字', {
            label: str('指标名'),
            value: { type: 'number', description: '数值（不要带单位）' },
            unit: str('单位，如 亿美元 / % / 倍 / 个基点'),
            period: str('期间，如 2025Q4 / 2026-11 / 2026 年'),
            display: str('完整显示文本，如 46 亿美元 / 2.83%'),
            evidence: str('Fxx 或 Mxx；没有来源就留空并在 sourceNote 说明'),
          }),
        },
        chart: object('图表规格；非数据镜头可省略', {
          type: { type: 'string', description: 'stat / bar / line / composition / waterfall / calendar / table' },
          title: str('图表标题'),
          unit: str('单位'),
          period: str('期间'),
          source: str('来源：Fxx / Mxx / 机构名 + 文件名'),
          status: { type: 'string', description: 'ready 有数据 / need_data 待补数据' },
          data: {
            type: 'array',
            description: '图表数据点；stat 一般 1 个，bar/composition/waterfall/calendar 2—8 个，line 可更多',
            items: object('一个数据点', {
              label: str('横轴/分类/日期'),
              value: { type: 'number', description: '数值' },
              display: str('完整显示文本，可空'),
              kind: { type: 'string', description: 'waterfall 用：increase / decrease / total；其它留空' },
              note: str('口径/备注，可空'),
            }),
          },
          dataHint: str('status=need_data 时写：要补什么数据、去哪里找、期间和口径'),
        }),
        prompt: str('AI 生图/视频或图表动效提示词（≤600 字）；chart 路线写图表动效，不重绘数字'),
        negative: str('负面提示词（≤200 字），可留空'),
        assetHint: str('真实素材检索建议（≤200 字）；archive/stock/document 路线用'),
        evidence: strList('引用的结论/资料编号 Fxx/Mxx，最多 8 个'),
        assetCodes: strList('复用的素材编号（现有素材表里有的，如 P01/B03），最多 8 个'),
        sourceNote: str('来源与证据性质说明（≤300 字）：日期、台标、是否资料画面、是否作者分析'),
        visualGroup: str('复用画面组编号（A01/B01…），可空'),
        secondsHint: { type: 'number', description: '预计时长（秒），只作提示；最终以配音对齐为准' },
        note: str('给剪辑/自己的备注，可空'),
      }),
    },
    reply: str('给创作者的一句话说明（≤400 字：本节的取舍与风险）'),
    change: str('本次相对上一版改了什么；首版写「首版」'),
  },
  ['shots'],
)

