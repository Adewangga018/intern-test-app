import { FlashBanner } from '@/components/flash-banner';
import InputError from '@/components/input-error';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem } from '@/types';
import { Head, useForm } from '@inertiajs/react';

interface ProductOption {
    id: number;
    name: string;
    bottle_volume_liters: number;
    materials: Array<{
        material_id: number;
        name: string;
        category: string;
        unit: string;
        usage_per_bottle: number;
        unit_cost: number;
        stock_quantity: number;
    }>;
    overheads: Array<{
        overhead_id: number;
        name: string;
        rate_per_liter: number;
    }>;
}

interface Batch {
    id: number;
    batch_number: string;
    product: string;
    production_date: string;
    bottle_quantity: number;
    total_cost: number;
    hpp_per_bottle: number;
    materials: Array<{
        name: string;
        category: string;
        used_quantity: number;
        unit: string;
        line_total: number;
    }>;
    overheads: Array<{
        name: string;
        total_cost: number;
    }>;
}

interface Props {
    products: ProductOption[];
    batches: Batch[];
}

export default function ProductionsPage({ products, batches }: Props) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Produksi', href: '/transactions/productions' },
    ];
    const form = useForm({
        batch_number: '',
        product_id: String(products[0]?.id ?? ''),
        production_date: new Date().toISOString().slice(0, 10),
        bottle_quantity: '12',
        notes: '',
    });

    const bottleQuantity = Number(form.data.bottle_quantity || 0);
    const selectedProduct = products.find((product) => String(product.id) === form.data.product_id);
    const totalVolume = bottleQuantity * Number(selectedProduct?.bottle_volume_liters ?? 0);
    const materialPreview = (selectedProduct?.materials ?? []).map((material) => ({
        ...material,
        requiredQuantity: bottleQuantity * Number(material.usage_per_bottle),
        estimatedCost: bottleQuantity * Number(material.usage_per_bottle) * Number(material.unit_cost),
    }));
    const estimatedOverhead = (selectedProduct?.overheads ?? []).reduce((carry, overhead) => carry + totalVolume * Number(overhead.rate_per_liter), 0);
    const estimatedMaterialCost = materialPreview.reduce((carry, material) => carry + material.estimatedCost, 0);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Produksi" />
            <div className="flex flex-1 flex-col gap-6 p-4">
                <PageHeader
                    eyebrow="Transaksi"
                    title="Produksi"
                    description="Saat produksi disimpan, sistem menghitung kebutuhan bahan berdasarkan standar per botol, mengurangi stok, lalu membentuk laporan HPP otomatis."
                />
                <FlashBanner />

                <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
                    <div className="space-y-6">
                        <Card className="rounded-3xl">
                            <CardHeader>
                                <CardTitle>Input Produksi</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <form
                                    className="space-y-4"
                                    onSubmit={(event) => {
                                        event.preventDefault();
                                        form.post('/transactions/productions', { preserveScroll: true });
                                    }}
                                >
                                    <div className="grid gap-4 md:grid-cols-2">
                                        <div>
                                            <Label htmlFor="batch_number">Nomor Batch</Label>
                                            <Input id="batch_number" className="mt-2" value={form.data.batch_number} onChange={(e) => form.setData('batch_number', e.target.value)} />
                                            <InputError message={form.errors.batch_number} className="mt-1" />
                                        </div>
                                        <div>
                                            <Label htmlFor="production_date">Tanggal Produksi</Label>
                                            <Input id="production_date" type="date" className="mt-2" value={form.data.production_date} onChange={(e) => form.setData('production_date', e.target.value)} />
                                            <InputError message={form.errors.production_date} className="mt-1" />
                                        </div>
                                    </div>

                                    <div className="grid gap-4 md:grid-cols-2">
                                        <div>
                                            <Label htmlFor="product_id">Produk</Label>
                                            <select id="product_id" className="mt-2 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={form.data.product_id} onChange={(e) => form.setData('product_id', e.target.value)}>
                                                {products.map((product) => (
                                                    <option key={product.id} value={product.id}>
                                                        {product.name}
                                                    </option>
                                                ))}
                                            </select>
                                            <InputError message={form.errors.product_id} className="mt-1" />
                                        </div>
                                        <div>
                                            <Label htmlFor="bottle_quantity">Jumlah Botol</Label>
                                            <Input id="bottle_quantity" type="number" min="1" className="mt-2" value={form.data.bottle_quantity} onChange={(e) => form.setData('bottle_quantity', e.target.value)} />
                                            <InputError message={form.errors.bottle_quantity} className="mt-1" />
                                        </div>
                                    </div>

                                    <div>
                                        <Label htmlFor="notes">Catatan Produksi</Label>
                                        <textarea id="notes" className="mt-2 min-h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={form.data.notes} onChange={(e) => form.setData('notes', e.target.value)} />
                                    </div>

                                    <Button type="submit" disabled={form.processing}>
                                        Proses Produksi
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>

                        <Card className="rounded-3xl border-amber-200 bg-amber-50">
                            <CardHeader>
                                <CardTitle>Preview Biaya Batch</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3 text-sm text-amber-950">
                                <p>Total volume produksi: {totalVolume.toLocaleString('id-ID')} liter</p>
                                <p>Estimasi biaya material: Rp {estimatedMaterialCost.toLocaleString('id-ID')}</p>
                                <p>Estimasi biaya overhead: Rp {estimatedOverhead.toLocaleString('id-ID')}</p>
                                <p className="font-semibold">
                                    Estimasi HPP per botol: Rp {bottleQuantity > 0 ? ((estimatedMaterialCost + estimatedOverhead) / bottleQuantity).toLocaleString('id-ID') : '0'}
                                </p>
                            </CardContent>
                        </Card>

                        <Card className="rounded-3xl">
                            <CardHeader>
                                <CardTitle>Komposisi Produk Terpilih</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="overflow-x-auto">
                                    <table className="min-w-full text-sm">
                                        <thead className="text-left text-slate-500">
                                            <tr>
                                                <th className="py-2">Material</th>
                                                <th className="py-2">Kategori</th>
                                                <th className="py-2">Kebutuhan</th>
                                                <th className="py-2">Stok</th>
                                                <th className="py-2">Estimasi Biaya</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {materialPreview.map((material) => (
                                                <tr key={material.material_id} className="border-t">
                                                    <td className="py-2">{material.name}</td>
                                                    <td className="py-2">{material.category}</td>
                                                    <td className="py-2">
                                                        {material.requiredQuantity.toLocaleString('id-ID')} {material.unit}
                                                    </td>
                                                    <td className="py-2">
                                                        {Number(material.stock_quantity).toLocaleString('id-ID')} {material.unit}
                                                    </td>
                                                    <td className="py-2">Rp {material.estimatedCost.toLocaleString('id-ID')}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="rounded-3xl">
                            <CardHeader>
                                <CardTitle>Overhead Produk Terpilih</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="overflow-x-auto">
                                    <table className="min-w-full text-sm">
                                        <thead className="text-left text-slate-500">
                                            <tr>
                                                <th className="py-2">Overhead</th>
                                                <th className="py-2">Rate per Liter</th>
                                                <th className="py-2">Estimasi Biaya</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {(selectedProduct?.overheads ?? []).map((overhead) => (
                                                <tr key={overhead.overhead_id} className="border-t">
                                                    <td className="py-2">{overhead.name}</td>
                                                    <td className="py-2">Rp {overhead.rate_per_liter.toLocaleString('id-ID')}</td>
                                                    <td className="py-2">Rp {(totalVolume * overhead.rate_per_liter).toLocaleString('id-ID')}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <Card className="rounded-3xl">
                        <CardHeader>
                            <CardTitle>Riwayat Batch Produksi</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {batches.map((batch) => (
                                <div key={batch.id} className="rounded-2xl border p-4">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div>
                                            <p className="font-semibold">{batch.batch_number}</p>
                                            <p className="text-sm text-slate-500">
                                                {batch.product} | {batch.production_date}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm text-slate-500">{batch.bottle_quantity} botol</p>
                                            <p className="font-semibold">HPP Rp {batch.hpp_per_bottle.toLocaleString('id-ID')}</p>
                                        </div>
                                    </div>

                                    <div className="mt-4 grid gap-4 md:grid-cols-2">
                                        <div>
                                            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Bahan Terpakai</p>
                                            <ul className="space-y-2 text-sm">
                                                {batch.materials.map((material, index) => (
                                                    <li key={`${material.name}-${index}`} className="flex justify-between gap-4">
                                                        <span>{material.name}</span>
                                                        <span>
                                                            {material.used_quantity} {material.unit}
                                                        </span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                        <div>
                                            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Overhead</p>
                                            <ul className="space-y-2 text-sm">
                                                {batch.overheads.map((overhead, index) => (
                                                    <li key={`${overhead.name}-${index}`} className="flex justify-between gap-4">
                                                        <span>{overhead.name}</span>
                                                        <span>Rp {overhead.total_cost.toLocaleString('id-ID')}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
