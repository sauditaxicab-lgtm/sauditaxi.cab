"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { submitBookingForm } from "@/actions/booking";
import { contactHelpers } from "@/lib/constants";

// The admin panel is in English: store English values, show Arabic labels.
const VEHICLES = [
  { value: "Toyota Camry", label: "تويوتا كامري – 4 ركاب", ar: "تويوتا كامري", max: 4 },
  { value: "Hyundai Staria", label: "هيونداي ستاريا – 7 ركاب", ar: "هيونداي ستاريا", max: 7 },
  { value: "Hyundai H1 Starex", label: "هيونداي H1 ستاركس – 7 ركاب", ar: "هيونداي H1 ستاركس", max: 7 },
  { value: "GMC Yukon XL", label: "جي إم سي يوكن XL – 7 ركاب", ar: "جي إم سي يوكن XL", max: 7 },
  { value: "Toyota HiAce", label: "تويوتا هايس – 11 راكبًا", ar: "تويوتا هايس", max: 11 },
  { value: "Toyota Coaster", label: "تويوتا كوستر – 17 راكبًا", ar: "تويوتا كوستر", max: 17 },
];

const SERVICES = [
  { value: "Airport Transfer", label: "نقل من / إلى المطار" },
  { value: "Umrah Transfer", label: "نقل المعتمرين بين المدن" },
  { value: "Ziyarat Tour", label: "جولة زيارة" },
  { value: "Sightseeing", label: "جولة سياحية" },
  { value: "Intercity", label: "تاكسي بين المدن" },
  { value: "VIP", label: "خدمة كبار الشخصيات" },
];

const CODES = ["+966", "+971", "+965", "+974", "+973", "+968", "+92", "+91", "+880", "+62", "+60", "+20", "+90", "+44", "+1"];

const field = "h-12 w-full rounded-lg bg-white/5 border border-white/10 px-4 text-white placeholder:text-white/35 outline-none focus:border-luxury-gold";
const label = "block text-sm text-white/70 mb-1.5";

/** "14:30" -> "2:30 PM", the format the English form sends. */
function to12h(t: string) {
  const [h, m] = t.split(":").map(Number);
  if (Number.isNaN(h)) return t;
  const ampm = h >= 12 ? "PM" : "AM";
  return `${h % 12 || 12}:${String(m || 0).padStart(2, "0")} ${ampm}`;
}

export function ArBookingForm() {
  const params = useSearchParams();
  const preset = VEHICLES.find((v) => v.ar === params.get("vehicle") || v.value === params.get("vehicle"));

  const [service, setService] = useState(SERVICES[0].value);
  const [vehicle, setVehicle] = useState(preset?.value || VEHICLES[0].value);
  const [pickup, setPickup] = useState("");
  const [dropoff, setDropoff] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [passengers, setPassengers] = useState("1");
  const [luggage, setLuggage] = useState("");
  const [flight, setFlight] = useState("");
  const [name, setName] = useState("");
  const [code, setCode] = useState("+966");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const max = VEHICLES.find((v) => v.value === vehicle)?.max || 17;
  const today = new Date().toISOString().slice(0, 10);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const digits = phone.replace(/\D/g, "").replace(/^0+/, "");
    if (digits.length < 6) {
      setError("يرجى إدخال رقم جوال صحيح.");
      return;
    }
    setBusy(true);
    try {
      const res = await submitBookingForm({
        serviceType: service,
        vehicle,
        pickupLocation: pickup,
        destinations: [dropoff],
        date,
        time: time ? to12h(time) : "",
        passengers: Number(passengers),
        luggage,
        flightNumber: flight || undefined,
        name,
        email: email || null,
        phone: `${code}${digits}`,
        driverInstructions: `[Arabic site – reply in Arabic] ${notes}`.trim(),
      });
      if (res.success) setDone(true);
      else setError("تعذر إرسال الحجز. يرجى المحاولة مرة أخرى أو التواصل معنا عبر واتساب.");
    } catch {
      setError("حدث خطأ. يرجى المحاولة مرة أخرى أو التواصل معنا عبر واتساب.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="rounded-2xl border border-luxury-gold/40 bg-white/[0.03] p-8 md:p-10 text-center">
        <CheckCircle2 className="w-14 h-14 text-luxury-gold mx-auto mb-4" />
        <h2 className="text-white text-3xl mb-3">تم استلام طلب الحجز</h2>
        <p className="text-white/70 text-lg leading-8 mb-6">
          شكرًا لك {name}. سنتواصل معك قريبًا على الرقم <span dir="ltr">{code} {phone}</span> لتأكيد الحجز وإرسال عرض السعر.
        </p>
        <a href={contactHelpers.getWhatsAppUrl(`السلام عليكم، أرسلت طلب حجز من ${pickup} إلى ${dropoff} بتاريخ ${date}`)}
          target="_blank" rel="noopener noreferrer"
          className="inline-flex h-12 items-center gap-2 px-6 rounded-full bg-[#25D366] text-white font-semibold hover:bg-[#1ebe5a]">
          <FaWhatsapp className="w-5 h-5" /> تابع على واتساب
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 md:p-8 grid gap-6">
      <fieldset className="grid gap-4">
        <legend className="text-white text-xl font-bold mb-2">تفاصيل الرحلة</legend>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="ar-service" className={label}>نوع الخدمة *</label>
            <select id="ar-service" value={service} onChange={(e) => setService(e.target.value)} className={field}>
              {SERVICES.map((s) => <option key={s.value} value={s.value} className="bg-luxury-black">{s.label}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="ar-vehicle" className={label}>السيارة *</label>
            <select id="ar-vehicle" value={vehicle} onChange={(e) => setVehicle(e.target.value)} className={field}>
              {VEHICLES.map((v) => <option key={v.value} value={v.value} className="bg-luxury-black">{v.label}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="ar-pickup" className={label}>مكان الانطلاق *</label>
            <input id="ar-pickup" required value={pickup} onChange={(e) => setPickup(e.target.value)} className={field} placeholder="مثال: مطار جدة – الصالة 1" />
          </div>
          <div>
            <label htmlFor="ar-dropoff" className={label}>الوجهة *</label>
            <input id="ar-dropoff" required value={dropoff} onChange={(e) => setDropoff(e.target.value)} className={field} placeholder="مثال: فندق في مكة المكرمة" />
          </div>
          <div>
            <label htmlFor="ar-date" className={label}>التاريخ *</label>
            <input id="ar-date" type="date" required min={today} value={date} onChange={(e) => setDate(e.target.value)} className={field} />
          </div>
          <div>
            <label htmlFor="ar-time" className={label}>الوقت *</label>
            <input id="ar-time" type="time" required value={time} onChange={(e) => setTime(e.target.value)} className={field} />
          </div>
          <div>
            <label htmlFor="ar-pax" className={label}>عدد الركاب * (الحد الأقصى {max})</label>
            <input id="ar-pax" type="number" required min={1} max={max} value={passengers} onChange={(e) => setPassengers(e.target.value)} className={field} />
          </div>
          <div>
            <label htmlFor="ar-bags" className={label}>عدد الحقائب</label>
            <input id="ar-bags" type="number" min={0} value={luggage} onChange={(e) => setLuggage(e.target.value)} className={field} placeholder="0" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="ar-flight" className={label}>رقم الرحلة الجوية (اختياري)</label>
            <input id="ar-flight" dir="ltr" value={flight} onChange={(e) => setFlight(e.target.value)} className={`${field} text-right`} placeholder="SV 123" />
          </div>
        </div>
      </fieldset>

      <fieldset className="grid gap-4">
        <legend className="text-white text-xl font-bold mb-2">بيانات التواصل</legend>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="ar-name" className={label}>الاسم الكامل *</label>
            <input id="ar-name" required minLength={2} value={name} onChange={(e) => setName(e.target.value)} className={field} />
          </div>
          <div>
            <label htmlFor="ar-phone" className={label}>رقم الجوال (واتساب) *</label>
            <div className="flex gap-2" dir="ltr">
              <select aria-label="رمز الدولة" value={code} onChange={(e) => setCode(e.target.value)} className={`${field} w-28 shrink-0 px-2`}>
                {CODES.map((c) => <option key={c} value={c} className="bg-luxury-black">{c}</option>)}
              </select>
              <input id="ar-phone" type="tel" required inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className={field} placeholder="5X XXX XXXX" />
            </div>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="ar-email" className={label}>البريد الإلكتروني (اختياري)</label>
            <input id="ar-email" type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} className={`${field} text-right`} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="ar-notes" className={label}>ملاحظات للسائق</label>
            <textarea id="ar-notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)}
              className={`${field} h-auto py-3`} placeholder="مثال: كرسي طفل، توقف للإحرام، عدد الحقائب الكبيرة..." />
          </div>
        </div>
      </fieldset>

      {error && <p role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-red-200">{error}</p>}

      <div className="flex flex-col sm:flex-row gap-3">
        <button type="submit" disabled={busy}
          className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-luxury-gold text-black font-bold hover:brightness-110 disabled:opacity-60">
          {busy && <Loader2 className="w-5 h-5 animate-spin" />} {busy ? "جارٍ الإرسال..." : "أرسل طلب الحجز"}
        </button>
        <a href={contactHelpers.getWhatsAppUrl("السلام عليكم، أريد حجز تاكسي")} target="_blank" rel="noopener noreferrer"
          className="inline-flex h-12 items-center justify-center gap-2 px-6 rounded-full bg-[#25D366] text-white font-semibold hover:bg-[#1ebe5a]">
          <FaWhatsapp className="w-5 h-5" /> أو احجز عبر واتساب
        </a>
      </div>
      <p className="text-white/50 text-sm">لا يلزم الدفع الآن. سنرسل لك عرض السعر والتأكيد قبل الرحلة.</p>
    </form>
  );
}
