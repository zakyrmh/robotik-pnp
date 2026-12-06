export const siteUrl = new URL(
  process.env.SITE_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://robotik-pnp.com",
).origin;
