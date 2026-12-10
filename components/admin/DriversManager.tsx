'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, Loader2, Phone, X } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { saveDriver, deleteDriver } from '@/actions/admin-bookings';
import { type Driver, phoneDigits } from '@/lib/booking-admin';

const inputCls = 'w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-luxury-gold';
const empty = { name: '', phone: '', vehicle: '', plate: '', active: true };

export default function DriversManager({ drivers }: { drivers: Driver[] }) {
    const router = useRouter();
    const [editId, setEditId] = useState<string | 'new' | null>(null);
    const [form, setForm] = useState(empty);
    const [busy, setBusy] = useState(false);

    const open = (d?: Driver) => {
        setEditId(d ? d.id : 'new');
        setForm(d ? { name: d.name, phone: d.phone || '', vehicle: d.vehicle || '', plate: d.plate || '', active: d.active } : empty);
    };

    const save = async (e: React.FormEvent) => {
        e.preventDefault();
        setBusy(true);
        const res = await saveDriver({ ...form, id: editId && editId !== 'new' ? editId : undefined });
        setBusy(false);
        if (!res.success) return toast.error(res.error);
        toast.success('Driver saved');
        setEditId(null);
        router.refresh();
    };

    const remove = async (d: Driver) => {
        if (!confirm(`Delete driver ${d.name}?`)) return;
        const res = await deleteDriver(d.id);
        if (!res.success) return toast.error(res.error);
        toast.success('Driver deleted');
        router.refresh();
    };

    return (
        <div className="space-y-4">
            {editId ? (
                <form onSubmit={save} className="bg-white rounded-xl border border-gray-200 p-5 grid sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
                    <label className="space-y-1"><span className="text-xs font-semibold text-gray-600">Name *</span><input className={inputCls} required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
                    <label className="space-y-1"><span className="text-xs font-semibold text-gray-600">Phone</span><input className={inputCls} inputMode="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+966 5x xxx xxxx" /></label>
                    <label className="space-y-1"><span className="text-xs font-semibold text-gray-600">Vehicle</span><input className={inputCls} value={form.vehicle} onChange={(e) => setForm({ ...form, vehicle: e.target.value })} placeholder="e.g. GMC Yukon 2023" /></label>
                    <label className="space-y-1"><span className="text-xs font-semibold text-gray-600">Plate</span><input className={inputCls} value={form.plate} onChange={(e) => setForm({ ...form, plate: e.target.value })} /></label>
                    <div className="flex gap-2">
                        <label className="flex items-center gap-1.5 text-sm h-9"><input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /> Active</label>
                        <button type="button" onClick={() => setEditId(null)} className="h-9 w-9 flex items-center justify-center rounded-md border border-gray-300" aria-label="Cancel"><X className="w-4 h-4" /></button>
                        <button disabled={busy} className="h-9 px-4 rounded-md bg-luxury-gold font-bold text-sm inline-flex items-center gap-1">{busy && <Loader2 className="w-4 h-4 animate-spin" />}Save</button>
                    </div>
                </form>
            ) : (
                <button onClick={() => open()} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-luxury-gold text-black text-sm font-bold"><Plus className="w-4 h-4" /> Add Driver</button>
            )}

            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50 border-b border-gray-200 text-gray-600">
                        <tr><th className="px-4 py-3 font-medium">Driver</th><th className="px-4 py-3 font-medium hidden sm:table-cell">Vehicle</th><th className="px-4 py-3 font-medium">Contact</th><th className="px-4 py-3" /></tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {drivers.map((d) => (
                            <tr key={d.id} className={d.active ? '' : 'opacity-50'}>
                                <td className="px-4 py-3 font-medium">{d.name}{!d.active && <span className="ml-2 text-xs text-gray-500">(inactive)</span>}</td>
                                <td className="px-4 py-3 hidden sm:table-cell text-gray-600">{[d.vehicle, d.plate].filter(Boolean).join(' · ') || '—'}</td>
                                <td className="px-4 py-3">
                                    {d.phone ? (
                                        <div className="flex gap-2">
                                            <a href={`tel:${d.phone}`} className="p-1.5 rounded border border-gray-200" aria-label="Call"><Phone className="w-4 h-4" /></a>
                                            <a href={`https://wa.me/${phoneDigits(d.phone)}`} target="_blank" rel="noopener noreferrer" className="p-1.5 rounded border border-gray-200 text-[#128C7E]" aria-label="WhatsApp"><FaWhatsapp className="w-4 h-4" /></a>
                                            <span className="text-gray-600 self-center hidden md:inline">{d.phone}</span>
                                        </div>
                                    ) : '—'}
                                </td>
                                <td className="px-4 py-3 text-right whitespace-nowrap">
                                    <button onClick={() => open(d)} className="p-1.5 text-gray-500 hover:text-gray-900" aria-label="Edit"><Pencil className="w-4 h-4" /></button>
                                    <button onClick={() => remove(d)} className="p-1.5 text-red-500 hover:text-red-700" aria-label="Delete"><Trash2 className="w-4 h-4" /></button>
                                </td>
                            </tr>
                        ))}
                        {drivers.length === 0 && <tr><td colSpan={4} className="p-10 text-center text-gray-500">No drivers saved yet.</td></tr>}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
