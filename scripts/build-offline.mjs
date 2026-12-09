import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'

const root = fileURLToPath(new URL('../', import.meta.url))
const images = path.join(root, 'src/assets/img').split(path.sep).join('/') + '/'
await build({
  root,
  configLoader: 'runner',
  base: './',
  define: {
    'import.meta.env.VITE_DATA_SOURCE': '"inline"',
    'import.meta.env.VITE_ROUTER_MODE': '"hash"',
  },
  css: { preprocessorMaxWorkers: 0 },
  plugins: [{
    name: 'offline-entry',
    enforce: 'pre',
    config(config) {
      config.build.rollupOptions.output = {
        format: 'iife',
        inlineDynamicImports: true,
        entryFileNames: 'app.js',
        assetFileNames: asset => asset.name?.endsWith('.css') ? 'app.css' : 'assets/[name]-[hash][extname]',
      }
    },
    load(id) {
      const [filename, query] = id.split('?')
      if (!filename.startsWith(images) || !new URLSearchParams(query).has('url')) return
      const relative = path.relative(root, filename).split(path.sep).map(encodeURIComponent).join('/')
      return 'export default ' + JSON.stringify('./' + relative)
    },
  }],
  build: {
    outDir: path.join(root, 'offline'),
    emptyOutDir: false,
    copyPublicDir: false,
    cssCodeSplit: false,
    modulePreload: false,
    rollupOptions: { input: path.join(root, 'src/main.ts') },
  },
})
