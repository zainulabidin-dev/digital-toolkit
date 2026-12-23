/**
 * A small, safe Markdown parser.
 *
 * It never produces HTML strings: it returns a typed AST and the React
 * component renders that AST as elements, so raw HTML in the source is
 * shown as text and can never execute. Links are only kept for
 * http(s): and mailto: URLs; anything else renders as plain text.
 */

export type Inline =
  | { type: 'text'; value: string }
  | { type: 'strong'; children: Inline[] }
  | { type: 'em'; children: Inline[] }
  | { type: 'code'; value: string }
  | { type: 'link'; href: string; children: Inline[] };

export type Block =
  | { type: 'heading'; level: 1 | 2 | 3 | 4; children: Inline[] }
  | { type: 'paragraph'; children: Inline[] }
  | { type: 'list'; ordered: boolean; items: Inline[][] }
  | { type: 'blockquote'; children: Inline[] }
  | { type: 'code'; value: string }
  | { type: 'hr' };

const SAFE_HREF = /^(https?:\/\/|mailto:)/i;

export function parseInline(source: string): Inline[] {
  const nodes: Inline[] = [];
  let rest = source;
  const pushText = (value: string) => {
    if (!value) return;
    const last = nodes[nodes.length - 1];
    if (last?.type === 'text') last.value += value;
    else nodes.push({ type: 'text', value });
  };

  while (rest.length > 0) {
    const code = /^`([^`]+)`/.exec(rest);
    if (code) {
      nodes.push({ type: 'code', value: code[1] });
      rest = rest.slice(code[0].length);
      continue;
    }
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)/.exec(rest);
    if (link) {
      if (SAFE_HREF.test(link[2])) {
        nodes.push({ type: 'link', href: link[2], children: parseInline(link[1]) });
      } else {
        pushText(link[1]);
      }
      rest = rest.slice(link[0].length);
      continue;
    }
    const strong = /^\*\*([^*]+)\*\*/.exec(rest) ?? /^__([^_]+)__/.exec(rest);
    if (strong) {
      nodes.push({ type: 'strong', children: parseInline(strong[1]) });
      rest = rest.slice(strong[0].length);
      continue;
    }
    const em = /^\*([^*]+)\*/.exec(rest) ?? /^_([^_]+)_/.exec(rest);
    if (em) {
      nodes.push({ type: 'em', children: parseInline(em[1]) });
      rest = rest.slice(em[0].length);
      continue;
    }
    pushText(rest[0]);
    rest = rest.slice(1);
  }
  return nodes;
}

export function parseMarkdown(source: string): Block[] {
  const blocks: Block[] = [];
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i += 1;
      continue;
    }
    if (/^```/.test(line)) {
      const buffer: string[] = [];
      i += 1;
      while (i < lines.length && !/^```/.test(lines[i])) {
        buffer.push(lines[i]);
        i += 1;
      }
      i += 1; // closing fence (or EOF)
      blocks.push({ type: 'code', value: buffer.join('\n') });
      continue;
    }
    const heading = /^(#{1,4})\s+(.*)$/.exec(line);
    if (heading) {
      blocks.push({
        type: 'heading',
        level: heading[1].length as 1 | 2 | 3 | 4,
        children: parseInline(heading[2].trim()),
      });
      i += 1;
      continue;
    }
    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
      blocks.push({ type: 'hr' });
      i += 1;
      continue;
    }
    if (/^>\s?/.test(line)) {
      const buffer: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        buffer.push(lines[i].replace(/^>\s?/, ''));
        i += 1;
      }
      blocks.push({ type: 'blockquote', children: parseInline(buffer.join(' ')) });
      continue;
    }
    const unordered = /^\s*[-*+]\s+(.*)$/;
    const ordered = /^\s*\d+[.)]\s+(.*)$/;
    if (unordered.test(line) || ordered.test(line)) {
      const isOrdered = ordered.test(line);
      const pattern = isOrdered ? ordered : unordered;
      const items: Inline[][] = [];
      while (i < lines.length) {
        const match = pattern.exec(lines[i]);
        if (!match) break;
        items.push(parseInline(match[1]));
        i += 1;
      }
      blocks.push({ type: 'list', ordered: isOrdered, items });
      continue;
    }
    const buffer = [line.trim()];
    i += 1;
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,4}\s|>\s?|```|\s*[-*+]\s|\s*\d+[.)]\s)/.test(lines[i])
    ) {
      buffer.push(lines[i].trim());
      i += 1;
    }
    blocks.push({ type: 'paragraph', children: parseInline(buffer.join(' ')) });
  }
  return blocks;
}

export const SAMPLE_MARKDOWN = `# Small tools. Serious speed.

Write **Markdown** on the left and watch it *render* on the right.
Raw HTML like <script>alert("x")</script> is shown as text, never run.

## What it supports

- Headings, lists and blockquotes
- \`inline code\` and fenced blocks
- [Safe links](https://example.com) only

> Everything runs in your browser. Nothing is uploaded.

\`\`\`
const toolkit = "digital";
\`\`\`
`;
