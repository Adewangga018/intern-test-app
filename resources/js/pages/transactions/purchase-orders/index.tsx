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

interface MaterialOption {
    id: number;
    name: string;
    category: string;
    unit: string;
    unit_cost: string;
}

interface PurchaseOrder {
    id: number;
    number: string;
    order_date: string;
    status: string;
    notes: string | null;
    lines: Array<{
        id: number;
        material: string;
        category: string;
        unit: string;
        quantity: number;
        received_quantity: number;
        unit_price: number;
        line_total: number;
    }>;
}

interface Props {
    materials: MaterialOption[];
    purchaseOrders: PurchaseOrder[];
}

export default function PurchaseOrdersPage({ materials, purchaseOrders }: Props) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Purchase Order', href: '/transactions/purchase-orders' },
    ];

    const form = useForm({
        number: '',
        order_date: new Date().toISOString().slice(0, 10),
        status: 'ordered',
        notes: '',
        lines: [{ material_id: String(materials[0]?.id ?? ''), quantity: '1', unit_price: materials[0]?.unit_cost ?? '0', remarks: '' }],
    });

    const addLine = () => {
        const material = materials[0];
        form.setData('lines', [...form.data.lines, { material_id: String(material?.id ?? ''), quantity: '1', unit_price: material?.unit_cost ?? '0', remarks: '' }]);
    };

    const updateLine = (index: number, field: 'material_id' | 'quantity' | 'unit_price' | 'remarks', value: string) => {
        const lines = [...form.data.lines];
        lines[index] = { ...lines[index], [field]: value };
        if (field === 'material_id') {
            const selected = materials.find((material) => String(material.id) === value);
            if (selected) {
                lines[index].unit_price = selected.unit_cost;
            }
        }
        form.setData('lines', lines);
    };

    const removeLine = (index: number) => {
        if (form.data.lines.length === 1) {
            return;
        }
        form.setData('lines', form.data.lines.filter((_, currentIndex) => currentIndex !== index));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Purchase Order" />
            <div className="flex flex-1 flex-col gap-6 p-4">
                <PageHeader
                    eyebrow="Transaksi"
                    title="Purchase Order"
                    description="Buat pesanan pembelian bahan baku dan bahan penolong. Harga pada PO menjadi referensi untuk penerimaan barang dan pembaruan harga material."
                />
                <FlashBanner />

                <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
                    <Card className="rounded-3xl">
                        <CardHeader>
                            <CardTitle>Buat PO Baru</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form
                                className="space-y-4"
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    form.post('/transactions/purchase-orders', { preserveScroll: true });
                                }}
                            >
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div>
                                        <Label htmlFor="number">Nomor PO</Label>
                                        <Input id="number" className="mt-2" value={form.data.number} onChange={(e) => form.setData('number', e.target.value)} />
                                        <InputError message={form.errors.number} className="mt-1" />
                                    </div>
                                    <div>
                                        <Label htmlFor="order_date">Tanggal PO</Label>
                                        <Input id="order_date" type="date" className="mt-2" value={form.data.order_date} onChange={(e) => form.setData('order_date', e.target.value)} />
                                        <InputError message={form.errors.order_date} className="mt-1" />
                                    </div>
                                </div>

                                <div>
                                    <Label htmlFor="status">Status</Label>
                                    <select id="status" className="mt-2 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={form.data.status} onChange={(e) => form.setData('status', e.target.value)}>
                                        <option value="draft">Draft</option>
                                        <option value="ordered">Ordered</option>
                                    </select>
                                </div>

                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <Label>Baris Material</Label>
                                        <Button type="button" variant="outline" size="sm" onClick={addLine}>
                                            Tambah Baris
                                        </Button>
                                    </div>
                                    {form.data.lines.map((line, index) => {
                                        const selected = materials.find((material) => String(material.id) === line.material_id);
                                        return (
                                            <div key={`${line.material_id}-${index}`} className="rounded-2xl border p-4">
                                                <div className="grid gap-3 md:grid-cols-2">
                                                    <div className="md:col-span-2">
                                                        <Label>Material</Label>
                                                        <select className="mt-2 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={line.material_id} onChange={(e) => updateLine(index, 'material_id', e.target.value)}>
                                                            {materials.map((material) => (
                                                                <option key={material.id} value={material.id}>
                                                                    {material.name} ({material.category})
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                    <div>
                                                        <Label>Jumlah</Label>
                                                        <Input type="number" step="0.0001" className="mt-2" value={line.quantity} onChange={(e) => updateLine(index, 'quantity', e.target.value)} />
                                                    </div>
                                                    <div>
                                                        <Label>Harga Satuan</Label>
                                                        <Input type="number" step="0.01" className="mt-2" value={line.unit_price} onChange={(e) => updateLine(index, 'unit_price', e.target.value)} />
                                                    </div>
                                                </div>
                                                <p className="mt-3 text-xs text-slate-500">Satuan: {selected?.unit ?? '-'}</p>
                                                <div className="mt-3">
                                                    <Button type="button" variant="destructive" size="sm" onClick={() => removeLine(index)}>
                                                        Hapus Baris
                                                    </Button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                    <InputError message={form.errors.lines} className="mt-1" />
                                </div>

                                <div>
                                    <Label htmlFor="notes">Catatan</Label>
                                    <textarea id="notes" className="mt-2 min-h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={form.data.notes} onChange={(e) => form.setData('notes', e.target.value)} />
                                </div>

                                <Button type="submit" disabled={form.processing}>
                                    Simpan Purchase Order
                                </Button>
                            </form>
                        </CardContent>
                    </Card>

                    <Card className="rounded-3xl">
                        <CardHeader>
                            <CardTitle>Riwayat Purchase Order</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {purchaseOrders.map((order) => (
                                <div key={order.id} className="rounded-2xl border p-4">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div>
                                            <p className="font-semibold">{order.number}</p>
                                            <p className="text-sm text-slate-500">{order.order_date}</p>
                                        </div>
                                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium uppercase tracking-wide text-slate-700">{order.status.replace('_', ' ')}</span>
                                    </div>
                                    <div className="mt-4 overflow-x-auto">
                                        <table className="min-w-full text-sm">
                                            <thead className="text-left text-slate-500">
                                                <tr>
                                                    <th className="py-2">Material</th>
                                                    <th className="py-2">Qty</th>
                                                    <th className="py-2">Diterima</th>
                                                    <th className="py-2">Harga</th>
                                                    <th className="py-2">Total</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {order.lines.map((line) => (
                                                    <tr key={line.id} className="border-t">
                                                        <td className="py-2">{line.material}</td>
                                                        <td className="py-2">{line.quantity} {line.unit}</td>
                                                        <td className="py-2">{line.received_quantity} {line.unit}</td>
                                                        <td className="py-2">Rp {line.unit_price.toLocaleString('id-ID')}</td>
                                                        <td className="py-2">Rp {line.line_total.toLocaleString('id-ID')}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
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
