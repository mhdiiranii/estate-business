const createJestConfig = require("next/jest");

const customJestConfig = createJestConfig({
  dir: "./",
});

const config = {
  testEnvironment: "jsdom",
  setupFiles: ["<rootDir>/tests/polyfill.ts"],
  setupFilesAfterSetup: ["<rootDir>/tests/setup.ts"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/app/$1",
  },
  testMatch: ["**/*.test.{ts,tsx}"],
  transform: {
    "^.+\\.(ts|tsx)$": ["ts-jest", { tsconfig: "tsconfig.json" }],
  },
  collectCoverageFrom: [
    "app/**/*.{ts,tsx}",
    "!app/**/*.d.ts",
    "!app/**/*.test.{ts,tsx}",
  ],
};

module.exports = customJestConfig(config);