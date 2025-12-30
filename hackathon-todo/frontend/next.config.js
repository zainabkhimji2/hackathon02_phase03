/** @type {import('next').NextConfig} */
const nextConfig = {
  typedRoutes: true,
  images: {
    domains: ['localhost', 'your-api-domain.com'],
  },
}

export default nextConfig