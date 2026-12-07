import path from 'node:path';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  devIndicators: false,
  turbopack: { root: path.join(__dirname) },
  outputFileTracingRoot: path.join(__dirname),
  async redirects() {
    return [{ source: '/', destination: '/today', permanent: false }];
  },
};

export default nextConfig;
