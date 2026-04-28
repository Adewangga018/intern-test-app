<?php

namespace App\Http\Controllers;

use App\Models\Material;
use App\Models\Overhead;
use App\Models\Product;
use App\Models\ProductionBatch;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class ProductionController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('transactions/productions/index', [
            'products' => Product::query()
                ->where('is_active', true)
                ->with('productMaterials.material:id,name,category,unit,unit_cost,stock_quantity', 'productOverheads.overhead:id,name,cost_per_liter')
                ->orderBy('name')
                ->get()
                ->map(fn (Product $product) => [
                    'id' => $product->id,
                    'name' => $product->name,
                    'bottle_volume_liters' => (float) $product->bottle_volume_liters,
                    'materials' => $product->productMaterials->map(fn ($item) => [
                        'material_id' => $item->material_id,
                        'name' => $item->material?->name,
                        'category' => $item->material?->category,
                        'unit' => $item->material?->unit,
                        'usage_per_bottle' => (float) $item->usage_per_bottle,
                        'unit_cost' => (float) ($item->material?->unit_cost ?? 0),
                        'stock_quantity' => (float) ($item->material?->stock_quantity ?? 0),
                    ])->values(),
                    'overheads' => $product->productOverheads->map(fn ($item) => [
                        'overhead_id' => $item->overhead_id,
                        'name' => $item->overhead?->name,
                        'rate_per_liter' => (float) ($item->rate_per_liter ?? $item->overhead?->cost_per_liter ?? 0),
                    ])->values(),
                ]),
            'batches' => ProductionBatch::query()
                ->with('product:id,name', 'materials.material:id,name,unit,category', 'overheads.overhead:id,name')
                ->latest('production_date')
                ->get()
                ->map(fn (ProductionBatch $batch) => [
                    'id' => $batch->id,
                    'batch_number' => $batch->batch_number,
                    'product' => $batch->product?->name,
                    'production_date' => $batch->production_date?->toDateString(),
                    'bottle_quantity' => $batch->bottle_quantity,
                    'total_cost' => (float) $batch->total_cost,
                    'hpp_per_bottle' => (float) $batch->hpp_per_bottle,
                    'materials' => $batch->materials->map(fn ($material) => [
                        'name' => $material->material?->name,
                        'category' => $material->category,
                        'used_quantity' => (float) $material->used_quantity,
                        'unit' => $material->material?->unit,
                        'line_total' => (float) $material->line_total,
                    ]),
                    'overheads' => $batch->overheads->map(fn ($overhead) => [
                        'name' => $overhead->overhead?->name,
                        'total_cost' => (float) $overhead->total_cost,
                    ]),
                ]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'batch_number' => ['nullable', 'string', 'max:50', Rule::unique('production_batches', 'batch_number')],
            'product_id' => ['required', 'exists:products,id'],
            'production_date' => ['required', 'date'],
            'bottle_quantity' => ['required', 'integer', 'min:1'],
            'notes' => ['nullable', 'string'],
        ]);

        DB::transaction(function () use ($validated) {
            $product = Product::query()
                ->with('productMaterials.material', 'productOverheads.overhead')
                ->findOrFail($validated['product_id']);

            $bottleQuantity = (int) $validated['bottle_quantity'];
            $totalVolume = $bottleQuantity * (float) $product->bottle_volume_liters;
            $materialTotal = 0.0;
            $materialLines = [];

            foreach ($product->productMaterials as $productMaterial) {
                $material = $productMaterial->material;

                if (! $material) {
                    continue;
                }

                $usedQuantity = $bottleQuantity * (float) $productMaterial->usage_per_bottle;

                if ($usedQuantity > (float) $material->stock_quantity) {
                    throw ValidationException::withMessages([
                        'bottle_quantity' => "Stok material {$material->name} tidak mencukupi untuk produksi.",
                    ]);
                }

                $lineTotal = $usedQuantity * (float) $material->unit_cost;
                $materialTotal += $lineTotal;
                $materialLines[] = [
                    'model' => $material,
                    'used_quantity' => $usedQuantity,
                    'line_total' => $lineTotal,
                ];
            }

            $overheadTotal = 0.0;
            $overheadLines = [];

            foreach ($product->productOverheads as $productOverhead) {
                $overhead = $productOverhead->overhead;

                if (! $overhead) {
                    continue;
                }

                $ratePerLiter = (float) ($productOverhead->rate_per_liter ?? $overhead->cost_per_liter);
                $lineTotal = $totalVolume * $ratePerLiter;
                $overheadTotal += $lineTotal;
                $overheadLines[] = [
                    'model' => $overhead,
                    'rate_per_liter' => $ratePerLiter,
                    'line_total' => $lineTotal,
                ];
            }

            $totalCost = $materialTotal + $overheadTotal;
            $batch = ProductionBatch::create([
                'batch_number' => $validated['batch_number'] ?: 'PB-'.now()->format('YmdHis'),
                'product_id' => $product->id,
                'production_date' => $validated['production_date'],
                'bottle_quantity' => $bottleQuantity,
                'total_volume_liters' => $totalVolume,
                'total_material_cost' => $materialTotal,
                'total_overhead_cost' => $overheadTotal,
                'total_cost' => $totalCost,
                'hpp_per_bottle' => $totalCost / $bottleQuantity,
                'notes' => $validated['notes'] ?? null,
            ]);

            foreach ($materialLines as $line) {
                $material = $line['model'];

                $batch->materials()->create([
                    'material_id' => $material->id,
                    'category' => $material->category,
                    'planned_quantity' => $line['used_quantity'],
                    'used_quantity' => $line['used_quantity'],
                    'unit_cost' => $material->unit_cost,
                    'line_total' => $line['line_total'],
                ]);

                $material->decrement('stock_quantity', $line['used_quantity']);
            }

            foreach ($overheadLines as $line) {
                $overhead = $line['model'];

                $batch->overheads()->create([
                    'overhead_id' => $overhead->id,
                    'rate_per_liter' => $line['rate_per_liter'],
                    'total_cost' => $line['line_total'],
                ]);
            }
        });

        return back()->with('success', 'Produksi berhasil diproses dan HPP telah dihitung.');
    }
}
