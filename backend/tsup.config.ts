import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/server.ts"],
  format: ["esm"],
  target: "node22",
  platform: "node",
  clean: true,
  sourcemap: true,
  minify: false,
  bundle: true,
  // Native and optional runtime dependencies stay external.
  external: ["better-sqlite3", "nodemailer"],
  noExternal: ["@portfolio/shared"],
});
