import React, { useEffect, useState } from "react";
import {
  Box,
  Paper,
  Typography,
  Chip,
  Divider,
  LinearProgress,
  TextField,
  InputAdornment,
  Alert,
  Button,
  MenuItem,
  Switch,
  Snackbar,
} from "@mui/material";
import TuneOutlinedIcon from "@mui/icons-material/TuneOutlined";
import NotificationsNoneOutlinedIcon from "@mui/icons-material/NotificationsNoneOutlined";
import AccountBalanceOutlinedIcon from "@mui/icons-material/AccountBalanceOutlined";
import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";
import { useGetProfileQuery, useUpdateProfileMutation } from "../api/userApi";
import PercentOutlinedIcon from "@mui/icons-material/PercentOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import { useNavigate } from "react-router-dom";

/** Platform commission deducted from every paid course sale. */
export const PLATFORM_COMMISSION_PERCENT = 20;
const CREATOR_SHARE_PERCENT = 100 - PLATFORM_COMMISSION_PERCENT;

const formatINR = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);

const CommissionManagement = () => {
  const navigate = useNavigate();
  const [price, setPrice] = useState<string>("1000");

  const priceNum = Math.max(0, Number(price) || 0);
  const commission = (priceNum * PLATFORM_COMMISSION_PERCENT) / 100;
  const earnings = priceNum - commission;

  return (
    <Paper
      elevation={0}
      sx={{ p: { xs: 2.5, md: 4 }, borderRadius: 3, border: "1px solid #e5e7eb" }}
    >
      {/* Header */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3 }}>
        <Box
          sx={{
            width: 48,
            height: 48,
            borderRadius: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "linear-gradient(to right, #ef4444, #ec4899)",
            color: "#fff",
            flexShrink: 0,
          }}
        >
          <PercentOutlinedIcon />
        </Box>
        <Box sx={{ flex: 1 }}>
          <Typography variant="h6" fontWeight={700}>
            Commission Management
          </Typography>
          <Typography variant="body2" color="text.secondary">
            How earnings from your paid courses are split
          </Typography>
        </Box>
        <Chip label="Paid courses" size="small" color="primary" variant="outlined" />
      </Box>

      {/* Split overview */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
          gap: 2,
          mb: 2,
        }}
      >
        <Box sx={{ p: 2.5, borderRadius: 2, bgcolor: "#fef2f2" }}>
          <Typography variant="body2" color="text.secondary">
            Platform commission
          </Typography>
          <Typography variant="h4" fontWeight={700} sx={{ color: "#ef4444" }}>
            {PLATFORM_COMMISSION_PERCENT}%
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Deducted from each paid course sale
          </Typography>
        </Box>
        <Box sx={{ p: 2.5, borderRadius: 2, bgcolor: "#ecfdf5" }}>
          <Typography variant="body2" color="text.secondary">
            Your earnings
          </Typography>
          <Typography variant="h4" fontWeight={700} sx={{ color: "#10b981" }}>
            {CREATOR_SHARE_PERCENT}%
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Paid out to you
          </Typography>
        </Box>
      </Box>

      <LinearProgress
        variant="determinate"
        value={CREATOR_SHARE_PERCENT}
        sx={{
          height: 10,
          borderRadius: 5,
          bgcolor: "#fca5a5",
          "& .MuiLinearProgress-bar": { bgcolor: "#10b981", borderRadius: 5 },
        }}
      />
      <Box sx={{ display: "flex", justifyContent: "space-between", mt: 0.5, mb: 3 }}>
        <Typography variant="caption" color="text.secondary">
          You · {CREATOR_SHARE_PERCENT}%
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Platform · {PLATFORM_COMMISSION_PERCENT}%
        </Typography>
      </Box>

      <Alert icon={<InfoOutlinedIcon />} severity="info" sx={{ mb: 3, borderRadius: 2 }}>
        For every <strong>paid course</strong> sold, Practivo keeps a{" "}
        <strong>{PLATFORM_COMMISSION_PERCENT}% commission</strong> on the payment amount. The
        remaining {CREATOR_SHARE_PERCENT}% goes to you. Free courses are not charged.
      </Alert>

      <Divider sx={{ mb: 3 }} />

      {/* Calculator */}
      <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>
        Earnings calculator
      </Typography>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1.2fr 1fr 1fr" },
          gap: 2,
          alignItems: "center",
        }}
      >
        <TextField
          label="Course price"
          type="number"
          size="small"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          inputProps={{ min: 0 }}
          InputProps={{
            startAdornment: <InputAdornment position="start">₹</InputAdornment>,
          }}
        />
        <Box>
          <Typography variant="caption" color="text.secondary">
            Platform commission ({PLATFORM_COMMISSION_PERCENT}%)
          </Typography>
          <Typography fontWeight={600} sx={{ color: "#ef4444" }}>
            − {formatINR(commission)}
          </Typography>
        </Box>
        <Box>
          <Typography variant="caption" color="text.secondary">
            You receive
          </Typography>
          <Typography fontWeight={700} sx={{ color: "#10b981" }}>
            {formatINR(earnings)}
          </Typography>
        </Box>
      </Box>

      <Box sx={{ mt: 3, display: "flex", justifyContent: "flex-end" }}>
        <Button
          variant="outlined"
          startIcon={<PaymentsOutlinedIcon />}
          onClick={() => navigate("/payment-settings")}
          sx={{ textTransform: "none", borderRadius: 2 }}
        >
          Manage payout details
        </Button>
      </Box>
    </Paper>
  );
};

/* ------------------------------------------------------------------ */
/* Shared section shell                                                */
/* ------------------------------------------------------------------ */

interface SectionProps {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  color: string;
  badge?: React.ReactNode;
  children: React.ReactNode;
}

const Section = ({ icon, title, subtitle, color, badge, children }: SectionProps) => (
  <Paper elevation={0} sx={{ p: { xs: 2.5, md: 4 }, borderRadius: 3, border: "1px solid #e5e7eb" }}>
    <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3 }}>
      <Box
        sx={{
          width: 48,
          height: 48,
          borderRadius: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          bgcolor: `${color}1A`,
          color,
          flexShrink: 0,
        }}
      >
        {icon}
      </Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="h6" fontWeight={700}>
          {title}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {subtitle}
        </Typography>
      </Box>
      {badge}
    </Box>
    {children}
  </Paper>
);

const SettingRow = ({
  title,
  description,
  control,
}: {
  title: string;
  description: string;
  control: React.ReactNode;
}) => (
  <Box
    sx={{
      display: "flex",
      alignItems: { xs: "flex-start", sm: "center" },
      flexDirection: { xs: "column", sm: "row" },
      justifyContent: "space-between",
      gap: 1.5,
      py: 1.5,
    }}
  >
    <Box sx={{ minWidth: 0 }}>
      <Typography fontWeight={600}>{title}</Typography>
      <Typography variant="body2" color="text.secondary">
        {description}
      </Typography>
    </Box>
    <Box sx={{ flexShrink: 0 }}>{control}</Box>
  </Box>
);

const ComingSoon = () => <Chip label="Coming soon" size="small" color="primary" sx={{ fontWeight: 600 }} />;

/* ------------------------------------------------------------------ */
/* Preferences                                                         */
/* ------------------------------------------------------------------ */

const LANGUAGES = ["English", "Hindi", "Bengali", "Marathi", "Tamil", "Telugu", "Gujarati", "Kannada"];

const Preferences = () => {
  const { data, isLoading } = useGetProfileQuery();
  const [updateProfile, { isLoading: saving }] = useUpdateProfileMutation();
  const [language, setLanguage] = useState<string>("");
  const [toast, setToast] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  useEffect(() => {
    if (data?.user) setLanguage(data.user.language || "English");
  }, [data]);

  const dirty = !!data?.user && language !== (data.user.language || "English");

  const handleSave = async () => {
    try {
      await updateProfile({ language }).unwrap();
      setToast({ type: "success", msg: "Preferences saved" });
    } catch {
      setToast({ type: "error", msg: "Couldn't save preferences. Please try again." });
    }
  };

  return (
    <Section
      icon={<TuneOutlinedIcon />}
      title="Preferences"
      subtitle="Defaults used across your creator workspace"
      color="#4F39F6"
    >
      <SettingRow
        title="Course language"
        description="Default language for your profile and new courses"
        control={
          <TextField
            select
            size="small"
            value={language}
            disabled={isLoading}
            onChange={(e) => setLanguage(e.target.value)}
            sx={{ minWidth: 180 }}
          >
            {LANGUAGES.map((l) => (
              <MenuItem key={l} value={l}>
                {l}
              </MenuItem>
            ))}
          </TextField>
        }
      />
      <Divider />
      <SettingRow
        title="Currency"
        description="Course prices and payouts are in Indian Rupees"
        control={<Chip label="INR (₹)" variant="outlined" />}
      />
      <Box sx={{ mt: 2, display: "flex", justifyContent: "flex-end" }}>
        <Button
          variant="contained"
          disableElevation
          disabled={!dirty || saving}
          onClick={handleSave}
          sx={{ textTransform: "none", borderRadius: 2, bgcolor: "#4F39F6" }}
        >
          {saving ? "Saving…" : "Save preferences"}
        </Button>
      </Box>
      <Snackbar
        open={!!toast}
        autoHideDuration={3000}
        onClose={() => setToast(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        {toast ? (
          <Alert severity={toast.type} onClose={() => setToast(null)} variant="filled">
            {toast.msg}
          </Alert>
        ) : undefined}
      </Snackbar>
    </Section>
  );
};

/* ------------------------------------------------------------------ */
/* Notifications (UI only — backend not available yet)                 */
/* ------------------------------------------------------------------ */

const NOTIFICATION_OPTIONS = [
  { key: "sale", title: "New course sale", description: "Email me when a learner purchases a paid course" },
  { key: "enroll", title: "New enrollment", description: "Email me when a learner joins a free course" },
  { key: "review", title: "Reviews & questions", description: "Email me when learners leave a review or ask a question" },
  { key: "payout", title: "Payout updates", description: "Email me when a payout is processed or fails" },
  { key: "weekly", title: "Weekly performance report", description: "A summary of sales, enrollments and engagement" },
];

const Notifications = () => (
  <Section
    icon={<NotificationsNoneOutlinedIcon />}
    title="Notifications"
    subtitle="Choose which emails you receive"
    color="#F59E0B"
    badge={<ComingSoon />}
  >
    {NOTIFICATION_OPTIONS.map((opt, i) => (
      <Box key={opt.key}>
        {i > 0 && <Divider />}
        <SettingRow title={opt.title} description={opt.description} control={<Switch defaultChecked disabled />} />
      </Box>
    ))}
  </Section>
);

/* ------------------------------------------------------------------ */
/* Payouts & Tax                                                       */
/* ------------------------------------------------------------------ */

const PayoutsAndTax = () => {
  const navigate = useNavigate();
  return (
    <Section
      icon={<AccountBalanceOutlinedIcon />}
      title="Payouts & Tax"
      subtitle="Where your earnings go and how they're invoiced"
      color="#10B981"
    >
      <SettingRow
        title="Payout account"
        description={`Bank / UPI details where your ${CREATOR_SHARE_PERCENT}% share of paid course sales is sent`}
        control={
          <Button
            variant="outlined"
            onClick={() => navigate("/payment-settings")}
            sx={{ textTransform: "none", borderRadius: 2 }}
          >
            Manage
          </Button>
        }
      />
      <Divider />
      <SettingRow
        title="Billing & AI credits"
        description="Your plan, credit usage and purchase history"
        control={
          <Button
            variant="outlined"
            onClick={() => navigate("/billing")}
            sx={{ textTransform: "none", borderRadius: 2 }}
          >
            Open
          </Button>
        }
      />
      <Divider />
      <SettingRow
        title="Tax details (GST / PAN)"
        description="Add tax information for invoices and payout compliance"
        control={<ComingSoon />}
      />
    </Section>
  );
};

/* ------------------------------------------------------------------ */
/* Privacy & Data                                                      */
/* ------------------------------------------------------------------ */

const SUPPORT_EMAIL = "contact@practivo.net";

const PrivacyAndData = () => (
  <Section
    icon={<ShieldOutlinedIcon />}
    title="Privacy & Data"
    subtitle="Control your data and account"
    color="#ef4444"
  >
    <SettingRow
      title="Export my data"
      description="Download your courses, learners and sales history"
      control={<ComingSoon />}
    />
    <Divider />
    <SettingRow
      title="Delete account"
      description="Permanently remove your account and courses. Pending payouts are settled first."
      control={
        <Button
          color="error"
          variant="outlined"
          href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("Account deletion request")}`}
          sx={{ textTransform: "none", borderRadius: 2 }}
        >
          Request deletion
        </Button>
      }
    />
  </Section>
);

/* ------------------------------------------------------------------ */

const AccountSettings = () => {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      <CommissionManagement />
      <PayoutsAndTax />
      <Preferences />
      <Notifications />
      <PrivacyAndData />
    </Box>
  );
};

export default AccountSettings;
