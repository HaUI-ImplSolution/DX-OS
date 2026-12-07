// @ts-check
// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0

/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
const sidebars = {
  docs: [
    'intro',
    'hinh-anh',
    {
      type: 'category',
      label: 'Hướng dẫn sử dụng',
      collapsed: false,
      items: ['tai-lieu/bat-dau-nhanh', 'huong-dan/nguoi-nop', 'huong-dan/nguoi-xu-ly', 'huong-dan/nguoi-trien-khai'],
    },
    {
      type: 'category',
      label: 'Tài liệu sản phẩm',
      collapsed: false,
      items: [
        'tai-lieu/tinh-nang',
        'tai-lieu/viet-mo-hinh',
        'tai-lieu/api',
        'tai-lieu/trien-khai',
        'tai-lieu/van-hanh',
        'tai-lieu/luu-tep',
        'tai-lieu/cau-hinh-va-tai',
        'tai-lieu/giam-sat',
        'tai-lieu/tich-hop',
        'tai-lieu/bao-cao',
        'tai-lieu/mo-rong',
        'tai-lieu/kien-truc',
        'tai-lieu/tuong-thich',
        'tai-lieu/trinh-dien',
        'tai-lieu/thuat-ngu',
      ],
    },
    {
      type: 'category',
      label: 'Hồ sơ dự thi',
      collapsed: false,
      items: ['danh-cho-giam-khao', 'tai-lieu/tri-tue-nhan-tao', 'evidence-matrix', 'pof-audit', 'council-qa', 'dependencies'],
    },
    {
      type: 'category',
      label: 'Mẫu tài liệu theo phase',
      collapsed: true,
      items: [
        'templates/index',
        'templates/overview',
        'templates/plan',
        'templates/checklist',
        'templates/test-plan',
        'templates/tradeoffs-risks',
      ],
    },
  ],
};

export default sidebars;
