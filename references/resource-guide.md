# 如何读取资源

索引 `resource-index.json` 的 `resources` 包含两种记录。

## skill

- `id` 是 `data/skills.json` 的匹配键；`name`、`description`、`category`、`tags` 用于选择。
- `delivery: bundled-instructions`：在包内 `data/skills.json` 找到同 id 记录，优先读取 `zh.instructions`，否则读取 `instructions`。这些是本站原创技能正文。
- `delivery: external-zip`：从 `download_url` 下载完整 ZIP，先查看目录再解压到独立目录。保留 SKILL.md、references、scripts、assets 等原有结构。阅读说明后再决定是否需要安装依赖或运行脚本。不要批量运行全部技能。
- `detail_url` 是用户可读的说明，`source_url` 是原始来源。`license` 为 null 表示索引未确认许可，不能推定可任意再分发。
- SkillHub 使用官方固定版本下载接口。若返回 404、鉴权失败或网络错误，可查看原发布页或请用户上传包，不能把失败响应当成技能文件。

## interactive-resource

- `experience_url` 是外部应用入口，不是 SKILL.md，也不是智能体可直接调用的 API。
- `teaching_prompt` 是本站为该应用编写的教学设计指引。根据用户任务适配，不需要机械重复所有步骤。
- 能访问页面不等于能够操作 WebGL 场景。不能观察的结果不得声称已验证；可请用户给出截图、操作记录或使用文字材料。
- 生成同类教材时，先确定学习目标、可调变量、观察证据、简化假设和验收方式，再实现界面。参考应用不自动成为可复制的素材库。

## 联网与离线

本地包内资料可用于选择资源和生成教案。使用下载链接需要联网；制作并运行网页需要相应的文件和代码工具。仅粘贴仓库地址不会自动安装技能。若平台支持技能导入，导入完整 eduskills-hub 文件夹；否则让智能体读取 SKILL.md 和必要的配套文件。
