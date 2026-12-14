// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import React from 'react';
import Content from '@theme-original/DocItem/Content';
import CopyMarkdown from '@site/src/components/Docs/CopyMarkdown';

export default function ContentWrapper(props) {
  return (
    <>
      <CopyMarkdown />
      <Content {...props} />
    </>
  );
}
