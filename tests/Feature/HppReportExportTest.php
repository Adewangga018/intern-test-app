<?php

namespace Tests\Feature;

use App\Models\Material;
use App\Models\Overhead;
use App\Models\Product;
use App\Models\ProductionBatch;
use App\Models\ProductionMaterial;
use App\Models\ProductionOverhead;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class HppReportExportTest extends TestCase
{
    use RefreshDatabase;

    public function test_authenticated_user_can_export_hpp_report_as_csv(): void
    {
        $this->seedBatchData();

        $response = $this->actingAs(User::factory()->create())
            ->get(route('reports.hpp.export.csv'));

        $response->assertOk();
        $response->assertHeader('content-type', 'text/csv; charset=UTF-8');
        $response->assertHeader('content-disposition');

        $content = $response->streamedContent();

        $this->assertStringContainsString('Batch', $content);
        $this->assertStringContainsString('BATCH-001', $content);
        $this->assertStringContainsString('Asam Humat', $content);
    }

    public function test_authenticated_user_can_export_hpp_report_as_excel(): void
    {
        $this->seedBatchData();

        $response = $this->actingAs(User::factory()->create())
            ->get(route('reports.hpp.export.excel'));

        $response->assertOk();
        $response->assertHeader('content-type', 'application/vnd.ms-excel; charset=UTF-8');
        $response->assertHeader('content-disposition');
        $response->assertSee('<table border="1">', false);
        $response->assertSee('BATCH-001', false);
        $response->assertSee('Biaya Komponen', false);
    }

    private function seedBatchData(): void
    {
        $product = Product::query()->create([
            'code' => 'PRD-HPP',
            'name' => 'POC GCS',
            'bottle_volume_liters' => 1,
            'is_active' => true,
        ]);

        $material = Material::query()->create([
            'code' => 'RAW-AH',
            'name' => 'Asam Humat',
            'category' => 'raw',
            'unit' => 'gr',
            'standard_usage_per_bottle' => 0.5,
            'unit_cost' => 2500,
            'stock_quantity' => 100,
            'minimum_stock' => 10,
            'is_active' => true,
        ]);

        $overhead = Overhead::query()->create([
            'name' => 'Listrik',
            'cost_per_liter' => 400,
            'is_active' => true,
        ]);

        $batch = ProductionBatch::query()->create([
            'batch_number' => 'BATCH-001',
            'product_id' => $product->id,
            'production_date' => '2026-04-28',
            'bottle_quantity' => 10,
            'total_volume_liters' => 10,
            'total_material_cost' => 12500,
            'total_overhead_cost' => 4000,
            'total_cost' => 16500,
            'hpp_per_bottle' => 1650,
        ]);

        ProductionMaterial::query()->create([
            'production_batch_id' => $batch->id,
            'material_id' => $material->id,
            'category' => 'raw',
            'planned_quantity' => 5,
            'used_quantity' => 5,
            'unit_cost' => 2500,
            'line_total' => 12500,
        ]);

        ProductionOverhead::query()->create([
            'production_batch_id' => $batch->id,
            'overhead_id' => $overhead->id,
            'rate_per_liter' => 400,
            'total_cost' => 4000,
        ]);
    }
}
