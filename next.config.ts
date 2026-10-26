import { fileURLToPath } from 'node:url';

import type { NextConfig } from 'next';

const projectRoot = fileURLToPath(new URL('.', import.meta.url));

const nextConfig: NextConfig = {
  cacheComponents: false,
  partialPrefetching: false,
  experimental: {
    serverActions: {
      // Foto nota dibatasi oleh MAX_UPLOAD_SIZE_MB (default 5 MB). Batas body
      // action diberi ruang untuk overhead multipart.
      bodySizeLimit: '10mb',
    },
  },
  turbopack: {
    root: projectRoot,
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
