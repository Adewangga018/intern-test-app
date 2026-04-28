<?php

namespace Tests\Feature;

use App\Models\Material;
use App\Models\Overhead;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MasterDataCrudTest extends TestCase
{
    use RefreshDatabase;

    public function test_raw_material_can_be_created_updated_and_deleted(): void
    {
        $this->actingAs(User::factory()->create());

        $this->post('/masters/raw-materials', [
            'code' => 'RAW-TEST',
            'name' => 'Bahan Baku Uji',
            'unit' => 'gr',
            'standard_usage_per_bottle' => 0.5,
            'unit_cost' => 1500,
            'stock_quantity' => 20,
            'minimum_stock' => 5,
            'is_active' => true,
            'notes' => 'uji create',
        ])->assertRedirect();

        $material = Material::query()->where('code', 'RAW-TEST')->firstOrFail();
        $this->assertSame('raw', $material->category);

        $this->put("/masters/raw-materials/{$material->id}", [
            'code' => 'RAW-TEST',
            'name' => 'Bahan Baku Uji Update',
            'unit' => 'gr',
            'standard_usage_per_bottle' => 0.75,
            'unit_cost' => 1750,
            'stock_quantity' => 25,
            'minimum_stock' => 6,
            'is_active' => true,
            'notes' => 'uji update',
        ])->assertRedirect();

        $material->refresh();

        $this->assertSame('Bahan Baku Uji Update', $material->name);
        $this->assertEquals(0.75, (float) $material->standard_usage_per_bottle);

        $this->delete("/masters/raw-materials/{$material->id}")
            ->assertRedirect();

        $this->assertDatabaseMissing('materials', ['id' => $material->id]);
    }

    public function test_support_material_can_be_created_updated_and_deleted(): void
    {
        $this->actingAs(User::factory()->create());

        $this->post('/masters/support-materials', [
            'code' => 'SUP-TEST',
            'name' => 'Bahan Penolong Uji',
            'unit' => 'pcs',
            'standard_usage_per_bottle' => 1,
            'unit_cost' => 500,
            'stock_quantity' => 50,
            'minimum_stock' => 10,
            'is_active' => true,
            'notes' => 'uji create',
        ])->assertRedirect();

        $material = Material::query()->where('code', 'SUP-TEST')->firstOrFail();
        $this->assertSame('support', $material->category);

        $this->put("/masters/support-materials/{$material->id}", [
            'code' => 'SUP-TEST',
            'name' => 'Bahan Penolong Uji Update',
            'unit' => 'pcs',
            'standard_usage_per_bottle' => 1.5,
            'unit_cost' => 650,
            'stock_quantity' => 65,
            'minimum_stock' => 12,
            'is_active' => false,
            'notes' => 'uji update',
        ])->assertRedirect();

        $material->refresh();

        $this->assertSame('Bahan Penolong Uji Update', $material->name);
        $this->assertFalse($material->is_active);

        $this->delete("/masters/support-materials/{$material->id}")
            ->assertRedirect();

        $this->assertDatabaseMissing('materials', ['id' => $material->id]);
    }

    public function test_product_can_be_created_updated_and_deleted(): void
    {
        $this->actingAs(User::factory()->create());

        $material = Material::query()->create([
            'code' => 'RAW-PRD',
            'name' => 'Material Produk',
            'category' => 'raw',
            'unit' => 'gr',
            'standard_usage_per_bottle' => 0.25,
            'unit_cost' => 1000,
            'stock_quantity' => 50,
            'minimum_stock' => 10,
            'is_active' => true,
        ]);

        $overhead = Overhead::query()->create([
            'name' => 'Overhead Produk',
            'cost_per_liter' => 500,
            'is_active' => true,
        ]);

        $this->post('/masters/products', [
            'code' => 'PRD-TEST',
            'name' => 'Produk Uji',
            'bottle_volume_liters' => 1,
            'is_active' => true,
            'description' => 'uji create',
            'materials' => [
                [
                    'material_id' => $material->id,
                    'usage_per_bottle' => 0.25,
                ],
            ],
            'overheads' => [
                [
                    'overhead_id' => $overhead->id,
                    'rate_per_liter' => 500,
                ],
            ],
        ])->assertRedirect();

        $product = Product::query()->where('code', 'PRD-TEST')->firstOrFail();
        $this->assertCount(1, $product->productMaterials);
        $this->assertCount(1, $product->productOverheads);

        $this->put("/masters/products/{$product->id}", [
            'code' => 'PRD-TEST',
            'name' => 'Produk Uji Update',
            'bottle_volume_liters' => 1.5,
            'is_active' => false,
            'description' => 'uji update',
            'materials' => [
                [
                    'material_id' => $material->id,
                    'usage_per_bottle' => 0.5,
                ],
            ],
            'overheads' => [
                [
                    'overhead_id' => $overhead->id,
                    'rate_per_liter' => 700,
                ],
            ],
        ])->assertRedirect();

        $product->refresh()->load('productMaterials', 'productOverheads');

        $this->assertSame('Produk Uji Update', $product->name);
        $this->assertFalse($product->is_active);
        $this->assertEquals(0.5, (float) $product->productMaterials->first()->usage_per_bottle);
        $this->assertEquals(700, (float) $product->productOverheads->first()->rate_per_liter);

        $this->delete("/masters/products/{$product->id}")
            ->assertRedirect();

        $this->assertDatabaseMissing('products', ['id' => $product->id]);
    }

    public function test_overhead_can_be_created_updated_and_deleted(): void
    {
        $this->actingAs(User::factory()->create());

        $this->post('/masters/overheads', [
            'name' => 'Overhead Uji',
            'cost_per_liter' => 1234,
            'is_active' => true,
            'description' => 'uji create',
        ])->assertRedirect();

        $overhead = Overhead::query()->where('name', 'Overhead Uji')->firstOrFail();

        $this->put("/masters/overheads/{$overhead->id}", [
            'name' => 'Overhead Uji Update',
            'cost_per_liter' => 1500,
            'is_active' => false,
            'description' => 'uji update',
        ])->assertRedirect();

        $overhead->refresh();

        $this->assertSame('Overhead Uji Update', $overhead->name);
        $this->assertFalse($overhead->is_active);

        $this->delete("/masters/overheads/{$overhead->id}")
            ->assertRedirect();

        $this->assertDatabaseMissing('overheads', ['id' => $overhead->id]);
    }
}
