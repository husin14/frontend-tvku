import type { NextConfig } from "next";

// Portal berita internal sudah dipindah ke Jateng News; link lama /berita diarahkan ke sana.
const jatengNews = (process.env.NEXT_PUBLIC_JATENGNEWS_URL || 'https://jateng.news').replace(/\/+$/, '');

const nextConfig: NextConfig = {
  output: 'standalone',
  async redirects() {
    return [
      { source: '/:lang(en|id)?/berita/show/:slug', destination: `${jatengNews}/show/:slug`, permanent: true },
      { source: '/:lang(en|id)?/berita/:path*', destination: `${jatengNews}/`, permanent: true },
      { source: '/:lang(en|id)?/berita', destination: `${jatengNews}/`, permanent: true },
      // Halaman siaran langsung pindah ke /live; link lama /livestream tetap berfungsi.
      { source: '/livestream', destination: '/live', permanent: true },
      { source: '/:lang(en|id)/livestream', destination: '/:lang/live', permanent: true },
    ];
  },
  // eslint: {
  //   ignoreDuringBuilds: true,
  // },
  /* async redirects() {
      return[
        {
          source: '/',
          destination:'/id/',
          permanent: true,
        }
      ]
  }, */
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'api.tvku.tv',
        port: '',
        pathname: '/**',
        search: '',
      },
      {
        protocol: 'https',
        hostname: 'apidev.tvku.tv',
        port: '',
        pathname: '/**',
        search: '',
      },
      {
        protocol: 'https',
        hostname: 'storage.tvku.tv',
        port: '',
        pathname: '/**',
        search: '',
      },
      {
        protocol: 'https',
        hostname: 'tvku.tv',
        port: '',
        pathname: '/**',
        search: '',
      },
      {
        protocol: 'https',
        hostname: 'storagetest.tvku.tv',
        port: '',
        pathname: '/**',
        search: '',
      },
    ],
  }
};


export default nextConfig;
