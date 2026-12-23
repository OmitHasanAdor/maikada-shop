/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
   remotePatterns: [
  // Cloudinary (admin upload)
  
  {
    protocol: "https",
    hostname: "res.cloudinary.com",
    pathname: "/**",
  },
  // Google image search / demo thumbs
  {
    protocol: "https",
    hostname: "encrypted-tbn0.gstatic.com",
    pathname: "/**",
  },
  {
    protocol: "https",
    hostname: "encrypted-tbn1.gstatic.com",
    pathname: "/**",
  },
  {
    protocol: "https",
    hostname: "encrypted-tbn2.gstatic.com",
    pathname: "/**",
  },
  {
    protocol: "https",
    hostname: "encrypted-tbn3.gstatic.com",
    pathname: "/**",
  },
  {
    protocol: "https",
    hostname: "lh3.googleusercontent.com",
    pathname: "/**",
  },
  // ImgBB
  {
    protocol: "https",
    hostname: "i.ibb.co",
    pathname: "/**",
  },
  {
    protocol: "https",
    hostname: "ibb.co",
    pathname: "/**",
  },
  // Imgur
  {
    protocol: "https",
    hostname: "i.imgur.com",
    pathname: "/**",
  },
  {
    protocol: "https",
    hostname: "imgur.com",
    pathname: "/**",
  },
  // Postimages
  {
    protocol: "https",
    hostname: "i.postimg.cc",
    pathname: "/**",
  },
  // Catbox / litterbox
  {
    protocol: "https",
    hostname: "files.catbox.moe",
    pathname: "/**",
  },
  // Placeholder / test
  {
    protocol: "https",
    hostname: "placehold.co",
    pathname: "/**",
  },
  {
    protocol: "https",
    hostname: "images.unsplash.com",
    pathname: "/**",
  },
],
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "maikada.shop" }],
        destination: "https://www.maikada.shop/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;