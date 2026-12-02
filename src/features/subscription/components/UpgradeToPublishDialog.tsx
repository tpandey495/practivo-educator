import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import WorkspacePremiumOutlinedIcon from "@mui/icons-material/WorkspacePremiumOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import { useLocation, useNavigate } from "react-router-dom";

interface UpgradeToPublishDialogProps {
  open: boolean;
  onClose: () => void;
}

const POINTS = [
  "Your course and everything you've built so far stays saved.",
  "Pick a plan based on how many learners you'll have.",
  "Come back and publish as soon as payment is complete.",
];

/** Shown when someone without an active subscription tries to publish. */
const UpgradeToPublishDialog = ({ open, onClose }: UpgradeToPublishDialogProps) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const goToPlans = () => {
    onClose();
    navigate(`/plans?returnTo=${encodeURIComponent(pathname)}`);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      aria-labelledby="upgrade-to-publish-title"
      PaperProps={{ sx: { borderRadius: 3 } }}
    >
      <DialogTitle id="upgrade-to-publish-title" sx={{ pr: 6, pb: 1 }}>
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: 2,
            display: "grid",
            placeItems: "center",
            bgcolor: "#EEF2FF",
            color: "#4F39F6",
            mb: 1.5,
          }}
        >
          <WorkspacePremiumOutlinedIcon />
        </Box>
        <Typography component="span" variant="h6" fontWeight={700} display="block">
          Choose a plan to publish
        </Typography>
        <IconButton onClick={onClose} aria-label="Close" sx={{ position: "absolute", right: 12, top: 12 }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent>
        <Typography color="text.secondary" fontSize={14}>
          You can create and edit courses for free. Publishing a course to learners needs an active
          subscription.
        </Typography>
        <Box component="ul" sx={{ listStyle: "none", p: 0, m: "16px 0 0", display: "grid", gap: 1.25 }}>
          {POINTS.map((point) => (
            <Box component="li" key={point} sx={{ display: "flex", gap: 1, fontSize: 14, color: "#1f2937" }}>
              <CheckCircleOutlineIcon sx={{ fontSize: 18, color: "#16a34a", mt: "1px" }} />
              {point}
            </Box>
          ))}
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3, pt: 1, gap: 1 }}>
        <Button variant="text" onClick={onClose} sx={{ "&:hover": { color: "#3E2DC4", bgcolor: "#EEF2FF" } }}>
          Not now
        </Button>
        <Button onClick={goToPlans} sx={{ fontWeight: 600 }}>
          View plans
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default UpgradeToPublishDialog;
