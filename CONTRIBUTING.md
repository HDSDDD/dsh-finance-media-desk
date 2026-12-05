# 贡献指南

感谢你愿意改进「财经自媒体工作台」。这是一个 DeepSeek Harness（DSH）插件，数据全部保存在本地，不依赖任何外部服务（模型与联网搜索都走宿主）。

English speakers: the plugin is Chinese-first. Issues and PRs in English are welcome; code comments are Chinese, keep the surrounding style.

## 开发环境

- Node.js **20+**（本仓库未使用第三方运行时依赖，`client/` 里也是纯 JS + React，无构建工具链）
- DSH **0.2.1-rc.5 ~ 0.2.x**（已实测 0.2.2-rc.5）
- 平台：Windows 优先验证；macOS / Linux 未验证，欢迎报兼容问题

> 测试脚本用了 `--test-isolation=none`（Node 24 已验证）。如果你的 Node 版本不认识这个参数，去掉它直接跑 `node --test test/*.test.mjs` 即可。

没有 `npm` 时直接用 `node` 跑脚本：

```powershell
node scripts/build-client.mjs          # 构建 dist/client.js
node --test --test-isolation=none test/*.test.mjs   # Host 测试（必须带 --test-isolation=none）
node scripts/check-client-i18n.mjs     # i18n 与旧字段静态检查
node scripts/check-client-model.mjs    # 客户端模型 / 迁移自检
```

有 `npm` 时用 `npm run check` 一次跑完。

## 改代码的三条铁律

1. **改 `client/` 必须重新构建。** `dist/client.js` 是 `client/*.js` 按文件名顺序拼装出来的生成产物，**不要手改**。提交前跑一次 `node scripts/build-client.mjs`，CI 会校验产物与源码一致。
2. **改 JSON 契约必须两边同步。** Host 的 `src/*.js`（normalize 函数）和客户端的镜像（`client/10-model.js` 等）必须同形；`check-client-model` 里有 Host/Client parity 用例，加字段就加用例。
3. **优先改提示词，而不是先动数据层。** 大纲 / 文案 / 分镜的质量问题，先看 `prompts/*.md`，再考虑改结构。

## 产品边界（请勿提交的改动）

这个插件的定位是**辅助创作者，而不是替代创作者**，以下方向不会被接受：

- 「一键生成整篇口播稿」或「一键出成片」——文案由创作者自己写，AI 只给参考与建议
- 自动下载素材、绕过版权、自动发布到平台
- 把插件数据写到 `~/.dsh/finance-media-desk/` 以外的地方，或引入云同步 / 多用户
- 在插件里内置或接收 API Key（一律使用宿主的 `llm` / `web` 服务）
- 未经说明就修改或删除用户的期目录原文件（导入的期目录只读）

## 提交 PR 前

- [ ] `npm run check`（或上面四条 `node` 命令）全绿
- [ ] 改过 `client/` 已重新构建，`dist/client.js` 已提交
- [ ] 新增界面文案时 `locale` / `client/00-i18n.js` 的 zh、en 都补了（`check:i18n` 会报缺失）
- [ ] 破坏性改动（路由、状态字段、迁移规则）在 PR 描述里写清兼容策略
- [ ] 版本号只在发布时由维护者改，PR 里不要动

## 报 Issue

请说明：DSH 版本、操作系统、DSH 状态目录（`~/.dsh/finance-media-desk/`）是否报错、复现步骤、期望结果、实际结果。界面问题附截图或录屏更好；模型相关问题请附上 DSH 里选择的模型。

**不要**在 Issue 里粘贴完整的 `state.json`（可能含你的选题与文案）。需要时只贴相关片段。
