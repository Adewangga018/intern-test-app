<?php

namespace App\Http\Controllers;

use App\Models\Material;
use App\Models\Overhead;
use App\Models\Product;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('masters/products/index', [
            'materials' => Material::query()
                ->where('is_active', true)
                ->orderBy('category')
                ->orderBy('name')
                ->get(['id', 'name', 'category', 'unit']),
            'overheads' => Overhead::query()
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'cost_per_liter']),
            'products' => Product::query()
                ->with('productMaterials.material:id,name,unit,category', 'productOverheads.overhead:id,name,cost_per_liter')
                ->orderBy('name')
                ->get()
                ->map(fn (Product $product) => [
                    'id' => $product->id,
                    'code' => $product->code,
                    'name' => $product->name,
                    'bottle_volume_liters' => (float) $product->bottle_volume_liters,
                    'is_active' => $product->is_active,
                    'description' => $product->description,
                    'materials' => $product->productMaterials->map(fn ($item) => [
                        'material_id' => $item->material_id,
                        'material' => $item->material?->name,
                        'category' => $item->material?->category,
                        'unit' => $item->material?->unit,
                        'usage_per_bottle' => (float) $item->usage_per_bottle,
                    ])->values(),
                    'overheads' => $product->productOverheads->map(fn ($item) => [
                        'overhead_id' => $item->overhead_id,
                        'name' => $item->overhead?->name,
                        'rate_per_liter' => (float) ($item->rate_per_liter ?? $item->overhead?->cost_per_liter ?? 0),
                    ])->values(),
                ]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validatedPayload($request);

        DB::transaction(function () use ($validated) {
            $product = Product::create($this->productPayload($validated));
            $this->syncProductComposition($product, $validated);
        });

        return back()->with('success', 'Produk berhasil ditambahkan.');
    }

    public function update(Request $request, Product $product): RedirectResponse
    {
        $validated = $this->validatedPayload($request, $product);

        DB::transaction(function () use ($product, $validated) {
            $product->update($this->productPayload($validated));
            $this->syncProductComposition($product, $validated);
        });

        return back()->with('success', 'Produk berhasil diperbarui.');
    }

    public function destroy(Product $product): RedirectResponse
    {
        $product->delete();

        return back()->with('success', 'Produk berhasil dihapus.');
    }

    private function validatedPayload(Request $request, ?Product $product = null): array
    {
        $validated = $request->validate([
            'code' => ['required', 'string', 'max:50', Rule::unique('products', 'code')->ignore($product)],
            'name' => ['required', 'string', 'max:255'],
            'bottle_volume_liters' => ['required', 'numeric', 'gt:0'],
            'is_active' => ['required', 'boolean'],
            'description' => ['nullable', 'string'],
            'materials' => ['required', 'array', 'min:1'],
            'materials.*.material_id' => ['required', 'exists:materials,id'],
            'materials.*.usage_per_bottle' => ['required', 'numeric', 'gt:0'],
            'overheads' => ['required', 'array', 'min:1'],
            'overheads.*.overhead_id' => ['required', 'exists:overheads,id'],
            'overheads.*.rate_per_liter' => ['nullable', 'numeric', 'min:0'],
        ]);

        $materialIds = collect($validated['materials'])->pluck('material_id');
        if ($materialIds->duplicates()->isNotEmpty()) {
            throw ValidationException::withMessages([
                'materials' => 'Satu produk tidak boleh memiliki material yang sama lebih dari satu kali.',
            ]);
        }

        $overheadIds = collect($validated['overheads'])->pluck('overhead_id');
        if ($overheadIds->duplicates()->isNotEmpty()) {
            throw ValidationException::withMessages([
                'overheads' => 'Satu produk tidak boleh memiliki overhead yang sama lebih dari satu kali.',
            ]);
        }

        return $validated;
    }

    private function productPayload(array $validated): array
    {
        return [
            'code' => $validated['code'],
            'name' => $validated['name'],
            'bottle_volume_liters' => $validated['bottle_volume_liters'],
            'is_active' => $validated['is_active'],
            'description' => $validated['description'] ?? null,
        ];
    }

    private function syncProductComposition(Product $product, array $validated): void
    {
        $product->productMaterials()->delete();
        foreach (collect($validated['materials'])->unique('material_id')->values() as $material) {
            $product->productMaterials()->create([
                'material_id' => $material['material_id'],
                'usage_per_bottle' => $material['usage_per_bottle'],
            ]);
        }

        $product->productOverheads()->delete();
        foreach (collect($validated['overheads'])->unique('overhead_id')->values() as $overhead) {
            $product->productOverheads()->create([
                'overhead_id' => $overhead['overhead_id'],
                'rate_per_liter' => $overhead['rate_per_liter'] ?? null,
            ]);
        }
    }
}
