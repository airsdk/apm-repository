import React, { useId } from "react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import CopyButton from "./CopyButton";
import styles from "./MarkdownRenderer.module.css";

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[`*_~[\]()]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function extractText(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractText).join("");
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return extractText(node.props.children);
  }
  return "";
}

function CodeBlock({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  const id = useId();
  const match = /language-([\w-]+)/.exec(className || "");
  const lang = match ? match[1] : "";
  const codeText = String(children ?? "").replace(/\n$/, "");

  return (
    <div className={styles.codeBlock}>
      <div className={styles.codeHeader}>
        <span className={styles.codeLang}>{lang || "code"}</span>
        <CopyButton
          targetId={id}
          label={lang ? `Copy ${lang} code` : "Copy code snippet"}
        />
      </div>
      <pre className={styles.codePre} tabIndex={0}>
        <code id={id} className={className}>
          {codeText}
        </code>
      </pre>
    </div>
  );
}

interface MarkdownRendererProps {
  content: string;
  className?: string;
  skipFirstH1?: boolean;
}

export default function MarkdownRenderer({
  content,
  className = "",
  skipFirstH1 = false,
}: MarkdownRendererProps) {
  let seenFirstH1 = false;
  const slugCounts = new Map<string, number>();

  const uniqueSlug = (raw: string) => {
    const base = slugifyHeading(raw) || "section";
    const count = slugCounts.get(base) ?? 0;
    slugCounts.set(base, count + 1);
    return count === 0 ? base : `${base}-${count}`;
  };

  return (
    <div className={`prose ${styles.markdown} ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1({ children }) {
            if (skipFirstH1 && !seenFirstH1) {
              seenFirstH1 = true;
              return null;
            }
            seenFirstH1 = true;
            const id = uniqueSlug(extractText(children));
            return <h1 id={id}>{children}</h1>;
          },
          h2({ children }) {
            const id = uniqueSlug(extractText(children));
            return (
              <h2 id={id} className={styles.anchorHeading}>
                <span>{children}</span>
                <a
                  href={`#${id}`}
                  className={styles.anchorLink}
                  aria-label={`Link to ${extractText(children)}`}
                >
                  #
                </a>
              </h2>
            );
          },
          h3({ children }) {
            const id = uniqueSlug(extractText(children));
            return (
              <h3 id={id} className={styles.anchorHeading}>
                <span>{children}</span>
                <a
                  href={`#${id}`}
                  className={styles.anchorLink}
                  aria-label={`Link to ${extractText(children)}`}
                >
                  #
                </a>
              </h3>
            );
          },
          h4({ children }) {
            const id = uniqueSlug(extractText(children));
            return <h4 id={id}>{children}</h4>;
          },
          pre({ children }) {
            const child = React.Children.toArray(children)[0];
            if (
              React.isValidElement<{
                className?: string;
                children?: React.ReactNode;
              }>(child)
            ) {
              return (
                <CodeBlock className={child.props.className}>
                  {child.props.children}
                </CodeBlock>
              );
            }
            return <pre className={styles.codePre}>{children}</pre>;
          },
          table({ children }) {
            return (
              <div className="proseTableWrap">
                <table>{children}</table>
              </div>
            );
          },
          a({ href, children }) {
            if (!href) return <>{children}</>;
            if (href.startsWith("/") || href.startsWith("#")) {
              return <Link href={href}>{children}</Link>;
            }
            return (
              <a href={href} target="_blank" rel="noopener noreferrer">
                {children}
              </a>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
