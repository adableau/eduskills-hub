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
The portal currently uses the bundled `data/skills.json` catalogue. To keep the first release simple and reliable, catalogue updates are committed to this repository. A later workflow can generate this JSON index from the separate `education-skills` repository.

## Contributing

欢迎通过 [GitHub Issues](https://github.com/adableau/eduskills-hub/issues/new) 推荐技能或反馈问题。推荐时请附上技能名称、适用场景、原始来源和许可证。分享课堂案例时，请先移除可识别学生身份的信息。
