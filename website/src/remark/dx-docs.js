// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
// Reads the plain Markdown of docs/ and gives it the parts of the docs site that GitHub does not render:
//   - adjacent fenced blocks marked `tab="curl"` become one block with a tab for each language;
//   - a quote that opens with `[!TIP]`, `[!NOTE]`, `[!IMPORTANT]`, `[!WARNING]` or `[!CAUTION]` becomes a note box;
//   - inline code such as `GET /api/v1/models` shows the method as a badge.
// On GitHub the same text stays readable: the blocks follow one another, the quote is a GitHub alert, the code is code.

const METHOD = /^(GET|POST|PUT|PATCH|DELETE) (\/\S*)$/;
const TAB = /\btab="([^"]+)"/;
const ALERT = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\][ \t]*\n?/;

// Alert type -> the kind of box and its title in each language.
const KINDS = {
  NOTE: ['info', 'Thông tin', 'Info'],
  TIP: ['tip', 'Mẹo', 'Tip'],
  IMPORTANT: ['note', 'Quan trọng', 'Important'],
  WARNING: ['warning', 'Lưu ý', 'Warning'],
  CAUTION: ['danger', 'Cảnh báo', 'Caution'],
};

const jsx = (type, name, attributes, children = []) => ({
  type,
  name,
  attributes: Object.entries(attributes).map(([key, value]) => ({type: 'mdxJsxAttribute', name: key, value})),
  children,
});

function visit(node, visitor) {
  if (!node.children) return;
  visitor(node);
  for (const child of node.children) visit(child, visitor);
}

export default function dxDocs() {
  return (tree, file) => {
    const english = /[\\/]i18n[\\/]en[\\/]/.test(file.path ?? '');

    visit(tree, (parent) => {
      // Code tabs: a run of code blocks that each name a tab.
      const next = [];
      for (let i = 0; i < parent.children.length; i++) {
        const child = parent.children[i];
        if (child.type !== 'code' || !TAB.test(child.meta ?? '')) {
          next.push(child);
          continue;
        }
        const run = [];
        while (i < parent.children.length && parent.children[i].type === 'code' && TAB.test(parent.children[i].meta ?? '')) {
          const block = parent.children[i];
          run.push({label: block.meta.match(TAB)[1], block: {...block, meta: block.meta.replace(TAB, '').trim() || null}});
          i++;
        }
        i--;
        next.push(jsx('mdxJsxFlowElement', 'CodeTabs', {labels: run.map((item) => item.label).join('|')}, run.map((item) => item.block)));
      }
      parent.children = next;

      // Alerts: a quote whose first line is the marker.
      parent.children = parent.children.map((child) => {
        if (child.type !== 'blockquote') return child;
        const first = child.children[0];
        const text = first?.type === 'paragraph' ? first.children[0] : undefined;
        const match = text?.type === 'text' ? text.value.match(ALERT) : null;
        if (!match) return child;
        const [kind, vi, en] = KINDS[match[1]];
        text.value = text.value.slice(match[0].length);
        const rest = text.value === '' && first.children.length === 1 ? child.children.slice(1) : child.children;
        return {
          type: 'containerDirective',
          name: kind,
          attributes: {},
          children: [{type: 'paragraph', data: {directiveLabel: true}, children: [{type: 'text', value: english ? en : vi}]}, ...rest],
        };
      });
    });

    visit(tree, (parent) => {
      parent.children = parent.children.map((child) => {
        const found = child.type === 'inlineCode' ? child.value.match(METHOD) : null;
        return found ? jsx('mdxJsxTextElement', 'ApiEndpoint', {method: found[1], path: found[2]}) : child;
      });
    });
  };
}
