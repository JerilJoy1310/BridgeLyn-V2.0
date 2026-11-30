import { forwardRef, type InputHTMLAttributes } from "react";

import TextField from "@mui/material/TextField";

interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  label: string;
  error?: string;
}

/**
 * Maya Kit Field — wraps MUI TextField (ADR-020), preserving the original API
 * (`label`, `error: string`, forwarded ref). The forwarded ref goes to MUI's
 * `inputRef` so React Hook Form's `register` keeps working unchanged; remaining
 * input attributes (onChange/onBlur/placeholder/type/...) flow to the <input>.
 */
export const Field = forwardRef<HTMLInputElement, FieldProps>(function Field(
  { label, error, name, ...inputProps },
  ref,
) {
  return (
    <TextField
      label={label}
      name={name}
      inputRef={ref}
      error={Boolean(error)}
      helperText={error || undefined}
      slotProps={{ htmlInput: inputProps }}
    />
  );
});
