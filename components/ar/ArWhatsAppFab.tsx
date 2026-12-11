import { FaWhatsapp } from "react-icons/fa";
import { contactHelpers } from "@/lib/constants";

export function ArWhatsAppFab() {
  return (
    <a
      href={contactHelpers.getWhatsAppUrl("السلام عليكم، أريد حجز تاكسي")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="تواصل معنا عبر واتساب"
      className="fixed bottom-5 left-5 z-50 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl shadow-black/40 hover:scale-105 transition-transform"
    >
      <FaWhatsapp className="w-7 h-7" />
    </a>
  );
}
