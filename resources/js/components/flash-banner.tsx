import { SharedData } from '@/types';
import { usePage } from '@inertiajs/react';

export function FlashBanner() {
    const { flash } = usePage<SharedData>().props;

    if (!flash?.success) {
        return null;
    }

    return <div className="rounded-2xl border border-emerald-300 bg-emerald-100 px-4 py-3 text-sm text-emerald-900">{flash.success}</div>;
}
