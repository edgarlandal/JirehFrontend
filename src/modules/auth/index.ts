import "server-only";

// Server entry point. Components and hooks are exported from "./client".
export {
  handleAccountDeletion,
  handleLogin,
  handleLogout,
  handleProfileUpdate,
  handleRefresh,
  handleRegistration,
  handleSession,
} from "./infrastructure/auth-http-handlers";
