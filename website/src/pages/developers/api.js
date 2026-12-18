// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
// The API of the core shown by RapiDoc, which is served from this site (scripts/api-viewer.mjs) and keeps no token.
import React, {useEffect, useState} from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {useColorMode} from '@docusaurus/theme-common';
import styles from './api.module.css';

const TEXT = {
  vi: {
    title: 'Thử gọi API | DX-OS',
    description: 'Đặc tả OpenAPI của lõi, xem tham số và gửi thử tới bản cài của bạn.',
    server: 'Địa chỉ bản cài của bạn',
    note: 'Để gửi thử, bản cài phải cho phép origin của trang này.',
    how: 'Cách bật',
  },
  en: {
    title: 'Try the API | DX-OS',
    description: 'The OpenAPI document of the core: see the parameters and send requests to your installation.',
    server: 'Address of your installation',
    note: 'To send requests, the installation must allow the origin of this page.',
    how: 'How to turn it on',
  },
};

function Viewer({text}) {
  const {colorMode} = useColorMode();
  const [server, setServer] = useState('http://localhost:9080');
  const script = useBaseUrl('/rapidoc/rapidoc-min.js');
  const spec = useBaseUrl('/openapi.json');
  const guide = useBaseUrl('/developers/docs/api');

  useEffect(() => {
    if (document.querySelector(`script[src="${script}"]`)) return;
    const element = document.createElement('script');
    element.type = 'module';
    element.src = script;
    document.body.appendChild(element);
  }, [script]);

  return (
    <div className={styles.page}>
      <div className={styles.bar}>
        <label className={styles.server}>
          {text.server}
          <input type="url" value={server} onChange={(event) => setServer(event.target.value.trim())} />
        </label>
        <span>
          {text.note} <Link to={`${guide}#gọi-thử-trên-trang-tài-liệu`}>{text.how}</Link>
        </span>
      </div>
      <rapi-doc
        class={styles.viewer}
        spec-url={spec}
        server-url={server.replace(/\/+$/, '')}
        color-scheme={colorMode}
        primary-color="#2563eb"
        render-style="focused"
        schema-style="table"
        load-fonts="false"
        show-header="false"
        allow-server-selection="false"
      />
    </div>
  );
}

export default function Api() {
  const {i18n} = useDocusaurusContext();
  const text = TEXT[i18n.currentLocale] ?? TEXT.vi;
  return (
    <Layout title={text.title} description={text.description} noFooter>
      <Viewer text={text} />
    </Layout>
  );
}
