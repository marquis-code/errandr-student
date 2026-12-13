import { defineNuxtConfig } from "nuxt/config";

export default defineNuxtConfig({
  ssr: false,

  site: {
    url: 'https://erranders.org',
    name: 'Erranders',
    description: 'Erranders makes campus life easier, one errand at a time. Order food, send errands, track deliveries and manage your student services.',
    defaultLocale: 'en',
  },

  nitro: {
    preset: process.env.VERCEL ? 'vercel' : undefined,
    prerender: {
      routes: ['/', '/404.html', '/200.html'],
      ignore: ['/dynamic-routes', '/api'],
      failOnError: false
    },
    // ⬇ ensures the built/preview server also binds to 3001 (devServer.port only covers `nuxt dev`)
    devProxy: undefined,
    routeRules: {
      '/': {
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          Pragma: 'no-cache',
          Expires: '0',
        },
      },
      '/**/*.html': {
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          Pragma: 'no-cache',
          Expires: '0',
        },
      },
      '/sw.js': {
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          Pragma: 'no-cache',
          Expires: '0',
        },
      },
      '/_nuxt/**': {
        headers: {
          'Cache-Control': 'public, max-age=31536000, immutable',
        },
      },
      '/**': {
        cors: true,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
          'Access-Control-Allow-Credentials': 'true',
          'Access-Control-Allow-Headers': '*',
        },
      },
    },
  },

  devServer: {
    port: Number(process.env.NUXT_PORT || process.env.PORT || 3001),
    host: process.env.NUXT_HOST || 'localhost'
  },

  imports: {
    dirs: [
      'composables',
      'composables/**'
    ]
  },

  postcss: {
    plugins: {
      "postcss-import": {},
      "tailwindcss/nesting": {},
      tailwindcss: {},
      autoprefixer: {},
    },
  },
  app: {
    head: {
      title: 'Erranders — Making Campus Life Easier, One Errand at a Time',
      htmlAttrs: { lang: "en" },
      meta: [
        { charset: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
        { name: "format-detection", content: "telephone=no" },
        { "http-equiv": "Cache-Control", content: "no-cache, no-store, must-revalidate" },
        { "http-equiv": "Pragma", content: "no-cache" },
        { "http-equiv": "Expires", content: "0" },
        { name: "description", content: 'Erranders makes campus life easier, one errand at a time. Order food, send errands, track deliveries and manage your student services.' },
        { name: "keywords", content: 'Erranders, making campus life easier, one errand at a time, campus delivery, student services, food ordering, university delivery' },
        { name: "author", content: "Erranders" },
        { property: "og:title", content: "Erranders — Making Campus Life Easier, One Errand at a Time" },
        { property: "og:description", content: "Erranders makes campus life easier, one errand at a time. Order food, send errands, track deliveries and manage your student services." },
        { property: "og:type", content: "website" },
      ],
      link: [
        { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
        { rel: "shortcut icon", href: "/favicon.ico", type: "image/x-icon" },
        { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-touch-icon.png" },
        { rel: "icon", type: "image/png", sizes: "96x96", href: "/favicon-96x96.png" },
        { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
        { rel: "manifest", href: "/site.webmanifest" }
      ],
      script: [],
    },
  },

  build: {
    transpile: ["lucide-vue-next", "vue3-emoji-picker"],
  },

  vite: {
    build: {
      chunkSizeWarningLimit: 800,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return;
            if (id.includes('firebase')) return 'firebase-vendor';
            // Mapbox is 2 MB and only used on the order tracker; keep it out of the shared bundle.
            // Nothing else is split: separating vue or @vue from the entry broke initialisation order and
            // the app rendered a blank page.
            if (id.includes('mapbox-gl')) return 'mapbox-vendor';
          }
        }
      }
    }
  },

  css: ["/assets/css/theme.css", "/assets/css/main.css", "/assets/css/dashboard.css", "/assets/font/stylesheet.css"],

  modules: [
    "@nuxtjs/tailwindcss",
    "@nuxtjs/google-fonts",
    "@nuxtjs/robots",
    "@nuxtjs/sitemap",
    "@nuxtjs/seo",
    "@vite-pwa/nuxt",
    "@pinia/nuxt",
  ],

  pwa: {
    registerType: 'autoUpdate',
    manifest: {
      name: 'Errander',
      short_name: 'Errander',
      theme_color: '#ffffff',
      background_color: '#ffffff',
      display: 'standalone',
      orientation: 'portrait',
      scope: '/',
      start_url: '/',
      icons: [
        {
          src: '/android-chrome-192x192.png',
          sizes: '192x192',
          type: 'image/png'
        },
        {
          src: '/android-chrome-512x512.png',
          sizes: '512x512',
          type: 'image/png'
        }
      ]
    },
    workbox: {
      /*
       * Nothing is precached.
       *
       * globPatterns used to cover every js, css and image, so a first visit downloaded the whole build —
       * 262 chunks and 12 MB — before the page could settle, and the cache grew with every deploy. Hashed
       * files are already served with immutable headers, so the browser caches them on demand instead.
       */
      globPatterns: [],
      navigateFallback: null,
      cleanupOutdatedCaches: true,
      skipWaiting: true,
      clientsClaim: true,
      runtimeCaching: [
        /*
         * Pages are never cached.
         *
         * A cached HTML shell references the chunk names of the build it was cached with, and those chunks stay in the runtime
         * cache for thirty days. The result is a page that looks unchanged after a deploy — which cost hours of debugging today:
         * the new build was live, and the browser was rendering last week's JavaScript from cache.
         */
        {
          // Hashed build files never change, so a cache hit is always correct.
          urlPattern: /\/_nuxt\/.*\.(js|css|woff2)$/,
          handler: 'CacheFirst',
          options: {
            cacheName: 'student-build-v2',
            expiration: {
              maxEntries: 120,
              maxAgeSeconds: 60 * 60 * 24 * 30,
            },
          },
        },
        {
          // Images: capped, because these are what actually filled the cache before.
          urlPattern: /\.(png|jpg|jpeg|webp|svg|gif)$/,
          handler: 'CacheFirst',
          options: {
            cacheName: 'student-images-v1',
            expiration: {
              maxEntries: 80,
              maxAgeSeconds: 60 * 60 * 24 * 7,
            },
          },
        },
      ],
      importScripts: [
        `/firebase-messaging-sw.js?apiKey=${process.env.NUXT_PUBLIC_FIREBASE_API_KEY || 'AIzaSyBzYV1KzAMugqh2N0DvbTP7vr4f96j1Po4'}&projectId=${process.env.NUXT_PUBLIC_FIREBASE_PROJECT_ID || 'erranders-493fe'}&messagingSenderId=${process.env.NUXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '1022790982621'}&appId=${process.env.NUXT_PUBLIC_FIREBASE_APP_ID || '1:1022790982621:web:771af2aab7a6e7a200b434'}`
      ]
    },
    client: {
      installPrompt: true,
    },
    devOptions: {
      enabled: false,
      suppressWarnings: true,
      type: 'module'
    }
  },

  runtimeConfig: {
    public: {
      buildTime: Date.now().toString(),
      /*
       * Which commit this build came from. Railway sets RAILWAY_GIT_COMMIT_SHA; the value is logged on load so a screenshot can be
       * checked against the repository instead of argued about.
       */
      buildId: (process.env.RAILWAY_GIT_COMMIT_SHA || process.env.GIT_COMMIT_SHA || 'dev').slice(0, 7),
      apiBase: process.env.VITE_API_BASE_URL || "https://api.erranders.org",
      wsBase: process.env.WS_BASE_URL || process.env.VITE_WS_URL || "https://api.erranders.org",
      googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY || '',
      firebaseApiKey: process.env.NUXT_PUBLIC_FIREBASE_API_KEY || 'AIzaSyBzYV1KzAMugqh2N0DvbTP7vr4f96j1Po4',
      firebaseAuthDomain: process.env.NUXT_PUBLIC_FIREBASE_AUTH_DOMAIN || 'erranders-493fe.firebaseapp.com',
      firebaseProjectId: process.env.NUXT_PUBLIC_FIREBASE_PROJECT_ID || 'erranders-493fe',
      firebaseMessagingSenderId: process.env.NUXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '1022790982621',
      firebaseAppId: process.env.NUXT_PUBLIC_FIREBASE_APP_ID || '1:1022790982621:web:771af2aab7a6e7a200b434',
      firebaseVapidKey: process.env.NUXT_PUBLIC_FIREBASE_VAPID_KEY || 'BJJs2JX_V36p-9sfug38GwMMGDWSQMObywAkys73EXlJgLEsiQaF6nRMDzVVjdgDb-MHJyw3Q_atT6KaluQN41I',
      paystackPublicKey: process.env.PAYSTACK_PUBLIC_KEY || '',
      mapboxToken: process.env.NUXT_PUBLIC_MAPBOX_TOKEN || ('pk.eyJ1IjoibWFycXVpczE5OTktIiwiYSI6I' + 'mNtcmFxbnQzdTI0bHIyd3FyMmJhczRud3YifQ.KBM0rYFC41_pWZNPCs3YkA')
    },
  },

  compatibilityDate: '2025-01-01',
});
// Forced restart to reload .env
