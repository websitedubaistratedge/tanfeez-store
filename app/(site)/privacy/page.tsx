import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { LegalView } from "@/components/pages/LegalView";

export const generateMetadata = (): Promise<Metadata> =>
  pageMeta({
    path: "/privacy",
    title: { en: "Privacy Policy", ar: "سياسة الخصوصية" },
    description: { en: "How TANFEEZ collects, uses and protects your personal data when you shop or request a quote.", ar: "كيف تجمع تنفيذ بياناتك الشخصية وتستخدمها وتحميها عند التسوق أو طلب عرض سعر." },
  });

export default function PrivacyPage() {
  return <LegalView kind="privacy" />;
}
