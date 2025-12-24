/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  webpack: (config, { webpack, isServer }) => {
    // Ignore canvas module (Konva uses browser canvas, not Node.js canvas)
    config.resolve.fallback = {
      ...config.resolve.fallback,
      canvas: false,
    }
    
    // Use IgnorePlugin to completely ignore canvas module
    config.plugins.push(
      new webpack.IgnorePlugin({
        resourceRegExp: /^canvas$/,
      })
    )
    
    return config
  },
  turbopack: {
    resolveAlias: {
      // Point canvas to empty stub (Konva uses browser canvas, not Node.js canvas)
      canvas: './lib/canvas-stub.js',
    },
  },
}

export default nextConfig
