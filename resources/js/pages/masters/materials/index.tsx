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

interface MaterialItem {
    id: number;
    code: string;
    name: string;
    unit: string;
    standard_usage_per_bottle: number;
    unit_cost: number;
    stock_quantity: number;
    minimum_stock: number;
    is_active: boolean;
    notes: string | null;
}

interface Props {
    category: 'raw' | 'support';
    pageTitle: string;
    materials: MaterialItem[];
}

const inputClassName = 'mt-2';
const textareaClassName =
    'mt-2 min-h-28 w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring';
const selectClassName =
    'mt-2 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring';

const emptyForm = {
    code: '',
    name: '',
    unit: '',
    standard_usage_per_bottle: '0',
    unit_cost: '0',
    stock_quantity: '0',
    minimum_stock: '0',
    is_active: '1',
    notes: '',
};

export default function MaterialsPage({ category, pageTitle, materials }: Props) {
    const [editingId, setEditingId] = useState<number | null>(null);

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: pageTitle, href: category === 'raw' ? '/masters/raw-materials' : '/masters/support-materials' },
    ];

    const form = useForm(emptyForm);
    const { recentlySuccessful, reset } = form;

    useEffect(() => {
        if (!recentlySuccessful) {
            return;
        }

        setEditingId(null);
        reset();
    }, [recentlySuccessful, reset]);

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const url = category === 'raw' ? '/masters/raw-materials' : '/masters/support-materials';

        if (editingId) {
            form.put(`${url}/${editingId}`, { preserveScroll: true });
            return;
        }

        form.post(url, { preserveScroll: true });
    };

    const startEdit = (material: MaterialItem) => {
        setEditingId(material.id);
        form.setData({
            code: material.code,
            name: material.name,
            unit: material.unit,
            standard_usage_per_bottle: String(material.standard_usage_per_bottle),
            unit_cost: String(material.unit_cost),
            stock_quantity: String(material.stock_quantity),
            minimum_stock: String(material.minimum_stock),
            is_active: material.is_active ? '1' : '0',
            notes: material.notes ?? '',
        });
    };

    const cancelEdit = () => {
        setEditingId(null);
        form.reset();
        form.clearErrors();
    };

    const destroy = (id: number) => {
        const url = category === 'raw' ? '/masters/raw-materials' : '/masters/support-materials';
        router.delete(`${url}/${id}`, { preserveScroll: true });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={pageTitle} />
            <div className="flex flex-1 flex-col gap-6 p-4">
                <PageHeader
                    eyebrow="Master Data"
                    title={pageTitle}
                    description={`Kelola kebutuhan standar, harga satuan, dan stok awal untuk ${pageTitle.toLowerCase()} yang akan dipakai pada purchase order, penerimaan barang, dan produksi.`}
                />
                <FlashBanner />

                <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
                    <Card className="rounded-3xl">
                        <CardHeader>
                            <CardTitle>{editingId ? `Edit ${pageTitle}` : `Tambah ${pageTitle}`}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form className="space-y-4" onSubmit={submit}>
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div>
                                        <Label htmlFor="code">Kode</Label>
                                        <Input id="code" className={inputClassName} value={form.data.code} onChange={(e) => form.setData('code', e.target.value)} />
                                        <InputError message={form.errors.code} className="mt-1" />
                                    </div>
                                    <div>
                                        <Label htmlFor="unit">Satuan</Label>
                                        <Input id="unit" className={inputClassName} value={form.data.unit} onChange={(e) => form.setData('unit', e.target.value)} />
                                        <InputError message={form.errors.unit} className="mt-1" />
                                    </div>
                                </div>

                                <div>
                                    <Label htmlFor="name">Nama Material</Label>
                                    <Input id="name" className={inputClassName} value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} />
                                    <InputError message={form.errors.name} className="mt-1" />
                                </div>

                                <div className="grid gap-4 md:grid-cols-2">
                                    <div>
                                        <Label htmlFor="standard_usage_per_bottle">Pemakaian Standar per Botol</Label>
                                        <Input
                                            id="standard_usage_per_bottle"
                                            type="number"
                                            step="0.0001"
                                            className={inputClassName}
                                            value={form.data.standard_usage_per_bottle}
                                            onChange={(e) => form.setData('standard_usage_per_bottle', e.target.value)}
                                        />
                                        <InputError message={form.errors.standard_usage_per_bottle} className="mt-1" />
                                    </div>
                                    <div>
                                        <Label htmlFor="unit_cost">Harga Satuan</Label>
                                        <Input
                                            id="unit_cost"
                                            type="number"
                                            step="0.01"
                                            className={inputClassName}
                                            value={form.data.unit_cost}
                                            onChange={(e) => form.setData('unit_cost', e.target.value)}
                                        />
                                        <InputError message={form.errors.unit_cost} className="mt-1" />
                                    </div>
                                </div>

                                <div className="grid gap-4 md:grid-cols-3">
                                    <div>
                                        <Label htmlFor="stock_quantity">Stok Saat Ini</Label>
                                        <Input
                                            id="stock_quantity"
                                            type="number"
                                            step="0.0001"
                                            className={inputClassName}
                                            value={form.data.stock_quantity}
                                            onChange={(e) => form.setData('stock_quantity', e.target.value)}
                                        />
                                        <InputError message={form.errors.stock_quantity} className="mt-1" />
                                    </div>
                                    <div>
                                        <Label htmlFor="minimum_stock">Batas Minimum</Label>
                                        <Input
                                            id="minimum_stock"
                                            type="number"
                                            step="0.0001"
                                            className={inputClassName}
                                            value={form.data.minimum_stock}
                                            onChange={(e) => form.setData('minimum_stock', e.target.value)}
                                        />
                                        <InputError message={form.errors.minimum_stock} className="mt-1" />
                                    </div>
                                    <div>
                                        <Label htmlFor="is_active">Status</Label>
                                        <select
                                            id="is_active"
                                            className={selectClassName}
                                            value={form.data.is_active}
                                            onChange={(e) => form.setData('is_active', e.target.value)}
                                        >
                                            <option value="1">Aktif</option>
                                            <option value="0">Nonaktif</option>
                                        </select>
                                        <InputError message={form.errors.is_active} className="mt-1" />
                                    </div>
                                </div>

                                <div>
                                    <Label htmlFor="notes">Catatan</Label>
                                    <textarea
                                        id="notes"
                                        className={textareaClassName}
                                        value={form.data.notes}
                                        onChange={(e) => form.setData('notes', e.target.value)}
                                    />
                                    <InputError message={form.errors.notes} className="mt-1" />
                                </div>

                                <div className="flex gap-3">
                                    <Button type="submit" disabled={form.processing}>
                                        {editingId ? 'Simpan Perubahan' : 'Tambah Material'}
                                    </Button>
                                    {editingId ? (
                                        <Button type="button" variant="outline" onClick={cancelEdit}>
                                            Batal
                                        </Button>
                                    ) : null}
                                </div>
                            </form>
                        </CardContent>
                    </Card>

                    <Card className="rounded-3xl">
                        <CardHeader>
                            <CardTitle>Daftar {pageTitle}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <table className="min-w-full text-sm">
                                    <thead className="text-left text-slate-500">
                                        <tr>
                                            <th className="py-2">Kode</th>
                                            <th className="py-2">Nama</th>
                                            <th className="py-2">Satuan</th>
                                            <th className="py-2">Standar</th>
                                            <th className="py-2">Harga</th>
                                            <th className="py-2">Stok</th>
                                            <th className="py-2">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {materials.map((material) => (
                                            <tr key={material.id} className="border-t align-top">
                                                <td className="py-3 font-medium">{material.code}</td>
                                                <td className="py-3">
                                                    <p>{material.name}</p>
                                                    <p className="text-xs text-slate-500">{material.is_active ? 'Aktif' : 'Nonaktif'}</p>
                                                </td>
                                                <td className="py-3">{material.unit}</td>
                                                <td className="py-3">{material.standard_usage_per_bottle}</td>
                                                <td className="py-3">Rp {material.unit_cost.toLocaleString('id-ID')}</td>
                                                <td className="py-3">
                                                    <p>{material.stock_quantity}</p>
                                                    <p className="text-xs text-slate-500">Min. {material.minimum_stock}</p>
                                                </td>
                                                <td className="py-3">
                                                    <div className="flex gap-2">
                                                        <Button type="button" size="sm" variant="outline" onClick={() => startEdit(material)}>
                                                            Edit
                                                        </Button>
                                                        <Button type="button" size="sm" variant="destructive" onClick={() => destroy(material.id)}>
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
