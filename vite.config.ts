import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { VitePWA } from "vite-plugin-pwa";
import { splitVocabulary } from "./scripts/split-vocabulary";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [
    splitVocabulary(),
    react(),
    mode === "development" && componentTagger(),
    VitePWA({
      injectRegister: "auto",
      registerType: "autoUpdate",
      includeAssets: [
        "favicon.ico",
        "placeholder.svg",
        "robots.txt",
      ],
      workbox: {
        cleanupOutdatedCaches: true,
        // The reviewed bank measures about16.8 MB UTF-8 after Finnish03.
        // Retain offline access with headroom for the remaining language blocks.
        maximumFileSizeToCacheInBytes: 20 * 1024 * 1024,
        // The editor dev panel is allowlist-gated and never used by players;
        // keep its large chunk out of the offline precache manifest.
        // Recordings are cached when they are played, not all downloaded in advance.
        globIgnores: ["**/DevPanel-*.js", "ljud/**"],
        globPatterns: ["**/*.{js,css,html,ico,png,svg,mp3,woff,woff2}", "assets/spraklekar-*.webp", "assets/om-*.webp"],
        navigateFallbackDenylist: [/^\/~oauth/],
        runtimeCaching: [
          {
            urlPattern: ({ url, sameOrigin }) => sameOrigin && url.pathname.startsWith("/ljud/"),
            handler: "CacheFirst",
            options: { cacheName: "blomkampen-ljud", cacheableResponse: { statuses: [200] }, rangeRequests: true, expiration: { maxEntries: 400 } },
          },
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "google-fonts-cache",
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "gstatic-fonts-cache",
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
      manifest: {
        name: "Blomkampen - Ordspel för barn",
        short_name: "Blomkampen",
        description: "Ett roligt ordspel för barn med hangman, teckenspråk och mer!",
        theme_color: "#f5c518",
        background_color: "#fffdf0",
        display: "standalone",
        orientation: "portrait",
        scope: "/",
        // Keep id "/" so apps already on a home screen are updated, not duplicated.
        id: "/",
        start_url: "/dela/svenska/engelska",
        icons: [
          {
            src: "/favicon.ico",
            sizes: "64x64",
            type: "image/x-icon",
          },
          {
            src: "/pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "/pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any maskable",
          },
        ],
      },
    }),
  ].filter(Boolean),
  // Parse large vocabulary JSON at runtime instead of expanding every property
  // into Rollup syntax nodes; keep production builds within the default Node heap.
  json: { stringify: true },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        // Keep the expanded word bank independently cacheable under the
        // existing offline limit, instead of combining it with all app code.
        manualChunks(id) {
          if (id.endsWith('/src/content/published.json')) return 'published-vocabulary';
          if (id.endsWith('/src/content/otherLanguages.ts')) return 'other-languages';
          const geographyDetail = id.match(/\/src\/content\/geography-detail\/(\d+)\.json$/);
          if (geographyDetail) return `geography-detail-${geographyDetail[1]}`;
          if (id.endsWith('/src/content/geography.json')) return 'geography-world';
        },
      },
    },
  },
}));



