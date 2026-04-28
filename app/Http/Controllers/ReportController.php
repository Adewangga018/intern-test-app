<?php

namespace App\Http\Controllers;

use App\Models\ProductionBatch;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportController extends Controller
{
    public function index(): InertiaResponse
    {
        $batchReports = $this->batchReports();

        return Inertia::render('reports/hpp/index', [
            'summary' => [
                'total_batches' => $batchReports->count(),
                'total_bottles' => $batchReports->sum('bottle_quantity'),
                'average_hpp' => round((float) $batchReports->avg('hpp_per_bottle'), 2),
            ],
            'batches' => $batchReports,
            'formula' => 'HPP per botol = (Total biaya bahan + Total biaya overhead) / jumlah botol hasil produksi',
        ]);
    }

    public function exportCsv(): StreamedResponse
    {
        $rows = $this->exportRows();
        $filename = 'laporan-hpp-'.now()->format('Ymd_His').'.csv';

        return response()->streamDownload(function () use ($rows) {
            $handle = fopen('php://output', 'w');

            fputcsv($handle, [
                'Batch',
                'Tanggal Produksi',
                'Produk',
                'Jumlah Botol',
                'Volume (L)',
                'Komponen',
                'Kategori',
                'Pemakaian',
                'Satuan',
                'Biaya Komponen',
                'Total Biaya Material',
                'Total Biaya Overhead',
                'Total Biaya Produksi',
                'HPP per Botol',
            ]);

            foreach ($rows as $row) {
                fputcsv($handle, $row);
            }

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    public function exportExcel()
    {
        $rows = $this->exportRows();
        $filename = 'laporan-hpp-'.now()->format('Ymd_His').'.xls';

        $html = <<<'HTML'
<html>
<head>
    <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
</head>
<body>
    <table border="1">
        <thead>
            <tr>
                <th>Batch</th>
                <th>Tanggal Produksi</th>
                <th>Produk</th>
                <th>Jumlah Botol</th>
                <th>Volume (L)</th>
                <th>Komponen</th>
                <th>Kategori</th>
                <th>Pemakaian</th>
                <th>Satuan</th>
                <th>Biaya Komponen</th>
                <th>Total Biaya Material</th>
                <th>Total Biaya Overhead</th>
                <th>Total Biaya Produksi</th>
                <th>HPP per Botol</th>
            </tr>
        </thead>
        <tbody>
HTML;

        foreach ($rows as $row) {
            $html .= '<tr>';

            foreach ($row as $cell) {
                $html .= '<td>'.e((string) $cell).'</td>';
            }

            $html .= '</tr>';
        }

        $html .= <<<'HTML'
        </tbody>
    </table>
</body>
</html>
HTML;

        return response($html, 200, [
            'Content-Type' => 'application/vnd.ms-excel; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="'.$filename.'"',
        ]);
    }

    private function batchReports(): Collection
    {
        $batches = ProductionBatch::query()
            ->with('product:id,name', 'materials.material:id,name,unit,category', 'overheads.overhead:id,name')
            ->latest('production_date')
            ->get();

        return $batches->map(fn (ProductionBatch $batch) => [
            'id' => $batch->id,
            'batch_number' => $batch->batch_number,
            'product' => $batch->product?->name,
            'production_date' => $batch->production_date?->toDateString(),
            'bottle_quantity' => $batch->bottle_quantity,
            'total_volume_liters' => (float) $batch->total_volume_liters,
            'total_material_cost' => (float) $batch->total_material_cost,
            'total_overhead_cost' => (float) $batch->total_overhead_cost,
            'total_cost' => (float) $batch->total_cost,
            'hpp_per_bottle' => (float) $batch->hpp_per_bottle,
            'materials' => $batch->materials->map(fn ($material) => [
                'name' => $material->material?->name,
                'category' => $material->category,
                'used_quantity' => (float) $material->used_quantity,
                'unit' => $material->material?->unit,
                'line_total' => (float) $material->line_total,
            ])->values()->all(),
            'overheads' => $batch->overheads->map(fn ($overhead) => [
                'name' => $overhead->overhead?->name,
                'total_cost' => (float) $overhead->total_cost,
            ])->values()->all(),
        ]);
    }

    private function exportRows(): Collection
    {
        return $this->batchReports()->flatMap(function (array $batch) {
            $componentRows = collect($batch['materials'])
                ->map(fn (array $material) => [
                    $batch['batch_number'],
                    $batch['production_date'],
                    $batch['product'],
                    $batch['bottle_quantity'],
                    $this->formatNumber($batch['total_volume_liters'], 3),
                    $material['name'],
                    $material['category'],
                    $this->formatNumber($material['used_quantity'], 4),
                    $material['unit'],
                    $this->formatNumber($material['line_total'], 2),
                    $this->formatNumber($batch['total_material_cost'], 2),
                    $this->formatNumber($batch['total_overhead_cost'], 2),
                    $this->formatNumber($batch['total_cost'], 2),
                    $this->formatNumber($batch['hpp_per_bottle'], 2),
                ])
                ->values();

            $overheadRows = collect($batch['overheads'])
                ->map(fn (array $overhead) => [
                    $batch['batch_number'],
                    $batch['production_date'],
                    $batch['product'],
                    $batch['bottle_quantity'],
                    $this->formatNumber($batch['total_volume_liters'], 3),
                    $overhead['name'],
                    'overhead',
                    '',
                    'per liter',
                    $this->formatNumber($overhead['total_cost'], 2),
                    $this->formatNumber($batch['total_material_cost'], 2),
                    $this->formatNumber($batch['total_overhead_cost'], 2),
                    $this->formatNumber($batch['total_cost'], 2),
                    $this->formatNumber($batch['hpp_per_bottle'], 2),
                ])
                ->values();

            return $componentRows->concat($overheadRows);
        })->values();
    }

    private function formatNumber(float|int $value, int $precision): string
    {
        return number_format((float) $value, $precision, '.', '');
    }
}
