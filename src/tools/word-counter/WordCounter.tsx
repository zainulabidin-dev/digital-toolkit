import { useMemo, useState } from 'react';
import { CopyButton } from '../../components/CopyButton';
import { downloadText } from '../../lib/clipboard';
import { analyzeText, formatMinutes } from './logic';

const SAMPLE = `Small tools. Serious speed.

Digital Toolkit keeps everyday utilities in one place, so you never have to hunt for a converter, a formatter or a counter again. Everything runs locally in your browser.`;

export function WordCounter() {
  const [text, setText] = useState(SAMPLE);
  const stats = useMemo(() => analyzeText(text), [text]);

  const cards: { label: string; value: string }[] = [
    { label: 'Words', value: stats.words.toLocaleString() },
    { label: 'Characters', value: stats.characters.toLocaleString() },
    { label: 'Without spaces', value: stats.charactersNoSpaces.toLocaleString() },
    { label: 'Sentences', value: stats.sentences.toLocaleString() },
    { label: 'Paragraphs', value: stats.paragraphs.toLocaleString() },
    { label: 'Unique words', value: stats.uniqueWords.toLocaleString() },
    { label: 'Reading time', value: formatMinutes(stats.readingMinutes) },
    { label: 'Speaking time', value: formatMinutes(stats.speakingMinutes) },
    { label: 'Avg. word', value: stats.words ? `${stats.averageWordLength.toFixed(1)} chars` : '—' },
    { label: 'Avg. sentence', value: stats.sentences ? `${stats.averageSentenceLength.toFixed(1)} words` : '—' },
    { label: 'Longest word', value: stats.longestWord || '—' },
    { label: 'Lines', value: stats.lines.toLocaleString() },
  ];

  const summary = `${stats.words} words · ${stats.characters} characters · ${stats.sentences} sentences · reading time ${formatMinutes(stats.readingMinutes)}`;

  return (
    <div className="stack">
      <label className="field">
        <span className="field__label">Your text</span>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={10}
          placeholder="Type or paste text here — counts update as you type."
        />
      </label>

      <div className="stat-grid" aria-live="polite">
        {cards.map((card) => (
          <div className="stat" key={card.label}>
            <span className="stat__value">{card.value}</span>
            <span className="stat__label">{card.label}</span>
          </div>
        ))}
      </div>

      <div className="controls">
        <CopyButton text={summary} label="Copy summary" disabled={!text} />
        <button type="button" className="btn btn--small" disabled={!text} onClick={() => downloadText('text.txt', text)}>
          Download .txt
        </button>
        <button type="button" className="btn btn--small" onClick={() => setText('')}>Clear</button>
      </div>
      <p className="note">Reading time assumes 200 words per minute; speaking time assumes 130.</p>
    </div>
  );
}
