import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

function googleTag(id) {
  if (!id) return;
  if (!/^(GTM-[A-Z0-9]+|AW-\d+)$/.test(id)) {
    throw new Error("VITE_GOOGLE_TAG_ID must be a GTM container ID or Google Ads AW ID");
  }
  return {
    name: "google-tag",
    transformIndexHtml() {
      const host = "https://www.googletagmanager.com";
      if (id.startsWith("GTM-")) {
        return [
          { tag: "script", injectTo: "head-prepend", children: `
            window.dataLayer = window.dataLayer || [];
            window.dataLayer.push({'gtm.start': Date.now(), event:'gtm.js'});
            const gtmScript = document.createElement('script');
            gtmScript.async = true;
            gtmScript.src = '${host}/gtm.js?id=${id}';
            document.head.appendChild(gtmScript);` },
          { tag: "noscript", injectTo: "body-prepend", children:
            `<iframe src="${host}/ns.html?id=${id}" height="0" width="0" style="display:none;visibility:hidden"></iframe>` },
        ];
      }
      return [
        { tag: "script", injectTo: "head-prepend", attrs: {async: true, src: `${host}/gtag/js?id=${id}`} },
        { tag: "script", injectTo: "head-prepend", children: `
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${id}');` },
      ];
    },
  };
}

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, process.cwd());
  return {
    plugins: [react(), tailwindcss(), mode === "production" && googleTag(env.VITE_GOOGLE_TAG_ID?.trim())],
  };
});
