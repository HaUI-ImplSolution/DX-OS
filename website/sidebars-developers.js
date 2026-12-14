// @ts-check
// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0

// The developer documents (route /developers/docs): install, model, connect, integrate, operate.
/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
const sidebars = {
  developers: [
    'intro',
    {
      type: 'category',
      label: 'Bắt đầu',
      collapsed: false,
      items: ['tai-lieu/bat-dau-nhanh', 'tai-lieu/trinh-dien', 'tai-lieu/viet-mo-hinh', 'tai-lieu/tri-tue-nhan-tao'],
    },
    {
      type: 'category',
      label: 'Nối ứng dụng',
      collapsed: false,
      items: ['tai-lieu/tich-hop-ung-dung', 'tai-lieu/noi-ung-dung', 'tai-lieu/xac-thuc', 'tai-lieu/mo-rong'],
    },
    {
      type: 'category',
      label: 'API',
      collapsed: false,
      items: ['tai-lieu/api', 'tai-lieu/du-lieu', 'tai-lieu/ma-loi', 'tai-lieu/thu-vien-client'],
    },
    {
      type: 'category',
      label: 'Webhook và dữ liệu',
      collapsed: false,
      items: ['tai-lieu/webhook', 'tai-lieu/tich-hop', 'tai-lieu/bao-cao'],
    },
    {
      type: 'category',
      label: 'Triển khai và vận hành',
      collapsed: false,
      items: [
        'huong-dan/nguoi-trien-khai',
        'tai-lieu/trien-khai',
        'tai-lieu/van-hanh',
        'tai-lieu/cau-hinh-va-tai',
        'tai-lieu/luu-tep',
        'tai-lieu/giam-sat',
        'tai-lieu/tuong-thich',
      ],
    },
    {
      type: 'category',
      label: 'Hỗ trợ',
      collapsed: false,
      items: ['tai-lieu/hoi-dap', 'tai-lieu/changelog'],
    },
  ],
};

export default sidebars;
