import type { Bahasa } from "../types";

type Localized = Record<Bahasa, string>;
type Package = { name: Localized; price: Localized };

// Edit these values and rebuild. Use the full price and billing period in each language.
export const business = {
  adminWhatsApp: "", // [FILL IN] International number, including country code.
  packages: [] as Package[], // [FILL IN] Available packages and prices.
  operator: { id: "", en: "", zh: "" } as Localized, // [FILL IN] Public operator name or introduction.
  maintainer: "finansiapurba-cae", // Public owner listed in README.md under Contributors.
  customDomain: "", // [FILL IN] Public HTTPS origin once the domain is connected.
  // The live site, never a preview: search engines, shared cards and WhatsApp messages use this address.
  currentOrigin: "https://olympic-edu.pucciedu21.workers.dev",
};

const canonical = new URL(business.customDomain || business.currentOrigin);
if (canonical.protocol !== "https:" || canonical.pathname !== "/" || canonical.search || canonical.hash || canonical.username || canonical.password) {
  throw new Error("business.customDomain must be an HTTPS origin");
}
export const siteOrigin = canonical.origin;

export function adminChat(message: string): string | undefined {
  const number = business.adminWhatsApp.trim().replace(/[ +()-]/g, "");
  if (!/^[1-9]\d{6,14}$/.test(number)) return;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
