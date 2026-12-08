import { articles } from "@/app/articles/content";

const SITE_URL = "https://www.jellian.com";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function getArticleBody(article: (typeof articles)[number]): string {
  return [
    article.intro,
    ...article.sections.flatMap((section) => [
      section.heading,
      ...section.paragraphs,
      ...(section.bullets ?? []).map((bullet) => `• ${bullet}`),
      ...(section.note ? [section.note] : []),
    ]),
  ].join("\n\n");
}

export async function GET() {
  const items = articles
    .map(
      (article) => `    <item>
      <title>${escapeXml(article.title)}</title>
      <link>${SITE_URL}/articles/${article.slug}</link>
      <guid isPermaLink="true">${SITE_URL}/articles/${article.slug}</guid>
      <category>${escapeXml(article.category)}</category>
      <description>${escapeXml(getArticleBody(article))}</description>
    </item>`,
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>젤리안 | 부부·모임 가계부 가이드</title>
    <link>${SITE_URL}</link>
    <description>부부와 모임을 위한 생활비 관리, 공동통장, 가계부 작성 가이드를 전합니다.</description>
    <language>ko-KR</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <generator>Jellian</generator>
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
