import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(() => {
  const siteUrl = (process.env.SITE_URL || "https://cv.advxm.space").replace(/\/+$/, "");

  return {
    plugins: [
      react(),
      {
        name: "cvxm-canonical-url",
        transformIndexHtml(html) {
          return html.split("https://cv.advxm.space").join(siteUrl);
        },
      },
    ],
  };
});
