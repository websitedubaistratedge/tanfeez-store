import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { LegalView } from "@/components/pages/LegalView";

export const generateMetadata = (): Promise<Metadata> =>
  pageMeta({
    path: "/terms",
    title: { en: "Terms of Sale", ar: "شروط البيع" },
    description: { en: "Ordering, payment, delivery, installation and warranty terms for TANFEEZ furniture bought online or in our Dubai factory.", ar: "شروط الطلب والدفع والتوصيل والتركيب والضمان لأثاث تنفيذ المشترى عبر الإنترنت أو من مصنعنا في دبي." },
  });

export default function TermsPage() {
  return <LegalView kind="terms" />;
}
