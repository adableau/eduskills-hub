# EduSkills Hub — Portal

An open, static-first portal for discovering and sharing reusable AI skills for education.


## 把这个仓库交给智能体

这里既是教育资源网站，也是一个可供智能体读取的技能入口。

- 先读 [SKILL.md](SKILL.md)，再按任务读取 [资源索引](references/resource-index.json)。
- [下载完整入口 Skill 包](https://adableau.github.io/eduskills-hub/downloads/skills/eduskills-hub.zip)，包含使用说明、索引、本站原创技能正文和两份制作模板。
- [在网站复制入口提示词](https://adableau.github.io/eduskills-hub/agent.html)，或读取 [纯文本提示词](references/start-prompt.txt)。

你可以直接对智能体说：

> 请读取 https://github.com/adableau/eduskills-hub 的 SKILL.md，根据资源索引，为我制作一节初中物理互动课。先了解我的目标，再选择资源并交付可运行的内容与使用说明。如果无法访问链接，请告诉我需要上传哪些文件。

第三方技能和应用按需获取并遵循各自许可；入口包不包含所有第三方项目。读取链接不等于自动安装技能，制作网页需要智能体具备文件与代码工具。

## Stack
- HTML, CSS and vanilla JavaScript (no build step required)
- JSON catalogue (`data/skills.json`)
- GitHub Pages + GitHub Actions

## Run locally
From this directory, start any static file server, for example:

```bash
python -m http.server 8000
```

Then open http://localhost:8000.

## Deploy to GitHub Pages
The portal is published from the `main` branch of [adableau/eduskills-hub](https://github.com/adableau/eduskills-hub) to [GitHub Pages](https://adableau.github.io/eduskills-hub/). GitHub Actions is the publishing source. The workflow in `.github/workflows/deploy.yml` deploys every push to `main` and can also be started manually.

## Connect the Skills repository
The portal uses the bundled `data/skills.json` catalogue. SkillHub records have `source.platform: "skillhub"`, a version, an introduction, and a link to the public listing. They are reviewed and updated in this repository. The browser loads the local catalogue, and downloads use the official version-pinned SkillHub ZIP endpoint directly, without opening the listing or mirroring packages. The endpoint resolves temporary storage URLs on demand. Availability depends on SkillHub. Each detail provides a download link and a Chinese task prompt for agents that can download archives; uploading ZIPs is the fallback.

## Contributing

欢迎通过 [GitHub Issues](https://github.com/adableau/eduskills-hub/issues/new) 推荐技能或反馈问题。推荐时请附上技能名称、适用场景、原始来源和许可证。分享课堂案例时，请先移除可识别学生身份的信息。

## Pages and package verification

`index.html` contains the catalogue. `collections.html`, `guide.html`, `about.html` and `contribute.html` are independent pages sharing `assets/js/common.js`. Legacy section hashes redirect to these pages.

Run `python scripts/verify_skillhub.py` to fetch each pinned official ZIP, verify its ZIP CRC, required SKILL.md and all listed file paths, and compare file SHA-256 values with the official file-list API. This checks packaging, not execution or compatibility with every agent. The API and ZIP have different generated `_meta.json` content for three records; these metadata-only differences are recorded in `download.metadataDifferences`. All other files must match or verification fails. The script only updates the catalogue after every package succeeds.

## Interactive teaching

`interactive.html` lists four curated teaching resources. Each `interactive-*.html` detail has an editable Chinese teaching prompt, copy controls and original-source attribution. Livebook includes a user-provided demonstration cropped to the teaching content (chat/browser UI removed), with no audio; other sites are embedded only on demand where supported. Designed to Scale blocks embedding and therefore opens in a new tab. Third-party application code and textbooks are not mirrored.

## Maintaining the entry skill

After updating the skill catalogue or interactive detail pages, run `python scripts/build_entry_skill.py` to regenerate `references/resource-index.json` and `downloads/skills/eduskills-hub.zip`. The bundle contains only the explicit file allowlist; application videos and third-party packages are excluded.

## 学习星球与视频路径

`planets.html` 提供领域 → 阶段 → 知识点三层学习入口，支持悬停预览、搜索、列表视图和本地完成标记。数据位于 `data/learning-planets.json`。时长是练习估算，不是视频长度。

`planets.html#skills-making` 是 Skills 制作视频路径：3 个 B 站原视频链接、6 个教育实践节点和可复制的辅学提示词。视频按公开视频简介及作者资料核对，未逐集观看；保留作者与来源，不托管视频。更新数据后运行 `python scripts/build_entry_skill.py`，同步入口技能包。
