import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head } from '@inertiajs/react';
import { usePage } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
];

interface DashboardProps {
    stats: {
        materials: number;
        purchaseOrders: number;
        goodReceipts: number;
        productionBatches: number;
        lowStock: number;
    };
    recentProductions: Array<{
        id: number;
        batch_number: string;
        product: string;
        production_date: string;
        bottle_quantity: number;
        hpp_per_bottle: number;
    }>;
}

export default function Dashboard({ stats, recentProductions }: DashboardProps) {
    const { flash } = usePage<SharedData>().props;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-6 rounded-xl p-4">
                <section className="rounded-3xl border border-emerald-200/70 bg-linear-to-r from-emerald-50 via-white to-amber-50 p-6">
                    <p className="text-sm uppercase tracking-[0.3em] text-emerald-700">Intern Test App</p>
                    <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">Sistem Produksi Pupuk Organik Cair</h1>
                    <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
                        Aplikasi ini mencakup master data, purchase order, good receipt, proses produksi, dan laporan HPP per botol
                        berdasarkan komposisi bahan pada soal ujian programmer.
                    </p>
                    {flash?.success ? (
                        <div className="mt-4 rounded-2xl border border-emerald-300 bg-emerald-100 px-4 py-3 text-sm text-emerald-900">
                            {flash.success}
                        </div>
                    ) : null}
                </section>

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
                    {[
                        ['Master Material', stats.materials],
                        ['Purchase Order', stats.purchaseOrders],
                        ['Good Receipt', stats.goodReceipts],
                        ['Batch Produksi', stats.productionBatches],
                        ['Stok Menipis', stats.lowStock],
                    ].map(([label, value]) => (
                        <Card key={label as string} className="rounded-3xl border-slate-200/80 shadow-none">
                            <CardHeader className="pb-3">
                                <CardDescription>{label as string}</CardDescription>
                                <CardTitle className="text-3xl text-slate-900">{value as number}</CardTitle>
                            </CardHeader>
                        </Card>
                    ))}
                </div>

                <div className="grid gap-4 xl:grid-cols-[1.25fr_0.75fr]">
                    <Card className="rounded-3xl shadow-none">
                        <CardHeader>
                            <CardTitle className="text-xl">Produksi Terbaru</CardTitle>
                            <CardDescription>Batch yang sudah dihitung HPP-nya.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <table className="min-w-full text-sm">
                                    <thead className="text-left text-slate-500">
                                        <tr>
                                            <th className="py-2">Batch</th>
                                            <th className="py-2">Produk</th>
                                            <th className="py-2">Tanggal</th>
                                            <th className="py-2">Botol</th>
                                            <th className="py-2">HPP</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {recentProductions.map((batch) => (
                                            <tr key={batch.id} className="border-t">
                                                <td className="py-3 font-medium">{batch.batch_number}</td>
                                                <td className="py-3">{batch.product}</td>
                                                <td className="py-3">{batch.production_date}</td>
                                                <td className="py-3">{batch.bottle_quantity}</td>
                                                <td className="py-3">Rp {batch.hpp_per_bottle.toLocaleString('id-ID')}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="rounded-3xl border-amber-200 bg-amber-50 shadow-none">
                        <CardHeader>
                            <CardTitle className="text-xl text-amber-950">Rumus HPP</CardTitle>
                            <CardDescription className="text-amber-900/80">Dipakai otomatis saat proses produksi disimpan.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3 text-sm leading-6 text-amber-950">
                            <p>HPP per botol = (total biaya bahan baku + bahan penolong + total overhead) / jumlah botol produksi.</p>
                            <p>
                                Overhead dihitung per liter produksi, sedangkan kebutuhan bahan dihitung dari standar pemakaian per botol pada
                                master data.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
