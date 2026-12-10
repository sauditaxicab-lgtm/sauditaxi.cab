import { BOOKING_STATUSES } from '@/lib/booking-admin';

const EXTRA: Record<string, string> = {
    new: 'bg-blue-100 text-blue-800',
    read: 'bg-gray-100 text-gray-600',
};

export default function StatusBadge({ status }: { status?: string | null }) {
    const value = status || 'pending';
    const known = BOOKING_STATUSES.find((s) => s.value === value);
    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wide whitespace-nowrap ${known?.cls || EXTRA[value] || 'bg-gray-100 text-gray-700'}`}>
            {known?.label || value}
        </span>
    );
}

export function formatDateTime(value?: string | null) {
    if (!value) return '';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    return d.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function formatDate(value?: string | null) {
    if (!value) return '';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}
