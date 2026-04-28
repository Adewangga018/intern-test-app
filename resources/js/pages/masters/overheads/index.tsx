import { FlashBanner } from '@/components/flash-banner';
import InputError from '@/components/input-error';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem } from '@/types';
import { Head, router, useForm } from '@inertiajs/react';
import { FormEvent, useEffect, useState } from 'react';

interface OverheadItem {
    id: number;
    name: string;
    cost_per_liter: number;
    is_active: boolean;
    description: string | null;
}

interface Props {
    overheads: OverheadItem[];
}

const emptyForm = {
    name: '',
    cost_per_liter: '0',
    is_active: '1',
    description: '',
};

export default function OverheadsPage({ overheads }: Props) {
    const [editingId, setEditingId] = useState<number | null>(null);
    const form = useForm(emptyForm);
    const { recentlySuccessful, reset } = form;
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Overhead', href: '/masters/overheads' },
    ];

    useEffect(() => {
        if (!recentlySuccessful) {
            return;
        }

        setEditingId(null);
        reset();
    }, [recentlySuccessful, reset]);

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (editingId) {
            form.put(`/masters/overheads/${editingId}`, { preserveScroll: true });
            return;
        }
        form.post('/masters/overheads', { preserveScroll: true });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Overhead" />
            <div className="flex flex-1 flex-col gap-6 p-4">
                <PageHeader
                    eyebrow="Master Data"
                    title="Biaya Overhead"
                    description="Masukkan biaya overhead per liter produksi. Nilai ini akan dibebankan otomatis ke setiap batch produksi sesuai total volume output."
                />
                <FlashBanner />

                <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
                    <Card className="rounded-3xl">
                        <CardHeader>
                            <CardTitle>{editingId ? 'Edit Overhead' : 'Tambah Overhead'}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form className="space-y-4" onSubmit={submit}>
                                <div>
                                    <Label htmlFor="name">Nama Overhead</Label>
                                    <Input id="name" className="mt-2" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} />
                                    <InputError message={form.errors.name} className="mt-1" />
                                </div>
                                <div>
                                    <Label htmlFor="cost_per_liter">Biaya per Liter</Label>
                                    <Input
                                        id="cost_per_liter"
                                        type="number"
                                        step="0.01"
                                        className="mt-2"
                                        value={form.data.cost_per_liter}
                                        onChange={(e) => form.setData('cost_per_liter', e.target.value)}
                                    />
                                    <InputError message={form.errors.cost_per_liter} className="mt-1" />
                                </div>
                                <div>
                                    <Label htmlFor="is_active">Status</Label>
                                    <select
                                        id="is_active"
                                        className="mt-2 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                        value={form.data.is_active}
                                        onChange={(e) => form.setData('is_active', e.target.value)}
                                    >
                                        <option value="1">Aktif</option>
                                        <option value="0">Nonaktif</option>
                                    </select>
                                    <InputError message={form.errors.is_active} className="mt-1" />
                                </div>
                                <div>
                                    <Label htmlFor="description">Catatan</Label>
                                    <textarea
                                        id="description"
                                        className="mt-2 min-h-28 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                        value={form.data.description}
                                        onChange={(e) => form.setData('description', e.target.value)}
                                    />
                                    <InputError message={form.errors.description} className="mt-1" />
                                </div>
                                <div className="flex gap-3">
                                    <Button type="submit">{editingId ? 'Simpan Perubahan' : 'Tambah Overhead'}</Button>
                                    {editingId ? (
                                        <Button type="button" variant="outline" onClick={() => { setEditingId(null); form.reset(); form.clearErrors(); }}>
                                            Batal
                                        </Button>
                                    ) : null}
                                </div>
                            </form>
                        </CardContent>
                    </Card>

                    <Card className="rounded-3xl">
                        <CardHeader>
                            <CardTitle>Daftar Overhead</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <table className="min-w-full text-sm">
                                    <thead className="text-left text-slate-500">
                                        <tr>
                                            <th className="py-2">Nama</th>
                                            <th className="py-2">Biaya/Liter</th>
                                            <th className="py-2">Status</th>
                                            <th className="py-2">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {overheads.map((overhead) => (
                                            <tr key={overhead.id} className="border-t align-top">
                                                <td className="py-3">
                                                    <p className="font-medium">{overhead.name}</p>
                                                    <p className="text-xs text-slate-500">{overhead.description}</p>
                                                </td>
                                                <td className="py-3">Rp {overhead.cost_per_liter.toLocaleString('id-ID')}</td>
                                                <td className="py-3">{overhead.is_active ? 'Aktif' : 'Nonaktif'}</td>
                                                <td className="py-3">
                                                    <div className="flex gap-2">
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() => {
                                                                setEditingId(overhead.id);
                                                                form.setData({
                                                                    name: overhead.name,
                                                                    cost_per_liter: String(overhead.cost_per_liter),
                                                                    is_active: overhead.is_active ? '1' : '0',
                                                                    description: overhead.description ?? '',
                                                                });
                                                            }}
                                                        >
                                                            Edit
                                                        </Button>
                                                        <Button type="button" size="sm" variant="destructive" onClick={() => router.delete(`/masters/overheads/${overhead.id}`, { preserveScroll: true })}>
                                                            Hapus
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
