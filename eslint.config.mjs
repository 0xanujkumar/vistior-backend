import js from "@eslint/js";
import globals from "globals";
import prettier from "eslint-plugin-prettier/recommended";

export default [
    {
        ignores: ["node_modules", "dist", "build/**", "vendor", "migrations/**", "public/**", "envWriter.js"],
    },
    js.configs.recommended,
    prettier,
    {
        files: ["**/*.js"],
        languageOptions: {
            sourceType: "commonjs",
            ecmaVersion: 2022,
            globals: {
                ...globals.node,
                ...globals.es2021,
            },
        },
        rules: {
            // Code style rules
            indent: ["error", 4, { SwitchCase: 1 }],
            quotes: ["error", "double", { avoidEscape: true }],
            semi: ["error", "always"],
            "no-unused-vars": ["warn", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
            "no-console": "off",
            "prefer-const": "warn",
            "no-var": "warn",

            // Best practices
            eqeqeq: ["error", "always", { null: "ignore" }],
            "no-throw-literal": "error",
            "no-implicit-coercion": "warn",

            // Async/await
            "require-await": "warn",
            "no-async-promise-executor": "error",

            // Error handling
            "no-empty": ["error", { allowEmptyCatch: true }],

            // Prettier integration
            "prettier/prettier": [
                "error",
                {
                    semi: true,
                    trailingComma: "es5",
                    singleQuote: false,
                    printWidth: 120,
                    tabWidth: 4,
                    useTabs: false,
                    arrowParens: "always",
                    bracketSpacing: true,
                    endOfLine: "auto",
                },
            ],
        },
    },
    {
        files: ["**/*.mjs", "**/*.cjs"],
        languageOptions: {
            sourceType: "module",
            ecmaVersion: 2022,
            globals: {
                ...globals.node,
            },
        },
    },
];
