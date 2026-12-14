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
      label: 'Bắt đầu',
      collapsed: false,
      items: ['tai-lieu/bat-dau-nhanh', 'tai-lieu/tinh-nang', 'tai-lieu/thuat-ngu', 'huong-dan/nguoi-nop', 'huong-dan/nguoi-xu-ly'],
    },
    {
      type: 'category',
      label: 'Xây dựng và tích hợp',
      collapsed: false,
      items: [
        'tai-lieu/tri-tue-nhan-tao',
        {
          type: 'html',
          defaultStyle: true,
          value:
            '<span class="sidebar-note"><span lang="vi">Viết tệp mô hình, nối ứng dụng, API và webhook: xem mục <b>Nhà phát triển</b> ở thanh trên.</span><span lang="en">Writing a model file, connecting an application, the API and webhooks: see <b>Developers</b> in the top bar.</span></span>',
        },
      ],
    },
    {
      type: 'category',
      label: 'Triển khai và vận hành',
      collapsed: false,
      items: [
        'huong-dan/nguoi-trien-khai',
        'tai-lieu/van-hanh',
        'tai-lieu/trien-khai',
        'tai-lieu/luu-tep',
        'tai-lieu/cau-hinh-va-tai',
        'tai-lieu/giam-sat',
        'tai-lieu/tuong-thich',
      ],
    },
    {
      type: 'category',
      label: 'Kiến trúc',
      collapsed: false,
      items: ['tai-lieu/kien-truc'],
    },
    {
      type: 'category',
      label: 'Hồ sơ dự thi',
      collapsed: false,
      items: ['danh-cho-giam-khao', 'tai-lieu/trinh-dien', 'evidence-matrix', 'pof-audit', 'council-qa', 'dependencies'],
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
  developers: [
    'nha-phat-trien',
    {
      type: 'category',
      label: 'Bắt đầu',
      collapsed: false,
      items: ['tai-lieu/noi-ung-dung', 'tai-lieu/viet-mo-hinh'],
    },
    {
      type: 'category',
      label: 'Nối ứng dụng',
      collapsed: false,
      items: ['tai-lieu/tich-hop-ung-dung', 'tai-lieu/mo-rong'],
    },
    {
      type: 'category',
      label: 'Sự kiện và dữ liệu',
      collapsed: false,
      items: ['tai-lieu/tich-hop', 'tai-lieu/bao-cao'],
    },
    {
      type: 'category',
      label: 'Tham chiếu',
      collapsed: false,
      items: ['tai-lieu/api'],
    },
  ],
};

export default sidebars;
