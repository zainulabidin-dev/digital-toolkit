import { Fragment, useMemo, useState, type ReactNode } from 'react';
import { CopyButton } from '../../components/CopyButton';
import { downloadText } from '../../lib/clipboard';
import { SAMPLE_MARKDOWN, parseMarkdown, type Block, type Inline } from './logic';

function renderInline(nodes: Inline[]): ReactNode {
  return nodes.map((node, i) => {
    switch (node.type) {
      case 'text':
        return <Fragment key={i}>{node.value}</Fragment>;
      case 'strong':
        return <strong key={i}>{renderInline(node.children)}</strong>;
      case 'em':
        return <em key={i}>{renderInline(node.children)}</em>;
      case 'code':
        return <code key={i}>{node.value}</code>;
      case 'link':
        return (
          <a key={i} href={node.href} target="_blank" rel="noreferrer noopener">
            {renderInline(node.children)}
          </a>
        );
    }
  });
}

function renderBlock(block: Block, index: number): ReactNode {
  switch (block.type) {
    case 'heading': {
      const Tag = `h${block.level + 2}` as 'h3' | 'h4' | 'h5' | 'h6';
      return <Tag key={index}>{renderInline(block.children)}</Tag>;
    }
    case 'paragraph':
      return <p key={index}>{renderInline(block.children)}</p>;
    case 'list': {
      const Tag = block.ordered ? 'ol' : 'ul';
      return (
        <Tag key={index}>
          {block.items.map((item, i) => (
            <li key={i}>{renderInline(item)}</li>
          ))}
        </Tag>
      );
    }
    case 'blockquote':
      return <blockquote key={index}>{renderInline(block.children)}</blockquote>;
    case 'code':
      return (
        <pre key={index}>
          <code>{block.value}</code>
        </pre>
      );
    case 'hr':
      return <hr key={index} />;
  }
}

export function MarkdownPreview() {
  const [source, setSource] = useState(SAMPLE_MARKDOWN);
  const blocks = useMemo(() => parseMarkdown(source), [source]);

  return (
    <div className="stack">
      <div className="split">
        <label className="field">
          <span className="field__label">Markdown</span>
          <textarea
            className="code-area"
            value={source}
            onChange={(e) => setSource(e.target.value)}
            rows={18}
            spellCheck={false}
            placeholder="# Write Markdown here…"
          />
        </label>
        <div className="field">
          <span className="field__label" id="md-preview-label">Preview</span>
          <article className="markdown-preview" aria-labelledby="md-preview-label">
            {blocks.length ? blocks.map(renderBlock) : <p className="note">Nothing to preview yet.</p>}
          </article>
        </div>
      </div>

      <div className="controls">
        <CopyButton text={source} label="Copy Markdown" disabled={!source} />
        <button
          type="button"
          className="btn btn--small"
          disabled={!source}
          onClick={() => downloadText('document.md', source, 'text/markdown')}
        >
          Download .md
        </button>
        <button type="button" className="btn btn--small" onClick={() => setSource(SAMPLE_MARKDOWN)}>
          Load sample
        </button>
      </div>
      <p className="note">
        Safe by construction: the parser builds a typed tree that React renders as elements, so raw
        HTML is displayed as text and only http(s)/mailto links are kept.
      </p>
    </div>
  );
}
