import { describe, expect, it } from 'vitest';
import { parseInline, parseMarkdown } from '../src/tools/markdown-preview/logic';

describe('parseMarkdown', () => {
  it('parses headings, paragraphs and lists', () => {
    const blocks = parseMarkdown('# Title\n\nHello world.\n\n- one\n- two\n\n1. first\n2. second');
    expect(blocks.map((b) => b.type)).toEqual(['heading', 'paragraph', 'list', 'list']);
    expect(blocks[0]).toMatchObject({ type: 'heading', level: 1 });
    expect(blocks[2]).toMatchObject({ type: 'list', ordered: false });
    expect(blocks[3]).toMatchObject({ type: 'list', ordered: true });
  });

  it('parses fenced code, blockquotes and rules', () => {
    const blocks = parseMarkdown('```\nconst x = 1;\n```\n\n> quoted\n\n---');
    expect(blocks[0]).toEqual({ type: 'code', value: 'const x = 1;' });
    expect(blocks[1].type).toBe('blockquote');
    expect(blocks[2]).toEqual({ type: 'hr' });
  });

  it('never turns raw HTML into markup — it stays text', () => {
    const blocks = parseMarkdown('<script>alert("x")</script>');
    expect(blocks).toEqual([
      { type: 'paragraph', children: [{ type: 'text', value: '<script>alert("x")</script>' }] },
    ]);
  });
});

describe('parseInline', () => {
  it('parses strong, emphasis and inline code', () => {
    expect(parseInline('a **bold** and *em* and `code`')).toEqual([
      { type: 'text', value: 'a ' },
      { type: 'strong', children: [{ type: 'text', value: 'bold' }] },
      { type: 'text', value: ' and ' },
      { type: 'em', children: [{ type: 'text', value: 'em' }] },
      { type: 'text', value: ' and ' },
      { type: 'code', value: 'code' },
    ]);
  });

  it('keeps safe links and drops unsafe ones to plain text', () => {
    expect(parseInline('[site](https://example.com)')[0]).toMatchObject({
      type: 'link',
      href: 'https://example.com',
    });
    const unsafe = parseInline('[click](javascript:alert(1))');
    expect(unsafe.every((n) => n.type === 'text')).toBe(true);
  });
});
