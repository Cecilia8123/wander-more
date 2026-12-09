/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<Record<string, unknown>, Record<string, unknown>, unknown>
  export default component
}

interface ImportMetaEnv {
  readonly VITE_DATA_SOURCE?: 'inline' | 'fetch'
  readonly VITE_ROUTER_MODE?: 'history' | 'hash'
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}