// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import React from 'react';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

// One tab for each code block; the choice of a language is kept across the pages of the site.
export default function CodeTabs({labels, children}) {
  const names = labels.split('|');
  const blocks = React.Children.toArray(children);
  return (
    <Tabs groupId="dx-code-language" className="dx-code-tabs">
      {names.map((name, index) => (
        <TabItem key={name} value={name} label={name}>
          {blocks[index]}
        </TabItem>
      ))}
    </Tabs>
  );
}
