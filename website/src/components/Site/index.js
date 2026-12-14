// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
// The parts of the pages of the site that sit beside the home page and look like it: the features, how it works, the
// examples and the developer landing. They use the styles of src/css/landing.css and src/css/site.css.
import {useEffect, useRef, useState} from 'react';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import '../../css/landing.css';
import '../../css/site.css';

// "a *b* c" shows b with the gradient.
export function Rich({text}) {
  return text.split('*').map((part, i) => (i % 2 ? <span key={i} className="grad">{part}</span> : part));
}

// The text of a page in the language of the reader; `content` holds one entry for each language.
export function useText(content) {
  const {i18n} = useDocusaurusContext();
  return content[content[i18n.currentLocale] ? i18n.currentLocale : 'vi'];
}

export function Arrow() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function Tick() {
  return <span className="tick"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg></span>;
}

// The frame of a page: the layout of the site, the background of the home page and the reveal of its sections.
export function SitePage({title, description, children}) {
  const root = useRef(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return undefined;
    el.classList.add('js');
    const reveal = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); reveal.unobserve(e.target); }
    }), {threshold: 0.12});
    el.querySelectorAll('.reveal').forEach((n) => reveal.observe(n));
    el.querySelectorAll('.tile').forEach((tile) => {
      tile.addEventListener('pointermove', (e) => {
        const r = tile.getBoundingClientRect();
        tile.style.setProperty('--mx', `${e.clientX - r.left}px`);
        tile.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    });
    return () => reveal.disconnect();
  });
  return (
    <Layout title={title} description={description} wrapperClassName="dxl-wrap">
      <div className="dxl dxl-sub" ref={root}>
        <div className="dxl-bg" aria-hidden="true"><div className="blob b1" /><div className="blob b2" /><div className="blob b3" /></div>
        {children}
      </div>
    </Layout>
  );
}

export function Buttons({items}) {
  return (
    <div className="cta">
      {items.map((b, i) =>
        b.href ? (
          <a key={b.label} className={`btn ${i === 0 ? 'primary' : 'ghost'}`} href={b.href} target="_blank" rel="noopener noreferrer">{b.label}</a>
        ) : (
          <Link key={b.label} className={`btn ${i === 0 ? 'primary' : 'ghost'}`} to={b.to}>
            <span>{b.label}</span>{i === 0 && <Arrow />}
          </Link>
        ),
      )}
    </div>
  );
}

// The top of a page: a line above the title, the title, a lead, buttons and, at the right, anything the page shows.
export function PageHero({eyebrow, title, lead, buttons, children}) {
  return (
    <header className="hero">
      <div className={`wrap${children ? ' hero-grid' : ''}`}>
        <div>
          <span className="eyebrow"><span>{eyebrow}</span></span>
          <h1><Rich text={title} /></h1>
          <p className="lead">{lead}</p>
          {buttons && <Buttons items={buttons} />}
        </div>
        {children && <div className="vis">{children}</div>}
      </div>
    </header>
  );
}

export function SectionHead({kicker, title, lead}) {
  return (
    <div className="sec-head reveal">
      <span className="kicker">{kicker}</span>
      <h2><Rich text={title} /></h2>
      {lead && <p>{lead}</p>}
    </div>
  );
}

// A section with a head and anything below it.
export function Section({id, kicker, title, lead, children}) {
  return (
    <section id={id}>
      <div className="wrap">
        <SectionHead kicker={kicker} title={title} lead={lead} />
        {children}
      </div>
    </section>
  );
}

// Tiles: a title and a text each, with a link when `to` is given.
export function Tiles({items, columns = 3}) {
  return (
    <div className={`bento bento--${columns}`}>
      {items.map((tile, i) => {
        const body = (
          <>
            <h3>{tile.h}</h3>
            <p>{tile.p}</p>
            {tile.tag && <code className="tile-tag">{tile.tag}</code>}
          </>
        );
        return tile.to ? (
          <Link key={tile.h} className="tile tile--link reveal" to={tile.to} style={{'--d': `${(i % 3) * 0.08}s`}}>{body}</Link>
        ) : (
          <div key={tile.h} className="tile reveal" style={{'--d': `${(i % 3) * 0.08}s`}}>{body}</div>
        );
      })}
    </div>
  );
}

export function Steps({items}) {
  return (
    <div className={`steps steps--${items.length}`}>
      {items.map((s, i) => (
        <div key={s.h} className="step reveal" style={{'--d': `${i * 0.12}s`}}>
          <div className="num">{i + 1}</div>
          <h3>{s.h}</h3>
          <p>{s.p}</p>
          {s.code && <code className="step-code">{s.code}</code>}
        </div>
      ))}
    </div>
  );
}

export function Points({items}) {
  return (
    <ul className="list">
      {items.map((p) => (
        <li key={p.h}><Tick /><span><b>{p.h}</b><span>{p.p}</span></span></li>
      ))}
    </ul>
  );
}

// A window of code with a tab for each language.
export function CodeWindow({name, tabs}) {
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(tabs[active].code); } catch (e) { /* clipboard blocked */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };
  return (
    <div className="win codewin">
      <div className="win-bar">
        <i className="dot" /><i className="dot" /><i className="dot" /><span>{name}</span>
        <button type="button" className="codewin-copy" onClick={copy}>{copied ? '✓' : 'Copy'}</button>
      </div>
      <div className="codewin-tabs" role="tablist">
        {tabs.map((tab, i) => (
          <button key={tab.label} type="button" role="tab" aria-selected={i === active} className={i === active ? 'on' : undefined} onClick={() => setActive(i)}>{tab.label}</button>
        ))}
      </div>
      <pre className="code codewin-code"><code>{tabs[active].code}</code></pre>
    </div>
  );
}

export function Faq({items}) {
  return (
    <div className="faq">
      {items.map((q) => (
        <details key={q.q} className="reveal">
          <summary>{q.q}</summary>
          <p>{q.a}</p>
        </details>
      ))}
    </div>
  );
}

export function Band({title, p, buttons}) {
  return (
    <section>
      <div className="wrap">
        <div className="band reveal">
          <h2><Rich text={title} /></h2>
          <p>{p}</p>
          <Buttons items={buttons} />
        </div>
      </div>
    </section>
  );
}

// Cards of a group of features: a number, a title, one line and a few short items; each opens the full list.
export function FeatureGroups({items, more}) {
  return (
    <div className="fgrid">
      {items.map((g, i) => (
        <Link key={g.h} className="tile tile--link fcard reveal" to={g.to} style={{'--d': `${(i % 3) * 0.08}s`}}>
          <span className="fno">{g.no}</span>
          <h3>{g.h}</h3>
          <p>{g.p}</p>
          <ul className="fpills">
            {g.items.map((item) => <li key={item}>{item}</li>)}
          </ul>
          <span className="go">{more} →</span>
        </Link>
      ))}
    </div>
  );
}

export function Pills({items}) {
  return (
    <ul className="fpills fpills--wide reveal">
      {items.map((item) => <li key={item}>{item}</li>)}
    </ul>
  );
}
