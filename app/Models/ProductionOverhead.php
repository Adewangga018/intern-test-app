<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Model;

class ProductionOverhead extends Model
{
    protected $fillable = [
        'production_batch_id',
        'overhead_id',
        'rate_per_liter',
        'total_cost',
    ];

    protected $casts = [
        'rate_per_liter' => 'decimal:2',
        'total_cost' => 'decimal:2',
    ];

    public function productionBatch(): BelongsTo
    {
        return $this->belongsTo(ProductionBatch::class);
    }

    public function overhead(): BelongsTo
    {
        return $this->belongsTo(Overhead::class);
    }
}
