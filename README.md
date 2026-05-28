# AI Content Repurpose Workflow

> One piece of content → 6 platform-native versions. AI rewrites for Xiaohongshu (小红书), Douyin (抖音), Bilibili, WeChat (公众号), Weibo, Zhihu — each with the platform's own tone and format.

**🔗 Live demo:** [muzi.studio/tools/content-repurpose](https://muzi.studio/tools/content-repurpose)

---

## Why this exists

Chinese content platforms each have their own voice — Xiaohongshu wants emoji-heavy lifestyle tone, Zhihu wants long-form analytical, Douyin wants punchy hooks. Manually rewriting one article for 6 platforms takes hours.

This tool takes one source piece and generates 6 platform-tailored versions in one shot.

## Features

- 📝 **6 Chinese platforms** — Xiaohongshu / Douyin / Bilibili / WeChat / Weibo / Zhihu
- 🎯 **Platform-native tone** — each rewrite matches the platform's style + length conventions
- 🌐 Bilingual UI (EN + ZH)
- 📋 One-click copy per platform

## ⚠️ Backend required

This is the **frontend code**. The actual rewriting calls a backend endpoint (`/api/repurpose`) that talks to an LLM. To run this yourself you need to:

1. Copy [`src/page.tsx`](src/page.tsx) + [`src/repurpose.tsx`](src/repurpose.tsx) to `app/[locale]/tools/content-repurpose/`
2. **Implement your own `/api/repurpose` route** that takes `{ content, platform }` and returns the rewritten text from your LLM of choice (OpenAI / Claude / DeepSeek / etc.)
3. Replace muzi.studio-internal imports (`@/lib/json-ld`, `@/lib/analytics`, `@/i18n/navigation`, `next-intl`, `<NextStep>`, `<LeadCapture>`)

The prompt engineering for each platform's tone lives in the backend (not included — that's the muzi.studio secret sauce), but the frontend shows you the full UX pattern.

## License

MIT — see [LICENSE](LICENSE). Frontend code is yours to reuse.

## About

Built by [Muzi](https://muzi.studio). Other open-source tools:

- [Claude Code Cost Estimator](https://github.com/Muzili919/claude-code-cost-estimator)
- [AI API Calculator](https://github.com/Muzili919/ai-api-calculator)
- [Chinese AI Model Pricing](https://github.com/Muzili919/ai-model-compare)

[muzi.studio](https://muzi.studio) · [X @MUZILI28919](https://x.com/MUZILI28919) · [GitHub @Muzili919](https://github.com/Muzili919)
