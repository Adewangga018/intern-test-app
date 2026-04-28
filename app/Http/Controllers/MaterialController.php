<?php

namespace App\Http\Controllers;

use App\Models\Material;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class MaterialController extends Controller
{
    public function index(Request $request): Response
    {
        $category = $this->resolveCategory($request);

        return Inertia::render('masters/materials/index', [
            'category' => $category,
            'pageTitle' => $category === 'raw' ? 'Bahan Baku' : 'Bahan Penolong',
            'materials' => Material::query()
                ->category($category)
                ->orderBy('name')
                ->get()
                ->map(fn (Material $material) => [
                    'id' => $material->id,
                    'code' => $material->code,
                    'name' => $material->name,
                    'unit' => $material->unit,
                    'standard_usage_per_bottle' => (float) $material->standard_usage_per_bottle,
                    'unit_cost' => (float) $material->unit_cost,
                    'stock_quantity' => (float) $material->stock_quantity,
                    'minimum_stock' => (float) $material->minimum_stock,
                    'is_active' => $material->is_active,
                    'notes' => $material->notes,
                ]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $category = $this->resolveCategory($request);

        Material::create($this->validatedPayload($request, $category));

        return back()->with('success', 'Master material berhasil ditambahkan.');
    }

    public function update(Request $request, Material $material): RedirectResponse
    {
        $category = $this->resolveCategory($request);

        abort_unless($material->category === $category, 404);

        $material->update($this->validatedPayload($request, $category, $material));

        return back()->with('success', 'Master material berhasil diperbarui.');
    }

    public function destroy(Request $request, Material $material): RedirectResponse
    {
        $category = $this->resolveCategory($request);

        abort_unless($material->category === $category, 404);

        $material->delete();

        return back()->with('success', 'Master material berhasil dihapus.');
    }

    private function validatedPayload(Request $request, string $category, ?Material $material = null): array
    {
        return $request->validate([
            'code' => ['required', 'string', 'max:50', Rule::unique('materials', 'code')->ignore($material)],
            'name' => ['required', 'string', 'max:255'],
            'unit' => ['required', 'string', 'max:50'],
            'standard_usage_per_bottle' => ['required', 'numeric', 'min:0'],
            'unit_cost' => ['required', 'numeric', 'min:0'],
            'stock_quantity' => ['required', 'numeric', 'min:0'],
            'minimum_stock' => ['required', 'numeric', 'min:0'],
            'is_active' => ['required', 'boolean'],
            'notes' => ['nullable', 'string'],
        ]) + ['category' => $category];
    }

    private function resolveCategory(Request $request): string
    {
        $category = $request->route('category');

        abort_unless(in_array($category, ['raw', 'support'], true), 404);

        return $category;
    }
}
