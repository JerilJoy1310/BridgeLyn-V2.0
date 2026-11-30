import MuiButton from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";

type Variant = "primary" | "secondary" | "text";

interface ButtonProps {
  variant?: Variant;
  loading?: boolean;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  fullWidth?: boolean;
  className?: string;
  children?: React.ReactNode;
}

const MUI_VARIANT: Record<Variant, "contained" | "outlined" | "text"> = {
  primary: "contained",
  secondary: "outlined",
  text: "text",
};

/**
 * Maya Kit Button — wraps MUI Button (ADR-020), preserving the original
 * Bridgelyn prop API (`variant="primary"|"secondary"`, `loading`) so existing
 * call sites are unchanged. Full-width by default to match the prior kit.
 */
export function Button({
  variant = "primary",
  loading = false,
  disabled,
  type = "button",
  onClick,
  fullWidth = true,
  className,
  children,
}: ButtonProps): React.ReactNode {
  return (
    <MuiButton
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      fullWidth={fullWidth}
      variant={MUI_VARIANT[variant]}
      color={variant === "secondary" ? "inherit" : "primary"}
      className={className}
      startIcon={loading ? <CircularProgress size={16} color="inherit" /> : undefined}
    >
      {children}
    </MuiButton>
  );
}
