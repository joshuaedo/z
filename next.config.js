/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['uploadthing.com', 'lh3.googleusercontent.com', 'utfs.io'],
    // An uploaded picture never changes at its address, so keep small copies for a month
    minimumCacheTTL: 60 * 60 * 24 * 31,
  },
};

module.exports = nextConfig;
