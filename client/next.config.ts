import type { NextConfig } from 'next';

/** Host of the Express API, used so GridFS media can be served through next/image. */
const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000';
let apiHost = 'localhost';
let apiProtocol = 'http';
try {
  const parsed = new URL(apiBaseUrl);
  apiHost = parsed.hostname;
  apiProtocol = parsed.protocol.replace(':', '');
} catch {
  // Fall back to localhost defaults if the env value is malformed.
}

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // The shared modules are vendored into client/src/shared (resolved via the tsconfig
  // `paths` alias added for "@trajectory/shared"), so they compile as ordinary app source.
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      { protocol: apiProtocol as 'http' | 'https', hostname: apiHost },
      { protocol: 'https', hostname: 'trajectorytraining.org' },
      { protocol: 'https', hostname: 'www.trajectorytraining.org' },
    ],
  },
  eslint: {
    // Linting runs as its own CI step; keeping it out of build avoids duplicate slow passes.
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
