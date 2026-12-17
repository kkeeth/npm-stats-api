import { defineConfig } from "rolldown";

export default defineConfig({
  input: "src/index.ts",
  output: {
    file: "index.js",
    format: "cjs",
    sourcemap: true,
  },
  external: ["superagent", "babel-polyfill"],
});
