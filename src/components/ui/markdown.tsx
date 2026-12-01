"use client";

import Markdown, { type Components } from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import "katex/dist/katex.min.css";

/**
 * Renders Markdown written by the learner or the tutor: GitHub-style tables
 * and task lists, plus formulas between $…$ (inline) or $$…$$ (block),
 * typeset with KaTeX. Raw HTML in the text is not rendered (react-markdown
 * default), and unsafe link protocols are dropped by its URL sanitiser.
 */
const components: Components = {
  p: ({ children }) => <p className="my-2 first:mt-0 last:mb-0">{children}</p>,
  ul: ({ children, className }) => (
    <ul className={className?.includes("contains-task-list") ? "my-2 space-y-1 pl-1" : "my-2 list-disc space-y-1 pl-5"}>{children}</ul>
  ),
  ol: ({ children }) => <ol className="my-2 list-decimal space-y-1 pl-5">{children}</ol>,
  h1: ({ children }) => <p className="mb-1 mt-3 font-semibold text-fg">{children}</p>,
  h2: ({ children }) => <p className="mb-1 mt-3 font-semibold text-fg">{children}</p>,
  h3: ({ children }) => <p className="mb-1 mt-3 font-semibold text-fg">{children}</p>,
  h4: ({ children }) => <p className="mb-1 mt-3 font-semibold text-fg">{children}</p>,
  strong: ({ children }) => <strong className="font-semibold text-fg">{children}</strong>,
  a: ({ children, href }) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-accent underline underline-offset-2">
      {children}
    </a>
  ),
  blockquote: ({ children }) => <blockquote className="my-2 border-l-2 border-line-strong pl-3 text-muted">{children}</blockquote>,
  pre: ({ children }) => <pre className="my-2 overflow-x-auto rounded-md border border-line bg-sunken p-3 font-mono text-xs leading-relaxed">{children}</pre>,
  code: ({ children, className }) =>
    className ? <code className={className}>{children}</code> : <code className="rounded-sm bg-sunken px-1 py-0.5 font-mono text-[0.85em]">{children}</code>,
  table: ({ children }) => (
    <div className="my-2 overflow-x-auto">
      <table className="w-full border-collapse text-xs">{children}</table>
    </div>
  ),
  th: ({ children }) => <th className="border border-line bg-raised px-2 py-1 text-left font-medium">{children}</th>,
  td: ({ children }) => <td className="border border-line px-2 py-1">{children}</td>,
  hr: () => <hr className="my-3 border-line" />,
};

const remarkPlugins = [remarkGfm, remarkMath];
// throwOnError false: a typo in a formula shows the source in red instead of breaking the page.
const rehypePlugins: [typeof rehypeKatex, { throwOnError: boolean; strict: false }][] = [[rehypeKatex, { throwOnError: false, strict: false }]];

export function MarkdownView({ text, className }: { text: string; className?: string }) {
  return (
    <div className={className}>
      <Markdown remarkPlugins={remarkPlugins} rehypePlugins={rehypePlugins} components={components}>
        {text}
      </Markdown>
    </div>
  );
}
