import { useState } from "react";

function isSafeHttpUrl(rawUrl) {
  return /^https?:\/\/\S+$/i.test(rawUrl.trim());
}

function CodeBlock({ language, code }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="my-3 overflow-hidden rounded-xl border border-[var(--border-color)] bg-[var(--surface-bg)]">
      <div className="flex items-center justify-between border-b border-[var(--border-color)] px-3.5 py-2 text-[11px] text-[var(--text-muted)]">
        <span className="font-mono font-medium lowercase">
          {language || "kode"}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="rounded-md px-2 py-0.5 font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--hover-bg)] hover:text-[var(--text-primary)]"
        >
          {copied ? "Tersalin" : "Salin"}
        </button>
      </div>
      <pre className="overflow-x-auto p-3.5 text-[13px] leading-6 text-[var(--text-primary)]">
        <code>{code}</code>
      </pre>
    </div>
  );
}

const INLINE_PATTERN_SOURCE =
  "(`[^`]+`|\\*\\*\\*[^*\\n]+?\\*\\*\\*|\\*\\*[^*\\n]+?\\*\\*|~~[^~\\n]+?~~|\\[[^\\]\\n]+\\]\\([^)\\s]+\\)|\\*(?!\\s)[^*\\n]+?(?<!\\s)\\*)";

function renderInline(text, keyPrefix = "i", depth = 0) {
  if (!text) return null;
  if (depth > 4) return text;
  const parts = [];
  let lastIndex = 0;
  let tokenIndex = 0;

  const pattern = new RegExp(INLINE_PATTERN_SOURCE, "g");
  let match = pattern.exec(text);

  while (match !== null) {
    if (match.index < lastIndex) break;
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `${keyPrefix}-${tokenIndex++}`;

    if (token.startsWith("`") && token.endsWith("`")) {
      parts.push(
        <code
          key={key}
          className="rounded-md border border-[var(--border-color)] bg-[var(--surface-bg)] px-1.5 py-0.5 text-[0.85em] font-medium text-[var(--text-primary)]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith("***") && token.endsWith("***")) {
      parts.push(
        <strong key={key} className="font-semibold text-[var(--text-primary)]">
          <em>{renderInline(token.slice(3, -3), key, depth + 1)}</em>
        </strong>
      );
    } else if (token.startsWith("**") && token.endsWith("**")) {
      parts.push(
        <strong key={key} className="font-semibold text-[var(--text-primary)]">
          {renderInline(token.slice(2, -2), key, depth + 1)}
        </strong>
      );
    } else if (token.startsWith("~~") && token.endsWith("~~")) {
      parts.push(
        <del key={key} className="text-[var(--text-muted)] line-through">
          {renderInline(token.slice(2, -2), key, depth + 1)}
        </del>
      );
    } else if (token.startsWith("[")) {
      const linkMatch = token.match(/^\[([^\]\n]+)\]\(([^)\s]+)\)$/);
      if (linkMatch && isSafeHttpUrl(linkMatch[2])) {
        parts.push(
          <a
            key={key}
            href={linkMatch[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[var(--accent)] underline decoration-blue-600/50 dark:decoration-blue-400/50 underline-offset-2 hover:text-[var(--accent-hover)]"
          >
            {renderInline(linkMatch[1], key, depth + 1)}
          </a>
        );
      } else {
        parts.push(token);
      }
    } else if (token.startsWith("*") && token.endsWith("*")) {
      parts.push(
        <em key={key} className="italic">
          {renderInline(token.slice(1, -1), key, depth + 1)}
        </em>
      );
    } else {
      parts.push(token);
    }

    lastIndex = match.index + token.length;
    if (token.length === 0) break;
    match = pattern.exec(text);
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

function splitTableRow(line) {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function isTableSeparator(line) {
  return /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?$/.test(line.trim());
}

function parseBlocks(markdown) {
  const lines = String(markdown ?? "").replace(/\r\n/g, "\n").split("\n");
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    const fenceMatch = trimmed.match(/^```([\w+-]*)/);
    if (fenceMatch) {
      const language = fenceMatch[1] || "";
      const codeLines = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) {
        i += 1;
      }
      blocks.push({ type: "code", language, code: codeLines.join("\n") });
      continue;
    }

    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      blocks.push({
        type: "heading",
        level: headingMatch[1].length,
        text: headingMatch[2],
      });
      i += 1;
      continue;
    }

    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push({ type: "hr" });
      i += 1;
      continue;
    }

    if (
      line.includes("|") &&
      i + 1 < lines.length &&
      isTableSeparator(lines[i + 1])
    ) {
      const headers = splitTableRow(line);
      const rows = [];
      i += 2;
      while (i < lines.length && lines[i].trim() && lines[i].includes("|")) {
        rows.push(splitTableRow(lines[i]));
        i += 1;
      }
      blocks.push({ type: "table", headers, rows });
      continue;
    }

    if (/^>\s?/.test(trimmed)) {
      const quoteLines = [];
      while (i < lines.length && /^>\s?/.test(lines[i].trim())) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i += 1;
      }
      blocks.push({ type: "blockquote", lines: quoteLines });
      continue;
    }

    if (/^[-*+]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*+]\s+/, ""));
        i += 1;
      }
      blocks.push({ type: "ul", items });
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, ""));
        i += 1;
      }
      blocks.push({ type: "ol", items });
      continue;
    }

    const paraLines = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith("```") &&
      !/^(#{1,4})\s+/.test(lines[i].trim()) &&
      !/^(-{3,}|\*{3,}|_{3,})$/.test(lines[i].trim()) &&
      !/^>\s?/.test(lines[i].trim()) &&
      !/^[-*+]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim())
    ) {
      if (
        lines[i].includes("|") &&
        i + 1 < lines.length &&
        isTableSeparator(lines[i + 1])
      ) {
        break;
      }
      paraLines.push(lines[i]);
      i += 1;
    }

    if (paraLines.length > 0) {
      blocks.push({ type: "paragraph", lines: paraLines });
    } else {
      i += 1;
    }
  }

  return blocks;
}

export default function MarkdownContent({ content }) {
  const blocks = parseBlocks(content);

  return (
    <div className="space-y-3 text-sm leading-7 text-[var(--text-primary)]">
      {blocks.map((block, index) => {
        const key = `b-${index}`;
        const spacingTop = index === 0 ? "mt-0" : "mt-4";

        if (block.type === "code") {
          return (
            <CodeBlock
              key={key}
              language={block.language}
              code={block.code}
            />
          );
        }

        if (block.type === "heading") {
          const contentNodes = renderInline(block.text, key);
          if (block.level === 1) {
            return (
              <h3
                key={key}
                className={`${spacingTop} mb-1.5 font-display text-lg font-bold tracking-tight text-[var(--text-primary)]`}
              >
                {contentNodes}
              </h3>
            );
          }
          if (block.level === 2) {
            return (
              <h4
                key={key}
                className={`${spacingTop} mb-1.5 font-display text-base font-bold tracking-tight text-[var(--text-primary)]`}
              >
                {contentNodes}
              </h4>
            );
          }
          return (
            <h5
              key={key}
              className={`${spacingTop} mb-1 font-display text-[15px] font-bold tracking-tight text-[var(--text-primary)]`}
            >
              {contentNodes}
            </h5>
          );
        }

        if (block.type === "hr") {
          return (
            <hr
              key={key}
              className="my-3.5 border-[var(--border-color)]"
            />
          );
        }

        if (block.type === "blockquote") {
          return (
            <blockquote
              key={key}
              className="my-2.5 border-l-2 border-[var(--accent)] pl-3.5 italic text-[var(--text-secondary)]"
            >
              {block.lines.map((line, lineIdx) => (
                <p key={`${key}-q-${lineIdx}`} className="leading-6">
                  {renderInline(line, `${key}-q-${lineIdx}`)}
                </p>
              ))}
            </blockquote>
          );
        }

        if (block.type === "ul") {
          return (
            <ul
              key={key}
              className="my-2 list-disc space-y-1.5 pl-5 marker:text-[var(--accent)]"
            >
              {block.items.map((item, itemIdx) => (
                <li key={`${key}-li-${itemIdx}`} className="leading-7">
                  {renderInline(item, `${key}-li-${itemIdx}`)}
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === "ol") {
          return (
            <ol
              key={key}
              className="my-2 list-decimal space-y-1.5 pl-5 marker:font-semibold marker:text-[var(--accent)]"
            >
              {block.items.map((item, itemIdx) => (
                <li key={`${key}-ol-${itemIdx}`} className="leading-7">
                  {renderInline(item, `${key}-ol-${itemIdx}`)}
                </li>
              ))}
            </ol>
          );
        }

        if (block.type === "table") {
          return (
            <div
              key={key}
              className="my-3 overflow-x-auto rounded-xl border border-[var(--border-color)]"
            >
              <table className="w-full border-collapse text-left text-xs">
                <thead className="bg-[var(--surface-bg)]">
                  <tr>
                    {block.headers.map((header, colIdx) => (
                      <th
                        key={`${key}-h-${colIdx}`}
                        className="border-b border-[var(--border-color)] px-3.5 py-2 font-semibold text-[var(--text-primary)]"
                      >
                        {renderInline(header, `${key}-h-${colIdx}`)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {block.rows.map((row, rowIdx) => (
                    <tr
                      key={`${key}-r-${rowIdx}`}
                      className="border-b border-[var(--border-color)] last:border-b-0"
                    >
                      {row.map((cell, colIdx) => (
                        <td
                          key={`${key}-c-${rowIdx}-${colIdx}`}
                          className="px-3.5 py-2 text-[var(--text-secondary)]"
                        >
                          {renderInline(cell, `${key}-c-${rowIdx}-${colIdx}`)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        return (
          <p key={key} className="leading-7">
            {block.lines.map((line, lineIdx) => (
              <span key={`${key}-p-${lineIdx}`}>
                {lineIdx > 0 && <br />}
                {renderInline(line, `${key}-p-${lineIdx}`)}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}
