import { defineConfig, type Connect, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import fs from "fs";
import path from "path";
import { DIGITAL_CARD_HOME } from "./src/pages/digitalCardRoutes";
import { SEO_PAGES } from "./src/pages/Website/seo/seoPageRoutes";

// Serve the standalone landing preview at its public URL during local development.
function landingPreviewRoute(): Plugin {
  const rewrite: Connect.NextHandleFunction = (req, _res, next) => {
    const request = req as { url?: string };
    const [pathname, query] = (request.url || "").split("?", 2);
    if (pathname === "/newlandingtest" || pathname === "/newlandingtest/") {
      request.url = "/newlandingtest/index.html" + (query ? `?${query}` : "");
    }
    next();
  };
  return {
    name: "landing-preview-route",
    configureServer(server) { server.middlewares.use(rewrite); },
    configurePreviewServer(server) { server.middlewares.use(rewrite); },
  };
}

// Build a separate entry for the shared React sections used by the static
// landing preview, and replace its development loader with the bundled entry.
function landingPreviewSections(): Plugin {
  let outputDir = "";
  let entryFile = "";
  return {
    name: "landing-preview-sections",
    apply: "build",
    configResolved(config) {
      outputDir = path.resolve(config.root, config.build.outDir);
    },
    generateBundle(_options, bundle) {
      const entry = Object.values(bundle).find(
        (item) =>
          item.type === "chunk" &&
          item.isEntry &&
          item.facadeModuleId?.replace(/\\/g, "/").endsWith("/src/pages/Website/LandingPreviewSections.tsx"),
      );
      if (!entry || entry.type !== "chunk") throw new Error("Landing preview sections entry not found");
      entryFile = entry.fileName;
    },
    writeBundle() {
      if (!entryFile) throw new Error("Landing preview sections entry was not built");
      fs.writeFileSync(
        path.join(outputDir, "newlandingtest", "sections-loader.js"),
        `import "/${entryFile}";\n`,
      );
    },
  };
}

// Writes dist/version.json after every build.
// The client polls this file to detect new deployments and auto-reloads.
function versionFilePlugin(): Plugin {
  return {
    name: "version-file",
    closeBundle() {
      const version = { buildTime: Date.now() };
      const outDir = path.resolve(__dirname, "dist");
      if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
      fs.writeFileSync(path.join(outDir, "version.json"), JSON.stringify(version));
    },
  };
}

// Link-preview crawlers (WhatsApp…) don't run JS, and these paths aren't files, so the host
// answers them with HTTP 404 + the homepage's tags. This writes a real <path>/index.html —
// the same app shell — with the card page's own tags. The old /digital-card address is kept
// because links to it were already shared (the app then redirects to the new one).
function digitalCardSharePagePlugin(): Plugin {
  const site = "https://www.callshivai.com";
  const pagePaths = [DIGITAL_CARD_HOME, "/digital-card"];
  // Keep in sync with SEO_TITLE / SEO_DESCRIPTION in src/pages/DigitalCardInvitePage.tsx.
  const title = "Free Digital Business Card with QR Code & AI | ShivAI";
  const description =
    "Create a free digital business card with a QR code and a built-in AI Manager. Share it with one link, update it any time and turn every introduction into a lead.";
  // Trailing slash: the host 301s "/path" to "/path/". Both addresses name this one page,
  // so Google folds the old /digital-card result into it.
  const pageUrl = `${site}${DIGITAL_CARD_HOME}/`;
  // Versioned name: changing the picture behind an old URL leaves stale previews in WhatsApp's cache.
  const image = `${site}/og-digital-card-v3.jpg`;
  const tags = [
    `<link data-static-og rel="canonical" href="${pageUrl}" />`,
    `<meta data-static-og name="description" content="${description}" />`,
    `<meta data-static-og property="og:type" content="website" />`,
    `<meta data-static-og property="og:site_name" content="ShivAI" />`,
    `<meta data-static-og property="og:url" content="${pageUrl}" />`,
    `<meta data-static-og property="og:title" content="${title}" />`,
    `<meta data-static-og property="og:description" content="${description}" />`,
    `<meta data-static-og property="og:image" content="${image}" />`,
    `<meta data-static-og property="og:image:secure_url" content="${image}" />`,
    `<meta data-static-og property="og:image:type" content="image/jpeg" />`,
    `<meta data-static-og property="og:image:width" content="1200" />`,
    `<meta data-static-og property="og:image:height" content="630" />`,
    `<meta data-static-og property="og:image:alt" content="Two phones: a ShivAI Prestige digital business card and its AI Manager ready to take a call" />`,
    `<meta data-static-og name="twitter:card" content="summary_large_image" />`,
    `<meta data-static-og name="twitter:title" content="${title}" />`,
    `<meta data-static-og name="twitter:description" content="${description}" />`,
    `<meta data-static-og name="twitter:image" content="${image}" />`,
  ].map((t) => `    ${t}`).join("\n");

  return {
    name: "digital-card-share-page",
    apply: "build",
    closeBundle() {
      const outDir = path.resolve(__dirname, "dist");
      const src = fs.readFileSync(path.join(outDir, "index.html"), "utf8");
      const ogBlock = /(?:[ \t]*<meta data-static-og[^>]*\/>\r?\n?)+/;
      const titleTag = /<title>[\s\S]*?<\/title>/;
      // Fail the build rather than silently ship the homepage's tags if index.html changes shape.
      if (!ogBlock.test(src) || !titleTag.test(src)) throw new Error("digital-card-share-page: index.html tags not found");
      const html = src.replace(ogBlock, `${tags}\n`).replace(titleTag, `<title>${title}</title>`);
      for (const p of pagePaths) {
        const dir = path.join(outDir, ...p.split("/").filter(Boolean));
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, "index.html"), html);
      }
    },
  };
}

// The CDN answers any path that isn't a real file with HTTP 404 (the app still renders, but
// Google drops 404 pages from search). A real <route>/index.html makes these marketing pages
// answer 200. Same app shell; each page sets its own title/canonical once React loads.
function indexablePageFoldersPlugin(): Plugin {
  const routes = ["/pricing", "/faq", "/solutions"];
  return {
    name: "indexable-page-folders",
    apply: "build",
    closeBundle() {
      const outDir = path.resolve(__dirname, "dist");
      const html = fs.readFileSync(path.join(outDir, "index.html"), "utf8");
      for (const r of routes) {
        const dir = path.join(outDir, ...r.split("/").filter(Boolean));
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, "index.html"), html);
      }
    },
  };
}

// Feature + comparison pages: a real <path>/index.html each (answers 200), carrying that page's
// own title, description and canonical for crawlers that don't run JS. React takes over on load.
function seoPagesPlugin(): Plugin {
  const site = "https://www.callshivai.com";
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  return {
    name: "seo-pages",
    apply: "build",
    closeBundle() {
      const outDir = path.resolve(__dirname, "dist");
      const src = fs.readFileSync(path.join(outDir, "index.html"), "utf8");
      const ogBlock = /(?:[ \t]*<meta data-static-og[^>]*\/>\r?\n?)+/;
      const titleTag = /<title>[\s\S]*?<\/title>/;
      if (!ogBlock.test(src) || !titleTag.test(src)) throw new Error("seo-pages: index.html tags not found");
      for (const p of SEO_PAGES) {
        const url = `${site}${p.path}/`;
        const image = `${site}/og-shivai.jpg`;
        const tags = [
          `<link data-static-og rel="canonical" href="${url}" />`,
          `<meta data-static-og name="description" content="${esc(p.description)}" />`,
          `<meta data-static-og property="og:type" content="website" />`,
          `<meta data-static-og property="og:site_name" content="ShivAI" />`,
          `<meta data-static-og property="og:url" content="${url}" />`,
          `<meta data-static-og property="og:title" content="${esc(p.title)}" />`,
          `<meta data-static-og property="og:description" content="${esc(p.description)}" />`,
          `<meta data-static-og property="og:image" content="${image}" />`,
          `<meta data-static-og property="og:image:width" content="1600" />`,
          `<meta data-static-og property="og:image:height" content="900" />`,
          `<meta data-static-og name="twitter:card" content="summary_large_image" />`,
          `<meta data-static-og name="twitter:title" content="${esc(p.title)}" />`,
          `<meta data-static-og name="twitter:image" content="${image}" />`,
        ].map((t) => `    ${t}`).join("\n");
        const html = src.replace(ogBlock, `${tags}\n`).replace(titleTag, `<title>${esc(p.title)}</title>`);
        const dir = path.join(outDir, ...p.path.split("/").filter(Boolean));
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, "index.html"), html);
      }
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), landingPreviewRoute(), landingPreviewSections(), versionFilePlugin(), digitalCardSharePagePlugin(), indexablePageFoldersPlugin(), seoPagesPlugin()],
  optimizeDeps: {
    include: ["lucide-react"],
  },
  server: {
    port: 5174,
  },
  build: {
    minify: "terser",
    sourcemap: false,
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
        pure_funcs: ["console.log", "console.info", "console.warn", "console.debug"],
      },
      format: {
        comments: false,
      },
    },
    rollupOptions: {
      input: {
        app: path.resolve(__dirname, "index.html"),
        landingPreviewSections: path.resolve(__dirname, "src/pages/Website/LandingPreviewSections.tsx"),
      },
      output: {
        manualChunks: {
          // Core React — always needed
          "vendor-react": ["react", "react-dom", "react-router-dom"],
          // Animation library — large, only for landing animations
          "vendor-motion": ["framer-motion"],
          // 3D orb — only used in TryVoice & LoadingFallback
          "vendor-orb": ["react-ai-orb"],
          // LiveKit — only used in dashboard / agent calls
          "vendor-livekit": ["livekit-client"],
          // Carousel — only used in WhatShivaiDo
          "vendor-slick": ["react-slick", "slick-carousel"],
          // Auth & form utilities
          "vendor-form": ["react-hook-form", "@hookform/resolvers", "zod"],
        },
      },
    },
  },
});
