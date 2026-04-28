<?php

namespace App\Http\Controllers;

use App\Models\Material;
use App\Models\PurchaseOrder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PurchaseOrderController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('transactions/purchase-orders/index', [
            'materials' => Material::query()
                ->orderBy('category')
                ->orderBy('name')
                ->get(['id', 'name', 'category', 'unit', 'unit_cost']),
            'purchaseOrders' => PurchaseOrder::query()
                ->with('lines.material:id,name,unit,category')
                ->latest('order_date')
                ->get()
                ->map(fn (PurchaseOrder $order) => [
                    'id' => $order->id,
                    'number' => $order->number,
                    'order_date' => $order->order_date?->toDateString(),
                    'status' => $order->status,
                    'notes' => $order->notes,
                    'lines' => $order->lines->map(fn ($line) => [
                        'id' => $line->id,
                        'material' => $line->material?->name,
                        'category' => $line->material?->category,
                        'unit' => $line->material?->unit,
                        'quantity' => (float) $line->quantity,
                        'received_quantity' => (float) $line->received_quantity,
                        'unit_price' => (float) $line->unit_price,
                        'line_total' => (float) $line->line_total,
                    ]),
                ]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'number' => ['required', 'string', 'max:50', Rule::unique('purchase_orders', 'number')],
            'order_date' => ['required', 'date'],
            'status' => ['required', Rule::in(['draft', 'ordered', 'partially_received', 'received', 'cancelled'])],
            'notes' => ['nullable', 'string'],
            'lines' => ['required', 'array', 'min:1'],
            'lines.*.material_id' => ['required', 'exists:materials,id'],
            'lines.*.quantity' => ['required', 'numeric', 'gt:0'],
            'lines.*.unit_price' => ['required', 'numeric', 'min:0'],
            'lines.*.remarks' => ['nullable', 'string'],
        ]);

        DB::transaction(function () use ($validated) {
            $order = PurchaseOrder::create([
                'number' => $validated['number'],
                'order_date' => $validated['order_date'],
                'status' => $validated['status'],
                'notes' => $validated['notes'] ?? null,
            ]);

            foreach ($validated['lines'] as $line) {
                $quantity = (float) $line['quantity'];
                $unitPrice = (float) $line['unit_price'];

                $order->lines()->create([
                    'material_id' => $line['material_id'],
                    'quantity' => $quantity,
                    'unit_price' => $unitPrice,
                    'line_total' => $quantity * $unitPrice,
                    'remarks' => $line['remarks'] ?? null,
                ]);
            }
        });

        return back()->with('success', 'Purchase order berhasil dibuat.');
    }
}
