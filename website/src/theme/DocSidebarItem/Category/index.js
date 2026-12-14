// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
// Remembers which sidebar categories the reader folded or opened, so that switching between the Documentation and
// Developers sidebars and back keeps them as they were left.
import React from 'react';
import Category from '@theme-original/DocSidebarItem/Category';

const KEY = 'dxos.sidebar.collapsed';

function read() {
  try {
    return JSON.parse(window.sessionStorage.getItem(KEY) || '{}');
  } catch {
    return {};
  }
}

function write(state) {
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage can be blocked; the categories then simply reset.
  }
}

export default function CategoryWrapper(props) {
  const {item, onItemClick} = props;
  const saved = typeof window === 'undefined' ? {} : read();
  const collapsed = saved[item.label] ?? item.collapsed;
  const handleItemClick = (clicked) => {
    if (clicked && clicked.type === 'category' && clicked.label === item.label && item.collapsible !== false) {
      write({...read(), [item.label]: !collapsed});
    }
    onItemClick?.(clicked);
  };
  return <Category {...props} item={{...item, collapsed}} onItemClick={handleItemClick} />;
}
