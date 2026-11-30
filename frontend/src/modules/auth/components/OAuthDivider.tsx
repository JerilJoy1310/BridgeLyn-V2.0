import { Divider } from "@bridgelyn/maya-kit";

export function OAuthDivider({ label = "or" }: { label?: string }) {
  return (
    <Divider sx={{ my: 1, textTransform: "uppercase", typography: "caption", letterSpacing: "0.08em" }}>
      {label}
    </Divider>
  );
}
