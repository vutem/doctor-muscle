import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  // O arquivo único precisa carregar tudo dentro do HTML.
  build: mode === 'unico' ? { outDir: 'dist-unico', assetsInlineLimit: 1e8, cssCodeSplit: false, modulePreload: false } : mode === 'teste' ? { outDir: 'dist-teste' } : {},
}))
