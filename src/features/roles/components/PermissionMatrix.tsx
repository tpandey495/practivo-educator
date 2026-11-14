import {
  Box,
  Checkbox,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import { PERMISSION_ACTIONS, PERMISSION_MODULES } from "../constants/permissions";
import {
  describeAccess,
  hasPermission,
  setActionAccess,
  setModuleAccess,
  togglePermission,
} from "../utils/permissions";
import type { PermissionAction, PermissionMap } from "../types";

interface PermissionMatrixProps {
  value: PermissionMap;
  onChange?: (next: PermissionMap) => void;
  readOnly?: boolean;
}

const checkboxSx = { p: 0.5, "&.Mui-checked, &.MuiCheckbox-indeterminate": { color: "#4F39F6" } };

/** Modules × actions grid of checkboxes. "—" marks actions a module doesn't have. */
const PermissionMatrix = ({ value, onChange, readOnly = false }: PermissionMatrixProps) => {
  const disabled = readOnly || !onChange;
  const update = (next: PermissionMap) => onChange?.(next);

  const columnState = (action: PermissionAction) => {
    const applicable = PERMISSION_MODULES.filter((m) => action in m.actions);
    const granted = applicable.filter((m) => hasPermission(value, m.key, action)).length;
    return { all: granted === applicable.length, some: granted > 0 && granted < applicable.length };
  };

  return (
    <TableContainer sx={{ border: "1px solid #E2E8F0", borderRadius: 2 }}>
      <Table size="small" sx={{ minWidth: 560 }}>
        <TableHead>
          <TableRow sx={{ bgcolor: "#F8FAFC" }}>
            <TableCell sx={{ fontWeight: 600 }}>Module</TableCell>
            <TableCell align="center" sx={{ fontWeight: 600, width: 64 }}>
              All
            </TableCell>
            {PERMISSION_ACTIONS.map((action) => {
              const { all, some } = columnState(action.key);
              return (
                <TableCell key={action.key} align="center" sx={{ fontWeight: 600, width: 84 }}>
                  <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                    {action.label}
                    <Checkbox
                      size="small"
                      sx={checkboxSx}
                      checked={all}
                      indeterminate={some}
                      disabled={disabled}
                      onChange={(e) => update(setActionAccess(value, action.key, e.target.checked))}
                      inputProps={{ "aria-label": `${action.label} on every module` }}
                    />
                  </Box>
                </TableCell>
              );
            })}
          </TableRow>
        </TableHead>
        <TableBody>
          {PERMISSION_MODULES.map((module) => {
            const access = describeAccess(value, module.key);
            return (
              <TableRow key={module.key} hover>
                <TableCell>
                  <Typography fontWeight={600} fontSize={14}>
                    {module.label}
                  </Typography>
                  <Typography fontSize={12} color="text.secondary">
                    {module.description}
                  </Typography>
                </TableCell>
                <TableCell align="center">
                  <Checkbox
                    size="small"
                    sx={checkboxSx}
                    checked={access === "full"}
                    indeterminate={access === "partial"}
                    disabled={disabled}
                    onChange={(e) => update(setModuleAccess(value, module.key, e.target.checked))}
                    inputProps={{ "aria-label": `All ${module.label} permissions` }}
                  />
                </TableCell>
                {PERMISSION_ACTIONS.map((action) => {
                  const hint = module.actions[action.key];
                  if (!hint) {
                    return (
                      <TableCell key={action.key} align="center" sx={{ color: "#CBD5E1" }}>
                        —
                      </TableCell>
                    );
                  }
                  return (
                    <TableCell key={action.key} align="center">
                      <Tooltip title={hint} arrow placement="top">
                        <span>
                          <Checkbox
                            size="small"
                            sx={checkboxSx}
                            checked={hasPermission(value, module.key, action.key)}
                            disabled={disabled}
                            onChange={(e) =>
                              update(togglePermission(value, module.key, action.key, e.target.checked))
                            }
                            inputProps={{ "aria-label": `${module.label}: ${action.label}` }}
                          />
                        </span>
                      </Tooltip>
                    </TableCell>
                  );
                })}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default PermissionMatrix;
