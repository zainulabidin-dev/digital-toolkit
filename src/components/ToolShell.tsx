import type { PointerEvent, ReactNode } from 'react';

interface Props {
  index: string;
  title: string;
  blurb: string;
  children: ReactNode;
}

/** Glass instrument frame every tool sits in. */
export function ToolShell({ index, title, blurb, children }: Props) {
  // Subtle pointer-driven CSS 3D tilt; inert for touch and reduced-motion.
  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    const el = event.currentTarget;
    el.style.setProperty('--ry', `${(x - 0.5) * 2.4}deg`);
    el.style.setProperty('--rx', `${(0.5 - y) * 1.8}deg`);
    el.style.setProperty('--mx', `${x * 100}%`);
    el.style.setProperty('--my', `${y * 100}%`);
  }
  function resetTilt(event: PointerEvent<HTMLElement>) {
    event.currentTarget.style.setProperty('--rx', '0deg');
    event.currentTarget.style.setProperty('--ry', '0deg');
  }
  return (
    <section
      className="tool"
      aria-labelledby="tool-title"
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
    >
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
