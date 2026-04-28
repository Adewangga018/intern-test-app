import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { Download } from 'lucide-react';

interface BatchReport {
    id: number;
    batch_number: string;
    product: string;
    production_date: string;
    bottle_quantity: number;
    total_volume_liters: number;
    total_material_cost: number;
    total_overhead_cost: number;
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
    summary: {
        total_batches: number;
        total_bottles: number;
        average_hpp: number;
    };
    formula: string;
    batches: BatchReport[];
}

export default function HppReportPage({ summary, formula, batches }: Props) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Laporan HPP', href: '/reports/hpp' },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Laporan HPP" />
            <div className="flex flex-1 flex-col gap-6 p-4">
                <PageHeader
                    eyebrow="Reporting"
                    title="Laporan HPP per Botol"
                    description="Laporan ini merangkum biaya bahan baku, bahan penolong, dan overhead yang dibebankan ke setiap batch produksi."
                />

                <div className="flex flex-wrap gap-3">
                    <Button asChild className="rounded-full bg-emerald-800 text-white hover:bg-emerald-700">
                        <a href={route('reports.hpp.export.csv')}>
                            <Download className="size-4" />
                            Export CSV
                        </a>
                    </Button>
                    <Button
                        asChild
                        variant="outline"
                        className="rounded-full border-emerald-200 bg-white text-emerald-900 hover:bg-emerald-50"
                    >
                        <a href={route('reports.hpp.export.excel')}>
                            <Download className="size-4" />
                            Export Excel
                        </a>
                    </Button>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                    <Card className="rounded-3xl">
                        <CardHeader>
                            <CardDescription>Total Batch</CardDescription>
                            <CardTitle>{summary.total_batches}</CardTitle>
                        </CardHeader>
                    </Card>
                    <Card className="rounded-3xl">
                        <CardHeader>
                            <CardDescription>Total Botol Diproduksi</CardDescription>
                            <CardTitle>{summary.total_bottles.toLocaleString('id-ID')}</CardTitle>
                        </CardHeader>
                    </Card>
                    <Card className="rounded-3xl">
                        <CardHeader>
                            <CardDescription>Rata-rata HPP</CardDescription>
                            <CardTitle>Rp {summary.average_hpp.toLocaleString('id-ID')}</CardTitle>
                        </CardHeader>
                    </Card>
                </div>

                <Card className="rounded-3xl border-emerald-200 bg-emerald-50">
                    <CardHeader>
                        <CardTitle>Formula Perhitungan</CardTitle>
                    </CardHeader>
                    <CardContent className="text-sm leading-6 text-emerald-950">
                        <p>{formula}</p>
                    </CardContent>
                </Card>

                <Card className="rounded-3xl">
                    <CardHeader>
                        <CardTitle>Detail Batch</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {batches.map((batch) => (
                            <div key={batch.id} className="rounded-2xl border p-5">
                                <div className="flex flex-wrap items-start justify-between gap-4">
                                    <div>
                                        <p className="text-lg font-semibold">{batch.batch_number}</p>
                                        <p className="text-sm text-slate-500">
                                            {batch.product} | {batch.production_date}
                                        </p>
                                    </div>
                                    <div className="text-right text-sm">
                                        <p>{batch.bottle_quantity} botol</p>
                                        <p>{batch.total_volume_liters} liter</p>
                                        <p className="font-semibold">HPP Rp {batch.hpp_per_bottle.toLocaleString('id-ID')}</p>
                                    </div>
                                </div>

                                <div className="mt-5 grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full text-sm">
                                            <thead className="text-left text-slate-500">
                                                <tr>
                                                    <th className="py-2">Komponen</th>
                                                    <th className="py-2">Kategori</th>
                                                    <th className="py-2">Pemakaian</th>
                                                    <th className="py-2">Biaya</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {batch.materials.map((material, index) => (
                                                    <tr key={`${material.name}-${index}`} className="border-t">
                                                        <td className="py-2">{material.name}</td>
                                                        <td className="py-2">{material.category}</td>
                                                        <td className="py-2">
                                                            {material.used_quantity} {material.unit}
                                                        </td>
                                                        <td className="py-2">Rp {material.line_total.toLocaleString('id-ID')}</td>
                                                    </tr>
                                                ))}
                                                {batch.overheads.map((overhead, index) => (
                                                    <tr key={`${overhead.name}-${index}`} className="border-t">
                                                        <td className="py-2">{overhead.name}</td>
                                                        <td className="py-2">overhead</td>
                                                        <td className="py-2">per liter</td>
                                                        <td className="py-2">Rp {overhead.total_cost.toLocaleString('id-ID')}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>

                                    <div className="rounded-2xl bg-slate-50 p-4 text-sm">
                                        <p className="flex justify-between gap-4 py-2">
                                            <span>Total biaya material</span>
                                            <span>Rp {batch.total_material_cost.toLocaleString('id-ID')}</span>
                                        </p>
                                        <p className="flex justify-between gap-4 py-2">
                                            <span>Total biaya overhead</span>
                                            <span>Rp {batch.total_overhead_cost.toLocaleString('id-ID')}</span>
                                        </p>
                                        <p className="flex justify-between gap-4 border-t py-3 font-semibold">
                                            <span>Total biaya produksi</span>
                                            <span>Rp {batch.total_cost.toLocaleString('id-ID')}</span>
                                        </p>
                                        <p className="flex justify-between gap-4 py-2 font-semibold text-emerald-700">
                                            <span>HPP per botol</span>
                                            <span>Rp {batch.hpp_per_bottle.toLocaleString('id-ID')}</span>
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
