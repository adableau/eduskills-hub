# EduSkills Hub — Portal

An open, static-first portal for discovering and sharing reusable AI skills for education.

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
