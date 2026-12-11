"use client";

import { useState } from "react";
import { Loader2, CheckCircle2 } from "lucide-react";
import { submitContactForm } from "@/actions/contact";

const field = "h-12 w-full rounded-lg bg-white/5 border border-white/10 px-4 text-white placeholder:text-white/35 outline-none focus:border-luxury-gold";

export function ArContactForm() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await submitContactForm({ ...form, subject: `[AR] ${form.subject}` });
      if (res.success) setDone(true);
      else setError("يرجى التحقق من البيانات: الرسالة 10 أحرف على الأقل والبريد الإلكتروني صحيح.");
    } catch {
      setError("حدث خطأ. يرجى المحاولة مرة أخرى.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="rounded-2xl border border-luxury-gold/40 bg-white/[0.03] p-8 text-center">
        <CheckCircle2 className="w-12 h-12 text-luxury-gold mx-auto mb-3" />
        <h2 className="text-white text-2xl mb-2">تم إرسال رسالتك</h2>
        <p className="text-white/70">سنرد عليك في أقرب وقت ممكن.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 md:p-8 grid gap-4">
      <h2 className="text-white text-2xl mb-1">أرسل لنا رسالة</h2>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="c-name" className="block text-sm text-white/70 mb-1.5">الاسم *</label>
          <input id="c-name" required minLength={2} value={form.name} onChange={set("name")} className={field} />
        </div>
        <div>
          <label htmlFor="c-email" className="block text-sm text-white/70 mb-1.5">البريد الإلكتروني *</label>
          <input id="c-email" type="email" dir="ltr" required value={form.email} onChange={set("email")} className={`${field} text-right`} />
        </div>
      </div>
      <div>
        <label htmlFor="c-subject" className="block text-sm text-white/70 mb-1.5">الموضوع *</label>
        <input id="c-subject" required minLength={3} value={form.subject} onChange={set("subject")} className={field} />
      </div>
      <div>
        <label htmlFor="c-message" className="block text-sm text-white/70 mb-1.5">الرسالة *</label>
        <textarea id="c-message" required minLength={10} rows={5} value={form.message} onChange={set("message")} className={`${field} h-auto py-3`} />
      </div>
      {error && <p role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-red-200">{error}</p>}
      <button type="submit" disabled={busy}
        className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-luxury-gold text-black font-bold hover:brightness-110 disabled:opacity-60">
        {busy && <Loader2 className="w-5 h-5 animate-spin" />} {busy ? "جارٍ الإرسال..." : "إرسال"}
      </button>
    </form>
  );
}
