export interface TextStats {
  characters: number;
  charactersNoSpaces: number;
  words: number;
  sentences: number;
  paragraphs: number;
  lines: number;
  readingMinutes: number;
  speakingMinutes: number;
  averageWordLength: number;
  averageSentenceLength: number;
  longestWord: string;
  uniqueWords: number;
}

const WORDS_PER_MINUTE_READING = 200;
const WORDS_PER_MINUTE_SPEAKING = 130;

export function analyzeText(text: string): TextStats {
  const words = text.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) ?? [];
  const sentences = (text.match(/[^.!?]+[.!?]+/g) ?? []).filter((s) => /[\p{L}\p{N}]/u.test(s)).length;
  const paragraphs = text.split(/\n\s*\n/).filter((p) => p.trim()).length;
  const lines = text === '' ? 0 : text.split('\n').length;
  const longestWord = words.reduce((a, b) => (b.length > a.length ? b : a), '');
  const unique = new Set(words.map((w) => w.toLowerCase()));
  return {
    characters: text.length,
    charactersNoSpaces: text.replace(/\s/g, '').length,
    words: words.length,
    sentences,
    paragraphs,
    lines,
    readingMinutes: words.length / WORDS_PER_MINUTE_READING,
    speakingMinutes: words.length / WORDS_PER_MINUTE_SPEAKING,
    averageWordLength: words.length ? words.join('').length / words.length : 0,
    averageSentenceLength: sentences ? words.length / sentences : 0,
    longestWord,
    uniqueWords: unique.size,
  };
}

export function formatMinutes(minutes: number): string {
  if (minutes <= 0) return '0 sec';
  const totalSeconds = Math.round(minutes * 60);
  if (totalSeconds < 60) return `${totalSeconds} sec`;
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return s ? `${m} min ${s} sec` : `${m} min`;
}
