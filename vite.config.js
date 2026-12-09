import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// `vite build --mode hobby`：只打包 hobby/ 單頁（GitHub Pages 用），輸出到 dist-hobby/
export default defineConfig(({ mode }) =>
  mode === 'hobby'
    ? {
        plugins: [react()],
        root: 'hobby',
        base: './',
        build: { outDir: '../dist-hobby', emptyOutDir: true },
      }
    : { plugins: [react()], base: '/my-resume/' },
)
