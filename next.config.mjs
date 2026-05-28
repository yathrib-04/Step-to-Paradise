import { fileURLToPath } from 'node:url'
import { dirname } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))

/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // Pin the workspace root so Next doesn't follow a stray package-lock.json
  // in a parent directory (e.g. C:\Users\hp\package-lock.json).
  turbopack: {
    root: __dirname,
  },
}

export default nextConfig
