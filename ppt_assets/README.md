# 汇报PPT制作 — 资源包说明

## 使用方法

将这个文件夹 (`ppt_assets/`) 全部上传给 Kimi Agent，附上以下指令：

> 请阅读 ppt_master_prompt.md 作为主指令，使用 key_facts.md、training_data.json、comparison_samples.md、architecture.md 中的数据生成一套 15 页 Apple 极简风格的汇报 PPT (.pptx)。不编造数据，严格使用本文件夹提供的数字和事实。

## 文件清单

| 文件 | 用途 |
|------|------|
| `ppt_master_prompt.md` | 主指令文件：设计规范 + 15 页逐页大纲 |
| `key_facts.md` | 所有关键数字和事实 |
| `training_data.json` | v1 训练 loss 曲线原始数据（供生成折线图）|
| `comparison_samples.md` | Base vs Fine-tuned 同一问题的回答全文对比 |
| `architecture.md` | 系统架构 ASCII 图 + LoRA 公式 + 数据流水线 |

## 设计风格

Apple Keynote 极简风：
- 纯白背景 + 深灰文字
- 科技蓝 #0071E3 作为唯一强调色
- 大留白，卡片圆角 8px
- 数据用大号数字（56pt）展示
- 图表简洁，只用蓝色 + 灰色

## 输出要求

- 格式：.pptx（PowerPoint / WPS / Keynote 均可打开）
- 页数：15 页
- 文件名：健康管理AI助手_RAG+LoRA汇报.pptx
