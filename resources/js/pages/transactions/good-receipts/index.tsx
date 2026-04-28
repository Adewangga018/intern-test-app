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
import { useState } from 'react';

interface PurchaseOrderOption {
    id: number;
    number: string;
    status: string;
    lines: Array<{
        id: number;
        material_id: number;
        material: string;
        unit: string;
        quantity: number;
        received_quantity: number;
        remaining_quantity: number;
        unit_price: number;
    }>;
}

interface Receipt {
    id: number;
    number: string;
    purchase_order: string | null;
    receipt_date: string;
    status: string;
    notes: string | null;
    lines: Array<{
        material: string;
        accepted_quantity: number;
        received_quantity: number;
        unit: string;
    }>;
}

interface Props {
    purchaseOrders: PurchaseOrderOption[];
    receipts: Receipt[];
}

export default function GoodReceiptsPage({ purchaseOrders, receipts }: Props) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Good Receipt', href: '/transactions/good-receipts' },
    ];
    const [selectedPurchaseOrderId, setSelectedPurchaseOrderId] = useState<string>(String(purchaseOrders[0]?.id ?? ''));
    const selectedPurchaseOrder = purchaseOrders.find((purchaseOrder) => String(purchaseOrder.id) === selectedPurchaseOrderId);

    const form = useForm({
        number: '',
        purchase_order_id: selectedPurchaseOrderId,
        receipt_date: new Date().toISOString().slice(0, 10),
        notes: '',
        lines: (selectedPurchaseOrder?.lines ?? []).map((line) => ({
            purchase_order_line_id: String(line.id),
            received_quantity: String(line.remaining_quantity),
            accepted_quantity: String(line.remaining_quantity),
        })),
    });

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Good Receipt" />
            <div className="flex flex-1 flex-col gap-6 p-4">
                <PageHeader
                    eyebrow="Transaksi"
                    title="Good Receipt"
                    description="Catat barang yang datang berdasarkan purchase order. Di sini ada decision point penting: kuantitas yang datang belum tentu sama dengan kuantitas yang diterima baik."
                />
                <FlashBanner />

                <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
                    <Card className="rounded-3xl">
                        <CardHeader>
                            <CardTitle>Catat Penerimaan Barang</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form
                                className="space-y-4"
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    form.post('/transactions/good-receipts', { preserveScroll: true });
                                }}
                            >
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div>
                                        <Label htmlFor="number">Nomor GR</Label>
                                        <Input id="number" className="mt-2" value={form.data.number} onChange={(e) => form.setData('number', e.target.value)} />
                                        <InputError message={form.errors.number} className="mt-1" />
                                    </div>
                                    <div>
                                        <Label htmlFor="receipt_date">Tanggal Terima</Label>
                                        <Input id="receipt_date" type="date" className="mt-2" value={form.data.receipt_date} onChange={(e) => form.setData('receipt_date', e.target.value)} />
                                        <InputError message={form.errors.receipt_date} className="mt-1" />
                                    </div>
                                </div>

                                <div>
                                    <Label htmlFor="purchase_order_id">Pilih Purchase Order</Label>
                                    <select
                                        id="purchase_order_id"
                                        className="mt-2 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                        value={selectedPurchaseOrderId}
                                        onChange={(e) => {
                                            const value = e.target.value;
                                            const current = purchaseOrders.find((purchaseOrder) => String(purchaseOrder.id) === value);

                                            setSelectedPurchaseOrderId(value);
                                            form.setData('purchase_order_id', value);
                                            form.setData(
                                                'lines',
                                                (current?.lines ?? []).map((line) => ({
                                                    purchase_order_line_id: String(line.id),
                                                    received_quantity: String(line.remaining_quantity),
                                                    accepted_quantity: String(line.remaining_quantity),
                                                })),
                                            );
                                        }}
                                    >
                                        {purchaseOrders.map((purchaseOrder) => (
                                            <option key={purchaseOrder.id} value={purchaseOrder.id}>
                                                {purchaseOrder.number} ({purchaseOrder.status})
                                            </option>
                                        ))}
                                    </select>
                                    <InputError message={form.errors.purchase_order_id} className="mt-1" />
                                </div>

                                <div className="space-y-3">
                                    {(selectedPurchaseOrder?.lines ?? []).map((line, index) => (
                                        <div key={line.id} className="rounded-2xl border p-4">
                                            <p className="font-medium">{line.material}</p>
                                            <p className="text-xs text-slate-500">
                                                Sisa PO: {line.remaining_quantity} {line.unit} dari total {line.quantity} {line.unit}
                                            </p>
                                            <div className="mt-3 grid gap-3 md:grid-cols-2">
                                                <div>
                                                    <Label>Jumlah Datang</Label>
                                                    <Input
                                                        type="number"
                                                        step="0.0001"
                                                        className="mt-2"
                                                        value={form.data.lines[index]?.received_quantity ?? '0'}
                                                        onChange={(e) => {
                                                            const lines = [...form.data.lines];
                                                            lines[index] = { ...lines[index], received_quantity: e.target.value };
                                                            form.setData('lines', lines);
                                                        }}
                                                    />
                                                </div>
                                                <div>
                                                    <Label>Jumlah Diterima</Label>
                                                    <Input
                                                        type="number"
                                                        step="0.0001"
                                                        className="mt-2"
                                                        value={form.data.lines[index]?.accepted_quantity ?? '0'}
                                                        onChange={(e) => {
                                                            const lines = [...form.data.lines];
                                                            lines[index] = { ...lines[index], accepted_quantity: e.target.value };
                                                            form.setData('lines', lines);
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <InputError message={form.errors.lines} className="mt-1" />

                                <div>
                                    <Label htmlFor="notes">Catatan</Label>
                                    <textarea id="notes" className="mt-2 min-h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={form.data.notes} onChange={(e) => form.setData('notes', e.target.value)} />
                                </div>

                                <Button type="submit" disabled={form.processing}>
                                    Simpan Good Receipt
                                </Button>
                            </form>
                        </CardContent>
                    </Card>

                    <Card className="rounded-3xl">
                        <CardHeader>
                            <CardTitle>Riwayat Good Receipt</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {receipts.map((receipt) => (
                                <div key={receipt.id} className="rounded-2xl border p-4">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div>
                                            <p className="font-semibold">{receipt.number}</p>
                                            <p className="text-sm text-slate-500">
                                                {receipt.purchase_order} | {receipt.receipt_date}
                                            </p>
                                        </div>
                                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium uppercase tracking-wide text-slate-700">{receipt.status}</span>
                                    </div>
                                    <div className="mt-4 overflow-x-auto">
                                        <table className="min-w-full text-sm">
                                            <thead className="text-left text-slate-500">
                                                <tr>
                                                    <th className="py-2">Material</th>
                                                    <th className="py-2">Datang</th>
                                                    <th className="py-2">Diterima</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {receipt.lines.map((line, index) => (
                                                    <tr key={`${line.material}-${index}`} className="border-t">
                                                        <td className="py-2">{line.material}</td>
                                                        <td className="py-2">
                                                            {line.received_quantity} {line.unit}
                                                        </td>
                                                        <td className="py-2">
                                                            {line.accepted_quantity} {line.unit}
                                                        </td>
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
