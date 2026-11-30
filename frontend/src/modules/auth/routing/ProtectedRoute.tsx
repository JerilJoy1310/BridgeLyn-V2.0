import { Navigate, useLocation } from "react-router-dom";

import type { UserRole } from "@bridgelyn/shared-types";
import { Box, Spinner } from "@bridgelyn/maya-kit";

import { useAppSelector } from "../store/hooks";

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
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  if (!allow.includes(user.role)) {
    return <Navigate to={`/${user.role.replace("_", "-")}/dashboard`} replace />;
  }
  return children;
}
