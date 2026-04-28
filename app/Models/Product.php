<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    protected $fillable = [
        'code',
        'name',
        'bottle_volume_liters',
        'is_active',
        'description',
    ];

    protected $casts = [
        'bottle_volume_liters' => 'decimal:3',
        'is_active' => 'boolean',
    ];

    public function productionBatches(): HasMany
    {
        return $this->hasMany(ProductionBatch::class);
    }

    public function productMaterials(): HasMany
    {
        return $this->hasMany(ProductMaterial::class);
    }

    public function productOverheads(): HasMany
    {
        return $this->hasMany(ProductOverhead::class);
    }
}
