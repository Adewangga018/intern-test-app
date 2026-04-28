<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Model;

class ProductionBatch extends Model
{
    protected $fillable = [
        'batch_number',
        'product_id',
        'production_date',
        'bottle_quantity',
        'total_volume_liters',
        'total_material_cost',
        'total_overhead_cost',
        'total_cost',
        'hpp_per_bottle',
        'notes',
    ];

    protected $casts = [
        'production_date' => 'date',
        'total_volume_liters' => 'decimal:3',
        'total_material_cost' => 'decimal:2',
        'total_overhead_cost' => 'decimal:2',
        'total_cost' => 'decimal:2',
        'hpp_per_bottle' => 'decimal:2',
    ];

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function materials(): HasMany
    {
        return $this->hasMany(ProductionMaterial::class);
    }

    public function overheads(): HasMany
    {
        return $this->hasMany(ProductionOverhead::class);
    }
}
