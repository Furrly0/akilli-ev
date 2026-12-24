// Sitenin yayındaki adresi. Vercel bu değişkeni derlerken kendisi verir.
const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const siteUrl = domain ? `https://${domain}` : "http://localhost:3000";
