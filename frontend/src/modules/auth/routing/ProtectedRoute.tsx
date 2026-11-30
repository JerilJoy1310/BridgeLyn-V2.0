import { Navigate, useLocation } from "react-router-dom";

import type { UserRole } from "@bridgelyn/shared-types";
import { Box, Spinner } from "@bridgelyn/maya-kit";

import { useAppSelector } from "../store/hooks";
import { ROLE_HOME, loginPathFor } from "./portals";

interface ProtectedRouteProps {
  allow: UserRole[];
  children: React.ReactNode;
}

export function ProtectedRoute({ allow, children }: ProtectedRouteProps): React.ReactNode {
  const { user, initialized } = useAppSelector((state) => state.auth);
  const location = useLocation();

  if (!initialized) {
    return (
      <Box
        sx={{
          display: "flex",
          height: "100vh",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Spinner />
      </Box>
    );
  }
  if (!user) {
    // Send people to the door for the area they tried to open (admin → admin sign-in).
    return <Navigate to={loginPathFor(allow)} replace state={{ from: location }} />;
  }
  if (!allow.includes(user.role)) {
    return <Navigate to={ROLE_HOME[user.role]} replace />;
  }
  return children;
}
