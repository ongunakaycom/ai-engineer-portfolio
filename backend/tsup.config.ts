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
  // Optional runtime dependencies stay external.
  external: ["nodemailer"],
  noExternal: ["@portfolio/shared"],
});
