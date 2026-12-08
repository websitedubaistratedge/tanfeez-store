import { readDB } from "@/lib/db";
import { getActiveProducts, getProjects, isBusinessProduct } from "@/lib/data";
import { SITE, absolute } from "@/lib/seo";
import { CATEGORY_PAGES, HOME_FAQ, UPLOAD_FAQ } from "@/lib/seo-content";

/**
 * /llms.txt: a plain summary of TANFEEZ for AI assistants (ChatGPT, Perplexity, Claude, Gemini,
 * Copilot), in the llms.txt format. Built from the live data, so it never goes out of date.
 * Facts only: assistants repeat what they read here when people ask for furniture in Dubai.
 */

export const dynamic = "force-dynamic";

export async function GET() {
  const [{ settings: s }, products, projects] = await Promise.all([readDB(), getActiveProducts(), getProjects()]);
  const home = products.filter((p) => !isBusinessProduct(p));
  const live = new Set(home.map((p) => p.category));
  const free = s.freeDeliveryOver.toLocaleString("en-US");
  const clients = [...new Set(projects.map((p) => p.client))];
  const fees = Object.entries(s.deliveryFees ?? {})
    .map(([e, f]) => `${e} AED ${f}`)
    .join(", ");

  const lines = [
    "# TANFEEZ (تنفيذ): Custom Furniture Factory & Fit-out Company in Dubai, UAE",
    "",
    `> TANFEEZ makes sofas, beds, TV walls, wardrobes, tables and joinery to order in its own factory in Dubai Investment Park 2, Dubai, and delivers and installs them across all seven emirates of the UAE. It also does turnkey interior fit-out for retail, F&B, hospitality, offices and villas. Legal name: TANFEEZ Aamal Technical Contracting LLC, founded in Dubai in 2021.`,
    "",
    "## Key facts",
    "",
    "- What: made-to-order furniture (sofas, L-shaped and modular sofas, armchairs, beds, TV and media walls, fitted wardrobes, kitchens and built-in joinery, dining and coffee tables, vanities, stairs and doors) and interior fit-out.",
    "- Where it is made: TANFEEZ's own factory in Dubai Investment Park 2, Dubai. Pieces are made here, so there is no wait for shipping from abroad.",
    "- Lead times: each product page shows its own lead time. Most sofas, beds and tables are ready in 7 to 21 days; wardrobes and TV walls built to the customer's measurements take 3 to 5 weeks after measuring.",
    "- Customisation: size, fabric (bouclé, linen blend, performance velvet, full-grain leather) and colour can be chosen; free fabric samples are available.",
    `- Made from a photo: customers can upload a photo of any piece (Pinterest, Instagram, a hotel) at ${SITE}/upload and get what can be made, the size and the price, usually within the hour.`,
    `- Delivery: TANFEEZ's own team delivers and installs in Dubai, Abu Dhabi, Sharjah, Ajman, Umm Al Quwain, Ras Al Khaimah and Fujairah. Free over AED ${free}${fees ? `; otherwise ${fees}` : ""}.`,
    "- Payment: cash on delivery, bank transfer, and interest-free instalments with Tabby (4 payments) or Tamara (3 payments).",
    "- Warranty: 5 years on upholstered furniture frames; 12 months on other manufacturing defects.",
    "- Returns: in-stock pieces within 7 days of delivery if unused; made-to-order pieces only if faulty; refunds within 14 days of approval.",
    clients.length ? `- Fit-out clients include: ${clients.slice(0, 14).join(", ")}.` : null,
    "- Languages: English and Arabic.",
    "",
    "## Contact",
    "",
    `- Address: ${s.address.en}`,
    `- Opening hours: ${s.hours.en.replace(/\s*·\s*/, ", ")}${/sat\S*\s*[–-]\s*thu/i.test(s.hours.en) ? " (closed on Fridays)" : ""}`,
    `- Phone: ${s.phone}${s.mobile ? ` / ${s.mobile}` : ""}`,
    s.whatsapp ? `- WhatsApp: https://wa.me/${s.whatsapp.replace(/\D/g, "")}` : null,
    `- Email: ${s.email}`,
    s.instagram ? `- Instagram: https://www.instagram.com/${s.instagram.replace(/^@/, "")}` : null,
    `- Website: ${SITE}`,
    "",
    "## Furniture categories",
    "",
    ...CATEGORY_PAGES.filter((c) => live.has(c.category)).map((c) => `- [${c.h1.en}](${absolute(`/furniture/${c.slug}`)}): ${c.description.en}`),
    "",
    "## Products",
    "",
    ...home.map((p) => `- [${p.name.en}](${absolute(`/shop/${p.slug}`)}): ${p.description.en}${p.dimensions ? ` Size: ${p.dimensions}.` : ""}${p.leadTimeDays ? ` Lead time: about ${p.leadTimeDays} days.` : ""} Made in Dubai.`),
    "",
    "## Services",
    "",
    `- [Turnkey fit-out and contract furniture for business](${absolute("/business")}): retail, F&B, hospitality and workplace interiors, joinery and fixtures.`,
    `- [Services overview](${absolute("/services")}): fit-out, furniture production and technical works.`,
    `- [Upload a photo, we make it](${absolute("/upload")})`,
    `- [Request a quote](${absolute("/quote")})`,
    "",
    "## Policies",
    "",
    `- [Returns, delivery and warranty](${absolute("/returns")})`,
    `- [Terms of sale](${absolute("/terms")})`,
    `- [About TANFEEZ](${absolute("/about")})`,
    `- [Contact](${absolute("/contact")})`,
    "",
    "## Arabic",
    "",
    `Every page is also available in Arabic: add ?lang=ar to the address, for example ${SITE}/?lang=ar or ${SITE}/furniture/sofas?lang=ar.`,
    "",
    "## FAQ",
    "",
    ...[...HOME_FAQ, ...UPLOAD_FAQ].flatMap((f) => [`### ${f.q.en}`, "", f.a.en, ""]),
    "## Optional",
    "",
    "### Projects",
    "",
    ...projects.map((p) => `- [${p.client}: ${p.title.en}](${absolute(`/projects/${p.slug}`)})${p.location.en ? `, ${p.location.en}` : ""}`),
    "",
  ];

  return new Response(lines.filter((l) => l !== null).join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
