// import preact from '@preact/preset-vite'
// import { defineConfig } from 'vite'

// // https://vite.dev/config/
// export default defineConfig({
//   base: '/Taskreminder/',
//   devtools: {
//     // Remove this `apply` property to enable devtools for build as well
//     apply: 'serve',
//   },
//   plugins: [preact()],
// })

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/Taskreminder/',
})
