<?php

namespace App\Http\Controllers;

use App\Models\GoodReceipt;
use App\Models\Material;
use App\Models\PurchaseOrder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class GoodReceiptController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('transactions/good-receipts/index', [
            'purchaseOrders' => PurchaseOrder::query()
                ->with('lines.material:id,name,unit')
                ->whereIn('status', ['ordered', 'partially_received'])
                ->orderBy('order_date')
                ->get()
                ->map(fn (PurchaseOrder $order) => [
                    'id' => $order->id,
                    'number' => $order->number,
                    'status' => $order->status,
                    'lines' => $order->lines->map(fn ($line) => [
                        'id' => $line->id,
                        'material_id' => $line->material_id,
                        'material' => $line->material?->name,
                        'unit' => $line->material?->unit,
                        'quantity' => (float) $line->quantity,
                        'received_quantity' => (float) $line->received_quantity,
                        'remaining_quantity' => max((float) $line->quantity - (float) $line->received_quantity, 0),
                        'unit_price' => (float) $line->unit_price,
                    ]),
                ]),
            'receipts' => GoodReceipt::query()
                ->with('purchaseOrder:id,number', 'lines.material:id,name,unit')
                ->latest('receipt_date')
                ->get()
                ->map(fn (GoodReceipt $receipt) => [
                    'id' => $receipt->id,
                    'number' => $receipt->number,
                    'purchase_order' => $receipt->purchaseOrder?->number,
                    'receipt_date' => $receipt->receipt_date?->toDateString(),
                    'status' => $receipt->status,
                    'notes' => $receipt->notes,
                    'lines' => $receipt->lines->map(fn ($line) => [
                        'material' => $line->material?->name,
                        'accepted_quantity' => (float) $line->accepted_quantity,
                        'received_quantity' => (float) $line->received_quantity,
                        'unit' => $line->material?->unit,
                    ]),
                ]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'number' => ['required', 'string', 'max:50', Rule::unique('good_receipts', 'number')],
            'purchase_order_id' => ['required', 'exists:purchase_orders,id'],
            'receipt_date' => ['required', 'date'],
            'notes' => ['nullable', 'string'],
            'lines' => ['required', 'array', 'min:1'],
            'lines.*.purchase_order_line_id' => ['required', 'exists:purchase_order_lines,id'],
            'lines.*.received_quantity' => ['required', 'numeric', 'min:0'],
            'lines.*.accepted_quantity' => ['required', 'numeric', 'min:0'],
        ]);

        $order = PurchaseOrder::query()->with('lines.material')->findOrFail($validated['purchase_order_id']);
        $orderLineIds = $order->lines->pluck('id')->all();
        $invalidLineDetected = collect($validated['lines'])
            ->contains(fn (array $line) => ! in_array((int) $line['purchase_order_line_id'], $orderLineIds, true));

        if ($invalidLineDetected) {
            throw ValidationException::withMessages([
                'lines' => 'Terdapat baris purchase order yang tidak sesuai dengan PO yang dipilih.',
            ]);
        }

        DB::transaction(function () use ($validated, $order) {
            $status = 'accepted';
            $hasProcessedLine = false;

            $receipt = $order->goodReceipts()->create([
                'number' => $validated['number'],
                'receipt_date' => $validated['receipt_date'],
                'status' => 'accepted',
                'notes' => $validated['notes'] ?? null,
            ]);

            foreach ($validated['lines'] as $linePayload) {
                $orderLine = $order->lines->firstWhere('id', $linePayload['purchase_order_line_id']);

                if (! $orderLine) {
                    continue;
                }

                $received = (float) $linePayload['received_quantity'];
                $accepted = (float) $linePayload['accepted_quantity'];
                $remaining = max((float) $orderLine->quantity - (float) $orderLine->received_quantity, 0);
                $accepted = min($accepted, $received, $remaining);
                $received = min($received, $remaining);

                if ($received <= 0 && $accepted <= 0) {
                    continue;
                }

                $hasProcessedLine = true;

                if ($accepted < $received) {
                    $status = 'partial';
                }

                if ($accepted === 0.0 && $received > 0.0) {
                    $status = 'rejected';
                }

                $receipt->lines()->create([
                    'purchase_order_line_id' => $orderLine->id,
                    'material_id' => $orderLine->material_id,
                    'ordered_quantity' => $orderLine->quantity,
                    'received_quantity' => $received,
                    'accepted_quantity' => $accepted,
                    'unit_price' => $orderLine->unit_price,
                    'line_total' => $accepted * (float) $orderLine->unit_price,
                ]);

                $orderLine->increment('received_quantity', $accepted);

                Material::query()
                    ->whereKey($orderLine->material_id)
                    ->update([
                        'stock_quantity' => DB::raw('stock_quantity + '.$accepted),
                        'unit_cost' => $orderLine->unit_price,
                    ]);
            }

            if (! $hasProcessedLine) {
                throw ValidationException::withMessages([
                    'lines' => 'Minimal satu baris penerimaan harus memiliki kuantitas lebih dari 0.',
                ]);
            }

            $receipt->update(['status' => $status]);

            $order->refresh();
            $allReceived = $order->lines->every(fn ($line) => (float) $line->received_quantity >= (float) $line->quantity);
            $anyReceived = $order->lines->contains(fn ($line) => (float) $line->received_quantity > 0);

            $order->update([
                'status' => $allReceived ? 'received' : ($anyReceived ? 'partially_received' : 'ordered'),
            ]);
        });

        return back()->with('success', 'Good receipt berhasil dicatat.');
    }
}
