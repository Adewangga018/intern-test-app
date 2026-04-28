<?php

namespace App\Http\Controllers;

use App\Models\GoodReceipt;
use App\Models\Material;
use App\Models\ProductionBatch;
use App\Models\PurchaseOrder;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(): Response
    {
        return Inertia::render('dashboard', [
            'stats' => [
                'materials' => Material::count(),
                'purchaseOrders' => PurchaseOrder::count(),
                'goodReceipts' => GoodReceipt::count(),
                'productionBatches' => ProductionBatch::count(),
                'lowStock' => Material::query()
                    ->whereColumn('stock_quantity', '<=', 'minimum_stock')
                    ->count(),
            ],
            'recentProductions' => ProductionBatch::query()
                ->with('product:id,name')
                ->latest('production_date')
                ->take(5)
                ->get()
                ->map(fn (ProductionBatch $batch) => [
                    'id' => $batch->id,
                    'batch_number' => $batch->batch_number,
                    'product' => $batch->product?->name,
                    'production_date' => $batch->production_date?->toDateString(),
                    'bottle_quantity' => $batch->bottle_quantity,
                    'hpp_per_bottle' => (float) $batch->hpp_per_bottle,
                ]),
        ]);
    }
}
