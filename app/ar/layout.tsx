import { Cairo } from "next/font/google";
import { ArNavbar } from "@/components/ar/ArNavbar";
import { ArFooter } from "@/components/ar/ArFooter";
import { ArWhatsAppFab } from "@/components/ar/ArWhatsAppFab";
import { ArDocumentDir } from "@/components/ar/ArDocumentDir";

const cairo = Cairo({ subsets: ["arabic", "latin"], weight: ["400", "600", "700", "800"], display: "swap", variable: "--font-cairo" });

// Sets <html lang/dir> before first paint; ArDocumentDir keeps it right on client navigation.
const setDir = `document.documentElement.lang='ar';document.documentElement.dir='rtl';`;

export default function ArabicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div lang="ar" dir="rtl" className={`${cairo.variable} ar-root flex flex-col min-h-screen bg-luxury-black text-white`}>
      <script dangerouslySetInnerHTML={{ __html: setDir }} />
      <ArDocumentDir />
      <style>{`
        .ar-root { --font-serif: var(--font-cairo), Tahoma, sans-serif; --font-sans: var(--font-cairo), Tahoma, sans-serif; font-family: var(--font-cairo), Tahoma, sans-serif; }
        .ar-root, .ar-root * { letter-spacing: 0 !important; }
        .ar-root h1, .ar-root h2, .ar-root h3 { font-family: var(--font-cairo), Tahoma, sans-serif; font-weight: 700; line-height: 1.4; }
      `}</style>
      <ArNavbar />
      <main className="flex-grow">{children}</main>
      <ArFooter />
      <ArWhatsAppFab />
    </div>
  );
}
