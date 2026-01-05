import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";


export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      "/auth": {
        target: "http://localhost:30200",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/auth/, ""),
      },
      "/api/tasks": {
        target: "http://localhost:30020",
        changeOrigin: true,

      },
      "/api/users": {
        target: "http://localhost:30200",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/users/, ""),
      }
    }
  }
});
