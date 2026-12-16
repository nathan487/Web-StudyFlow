import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [react()],
  test: {
    include: ['tests/unit/**/*.test.{ts,tsx}'],
  },
  base: './',
  build: {
    rollupOptions: {
      output: {
        onlyExplicitManualChunks: true,
        // 页面与第三方依赖分开缓存。统计图表只在进入统计页后加载。
        manualChunks(id) {
          if (/\/node_modules\/(echarts|zrender)\//.test(id)) return 'charts'
          if (/\/node_modules\/(react|react-dom|react-router|react-router-dom)\//.test(id))
            return 'react'
          if (id.includes('/node_modules/antd/')) return 'antd'
        },
      },
    },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
  },
})
