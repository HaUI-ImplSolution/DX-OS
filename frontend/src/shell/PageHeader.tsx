// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import type { ReactNode } from "react";
import { Box, Button, Typography } from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { useBack } from "./back";
import { t } from "./t";

// The heading every custom page opens with: a title, one line that says what the page is for, and the actions.
export default function PageHeader({
  title,
  subtitle,
  actions,
  back,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  // Shows a way back; the address is where it leads when the page was opened directly.
  back?: string;
}) {
  return (
    <Box sx={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 2, flexWrap: "wrap", mb: 2.5 }}>
      <Box>
        {back && <BackLink to={back} />}
        <Typography variant="h5" component="h1">{title}</Typography>
        {subtitle && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
            {subtitle}
          </Typography>
        )}
      </Box>
      {actions && <Box sx={{ display: "flex", gap: 1 }}>{actions}</Box>}
    </Box>
  );
}

// The way back to the page the person came from.
export function BackLink({ to }: { to: string }) {
  const back = useBack(to);
  return (
    <Button size="small" startIcon={<ArrowBackIcon />} onClick={back} sx={{ ml: -0.75, mb: 0.5 }}>
      {t("Quay lại")}
    </Button>
  );
}
