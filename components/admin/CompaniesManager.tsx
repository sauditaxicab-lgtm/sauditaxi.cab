'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, Loader2, Phone, Mail, X, FilePlus2 } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { saveCompany, deleteCompany } from '@/actions/invoices';
import { type Company, formatMoney } from '@/lib/invoices';
import { phoneDigits } from '@/lib/booking-admin';

const inputCls = 'w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-luxury-gold';
const empty = { name: '', contact_name: '', phone: '', email: '', address: '', vat_number: '', notes: '' };

export interface CompanyRow extends Company {
    invoiceCount: number;
    outstanding: number;
}

export default function CompaniesManager({ companies }: { companies: CompanyRow[] }) {
    const router = useRouter();
    const [editId, setEditId] = useState<string | 'new' | null>(null);
    const [form, setForm] = useState(empty);
    const [busy, setBusy] = useState(false);

    const open = (c?: Company) => {
        setEditId(c ? c.id : 'new');
        setForm(c ? {
            name: c.name, contact_name: c.contact_name || '', phone: c.phone || '', email: c.email || '',
            address: c.address || '', vat_number: c.vat_number || '', notes: c.notes || '',
        } : empty);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const save = async (e: React.FormEvent) => {
        e.preventDefault();
        setBusy(true);
        const res = await saveCompany({ ...form, id: editId && editId !== 'new' ? editId : undefined });
        setBusy(false);
        if (!res.success) return toast.error(res.error);
        toast.success('Company saved');
        setEditId(null);
        router.refresh();
    };

    const remove = async (c: Company) => {
        if (!confirm(`Delete company ${c.name}?`)) return;
        const res = await deleteCompany(c.id);
        if (!res.success) return toast.error(res.error);
        toast.success('Company deleted');
        router.refresh();
    };

    const field = (key: keyof typeof empty, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
        <label className="space-y-1">
            <span className="text-xs font-semibold text-gray-600">{label}</span>
            <input className={inputCls} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} {...props} />
        </label>
    );

    return (
        <div className="space-y-4">
            {editId ? (
                <form onSubmit={save} className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
                    <h2 className="font-bold text-gray-900">{editId === 'new' ? 'New company' : 'Edit company'}</h2>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {field('name', 'Company name *', { required: true })}
                        {field('contact_name', 'Contact person')}
                        {field('phone', 'Phone', { inputMode: 'tel', placeholder: '+966 5x xxx xxxx' })}
                        {field('email', 'Email', { type: 'email' })}
                        {field('vat_number', 'VAT / CR number')}
                        {field('address', 'Address')}
                    </div>
                    <label className="block space-y-1">
                        <span className="text-xs font-semibold text-gray-600">Internal notes</span>
                        <textarea rows={2} className={inputCls} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Agreed rates, billing contact, etc. (not shown to the client)" />
                    </label>
                    <div className="flex gap-2 justify-end">
                        <button type="button" onClick={() => setEditId(null)} className="h-9 px-4 rounded-md border border-gray-300 text-sm inline-flex items-center gap-1"><X className="w-4 h-4" /> Cancel</button>
                        <button disabled={busy} className="h-9 px-4 rounded-md bg-luxury-gold font-bold text-sm inline-flex items-center gap-1">{busy && <Loader2 className="w-4 h-4 animate-spin" />}Save</button>
                    </div>
                </form>
            ) : (
                <button onClick={() => open()} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-luxury-gold text-black text-sm font-bold"><Plus className="w-4 h-4" /> Add Company</button>
            )}

            <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
                <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50 border-b border-gray-200 text-gray-600">
                        <tr>
                            <th className="px-4 py-3 font-medium">Company</th>
                            <th className="px-4 py-3 font-medium hidden md:table-cell">Contact</th>
                            <th className="px-4 py-3 font-medium text-right">Invoices</th>
                            <th className="px-4 py-3 font-medium text-right">Outstanding</th>
                            <th className="px-4 py-3" />
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {companies.map((c) => (
                            <tr key={c.id}>
                                <td className="px-4 py-3">
                                    <div className="font-medium text-gray-900">{c.name}</div>
                                    <div className="text-xs text-gray-500">{[c.contact_name, c.vat_number && `VAT/CR ${c.vat_number}`].filter(Boolean).join(' · ')}</div>
                                </td>
                                <td className="px-4 py-3 hidden md:table-cell">
                                    <div className="flex gap-2 items-center">
                                        {c.phone && <a href={`tel:${c.phone}`} className="p-1.5 rounded border border-gray-200" aria-label="Call"><Phone className="w-4 h-4" /></a>}
                                        {c.phone && <a href={`https://wa.me/${phoneDigits(c.phone)}`} target="_blank" rel="noopener noreferrer" className="p-1.5 rounded border border-gray-200 text-[#128C7E]" aria-label="WhatsApp"><FaWhatsapp className="w-4 h-4" /></a>}
                                        {c.email && <a href={`mailto:${c.email}`} className="p-1.5 rounded border border-gray-200" aria-label="Email"><Mail className="w-4 h-4" /></a>}
                                        {!c.phone && !c.email && '—'}
                                    </div>
                                </td>
                                <td className="px-4 py-3 text-right">
                                    {c.invoiceCount > 0
                                        ? <Link href={`/admin/invoices?q=${encodeURIComponent(c.name)}`} className="text-blue-700 hover:underline">{c.invoiceCount}</Link>
                                        : <span className="text-gray-400">0</span>}
                                </td>
                                <td className={`px-4 py-3 text-right font-semibold ${c.outstanding > 0 ? 'text-red-700' : 'text-gray-400'}`}>{formatMoney(c.outstanding)}</td>
                                <td className="px-4 py-3 text-right whitespace-nowrap">
                                    <Link href={`/admin/invoices/new?company=${c.id}`} className="inline-flex items-center gap-1 px-2 py-1 mr-1 rounded border border-gray-200 text-xs font-semibold hover:bg-gray-50"><FilePlus2 className="w-3.5 h-3.5" /> Invoice</Link>
                                    <button onClick={() => open(c)} className="p-1.5 text-gray-500 hover:text-gray-900" aria-label="Edit"><Pencil className="w-4 h-4" /></button>
                                    <button onClick={() => remove(c)} className="p-1.5 text-red-500 hover:text-red-700" aria-label="Delete"><Trash2 className="w-4 h-4" /></button>
                                </td>
                            </tr>
                        ))}
                        {companies.length === 0 && <tr><td colSpan={5} className="p-10 text-center text-gray-500">No companies yet. Add hotels, travel agents and corporate clients you bill regularly.</td></tr>}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
