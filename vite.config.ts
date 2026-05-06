import { defineConfig } from "vite";

export default defineConfig({
  base: "/super-cook-san/",
  server: {
    host: "0.0.0.0",
  },
  test: {
    environment: "node",
  },
});
