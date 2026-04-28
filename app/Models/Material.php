<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Model;

class Material extends Model
{
    protected $fillable = [
        'code',
        'name',
        'category',
        'unit',
        'standard_usage_per_bottle',
        'unit_cost',
        'stock_quantity',
        'minimum_stock',
        'is_active',
        'notes',
    ];

    protected $casts = [
        'standard_usage_per_bottle' => 'decimal:4',
        'unit_cost' => 'decimal:2',
        'stock_quantity' => 'decimal:4',
        'minimum_stock' => 'decimal:4',
        'is_active' => 'boolean',
    ];

    public function scopeCategory(Builder $query, string $category): Builder
    {
        return $query->where('category', $category);
    }

    public function purchaseOrderLines(): HasMany
    {
        return $this->hasMany(PurchaseOrderLine::class);
    }

    public function goodReceiptLines(): HasMany
    {
        return $this->hasMany(GoodReceiptLine::class);
    }

    public function productionMaterials(): HasMany
    {
        return $this->hasMany(ProductionMaterial::class);
    }
}
