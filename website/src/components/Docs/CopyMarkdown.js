// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import React, {useState} from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {useDoc} from '@docusaurus/plugin-content-docs/client';

const TEXT = {
  vi: {copy: 'Sao chép Markdown', done: 'Đã sao chép', fail: 'Không sao chép được', raw: 'Mở bản Markdown'},
  en: {copy: 'Copy Markdown', done: 'Copied', fail: 'Could not copy', raw: 'Open the Markdown'},
};

// The path of the page under static/md/<language>/, the same under the Vietnamese tree and the English one:
// the workspace and the path of the file below it. A page written as MDX has no Markdown copy.
export function markdownPathOf(source) {
  const found = source.match(/\/(docs|developers)\/(.+\.md)$/) ?? source.match(/docusaurus-plugin-content-docs(-developers)?\/current\/(.+\.md)$/);
  if (!found) return null;
  const workspace = found[1] === 'developers' || found[1] === '-developers' ? 'developers' : 'docs';
  return `${workspace}/${found[2]}`;
}

// A button that copies the Markdown of the page, for pasting into a chat or a tool; export-docs.mjs writes the files.
export default function CopyMarkdown() {
  const {metadata} = useDoc();
  const {i18n} = useDocusaurusContext();
  const locale = i18n.currentLocale === 'en' ? 'en' : 'vi';
  const text = TEXT[locale];
  const path = markdownPathOf(metadata.source);
  const url = useBaseUrl(`/md/${locale}/${path}`);
  const [state, setState] = useState('copy');
  if (path === null) return null;

  async function copy() {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(String(response.status));
      await navigator.clipboard.writeText(await response.text());
      setState('done');
    } catch {
      setState('fail');
    }
    setTimeout(() => setState('copy'), 2000);
  }

  return (
    <div className="dx-page-tools">
      <button type="button" className="dx-copy" onClick={copy}>
        {text[state]}
      </button>
      <a className="dx-copy dx-copy--link" href={url} target="_blank" rel="noopener noreferrer">
        {text.raw}
      </a>
    </div>
  );
}
