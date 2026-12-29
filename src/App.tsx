import { useEffect, useMemo, useState, type PointerEvent } from 'react';
import { ToolShell } from './components/ToolShell';
import { useHashRoute } from './hooks/useHashRoute';
import { TOOLS } from './tools/registry';
import { applyToolSeo } from './lib/seo';

export default function App() {
  const [route, navigate] = useHashRoute(TOOLS[0].id);
  const [query, setQuery] = useState('');
  const active = TOOLS.find((t) => t.id === route) ?? TOOLS[0];
  const ActiveTool = active.component;

  useEffect(() => {
    applyToolSeo(active);
  }, [active]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return TOOLS;
    return TOOLS.filter((t) => `${t.title} ${t.blurb} ${t.keywords}`.toLowerCase().includes(q));
  }, [query]);

  // Masthead parallax: pointer position feeds CSS vars for the orbit dial.
  function handleMastheadPointer(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    event.currentTarget.style.setProperty('--px', x.toFixed(3));
    event.currentTarget.style.setProperty('--py', y.toFixed(3));
  }

  return (
    <div className="page">
      <a className="skip-link" href="#tool-title">Skip to tool</a>

      <header className="masthead" onPointerMove={handleMastheadPointer}>
        <div className="masthead__copy">
          <div className="masthead__rule" aria-hidden="true">
            <span>EST. 2026</span>
            <span>ALL TOOLS RUN IN YOUR BROWSER</span>
            <span>NO SIGN-UP · NO UPLOADS</span>
          </div>
          <h1 className="masthead__title">
            Digital <span className="masthead__title-accent">Toolkit</span>
          </h1>
          <p className="masthead__tagline">Small tools. Serious speed.</p>
          <p className="masthead__note">
            Eight precision utilities on one bench — format, generate, convert and verify
            without your text, passwords or files ever leaving this tab.
          </p>
        </div>
        <div className="masthead__stage" aria-hidden="true">
          <div className="dial">
            <div className="dial__ring" />
            <div className="dial__ring dial__ring--inner" />
            <span className="dial__chip">{'{ }'}</span>
            <span className="dial__chip">A*</span>
            <span className="dial__chip">QR</span>
            <span className="dial__chip">kg</span>
            <span className="dial__chip">Aa</span>
            <span className="dial__chip">#</span>
            <div className="dial__core">
              08<small>TOOLS · LOCAL</small>
            </div>
          </div>
        </div>
      </header>

      <div className="layout">
        <nav className="index" aria-label="Tools">
          <label className="field">
            <span className="field__label">Find a tool</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tools…"
            />
          </label>
          <ul className="index__list">
            {visible.map((tool) => (
              <li key={tool.id}>
                <button
                  type="button"
                  className={`index__item ${tool.id === active.id ? 'is-active' : ''}`}
                  aria-current={tool.id === active.id ? 'page' : undefined}
                  onClick={() => navigate(tool.id)}
                >
                  <span className="index__num">{tool.index}</span>
                  <span className="index__name">{tool.title}</span>
                </button>
              </li>
            ))}
          </ul>
          {visible.length === 0 && <p className="note">No tool matches “{query}”.</p>}
          <p className="index__foot">
            Eight utilities, zero servers. Your text, passwords, files and codes never leave this tab.
          </p>
        </nav>

        <main className="main">
          <ToolShell index={active.index} title={active.title} blurb={active.blurb}>
            <ActiveTool key={active.id} />
          </ToolShell>
        </main>
      </div>

      <footer className="footer">
        <span>Digital Toolkit — precision bench, runs locally.</span>
        <span>
          Built by <strong>Zain Ul Abidin</strong> · React · TypeScript · Vite
        </span>
      </footer>
    </div>
  );
}
