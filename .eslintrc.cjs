module.exports = {
  root: true,
  extends: ["next/core-web-vitals", "next/typescript"],
  plugins: ["boundaries"],
  settings: {
    "boundaries/elements": [
      { type: "crm-domain", pattern: "src/modules/crm/domain/**" },
      { type: "crm-application", pattern: "src/modules/crm/application/**" },
      { type: "crm-infrastructure", pattern: "src/modules/crm/infrastructure/**" },
      { type: "crm-presentation", pattern: "src/modules/crm/presentation/**" },
      { type: "auth-domain", pattern: "src/modules/auth/domain/**" },
      { type: "auth-application", pattern: "src/modules/auth/application/**" },
      { type: "auth-infrastructure", pattern: "src/modules/auth/infrastructure/**" },
      { type: "auth-presentation", pattern: "src/modules/auth/presentation/**" },
      { type: "users-domain", pattern: "src/modules/users/domain/**" },
      { type: "users-application", pattern: "src/modules/users/application/**" },
      { type: "users-infrastructure", pattern: "src/modules/users/infrastructure/**" },
      { type: "users-presentation", pattern: "src/modules/users/presentation/**" },
      { type: "shared-domain", pattern: "src/shared/domain/**" },
      { type: "shared-infrastructure", pattern: "src/shared/infrastructure/**" },
      { type: "shared-ui", pattern: "src/shared/ui/**" },
      { type: "shared-lib", pattern: "src/shared/lib/**" },
      { type: "app", pattern: "src/app/**" },
      { type: "components", pattern: "src/components/**" },
    ],
  },
  rules: {
    "boundaries/dependencies": ["error", {
      default: "allow",
      checkInternals: true,
      policies: [
        {
          from: { element: { type: "crm-domain" } },
          disallow: [{ to: { element: { types: ["crm-application", "crm-infrastructure", "crm-presentation", "shared-infrastructure", "shared-ui", "shared-lib", "app"] } } }],
          message: "CRM domain cannot depend on outer layers.",
        },
        {
          from: { element: { type: "crm-application" } },
          disallow: [{ to: { element: { types: ["crm-infrastructure", "crm-presentation", "shared-infrastructure", "shared-ui", "shared-lib", "app"] } } }],
          message: "CRM application cannot depend on infrastructure, presentation, or app.",
        },
        {
          from: { element: { type: "crm-infrastructure" } },
          disallow: [{ to: { element: { types: ["crm-presentation", "app"] } } }],
          message: "CRM infrastructure cannot depend on presentation or app.",
        },
        {
          from: { element: { type: "crm-presentation" } },
          disallow: [{ to: { element: { types: ["crm-infrastructure", "app"] } } }],
          message: "CRM presentation cannot depend on infrastructure or app.",
        },
        {
          from: { element: { type: "auth-domain" } },
          disallow: [{ to: { element: { types: ["auth-application", "auth-infrastructure", "auth-presentation", "shared-infrastructure", "shared-ui", "shared-lib", "app"] } } }],
          message: "Auth domain cannot depend on outer layers.",
        },
        {
          from: { element: { type: "auth-application" } },
          disallow: [{ to: { element: { types: ["auth-infrastructure", "auth-presentation", "shared-infrastructure", "shared-ui", "shared-lib", "app"] } } }],
          message: "Auth application cannot depend on infrastructure, presentation, or app.",
        },
        {
          from: { element: { type: "auth-infrastructure" } },
          disallow: [{ to: { element: { types: ["auth-presentation", "app"] } } }],
          message: "Auth infrastructure cannot depend on presentation or app.",
        },
        {
          from: { element: { type: "auth-presentation" } },
          disallow: [{ to: { element: { types: ["auth-infrastructure", "app"] } } }],
          message: "Auth presentation cannot depend on infrastructure or app.",
        },
        {
          from: { element: { type: "users-domain" } },
          disallow: [{ to: { element: { types: ["users-application", "users-infrastructure", "users-presentation", "shared-infrastructure", "shared-ui", "shared-lib", "app"] } } }],
          message: "Users domain cannot depend on outer layers.",
        },
        {
          from: { element: { type: "users-application" } },
          disallow: [{ to: { element: { types: ["users-infrastructure", "users-presentation", "shared-infrastructure", "shared-ui", "shared-lib", "app"] } } }],
          message: "Users application cannot depend on infrastructure, presentation, or app.",
        },
        {
          from: { element: { type: "users-infrastructure" } },
          disallow: [{ to: { element: { types: ["users-presentation", "app"] } } }],
          message: "Users infrastructure cannot depend on presentation or app.",
        },
        {
          from: { element: { type: "users-presentation" } },
          disallow: [{ to: { element: { types: ["users-infrastructure", "app"] } } }],
          message: "Users presentation cannot depend on infrastructure or app.",
        },
        {
          from: { element: { types: ["crm-domain", "crm-application", "crm-infrastructure", "crm-presentation"] } },
          disallow: [{ to: { element: { types: ["auth-domain", "auth-application", "auth-infrastructure", "auth-presentation", "users-domain", "users-application", "users-infrastructure", "users-presentation"] } } }],
          message: "Use another module's index.ts or client.ts instead of its internal files.",
        },
        {
          from: { element: { types: ["auth-domain", "auth-application", "auth-infrastructure", "auth-presentation"] } },
          disallow: [{ to: { element: { types: ["crm-domain", "crm-application", "crm-infrastructure", "crm-presentation", "users-domain", "users-application", "users-infrastructure", "users-presentation"] } } }],
          message: "Use another module's index.ts or client.ts instead of its internal files.",
        },
        {
          from: { element: { types: ["users-domain", "users-application", "users-infrastructure", "users-presentation"] } },
          disallow: [{ to: { element: { types: ["crm-domain", "crm-application", "crm-infrastructure", "crm-presentation", "auth-domain", "auth-application", "auth-infrastructure", "auth-presentation"] } } }],
          message: "Use another module's index.ts or client.ts instead of its internal files.",
        },
        {
          from: { element: { type: "shared-domain" } },
          disallow: [{ to: { element: { types: ["crm-domain", "crm-application", "crm-infrastructure", "crm-presentation", "auth-domain", "auth-application", "auth-infrastructure", "auth-presentation", "users-domain", "users-application", "users-infrastructure", "users-presentation", "app"] } } }],
          message: "Shared domain cannot depend on business modules or app delivery.",
        },
        {
          from: { element: { types: ["app", "components"] } },
          disallow: [{ to: { element: { types: ["crm-domain", "crm-application", "crm-infrastructure", "crm-presentation", "auth-domain", "auth-application", "auth-infrastructure", "auth-presentation", "users-domain", "users-application", "users-infrastructure", "users-presentation"] } } }],
          message: "Import a module through its index.ts (server) or client.ts (browser).",
        },
      ],
    }],
  },
  overrides: [
    {
      files: ["src/modules/*/domain/**/*.ts", "src/shared/domain/**/*.ts"],
      rules: {
        "no-restricted-imports": ["error", {
          patterns: ["next", "next/*", "react", "react/*", "zod", "zod/*"],
        }],
      },
    },
    {
      files: ["src/modules/*/presentation/**", "src/components/**", "src/hooks/**"],
      rules: {
        "no-restricted-globals": ["error", { name: "fetch", message: "Call a use case instead." }],
        "no-restricted-imports": ["error", {
          paths: [{
            name: "@/lib/api/client",
            importNames: ["request", "publicRequest", "withSessionLock"],
            message: "Call a use case instead.",
          }],
        }],
      },
    },
  ],
  ignorePatterns: [".next/", "next-env.d.ts", "node_modules/"],
};
