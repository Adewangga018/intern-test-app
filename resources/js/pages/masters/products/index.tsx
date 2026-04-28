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

interface ProductItem {
    id: number;
    code: string;
    name: string;
    bottle_volume_liters: number;
    is_active: boolean;
    description: string | null;
    materials: Array<{
        material_id: number;
        material: string;
        category: string;
        unit: string;
        usage_per_bottle: number;
    }>;
    overheads: Array<{
        overhead_id: number;
        name: string;
        rate_per_liter: number;
    }>;
}

interface Props {
    products: ProductItem[];
    materials: Array<{
        id: number;
        name: string;
        category: string;
        unit: string;
    }>;
    overheads: Array<{
        id: number;
        name: string;
        cost_per_liter: number;
    }>;
}

const emptyForm = {
    code: '',
    name: '',
    bottle_volume_liters: '1',
    is_active: '1',
    description: '',
    materials: [{ material_id: '', usage_per_bottle: '0' }],
    overheads: [{ overhead_id: '', rate_per_liter: '0' }],
};

export default function ProductsPage({ products, materials, overheads }: Props) {
    const [editingId, setEditingId] = useState<number | null>(null);
    const form = useForm(emptyForm);
    const { recentlySuccessful, reset } = form;
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Produk', href: '/masters/products' },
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
            form.put(`/masters/products/${editingId}`, { preserveScroll: true });
            return;
        }
        form.post('/masters/products', { preserveScroll: true });
    };

    const addMaterialLine = () => {
        form.setData('materials', [...form.data.materials, { material_id: '', usage_per_bottle: '0' }]);
    };

    const addOverheadLine = () => {
        form.setData('overheads', [...form.data.overheads, { overhead_id: '', rate_per_liter: '0' }]);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Produk" />
            <div className="flex flex-1 flex-col gap-6 p-4">
                <PageHeader
                    eyebrow="Master Data"
                    title="Produk"
                    description="Kelola produk akhir yang menjadi output produksi. Volume botol dipakai untuk menghitung total liter produksi dan pembebanan overhead."
                />
                <FlashBanner />

                <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
                    <Card className="rounded-3xl">
                        <CardHeader>
                            <CardTitle>{editingId ? 'Edit Produk' : 'Tambah Produk'}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form className="space-y-4" onSubmit={submit}>
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div>
                                        <Label htmlFor="code">Kode Produk</Label>
                                        <Input id="code" className="mt-2" value={form.data.code} onChange={(e) => form.setData('code', e.target.value)} />
                                        <InputError message={form.errors.code} className="mt-1" />
                                    </div>
                                    <div>
                                        <Label htmlFor="bottle_volume_liters">Volume Botol (Liter)</Label>
                                        <Input
                                            id="bottle_volume_liters"
                                            type="number"
                                            step="0.001"
                                            className="mt-2"
                                            value={form.data.bottle_volume_liters}
                                            onChange={(e) => form.setData('bottle_volume_liters', e.target.value)}
                                        />
                                        <InputError message={form.errors.bottle_volume_liters} className="mt-1" />
                                    </div>
                                </div>

                                <div>
                                    <Label htmlFor="name">Nama Produk</Label>
                                    <Input id="name" className="mt-2" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} />
                                    <InputError message={form.errors.name} className="mt-1" />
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
                                    <Label htmlFor="description">Deskripsi</Label>
                                    <textarea
                                        id="description"
                                        className="mt-2 min-h-28 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                        value={form.data.description}
                                        onChange={(e) => form.setData('description', e.target.value)}
                                    />
                                    <InputError message={form.errors.description} className="mt-1" />
                                </div>

                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <Label>Komposisi Material per Botol</Label>
                                        <Button type="button" variant="outline" size="sm" onClick={addMaterialLine}>
                                            Tambah Material
                                        </Button>
                                    </div>
                                    {form.data.materials.map((line, index) => (
                                        <div key={`material-${index}`} className="rounded-2xl border p-4">
                                            <div className="grid gap-3 md:grid-cols-2">
                                                <div>
                                                    <Label>Material</Label>
                                                    <select
                                                        className="mt-2 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                                        value={line.material_id}
                                                        onChange={(e) => {
                                                            const lines = [...form.data.materials];
                                                            lines[index] = { ...lines[index], material_id: e.target.value };
                                                            form.setData('materials', lines);
                                                        }}
                                                    >
                                                        <option value="">Pilih material</option>
                                                        {materials.map((material) => (
                                                            <option key={material.id} value={material.id}>
                                                                {material.name} ({material.category} / {material.unit})
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>
                                                <div>
                                                    <Label>Usage per Botol</Label>
                                                    <Input
                                                        type="number"
                                                        step="0.0001"
                                                        className="mt-2"
                                                        value={line.usage_per_bottle}
                                                        onChange={(e) => {
                                                            const lines = [...form.data.materials];
                                                            lines[index] = { ...lines[index], usage_per_bottle: e.target.value };
                                                            form.setData('materials', lines);
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                            {form.data.materials.length > 1 ? (
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="destructive"
                                                    className="mt-3"
                                                    onClick={() => form.setData('materials', form.data.materials.filter((_, currentIndex) => currentIndex !== index))}
                                                >
                                                    Hapus Material
                                                </Button>
                                            ) : null}
                                        </div>
                                    ))}
                                    <InputError message={form.errors.materials} className="mt-1" />
                                </div>

                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <Label>Overhead Produk</Label>
                                        <Button type="button" variant="outline" size="sm" onClick={addOverheadLine}>
                                            Tambah Overhead
                                        </Button>
                                    </div>
                                    {form.data.overheads.map((line, index) => (
                                        <div key={`overhead-${index}`} className="rounded-2xl border p-4">
                                            <div className="grid gap-3 md:grid-cols-2">
                                                <div>
                                                    <Label>Overhead</Label>
                                                    <select
                                                        className="mt-2 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                                        value={line.overhead_id}
                                                        onChange={(e) => {
                                                            const lines = [...form.data.overheads];
                                                            const selected = overheads.find((overhead) => String(overhead.id) === e.target.value);
                                                            lines[index] = {
                                                                ...lines[index],
                                                                overhead_id: e.target.value,
                                                                rate_per_liter: String(selected?.cost_per_liter ?? line.rate_per_liter),
                                                            };
                                                            form.setData('overheads', lines);
                                                        }}
                                                    >
                                                        <option value="">Pilih overhead</option>
                                                        {overheads.map((overhead) => (
                                                            <option key={overhead.id} value={overhead.id}>
                                                                {overhead.name}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>
                                                <div>
                                                    <Label>Rate per Liter</Label>
                                                    <Input
                                                        type="number"
                                                        step="0.01"
                                                        className="mt-2"
                                                        value={line.rate_per_liter}
                                                        onChange={(e) => {
                                                            const lines = [...form.data.overheads];
                                                            lines[index] = { ...lines[index], rate_per_liter: e.target.value };
                                                            form.setData('overheads', lines);
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                            {form.data.overheads.length > 1 ? (
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="destructive"
                                                    className="mt-3"
                                                    onClick={() => form.setData('overheads', form.data.overheads.filter((_, currentIndex) => currentIndex !== index))}
                                                >
                                                    Hapus Overhead
                                                </Button>
                                            ) : null}
                                        </div>
                                    ))}
                                    <InputError message={form.errors.overheads} className="mt-1" />
                                </div>

                                <div className="flex gap-3">
                                    <Button type="submit">{editingId ? 'Simpan Perubahan' : 'Tambah Produk'}</Button>
                                    {editingId ? (
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() => {
                                                setEditingId(null);
                                                form.reset();
                                                form.clearErrors();
                                            }}
                                        >
                                            Batal
                                        </Button>
                                    ) : null}
                                </div>
                            </form>
                        </CardContent>
                    </Card>

                    <Card className="rounded-3xl">
                        <CardHeader>
                            <CardTitle>Produk Terdaftar</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <table className="min-w-full text-sm">
                                    <thead className="text-left text-slate-500">
                                        <tr>
                                            <th className="py-2">Kode</th>
                                            <th className="py-2">Produk</th>
                                            <th className="py-2">Volume</th>
                                            <th className="py-2">Status</th>
                                            <th className="py-2">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {products.map((product) => (
                                            <tr key={product.id} className="border-t align-top">
                                                <td className="py-3 font-medium">{product.code}</td>
                                                <td className="py-3">
                                                    <p>{product.name}</p>
                                                    <p className="text-xs text-slate-500">{product.description}</p>
                                                    <p className="mt-1 text-xs text-slate-500">
                                                        {product.materials.length} material • {product.overheads.length} overhead
                                                    </p>
                                                </td>
                                                <td className="py-3">{product.bottle_volume_liters} liter</td>
                                                <td className="py-3">{product.is_active ? 'Aktif' : 'Nonaktif'}</td>
                                                <td className="py-3">
                                                    <div className="flex gap-2">
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() => {
                                                                setEditingId(product.id);
                                                                form.setData({
                                                                    code: product.code,
                                                                    name: product.name,
                                                                    bottle_volume_liters: String(product.bottle_volume_liters),
                                                                    is_active: product.is_active ? '1' : '0',
                                                                    description: product.description ?? '',
                                                                    materials: product.materials.map((item) => ({
                                                                        material_id: String(item.material_id),
                                                                        usage_per_bottle: String(item.usage_per_bottle),
                                                                    })),
                                                                    overheads: product.overheads.map((item) => ({
                                                                        overhead_id: String(item.overhead_id),
                                                                        rate_per_liter: String(item.rate_per_liter),
                                                                    })),
                                                                });
                                                            }}
                                                        >
                                                            Edit
                                                        </Button>
                                                        <Button type="button" size="sm" variant="destructive" onClick={() => router.delete(`/masters/products/${product.id}`, { preserveScroll: true })}>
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
