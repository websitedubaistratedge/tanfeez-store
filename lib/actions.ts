"use server";

import { cookies, headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { mutate, readDB, uid } from "./db";
import { saveUpload } from "./uploads";
import type { Lang, Message, Order, QuoteRequest } from "./types";
import { configPrice, DEFAULT_MATERIALS, describeConfig, isAvailable } from "./configurator";
import { notify } from "./notify";
import { PROVIDER_FOR, ready, startPayment } from "./payments";
import { currentCustomer, saveCustomer } from "./customers";
import { LEGAL_UPDATED } from "./legal";

export async function setLang(lang: Lang) {
  (await cookies()).set("lang", lang, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  revalidatePath("/", "layout");
}

const clean = (v: unknown, max = 500) => String(v ?? "").trim().slice(0, max);
const digits = (v: string) => v.replace(/\D/g, "");

// ───────── Orders ─────────
export type CheckoutInput = {
  items: { productId: string; qty: number; finish?: string; size?: string; material?: string; colour?: string }[];
  customer: Order["customer"];
  payment: Order["payment"];
  notes?: string;
  /** The customer ticked "I agree to the Terms of sale and Returns policy". */
  agreed?: boolean;
};

export async function placeOrder(input: CheckoutInput): Promise<{ ok: true; number: string; redirect?: string } | { ok: false; error: string }> {
  const c = input.customer;
  if (!clean(c.name) || digits(c.phone).length < 8 || !clean(c.address) || !clean(c.emirate))
    return { ok: false, error: "missing" };
  if (!input.items?.length) return { ok: false, error: "empty" };
  if (!input.agreed) return { ok: false, error: "terms" };
  const me = await currentCustomer();
  const { payments: pay, showPrices } = (await readDB()).settings;
  // While prices are hidden (Admin → Settings), nothing can be ordered online: customers ask on WhatsApp.
  if (showPrices !== true) return { ok: false, error: "paused" };
  if (input.payment === "card" && !ready(pay, "ziina")) return { ok: false, error: "gateway" };
  // Online payment when the chosen method's provider is switched on in Admin → Payments;
  // otherwise Tabby/Tamara orders are arranged by the team as before.
  const provider = PROVIDER_FOR[input.payment as keyof typeof PROVIDER_FOR];
  const online = !!provider && ready(pay, provider);

  const order = await mutate((db) => {
    const fabrics = db.settings.materials ?? DEFAULT_MATERIALS;
    const lines = input.items
      .map((it) => {
        const p = db.products.find((x) => x.id === it.productId && x.status === "active");
        if (!p || p.priceOnRequest) return null;
        // Only colours the piece is really available in can be ordered.
        if (it.material && !isAvailable(p, it.colour)) return null;
        // Price is always recomputed on the server from the chosen configuration.
        const sizeIndex = it.size ? Math.max(0, p.sizes.indexOf(it.size)) : 0;
        const price = it.material ? configPrice(p, { material: it.material, size: sizeIndex }, fabrics).total : p.salePrice || p.price;
        const finish = it.material ? describeConfig(p, { material: it.material, colour: it.colour }, "en", fabrics) : clean(it.finish, 80);
        return {
          productId: p.id,
          slug: p.slug,
          name: p.name.en,
          image: p.images[0],
          price,
          qty: Math.max(1, Math.min(20, Math.floor(it.qty))),
          finish: finish || undefined,
          size: clean(it.size, 80) || undefined,
        };
      })
      .filter(Boolean) as Order["items"];
    if (!lines.length) throw new Error("no valid items");
    const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
    const fee = db.settings.deliveryFees[c.emirate] ?? 300;
    const delivery = subtotal >= db.settings.freeDeliveryOver ? 0 : fee;
    const total = subtotal + delivery;
    const n = `TNF-${db.counters.order++}`;
    const at = new Date().toISOString();
    for (const l of lines) {
      const p = db.products.find((x) => x.id === l.productId)!;
      p.stock = Math.max(0, p.stock - l.qty);
    }
    const order: Order = {
      id: uid(),
      number: n,
      customer: {
        name: clean(c.name, 120),
        phone: clean(c.phone, 40),
        email: clean(c.email, 160),
        emirate: clean(c.emirate, 40),
        area: clean(c.area, 120),
        address: clean(c.address, 300),
      },
      items: lines,
      subtotal,
      delivery,
      vat: Math.round((total / 1.05) * 0.05),
      total,
      payment: (["bank", "tabby", "tamara", "card"] as const).find((x) => x === input.payment) ?? "cod",
      notes: clean(input.notes, 1000),
      customerId: me?.id,
      termsVersion: LEGAL_UPDATED,
      status: "new",
      history: [{ status: "new", at }],
      createdAt: at,
    };
    db.orders.unshift(order);
    return order;
  }).catch(() => null);

  if (!order) return { ok: false, error: "invalid" };
  // First order from an account: remember the delivery details for next time.
  if (me && !me.address)
    await saveCustomer({ ...me, phone: me.phone || order.customer.phone, emirate: order.customer.emirate, area: order.customer.area, address: order.customer.address }).catch(() => {});
  revalidatePath("/admin", "layout");

  if (online) {
    const history = me ? (await readDB()).orders.filter((o) => o.customerId === me.id && o.id !== order.id) : [];
    const h = await headers();
    const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
    const origin = `${h.get("x-forwarded-proto") ?? (/^(localhost|127\.)/.test(host) ? "http" : "https")}://${host}`;
    const lang = (await cookies()).get("lang")?.value === "ar" ? "ar" : "en";
    const started = await startPayment(order, { origin, lang, customer: me, history });
    await mutate((db) => {
      const o = db.orders.find((x) => x.id === order.id);
      if (!o) return;
      if (started.ok) {
        o.gateway = started.gateway;
        return;
      }
      // The provider said no: release the stock and close this attempt.
      for (const it of o.items) {
        const p = db.products.find((x) => x.id === it.productId);
        if (p) p.stock += it.qty;
      }
      o.status = "cancelled";
      o.history.push({ status: "cancelled", at: new Date().toISOString() });
      o.notes = [o.notes, `Online payment didn't start: ${started.message}`].filter(Boolean).join("\n");
    });
    // The team hears about it once the payment is confirmed (lib/payments.ts).
    return started.ok ? { ok: true, number: order.number, redirect: started.url } : { ok: false, error: started.reason === "rejected" ? `${provider}_rejected` : "gateway" };
  }

  await notify({ kind: "order", order });
  return { ok: true, number: order.number };
}

export async function trackOrder(number: string, phone: string) {
  const db = await readDB();
  const o = db.orders.find(
    (x) => x.number.toLowerCase() === clean(number).toLowerCase() && digits(x.customer.phone).endsWith(digits(phone).slice(-7))
  );
  if (!o || digits(phone).length < 7) return null;
  return {
    number: o.number,
    status: o.status,
    history: o.history,
    createdAt: o.createdAt,
    total: o.total,
    items: o.items.map((i) => ({ name: i.name, qty: i.qty, image: i.image })),
  };
}

// ───────── Quote requests ─────────
export async function submitQuote(fd: FormData): Promise<{ ok: true; number: string } | { ok: false }> {
  const name = clean(fd.get("name"), 120);
  const phone = clean(fd.get("phone"), 40);
  const email = clean(fd.get("email"), 160);
  if (!name || digits(phone).length < 8) return { ok: false };

  const files: string[] = [];
  for (const f of fd.getAll("files").slice(0, 5)) {
    if (f instanceof File) {
      const url = await saveUpload(f, 10, true);
      if (url) files.push(url);
    }
  }
  const service = clean(fd.get("service"), 20) as QuoteRequest["service"];
  const req = await mutate((db) => {
    const n = `RQ-${db.counters.request++}`;
    const req: QuoteRequest = {
      id: uid(),
      number: n,
      service: ["fitout", "furniture", "technical", "custom"].includes(service) ? service : "fitout",
      space: clean(fd.get("space"), 80),
      area: clean(fd.get("area"), 20),
      emirate: clean(fd.get("emirate"), 40),
      budget: clean(fd.get("budget"), 40),
      timeline: clean(fd.get("timeline"), 40),
      details: clean(fd.get("details"), 4000),
      product: clean(fd.get("product"), 160) || undefined,
      files,
      contact: { name, company: clean(fd.get("company"), 120), phone, email },
      status: "new",
      notes: [],
      createdAt: new Date().toISOString(),
    };
    db.requests.unshift(req);
    return req;
  });
  revalidatePath("/admin", "layout");
  await notify({ kind: req.service === "samples" ? "samples" : "quote", req });
  return { ok: true, number: req.number };
}

// ───────── Photo designs (/upload) ─────────
/** "pin.it/abc" or "https://…" → a safe http(s) link, or "" when it isn't one. */
function cleanLink(v: unknown) {
  const raw = clean(v, 500).split(/\s+/)[0] ?? "";
  if (!raw) return "";
  const url = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    const u = new URL(url);
    return /^https?:$/.test(u.protocol) && u.hostname.includes(".") ? u.toString() : "";
  } catch {
    return "";
  }
}

export async function submitPhoto(
  fd: FormData
): Promise<{ ok: true; number: string } | { ok: false; error: "contact" | "photo" | "upload" }> {
  const name = clean(fd.get("name"), 120);
  const phone = clean(fd.get("phone"), 40);
  if (!name || digits(phone).length < 8) return { ok: false, error: "contact" };
  const link = cleanLink(fd.get("link"));
  const photos = fd.getAll("files").filter((f): f is File => f instanceof File && f.size > 0).slice(0, 5);
  if (!photos.length && !link) return { ok: false, error: "photo" };

  const files: string[] = [];
  for (const f of photos) {
    const url = await saveUpload(f, 10, true);
    if (url) files.push(url);
  }
  // Photos were chosen but none could be stored, and there is no link to go on: let the customer retry.
  if (photos.length && !files.length && !link) return { ok: false, error: "upload" };

  const piece = clean(fd.get("piece"), 60);
  const lost = photos.length - files.length;
  const details = [
    clean(fd.get("notes"), 2000),
    link && `Link: ${link}`,
    lost > 0 && `${lost} photo${lost > 1 ? "s" : ""} could not be saved: ask the customer to send ${lost > 1 ? "them" : "it"} on WhatsApp.`,
    fd.get("lang") === "ar" && "Reply in Arabic.",
  ].filter(Boolean).join("\n\n");

  const req = await mutate((db) => {
    const req: QuoteRequest = {
      id: uid(),
      number: `RQ-${db.counters.request++}`,
      service: "photo",
      space: piece || "Not sure",
      emirate: clean(fd.get("emirate"), 40),
      budget: "",
      timeline: "",
      details,
      files,
      contact: { name, phone, email: clean(fd.get("email"), 160) },
      status: "new",
      notes: [],
      createdAt: new Date().toISOString(),
    };
    db.requests.unshift(req);
    return req;
  });
  revalidatePath("/admin", "layout");
  await notify({ kind: "quote", req });
  return { ok: true, number: req.number };
}

// ───────── Fabric samples ─────────
export async function requestSamples(input: {
  swatches: string[];
  product?: string;
  name: string;
  phone: string;
  email: string;
  emirate: string;
  address: string;
}): Promise<{ ok: true; number: string } | { ok: false }> {
  const name = clean(input.name, 120);
  const phone = clean(input.phone, 40);
  const swatches = (input.swatches || []).slice(0, 4).map((s) => clean(s, 60)).filter(Boolean);
  if (!name || digits(phone).length < 8 || !swatches.length || !clean(input.address)) return { ok: false };
  const req = await mutate((db) => {
    const n = `RQ-${db.counters.request++}`;
    const req: QuoteRequest = {
      id: uid(),
      number: n,
      service: "samples",
      space: "Fabric samples",
      emirate: clean(input.emirate, 40),
      budget: "Free",
      timeline: "2–3 days",
      details: `Samples requested: ${swatches.join(", ")}\nDeliver to: ${clean(input.address, 300)}`,
      product: clean(input.product, 160) || undefined,
      files: [],
      contact: { name, phone, email: clean(input.email, 160) },
      status: "new",
      notes: [],
      createdAt: new Date().toISOString(),
    };
    db.requests.unshift(req);
    return req;
  });
  revalidatePath("/admin", "layout");
  await notify({ kind: req.service === "samples" ? "samples" : "quote", req });
  return { ok: true, number: req.number };
}

// ───────── Contact & newsletter ─────────
export async function sendMessage(fd: FormData): Promise<{ ok: boolean }> {
  const name = clean(fd.get("name"), 120);
  const email = clean(fd.get("email"), 160);
  const message = clean(fd.get("message"), 4000);
  if (!name || !email.includes("@") || !message) return { ok: false };
  const msg: Message = {
    id: uid(),
    name,
    email,
    phone: clean(fd.get("phone"), 40),
    subject: clean(fd.get("subject"), 160) || "Website enquiry",
    message,
    read: false,
    createdAt: new Date().toISOString(),
  };
  await mutate((db) => {
    db.messages.unshift(msg);
  });
  revalidatePath("/admin", "layout");
  await notify({ kind: "message", msg });
  return { ok: true };
}

export async function subscribe(email: string): Promise<{ ok: boolean }> {
  const e = clean(email, 160);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) return { ok: false };
  await mutate((db) => {
    db.messages.unshift({
      id: uid(),
      name: "Newsletter",
      email: e,
      subject: "Newsletter sign-up",
      message: `${e} subscribed to new collection updates.`,
      read: false,
      createdAt: new Date().toISOString(),
    });
  });
  return { ok: true };
}
