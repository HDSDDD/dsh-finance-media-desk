# 财经自媒体工作台

**DeepSeek Harness 插件** · 把一期财经视频当成一个项目来管

[![npm](https://img.shields.io/npm/v/dsh-finance-media-desk)](https://www.npmjs.com/package/dsh-finance-media-desk)
[![CI](https://github.com/HDSDDD/dsh-finance-media-desk/actions/workflows/ci.yml/badge.svg)](https://github.com/HDSDDD/dsh-finance-media-desk/actions/workflows/ci.yml)
[![license](https://img.shields.io/badge/license-MIT-green)](LICENSE)

[English](README.en.md) | 中文

![工作台：左侧期项目列表，中间大纲章节卡片，右侧 AI 大纲助手](docs/preview.svg)

> **状态**：0.7.1 是公开预览版。核心流程可用、Host 测试全过，但界面交互尚未逐项验收，路由与数据结构在 1.0 前仍可能调整。适合尝鲜与提 Issue。

## 它是什么

面向中文财经中长视频（10–15 分钟横版、自录旁白、自己剪）的**生产流水线工作台**，八道工序对应八种真实产物：

> 选题 → 大纲 → 文案 → 配音 → 分镜 → 素材 → 切片 → 排期

- **一期一个项目**：素材、录音时间点、分镜表、排期都在同一处，不再散在七八个文件夹里
- **AI 只做辅助**：梳理结构、点评措辞、核对数字、拆镜头——但不替你写整篇口播
- **数据全本地**：`~/.dsh/finance-media-desk/`，无账号、无云端、无遥测

## 安装

需要 DeepSeek Harness 0.2.x，并已在 DSH 里配置可用模型（插件自身不保存任何 API Key，AI 调用都走宿主）。

```bash
dsh plugin add dsh-finance-media-desk
```

也可以在 DSH 里 **插件 → 安装**，输入包名 `dsh-finance-media-desk`。

源码或二次开发：

```bash
dsh plugin add link:/path/to/dsh-finance-media-desk
```

安装后在左侧栏点「财经自媒体工作台」进入。首次使用点「扫描导入」填自己的期目录根，或「新建一期」。

## 八个阶段

| 阶段 | 产出 | AI 的角色 |
|---|---|---|
| **选题** | 新闻由头、核心问题、角度、钩子、结论、口径边界、标题候选 | 抓链接正文 + 联网检索，出 3–5 条建议（可多轮改稿） |
| **大纲** | 全片主张、开场策略、章节卡片（类型/状态/目标字数/要点）、轻量参考资料 | 生成或按反馈修订结构，最多保留 8 版历史稿 |
| **文案** | 逐节稿 | 逐节点评、查证、改写选中（引用参考资料 R / 联网来源 W） |
| **配音** | 干净配音稿 + 按小节的录音打点 | 无（只做清洗、字数与时长估算） |
| **分镜** | 镜头组：三轴分类、逐字旁白、数字上屏、图表规格、时间码 | 按节拆镜头；数字与来源做确定性审计 |
| **素材** | 素材索引表（编号 / 类型 / 用途 / 来源 / 状态） | 无 |
| **切片** | 精选片段与时间码窗口 | 无 |
| **排期** | 平台、发布时间、封面、送审、发布后数据 | 无 |

## 它不做什么

这个插件的设计前提是**AI 辅助创作者，而不是替代创作者**：

- 不替你写整篇口播稿——文案是创作者的活，AI 只给参考与改法
- 不下载素材、不核版权、不做成片
- 不自动发布到平台
- 不上传录音文件（只在浏览器本地播放，只存文件名与时间点）
- 不保存、不接收任何 API Key

## 数据与隐私

- 全部状态在 `~/.dsh/finance-media-desk/`：`state.json`（4 MB 上限）、`versions/`（最近 20 份快照）、`cache/`
- 扫描期目录**只读**：只读目录名、文件名、大小与修改时间；只有你点「保存到本期目录」才写 `文案素材\` 与 `分镜\`
- 卸载插件不会删除数据；升级前建议先备份该目录
- 无遥测、无上报；联网只发生在你显式使用「联网查证 / 联网补充」时，走宿主配置的搜索与模型服务

## 开发

```bash
npm run build        # 由 client/*.js 生成 dist/client.js（不要手改产物）
npm test             # Host 测试（161 项）
npm run check:i18n   # 中英文案与旧字段检查
npm run check:model  # 客户端模型 / 迁移自检
npm run check        # 以上全部
```

改 `client/` 必须重新构建；改 JSON 契约必须同步 Host 与客户端的 normalize。详见 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 文档

| 文档 | 内容 |
|---|---|
| [docs/MANUAL.zh.md](docs/MANUAL.zh.md) | 完整使用手册：各阶段细节、AI 助手、提示词工程、数据位置、边界 |
| [docs/DESIGN.md](docs/DESIGN.md) | 界面规范、间距与色板、验收清单 |
| [CHANGELOG.md](CHANGELOG.md) | 逐版本变更 |
| [CONTRIBUTING.md](CONTRIBUTING.md) | 参与开发、产品边界、提交前自检 |

## 许可证

[MIT](LICENSE) © 2026 HDSDDD
