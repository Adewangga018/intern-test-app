<?php

namespace Tests\Feature;

use App\Models\Material;
use App\Models\PurchaseOrder;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class GoodReceiptValidationTest extends TestCase
{
    use RefreshDatabase;

    public function test_good_receipt_rejects_purchase_order_lines_from_another_order(): void
    {
        $this->actingAs(User::factory()->create());

        [$orderA] = $this->createPurchaseOrderWithLine('PO-A', 'RAW-A');
        [$orderB, $lineB] = $this->createPurchaseOrderWithLine('PO-B', 'RAW-B');

        $response = $this->post('/transactions/good-receipts', [
            'number' => 'GR-001',
            'purchase_order_id' => $orderA->id,
            'receipt_date' => '2026-04-28',
            'lines' => [
                [
                    'purchase_order_line_id' => $lineB->id,
                    'received_quantity' => 5,
                    'accepted_quantity' => 5,
                ],
            ],
        ]);

        $response->assertSessionHasErrors('lines');
        $this->assertDatabaseMissing('good_receipts', ['number' => 'GR-001']);
        $this->assertDatabaseCount('good_receipts', 0);
        $this->assertDatabaseCount('good_receipt_lines', 0);
    }

    public function test_good_receipt_requires_at_least_one_positive_received_line(): void
    {
        $this->actingAs(User::factory()->create());

        [$order, $line] = $this->createPurchaseOrderWithLine('PO-C', 'RAW-C');

        $response = $this->post('/transactions/good-receipts', [
            'number' => 'GR-002',
            'purchase_order_id' => $order->id,
            'receipt_date' => '2026-04-28',
            'lines' => [
                [
                    'purchase_order_line_id' => $line->id,
                    'received_quantity' => 0,
                    'accepted_quantity' => 0,
                ],
            ],
        ]);

        $response->assertSessionHasErrors('lines');
        $this->assertDatabaseMissing('good_receipts', ['number' => 'GR-002']);
    }

    private function createPurchaseOrderWithLine(string $orderNumber, string $materialCode): array
    {
        $material = Material::query()->create([
            'code' => $materialCode,
            'name' => $materialCode,
            'category' => 'raw',
            'unit' => 'gr',
            'standard_usage_per_bottle' => 1,
            'unit_cost' => 1000,
            'stock_quantity' => 0,
            'minimum_stock' => 0,
            'is_active' => true,
        ]);

        $order = PurchaseOrder::query()->create([
            'number' => $orderNumber,
            'order_date' => '2026-04-28',
            'status' => 'ordered',
        ]);

        $line = $order->lines()->create([
            'material_id' => $material->id,
            'quantity' => 10,
            'received_quantity' => 0,
            'unit_price' => 1000,
            'line_total' => 10000,
        ]);

        return [$order, $line];
    }
}
