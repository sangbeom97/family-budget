"use client";

import type { ReactNode } from "react";

type NoticeContentProps = {
  content: string;
  className?: string;
};

const LINK_PATTERN = /(\[[^\]]+\]\((?:https?:\/\/[^\s)]+|\/(?!\/)[^\s)]*)\))/g;

export default function NoticeContent({ content, className = "" }: NoticeContentProps) {
  const parts = content.split(LINK_PATTERN);

  const rendered: ReactNode[] = parts.map((part, index) => {
    const match = part.match(/^\[([^\]]+)\]\(((?:https?:\/\/[^\s)]+|\/(?!\/)[^\s)]*))\)$/);
    if (!match) return part;

    const [, label, href] = match;
    const external = /^https?:\/\//i.test(href);

    return (
      <a
        key={index}
        href={href}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        className="font-semibold text-[#9145c9] underline underline-offset-2 hover:text-[#7f35b7]"
      >
        {label}
      </a>
    );
  });

  return <div className={["whitespace-pre-wrap", "break-words", className].filter(Boolean).join(" ")}>{rendered}</div>;
}
