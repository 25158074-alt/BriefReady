import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/BriefReady/',
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
    allowedHosts: [
      '3000-irfu4ve504bv7cw3phcbo-bef899aa.sg1.manus.computer',
      '8328-irfu4ve504bv7cw3phcbo-bef899aa.sg1.manus.computer',
    ],
  },
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
})
