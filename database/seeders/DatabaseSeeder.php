<?php

namespace Database\Seeders;

use App\Models\Material;
use App\Models\Overhead;
use App\Models\Product;
use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        User::firstOrCreate([
            'email' => 'test@example.com',
        ], [
            'name' => 'Test User',
            'password' => bcrypt('password'),
        ]);

        $product = Product::firstOrCreate(
            ['code' => 'POC-1L'],
            ['name' => 'Pupuk Organik Cair 1 Liter', 'bottle_volume_liters' => 1, 'description' => 'Produk utama sesuai studi kasus.']
        );

        $materials = [
            ['code' => 'RAW-AH', 'name' => 'Asam Humat', 'category' => 'raw', 'unit' => 'gr', 'standard_usage_per_bottle' => 0.5, 'unit_cost' => 120, 'stock_quantity' => 1000, 'minimum_stock' => 50],
            ['code' => 'RAW-TMX', 'name' => 'TMX', 'category' => 'raw', 'unit' => 'gr', 'standard_usage_per_bottle' => 0.125, 'unit_cost' => 220, 'stock_quantity' => 500, 'minimum_stock' => 25],
            ['code' => 'RAW-DW', 'name' => 'Damin Water', 'category' => 'raw', 'unit' => 'liter', 'standard_usage_per_bottle' => 0.5, 'unit_cost' => 3000, 'stock_quantity' => 200, 'minimum_stock' => 20],
            ['code' => 'SUP-BTL', 'name' => 'Botol kemasan 1 liter', 'category' => 'support', 'unit' => 'pcs', 'standard_usage_per_bottle' => 1, 'unit_cost' => 1800, 'stock_quantity' => 500, 'minimum_stock' => 36],
            ['code' => 'SUP-STK', 'name' => 'Stiker botol', 'category' => 'support', 'unit' => 'pcs', 'standard_usage_per_bottle' => 1, 'unit_cost' => 250, 'stock_quantity' => 500, 'minimum_stock' => 36],
            ['code' => 'SUP-KRD', 'name' => 'Kardus', 'category' => 'support', 'unit' => 'pcs', 'standard_usage_per_bottle' => 0.083, 'unit_cost' => 3200, 'stock_quantity' => 100, 'minimum_stock' => 10],
        ];

        foreach ($materials as $material) {
            Material::firstOrCreate(['code' => $material['code']], $material);
        }

        foreach ([
            ['name' => 'Listrik', 'cost_per_liter' => 87],
            ['name' => 'Air', 'cost_per_liter' => 97],
            ['name' => 'Tenaga Kerja', 'cost_per_liter' => 3000],
        ] as $overhead) {
            Overhead::firstOrCreate(['name' => $overhead['name']], $overhead);
        }

        foreach (Material::query()->whereIn('code', ['RAW-AH', 'RAW-TMX', 'RAW-DW', 'SUP-BTL', 'SUP-STK', 'SUP-KRD'])->get() as $material) {
            $product->productMaterials()->updateOrCreate(
                ['material_id' => $material->id],
                ['usage_per_bottle' => $material->standard_usage_per_bottle]
            );
        }

        foreach (Overhead::all() as $overhead) {
            $product->productOverheads()->updateOrCreate(
                ['overhead_id' => $overhead->id],
                ['rate_per_liter' => $overhead->cost_per_liter]
            );
        }
    }
}
