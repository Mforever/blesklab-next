import type { NextConfig } from 'next';

const isProd = process.env.NODE_ENV === 'production';

// CSP учитывает Яндекс.Метрику и VK Video iframe.
// 'unsafe-inline' для script/style нужен Next.js (инлайн-гидрация) и Метрике;
// 'unsafe-eval' в dev нужен для React Refresh.
const cspDirectives = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isProd ? '' : " 'unsafe-eval'"} https://mc.yandex.ru https://mc.yandex.com https://yastatic.net https://vk.com https://vk.ru https://vkvideo.ru`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob: https:",
  "media-src 'self' blob: https:",
  "frame-src 'self' https://vk.com https://vk.ru https://vkvideo.ru https://www.vk.com https://www.vkvideo.ru https://yandex.ru https://yandex.com https://*.yandex.ru",
  "connect-src 'self' https://mc.yandex.ru https://mc.yandex.com https://*.yandex.ru",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  "upgrade-insecure-requests",
].join('; ');

const nextConfig: NextConfig = {
  reactStrictMode: true,

  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'blesklab.ru',
      },
      {
        protocol: 'https',
        hostname: 'www.blesklab.ru',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
      },
    ],
  },

  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },

  experimental: {
    optimizeCss: true,
  },

  compress: true,

  async headers() {
    const securityHeaders = [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      {
        key: 'Permissions-Policy',
        value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
      },
      { key: 'Content-Security-Policy', value: cspDirectives },
    ];
    if (isProd) {
      securityHeaders.push({
        key: 'Strict-Transport-Security',
        value: 'max-age=31536000; includeSubDomains',
      });
    }
    return [
      {
        source: '/(.*)',
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
