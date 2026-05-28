"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { track } from "@/lib/analytics";
import { NextStep } from "@/app/[locale]/_components/NextStep";
import { LeadCapture } from "@/app/[locale]/_components/LeadCapture";

// ── Platform configs ────────────────────────────────────────────────────

interface PlatformDef {
  id: string;
  zh: string;
  en: string;
  icon: string;
  color: string;
  desc: { zh: string; en: string };
}

const ZH_PLATFORMS: PlatformDef[] = [
  { id: "xiaohongshu", zh: "小红书", en: "Xiaohongshu", icon: "📕", color: "#ff2442", desc: { zh: "种草笔记 + emoji", en: "Lifestyle post + emoji" } },
  { id: "douyin", zh: "抖音", en: "Douyin/TikTok", icon: "🎵", color: "#161823", desc: { zh: "短视频口播脚本", en: "Short video script" } },
  { id: "bilibili", zh: "B站", en: "Bilibili", icon: "📺", color: "#00a1d6", desc: { zh: "深度内容", en: "Deep content" } },
  { id: "wechat", zh: "公众号", en: "WeChat OA", icon: "💬", color: "#07c160", desc: { zh: "深度文章", en: "Long-form article" } },
  { id: "weibo", zh: "微博", en: "Weibo", icon: "🔥", color: "#ff8200", desc: { zh: "140字热搜体", en: "140-char hot take" } },
  { id: "zhihu", zh: "知乎", en: "Zhihu", icon: "💡", color: "#0066ff", desc: { zh: "专业问答", en: "Professional Q&A" } },
];

const EN_PLATFORMS: PlatformDef[] = [
  { id: "instagram", zh: "Instagram", en: "Instagram", icon: "📸", color: "#e4405f", desc: { zh: "图文种草", en: "Caption + hashtags" } },
  { id: "tiktok", zh: "TikTok", en: "TikTok", icon: "🎵", color: "#161823", desc: { zh: "短视频脚本", en: "Short video script" } },
  { id: "youtube", zh: "YouTube", en: "YouTube", icon: "📺", color: "#ff0000", desc: { zh: "视频脚本", en: "Video script/description" } },
  { id: "linkedin", zh: "LinkedIn", en: "LinkedIn", icon: "💼", color: "#0a66c2", desc: { zh: "职场深度文", en: "Professional article" } },
  { id: "twitter", zh: "Twitter/X", en: "Twitter/X", icon: "🐦", color: "#1d9bf0", desc: { zh: "280字推文", en: "280-char tweet" } },
  { id: "reddit", zh: "Reddit", en: "Reddit", icon: "🤖", color: "#ff4500", desc: { zh: "社区讨论帖", en: "Community discussion" } },
];

// ── Component ───────────────────────────────────────────────────────────

interface PlatformResult {
  content: string;
  reason: string;
}

export default function RepurposeTool() {
  const locale = useLocale();
  const isZh = locale === "zh";
  const platforms = isZh ? ZH_PLATFORMS : EN_PLATFORMS;

  const [content, setContent] = useState("");
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(
    platforms.map((p) => p.id)
  );
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Record<string, PlatformResult> | null>(null);
  const [error, setError] = useState("");
  const [copiedPlatform, setCopiedPlatform] = useState("");
  const [showShareCard, setShowShareCard] = useState(false);
  const [copiedAll, setCopiedAll] = useState(false);

  function togglePlatform(id: string) {
    setSelectedPlatforms((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  }

  async function handleGenerate() {
    if (content.trim().length < 10) return;
    if (selectedPlatforms.length === 0) return;

    setLoading(true);
    setError("");
    setResults(null);

    track("repurpose_generate", { platforms: selectedPlatforms.join(","), locale });

    try {
      const res = await fetch("/api/repurpose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, platforms: selectedPlatforms, locale }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Generation failed");
        return;
      }
      setResults(data.results);
      track("repurpose_success", { platforms: selectedPlatforms.join(","), locale });
    } catch {
      setError(isZh ? "网络错误，请重试" : "Network error, please try again");
    } finally {
      setLoading(false);
    }
  }

  async function copyToClipboard(text: string, platformId: string) {
    await navigator.clipboard.writeText(text);
    setCopiedPlatform(platformId);
    setTimeout(() => setCopiedPlatform(""), 2000);
    track("repurpose_copy", { platform: platformId });
  }

  async function copyAll() {
    if (!results) return;
    const allText = selectedPlatforms
      .map((pId) => {
        const p = platforms.find((x) => x.id === pId);
        const r = results[pId];
        if (!p || !r?.content) return "";
        return `【${isZh ? p.zh : p.en}】\n${r.content}`;
      })
      .filter(Boolean)
      .join("\n\n---\n\n");
    await navigator.clipboard.writeText(allText);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
    track("repurpose_copy_all");
  }

  return (
    <div className="min-h-screen bg-bg text-text">
      {/* nav */}
      <nav className="border-b border-border/80 px-6 py-3.5">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-sm text-muted hover:text-text transition">
            &larr; muzi.studio
          </Link>
          <span className="text-[10px] font-mono text-muted tracking-wider">
            CONTENT · 2026
          </span>
        </div>
      </nav>

      {/* hero */}
      <header className="max-w-5xl mx-auto px-6 pt-16 pb-6">
        <h1 className="text-3xl md:text-5xl font-semibold tracking-tight">
          {isZh ? "一鱼多吃内容工作流" : "Content Repurpose Workflow"}
        </h1>
        <p className="mt-4 text-muted max-w-xl leading-relaxed">
          {isZh
            ? "粘贴一段内容，一键生成小红书、抖音、B站、公众号、微博、知乎六个平台版本。AI 只改写不编造。"
            : "Paste content, instantly get 6 platform-specific versions. AI rewrites without fabricating."}
        </p>
      </header>

      <main className="max-w-5xl mx-auto px-6 pb-24">
        {/* input area */}
        <div className="mb-6">
          <label className="text-xs text-muted mb-2 block">
            {isZh ? "粘贴你的原始内容" : "Paste your original content"}
            <span className="text-text-mute ml-2">({isZh ? "至少 10 个字" : "Min 10 characters"})</span>
          </label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={
              isZh
                ? "粘贴你的原始内容…\n\n比如：一段产品介绍、探店体验、知识分享、新闻观点等任何文字。\nAI 会自动判断内容类型，你不需要选。"
                : "Paste your content here…\n\nProduct review, experience sharing, tutorial, news commentary — anything.\nAI auto-detects the type, no need to pick."
            }
            rows={6}
            className="w-full px-4 py-3 rounded-xl bg-surface-2 border border-border-strong text-text text-sm leading-relaxed resize-y focus:outline-none focus:border-accent/60 transition placeholder:text-text-mute"
          />
          <div className="text-right mt-1">
            <span className="text-[10px] text-text-mute font-mono">{content.length}</span>
          </div>
        </div>

        {/* platform selection */}
        <div className="mb-8">
          <button
            onClick={() => {
              if (selectedPlatforms.length === platforms.length) {
                setSelectedPlatforms([]);
              } else {
                setSelectedPlatforms(platforms.map((p) => p.id));
              }
            }}
            className="text-xs text-muted mb-3 flex items-center gap-2 hover:text-accent transition cursor-pointer"
          >
            {isZh ? "目标平台" : "Target Platforms"}
            <span className="text-accent/60">
              {selectedPlatforms.length === platforms.length
                ? (isZh ? "（全部）" : "(All)")
                : `${selectedPlatforms.length}/${platforms.length}`}
            </span>
            <span className="text-[10px] text-text-mute">
              {isZh ? "点击切换全选/全不选" : "Click to toggle all"}
            </span>
          </button>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
            {platforms.map((p) => {
              const active = selectedPlatforms.includes(p.id);
              return (
                <button
                  key={p.id}
                  onClick={() => togglePlatform(p.id)}
                  className={`px-3 py-3 rounded-xl text-center transition cursor-pointer border ${
                    active
                      ? "border-accent/30 bg-accent/5"
                      : "border-border bg-surface hover:border-border-strong"
                  }`}
                >
                  <div className="text-xl mb-1">{p.icon}</div>
                  <div className={`text-xs font-medium ${active ? "text-text" : "text-muted"}`}>
                    {isZh ? p.zh : p.en}
                  </div>
                  {active && (
                    <div className="mt-1.5 w-4 h-4 rounded-full bg-accent mx-auto flex items-center justify-center">
                      <span className="text-[8px] text-black font-bold">✓</span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* generate button */}
        <div className="flex justify-center mb-10">
          <button
            onClick={handleGenerate}
            disabled={loading || content.trim().length < 10 || selectedPlatforms.length === 0}
            className={`px-8 py-3 rounded-xl text-sm font-medium transition cursor-pointer ${
              loading || content.trim().length < 10 || selectedPlatforms.length === 0
                ? "bg-border text-text-mute cursor-not-allowed"
                : "bg-accent text-black hover:bg-accent-glow"
            }`}
          >
            {loading
              ? (isZh ? "AI 生成中（15-30秒）…" : "AI generating (15-30s)…")
              : (isZh
                  ? `一键生成 ${selectedPlatforms.length} 个平台版本`
                  : `Generate ${selectedPlatforms.length} platform versions`)}
          </button>
        </div>

        {/* loading state */}
        {loading && (
          <div className="mb-8 p-6 rounded-xl bg-surface border border-border text-center">
            <div className="flex justify-center gap-3 mb-3">
              {selectedPlatforms.map((pId) => {
                const p = platforms.find((x) => x.id === pId);
                return p ? (
                  <span key={pId} className="text-2xl animate-bounce" style={{ animationDelay: `${platforms.indexOf(p) * 0.1}s` }}>
                    {p.icon}
                  </span>
                ) : null;
              })}
            </div>
            <p className="text-sm text-muted">
              {isZh ? "AI 正在改写内容，只改写不编造…" : "AI is rewriting — no fabrication, just adaptation…"}
            </p>
            <div className="mt-3 h-1 bg-border rounded-full overflow-hidden max-w-xs mx-auto">
              <div className="h-full bg-accent/60 rounded-full animate-pulse" style={{ width: "60%" }} />
            </div>
          </div>
        )}

        {/* error */}
        {error && (
          <div className="mb-8 p-4 rounded-xl bg-red-400/10 border border-red-400/20 text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* results */}
        {results && !loading && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">
                {isZh ? "生成结果" : "Results"}
              </h2>
              <span className="text-[10px] text-text-mute">
                {isZh ? "AI 只改写不编造，发布前建议人工审核" : "AI rewrites without fabrication. Review before posting."}
              </span>
            </div>

            {selectedPlatforms.map((pId) => {
              const p = platforms.find((x) => x.id === pId);
              const r = results[pId];
              if (!p || !r?.content) return null;

              return (
                <div
                  key={pId}
                  className="rounded-xl overflow-hidden border border-border hover:border-border-strong transition"
                >
                  <div
                    className="px-5 py-3 flex items-center justify-between"
                    style={{ background: `linear-gradient(135deg, ${p.color}15 0%, transparent 100%)` }}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{p.icon}</span>
                      <span className="font-medium text-sm">{isZh ? p.zh : p.en}</span>
                    </div>
                    <button
                      onClick={() => copyToClipboard(r.content, pId)}
                      className={`px-3 py-1 rounded-lg text-xs transition cursor-pointer ${
                        copiedPlatform === pId
                          ? "bg-green-400/15 text-green-400 border border-green-400/30"
                          : "bg-border text-muted hover:text-accent border border-transparent"
                      }`}
                    >
                      {copiedPlatform === pId
                        ? (isZh ? "已复制 ✓" : "Copied ✓")
                        : (isZh ? "复制" : "Copy")}
                    </button>
                  </div>

                  <div className="px-5 py-4 bg-surface">
                    <div className="text-sm text-text leading-relaxed whitespace-pre-wrap">
                      {r.content}
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      {r.reason && (
                        <span className="text-[10px] text-accent/40 italic">
                          {isZh ? "适配策略：" : "Adaptation: "}{r.reason}
                        </span>
                      )}
                      <span className="text-[10px] text-text-mute font-mono ml-auto shrink-0">
                        {r.content.length} {isZh ? "字" : "chars"}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* fidelity note */}
            <div className="p-3 rounded-lg bg-accent/5 border border-accent/10 text-center">
              <span className="text-[10px] text-accent/60">
                {isZh
                  ? "所有版本仅基于你粘贴的原始内容改写，AI 未添加额外信息。建议发布前检查一遍。"
                  : "All versions are based solely on your input. AI did not add extra info. Review before posting."}
              </span>
            </div>

            {/* action buttons */}
            <div className="mt-6 flex flex-wrap gap-3 justify-center">
              <button
                onClick={copyAll}
                className={`px-5 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                  copiedAll
                    ? "bg-green-400/15 text-green-400 border border-green-400/30"
                    : "bg-accent/10 text-accent border border-accent/30 hover:bg-accent/15"
                }`}
              >
                {copiedAll
                  ? (isZh ? "已复制全部 ✓" : "All copied ✓")
                  : (isZh ? "复制全部内容" : "Copy all")}
              </button>
              <button
                onClick={() => {
                  setShowShareCard(!showShareCard);
                  if (!showShareCard) track("repurpose_share_card");
                }}
                className="px-5 py-2.5 rounded-xl text-sm font-medium bg-surface-2 text-muted border border-border-strong hover:text-accent hover:border-accent/30 transition cursor-pointer"
              >
                {showShareCard
                  ? (isZh ? "收起分享卡" : "Hide share card")
                  : (isZh ? "生成分享卡片" : "Share card")}
              </button>
            </div>

            {/* shareable report card */}
            {showShareCard && (
              <div className="mt-4">
                <div
                  id="repurpose-share-card"
                  className="rounded-2xl p-6 md:p-8 border border-accent/20"
                  style={{
                    background: "linear-gradient(145deg, rgba(251,191,36,0.06) 0%, rgba(10,10,11,1) 40%, rgba(96,99,241,0.04) 100%)"
                  }}
                >
                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <div className="text-lg font-semibold">
                        {isZh ? "一鱼多吃" : "Content Repurpose"}
                      </div>
                      <div className="text-[10px] text-muted font-mono mt-0.5">
                        {selectedPlatforms.length} {isZh ? "个平台" : "platforms"} · AI {isZh ? "生成 · 只改写不编造" : "generated · no fabrication"}
                      </div>
                    </div>
                    <div className="flex gap-1.5">
                      {selectedPlatforms.map((pId) => {
                        const p = platforms.find((x) => x.id === pId);
                        return p ? (
                          <span key={pId} className="w-7 h-7 rounded-lg flex items-center justify-center text-sm" style={{ backgroundColor: `${p.color}15` }}>
                            {p.icon}
                          </span>
                        ) : null;
                      })}
                    </div>
                  </div>

                  <div className="space-y-3">
                    {selectedPlatforms.map((pId) => {
                      const p = platforms.find((x) => x.id === pId);
                      const r = results[pId];
                      if (!p || !r?.content) return null;
                      const preview = r.content.length > 80 ? r.content.slice(0, 80) + "…" : r.content;
                      return (
                        <div key={pId} className="flex items-start gap-3 p-3 rounded-lg bg-surface/60">
                          <span className="text-base mt-0.5 shrink-0">{p.icon}</span>
                          <div className="flex-1 min-w-0">
                            <div className="text-[10px] font-medium" style={{ color: p.color }}>{isZh ? p.zh : p.en}</div>
                            <div className="text-[11px] text-muted mt-0.5 line-clamp-2">{preview}</div>
                          </div>
                          <span className="text-[10px] text-text-mute font-mono shrink-0">{r.content.length}{isZh ? "字" : "ch"}</span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-5 pt-3 border-t border-border flex items-center justify-between">
                    <span className="text-[10px] text-muted">
                      muzi.studio/tools/content-repurpose
                    </span>
                    <span className="text-[10px] text-accent font-medium">
                      {isZh ? "免费 · 免登录 · AI 驱动" : "Free · No login · AI powered"}
                    </span>
                  </div>
                </div>

                <p className="mt-2 text-center text-[10px] text-muted">
                  {isZh ? "截图分享到朋友圈 / 微信群 / 抖音" : "Screenshot to share on social media"}
                </p>
              </div>
            )}
          </div>
        )}

        {/* how it works */}
        <div className="mt-16">
          <h2 className="text-lg font-semibold mb-4">
            {isZh ? "怎么用" : "How it works"}
          </h2>
          <div className="grid md:grid-cols-3 gap-4">
            {(isZh
              ? [
                  { step: "1", text: "粘贴原始内容" },
                  { step: "2", text: "AI 自动判断类型" },
                  { step: "3", text: "一键生成，复制发布" },
                ]
              : [
                  { step: "1", text: "Paste your content" },
                  { step: "2", text: "AI detects the type" },
                  { step: "3", text: "Generate & publish" },
                ]
            ).map((s) => (
              <div key={s.step} className="p-4 rounded-xl bg-surface border border-border">
                <div className="text-2xl font-bold text-accent/30 font-mono">{s.step}</div>
                <div className="text-sm mt-1">{s.text}</div>
              </div>
            ))}
          </div>
        </div>

        {/* who uses this */}
        <div className="mt-10">
          <h2 className="text-lg font-semibold mb-4">
            {isZh ? "谁在用" : "Who uses this"}
          </h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
            {(isZh
              ? [
                  { emoji: "🎬", title: "探店达人", desc: "一条视频改写成小红书笔记+抖音脚本+公众号长文" },
                  { emoji: "🛍️", title: "电商卖家", desc: "产品描述一键适配淘宝/抖音/小红书" },
                  { emoji: "✍️", title: "自媒体人", desc: "一篇深度文拆成6个平台版本" },
                  { emoji: "🚀", title: "创业者", desc: "快速铺开全网营销内容" },
                  { emoji: "📸", title: "摄影师", desc: "作品介绍一键多平台分发" },
                  { emoji: "🏪", title: "线下小店", desc: "不会写文案也能做好社媒" },
                ]
              : [
                  { emoji: "🎬", title: "Content Creators", desc: "One video → Instagram caption + TikTok script + YouTube description" },
                  { emoji: "🛍️", title: "E-commerce Sellers", desc: "Product descriptions adapted for every platform" },
                  { emoji: "✍️", title: "Bloggers & Writers", desc: "One article → 6 platform versions instantly" },
                  { emoji: "🚀", title: "Startup Founders", desc: "Rapid multi-platform content distribution" },
                  { emoji: "📸", title: "Freelancers", desc: "Portfolio descriptions for every social channel" },
                  { emoji: "🏪", title: "Small Businesses", desc: "Social media content without hiring a copywriter" },
                ]
            ).map((u) => (
              <div key={u.emoji} className="p-4 rounded-xl bg-surface border border-border">
                <div className="text-xl mb-2">{u.emoji}</div>
                <div className="text-sm font-medium">{u.title}</div>
                <div className="text-[10px] text-muted mt-1">{u.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* disclaimer */}
        <div className="mt-10 p-4 rounded-xl bg-surface border border-border">
          <p className="text-[10px] text-muted/60 leading-relaxed">
            {isZh
              ? "AI 只基于你输入的原始内容改写，不添加额外信息。生成内容仅供参考，建议发布前人工审核微调。"
              : "AI rewrites based solely on your input without adding extra info. Review before publishing."}
          </p>
        </div>

        <NextStep
          kind="service"
          eyebrow={isZh ? "内容发了？" : "Content shipped?"}
          title={isZh ? "需要内容自动化工具？" : "Need a content automation tool?"}
          description={isZh
            ? "从一鱼多吃到全自动发布管线，我帮创作者搭内容工作流。$800 起，3 天交付，源码归你。"
            : "From repurposing to auto-publishing pipelines, I build content workflows for creators. From $800, 3-day delivery, source code yours."
          }
          ctaText={isZh ? "聊聊你的项目" : "Talk about your project"}
          ctaUrl="/?utm_source=muzi.studio&utm_medium=tool_funnel&utm_campaign=content_repurpose#booking"
        />

        <LeadCapture
          source="content-repurpose"
          title={isZh ? "想要批量版本？" : "Want the batch version?"}
          subtitle="We'll notify you when batch mode launches."
          ctaText={isZh ? "通知我批量版上线" : "Notify me on batch launch"}
          accent="#7DBF93"
        />

        {/* footer */}
        <div className="mt-16 text-center text-xs text-muted">
          <p>
            Built by <a href="https://muzi.studio" className="text-accent hover:underline">muzi.studio</a>
          </p>
        </div>
      </main>
    </div>
  );
}
