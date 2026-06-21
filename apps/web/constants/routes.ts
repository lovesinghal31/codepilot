export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  LOGOUT: "/logout",
  REGISTER: "/register",
  GITHUB: {
    SETUP: "/github/setup",
  },
  DASHBOARD: {
    ROOT: "/dashboard",
    ME: "/dashboard/me",
    REPOSITORIES: "/dashboard/repositories",
    CONNECTED_REPOSITORIES: "/dashboard/connected-repositories",
    SETTINGS: "/dashboard/settings",
  },
} as const

export const PUBLIC_ROUTES = [ROUTES.HOME] as const

export const AUTH_ROUTES = [ROUTES.LOGIN, ROUTES.REGISTER] as const

export const PROTECTED_ROUTE_PREFIXES = [
  "/dashboard",
  "/settings",
  "/profile",
] as const
