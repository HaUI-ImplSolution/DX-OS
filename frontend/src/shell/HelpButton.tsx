// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import { useEffect, useState } from "react";
import { Box, Button, Divider, Drawer, IconButton, Link, Tooltip, Typography } from "@mui/material";
import CloseOutlinedIcon from "@mui/icons-material/CloseOutlined";
import HelpOutlineOutlinedIcon from "@mui/icons-material/HelpOutlineOutlined";
import OpenInNewOutlinedIcon from "@mui/icons-material/OpenInNewOutlined";
import { DEFAULT_DOCS_URL, docsPage, loadDocsUrl } from "./docsUrl";
import { t } from "./t";

// The short guide kept inside the app, so it reads without a connection; each part names the page that goes further.
const TOPICS = [
  {
    title: "Cài và áp dụng mô hình",
    text: "Áp dụng một mô hình ở trang Mô hình, rồi tạo người dùng và gán vai ở trang Người dùng.",
    page: "developers/docs/bat-dau-nhanh",
  },
  {
    title: "Nối ứng dụng của bạn",
    text: "Cấp tài khoản máy bằng `dxos connect`, đưa biến vào Docker Compose rồi gọi API bằng token của tài khoản đó.",
    page: "developers/docs/noi-ung-dung",
  },
  {
    title: "Webhook và sự kiện",
    text: "Khai đích webhook để biết khi hồ sơ đổi; mỗi thông điệp có chữ ký và mã sự kiện để bên nhận khử trùng.",
    page: "developers/docs/tich-hop",
  },
  {
    title: "Người dùng và vai",
    text: "Gán vai và đơn vị ở trang Người dùng; người dùng đã có hệ đăng nhập riêng thì cấu hình nhà cung cấp ngoài ở Keycloak.",
    page: "developers/docs/tich-hop-ung-dung#nối-với-người-dùng-và-hệ-định-danh-sẵn-có",
  },
  {
    title: "Lỗi thường gặp",
    text: "401 là token hết hạn, 403 là client không đúng vai, 409 là hồ sơ không ở trạng thái cho hành động đó.",
    page: "developers/docs/noi-ung-dung#gặp-lỗi",
  },
];

// The "?" of the top bar: opens the short guide in a drawer.
export default function HelpButton() {
  const [open, setOpen] = useState(false);
  const [base, setBase] = useState(DEFAULT_DOCS_URL);

  useEffect(() => {
    let alive = true;
    loadDocsUrl().then((url) => alive && setBase(url));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <>
      <Tooltip title={t("Hướng dẫn")}>
        <IconButton size="small" color="inherit" onClick={() => setOpen(true)} aria-label={t("Hướng dẫn")} sx={{ mr: 1 }}>
          <HelpOutlineOutlinedIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Drawer anchor="right" open={open} onClose={() => setOpen(false)}>
        <Box sx={{ width: { xs: "100vw", sm: 380 }, p: 2.5 }} role="complementary" aria-label={t("Hướng dẫn")}>
          <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
            <Typography variant="h6" sx={{ flex: 1, fontWeight: 700 }}>
              {t("Hướng dẫn nhanh")}
            </Typography>
            <IconButton size="small" onClick={() => setOpen(false)} aria-label={t("Đóng")}>
              <CloseOutlinedIcon fontSize="small" />
            </IconButton>
          </Box>
          {TOPICS.map((topic) => (
            <Box key={topic.title} sx={{ mb: 2 }}>
              <Typography sx={{ fontWeight: 700 }}>{t(topic.title)}</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ my: 0.5 }}>
                {t(topic.text)}
              </Typography>
              <Link href={docsPage(base, topic.page)} target="_blank" rel="noopener noreferrer" variant="body2">
                {t("Xem đầy đủ")}
              </Link>
            </Box>
          ))}
          <Divider sx={{ my: 2 }} />
          <Button
            variant="outlined"
            fullWidth
            endIcon={<OpenInNewOutlinedIcon fontSize="small" />}
            component="a"
            href={docsPage(base, "developers/")}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t("Mở trang dành cho nhà phát triển")}
          </Button>
        </Box>
      </Drawer>
    </>
  );
}
