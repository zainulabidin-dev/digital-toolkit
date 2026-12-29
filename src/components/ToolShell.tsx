import type { ReactNode } from 'react';

interface Props {
  index: string;
  title: string;
  blurb: string;
  children: ReactNode;
}

/** Glass instrument frame every tool sits in. */
export function ToolShell({ index, title, blurb, children }: Props) {
  // Deliberately no pointer tilt here: this card holds the tool's form
  // controls, and a moving target hurts typing/clicking accuracy.
  // Tilt/parallax live on non-form surfaces (masthead dial, stat cards, QR).
  return (
    <section className="tool" aria-labelledby="tool-title">
      <span className="tool__ghost" aria-hidden="true">{index}</span>
      <header className="tool__head">
        <span className="tool__index" aria-hidden="true">{index}</span>
        <div>
          <h2 id="tool-title" className="tool__title">{title}</h2>
          <p className="tool__blurb">{blurb}</p>
        </div>
      </header>
      {children}
    </section>
  );
}

export function ErrorNote({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p className="note note--error" role="alert">
      {message}
    </p>
  );
}
