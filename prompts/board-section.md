## 本期

{{episode}}

## 全片大纲（只作上下文）

{{outline}}

## 当前小节

- 第 {{sectionIndex}} 节：{{sectionTitle}}
- 叙事功能：{{sectionKind}}
- 这一节要完成：{{sectionBrief}}
- 要点：{{keyPoints}}
- 应挂证据：{{evidence}}
- 目标字数：{{targetChars}} 字
- 实际字数：{{sectionChars}} 字
- 时间：{{timing}}
- 分镜粒度：{{granularity}}（{{granularityHint}}）
- 建议镜头组数：{{targetShots}}

## 本节口播原文（旁白必须从这里逐字复制）

<<<SCRIPT>>>
{{sectionText}}
<<<END SCRIPT>>>

## 相邻小节

{{neighbors}}

## 可用的结论（F 编号）

{{findings}}

## 可用的资料（M 编号）

{{materials}}

## 现有素材编号（可复用）

{{assets}}

{{previous}}

{{feedback}}

## 输出

只调用 `submit_result` 提交结果。要求：
- `shots` 按播放顺序；每组一个视觉意图，默认 12—25 秒，数据/文件/人物卡 6—12 秒。
- `narration` 逐字来自上面原文；不合并、不改写、不遗漏。
- 口播里的金额/百分比/倍数/数量全部上屏；本节 evidence 里有数值的结论，即使没念也要有 data 镜头。
- 每个镜头组填 `kind/route/evidenceNature`、`visual`、`onScreenText`（有数字时）、`sourceNote`；AI 路线填 `prompt`，真实素材路线填 `assetHint`。
- 没有可靠数据就 `chart.status=need_data` + `dataHint`，不编数。
