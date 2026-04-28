<?php

namespace App\Http\Controllers;

use App\Models\Overhead;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class OverheadController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('masters/overheads/index', [
            'overheads' => Overhead::query()
                ->orderBy('name')
                ->get()
                ->map(fn (Overhead $overhead) => [
                    'id' => $overhead->id,
                    'name' => $overhead->name,
                    'cost_per_liter' => (float) $overhead->cost_per_liter,
                    'is_active' => $overhead->is_active,
                    'description' => $overhead->description,
                ]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        Overhead::create($this->validatedPayload($request));

        return back()->with('success', 'Biaya overhead berhasil ditambahkan.');
    }

    public function update(Request $request, Overhead $overhead): RedirectResponse
    {
        $overhead->update($this->validatedPayload($request, $overhead));

        return back()->with('success', 'Biaya overhead berhasil diperbarui.');
    }

    public function destroy(Overhead $overhead): RedirectResponse
    {
        $overhead->delete();

        return back()->with('success', 'Biaya overhead berhasil dihapus.');
    }

    private function validatedPayload(Request $request, ?Overhead $overhead = null): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:255', Rule::unique('overheads', 'name')->ignore($overhead)],
            'cost_per_liter' => ['required', 'numeric', 'min:0'],
            'is_active' => ['required', 'boolean'],
            'description' => ['nullable', 'string'],
        ]);
    }
}
