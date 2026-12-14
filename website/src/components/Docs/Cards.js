// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import React from 'react';
import Link from '@docusaurus/Link';

export function Cards({children, columns = 2}) {
  return <div className={`dx-cards dx-cards--${columns}`}>{children}</div>;
}

// A card that leads to a page; `number` shows a large step number, `kicker` a small label above the title.
export function Card({to, title, number, kicker, children}) {
  return (
    <Link className="dx-card" to={to}>
      {number && <span className="dx-card__number">{number}</span>}
      {kicker && <span className="dx-card__kicker">{kicker}</span>}
      <span className="dx-card__title">{title}</span>
      <span className="dx-card__text">{children}</span>
    </Link>
  );
}

// The three steps at the top of the docs home.
export function Start({children}) {
  return <ol className="dx-start">{children}</ol>;
}

export function StartStep({to, title, children}) {
  return (
    <li>
      <Link to={to}>
        <b>{title}</b>
        <span>{children}</span>
      </Link>
    </li>
  );
}
