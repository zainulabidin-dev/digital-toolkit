export interface PasswordOptions {
  length: number;
  lowercase: boolean;
  uppercase: boolean;
  digits: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
}

export const DEFAULT_OPTIONS: PasswordOptions = {
  length: 16,
  lowercase: true,
  uppercase: true,
  digits: true,
  symbols: true,
  excludeAmbiguous: false,
};

const SETS = {
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  digits: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.<>?',
} as const;

const AMBIGUOUS = /[Il1O0|`'"]/g;

/** Cryptographically secure integer in [0, max). Rejection sampling avoids modulo bias. */
export function secureIndex(max: number, random: (buf: Uint32Array) => void = (b) => crypto.getRandomValues(b)): number {
  if (max <= 0) throw new Error('max must be positive');
  const limit = Math.floor(0xffffffff / max) * max;
  const buf = new Uint32Array(1);
  let value: number;
  do {
    random(buf);
    value = buf[0];
  } while (value >= limit);
  return value % max;
}

export function activeSets(options: PasswordOptions): string[] {
  const sets: string[] = [];
  (Object.keys(SETS) as (keyof typeof SETS)[]).forEach((key) => {
    if (!options[key]) return;
    const set = options.excludeAmbiguous ? SETS[key].replace(AMBIGUOUS, '') : SETS[key];
    if (set) sets.push(set);
  });
  return sets;
}

export function generatePassword(options: PasswordOptions): string {
  const sets = activeSets(options);
  if (sets.length === 0) throw new Error('Choose at least one character type.');
  const length = Math.max(sets.length, Math.min(128, Math.floor(options.length) || 16));
  const pool = sets.join('');
  const chars: string[] = sets.map((set) => set[secureIndex(set.length)]);
  while (chars.length < length) chars.push(pool[secureIndex(pool.length)]);
  // Fisher–Yates shuffle so guaranteed characters are not always first.
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = secureIndex(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}

export interface Strength {
  bits: number;
  label: 'Weak' | 'Fair' | 'Strong' | 'Excellent';
  score: 0 | 1 | 2 | 3;
}

export function estimateStrength(password: string, options: PasswordOptions): Strength {
  const poolSize = activeSets(options).join('').length || 1;
  const bits = Math.round(password.length * Math.log2(poolSize));
  if (bits < 45) return { bits, label: 'Weak', score: 0 };
  if (bits < 70) return { bits, label: 'Fair', score: 1 };
  if (bits < 100) return { bits, label: 'Strong', score: 2 };
  return { bits, label: 'Excellent', score: 3 };
}
