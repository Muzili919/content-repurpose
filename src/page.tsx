import type { Metadata } from "next";
import RepurposeTool from "./repurpose";
import { JsonLd } from "@/lib/json-ld";
import { toolSchema } from "@/lib/schema";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isZh = locale === "zh";
  return {
    title: isZh
      ? "AI 一鱼多吃内容工作流 | muzi.studio"
      : "AI Content Repurpose Workflow | muzi.studio",
    description: isZh
      ? "一段内容，一键生成小红书、抖音、B站、公众号、微博、知乎六个平台版本。免费，无需登录。"
      : "One piece of content → 6 platform versions. AI rewrites for Xiaohongshu, Douyin, Bilibili, WeChat, Weibo, Zhihu instantly. Free, no login.",
    openGraph: {
      title: isZh
        ? "AI 一鱼多吃内容工作流"
        : "AI Content Repurpose Workflow",
      description: isZh
        ? "一段内容生成六个平台版本，免费。"
        : "One input, six platform-specific outputs. Free.",
      type: "website",
      images: [
        `https://muzi.studio/api/og?title=${encodeURIComponent(isZh ? "AI一鱼多吃内容工作流" : "AI Content Repurpose")}&desc=${encodeURIComponent(isZh ? "一段内容生成六个平台版本" : "One input, six platform-specific outputs")}&accent=%237DBF93`,
      ],
    },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const isZh = locale === "zh";
  return (
    <>
      <JsonLd
        data={toolSchema({
          slug: "content-repurpose",
          name: isZh ? "AI 一鱼多吃内容工作流" : "AI Content Repurpose Workflow",
          description: isZh
            ? "一段内容一键生成六个平台版本"
            : "One input, six platform-specific outputs",
          locale,
        })}
      />
      <RepurposeTool />
    </>
  );
}
