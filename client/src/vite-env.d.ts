/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the Express API (e.g. http://localhost:4000). */
  readonly VITE_API_BASE_URL?: string;
  /** Absolute public origin of this site, used for canonical URLs and JSON-LD. */
  readonly VITE_SITE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
