import js from "@eslint/js";
import globals from "globals";

const runtimeGlobals = {
  browser: globals.browser,
  bunTests: { ...globals.node, ...globals.bunBuiltin },
  node: globals.node,
  worker: globals.serviceworker,
  sharedApi: globals.serviceworker
};

export default [
  {
    ignores: ["site/**", "node_modules/**", ".git/**"]
  },
  {
    files: ["**/*.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module"
    },
    rules: {
      ...js.configs.recommended.rules,
      "no-unused-vars": "error",
      "no-eval": "error",
      "no-implied-eval": "error",
      "no-new-func": "error",
      "quotes": ["error", "double", { avoidEscape: true, allowTemplateLiterals: true }],
      "semi": ["error", "always"],
      "no-trailing-spaces": "error",
      "eol-last": ["error", "always"],
      "no-multiple-empty-lines": ["error", { max: 1, maxEOF: 0 }]
    }
  },
  {
    files: ["public/**/*.js"],
    languageOptions: { globals: runtimeGlobals.browser }
  },
  {
    files: ["src/**/*.js"],
    languageOptions: { globals: runtimeGlobals.sharedApi }
  },
  {
    files: ["worker.js"],
    languageOptions: { globals: runtimeGlobals.worker }
  },
  {
    files: ["dev-server.js", "scripts/**/*.js"],
    languageOptions: { globals: runtimeGlobals.node }
  },
  {
    files: ["dev-server.js"],
    languageOptions: { globals: { Bun: "readonly" } }
  },
  {
    files: ["test/**/*.js"],
    languageOptions: { globals: runtimeGlobals.bunTests }
  },
  {
    files: ["test/app-dom.test.js"],
    languageOptions: {
      globals: {
        window: "writable",
        document: "writable",
        location: "writable",
        history: "writable",
        localStorage: "writable",
        sessionStorage: "writable",
        navigator: "writable",
        FormData: "writable"
      }
    }
  },
  {
    files: ["public/app.js"],
    // Existing storage/reset catch blocks are deliberate best-effort recovery.
    rules: { "no-empty": ["error", { allowEmptyCatch: true }] }
  },
  {
    files: ["public/state.js"],
    // These two original sanitizer regexes deliberately reject control characters.
    rules: { "no-control-regex": "off" }
  },
  {
    files: ["public/agent-request.js"],
    // Private profile fields are intentionally omitted from the retained remote context.
    rules: { "no-unused-vars": ["error", { ignoreRestSiblings: true }] }
  },
  {
    files: ["public/views.js", "public/share.js", "public/career-agent.js", "public/html.js"],
    rules: {
      "no-restricted-globals": ["error", "document", "window", "location", "localStorage", "sessionStorage", "navigator", "fetch"],
      "no-restricted-imports": ["error", { paths: [{ name: "./app.js", message: "Pure helpers must not depend on the browser shell." }] }]
    }
  }
];
