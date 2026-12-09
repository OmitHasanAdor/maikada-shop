export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/dashboard/",
          "/signin",
          "/signup",
          "/checkout",
          "/cart",
          "/wishlist",
          "/order-success",
          "/api/",
        ],
      },
    ],
    sitemap: "https://maikada.shop/sitemap.xml",
  };
}