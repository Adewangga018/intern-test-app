<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProductOverhead extends Model
{
    protected $fillable = [
        'product_id',
        'overhead_id',
        'rate_per_liter',
    ];

    protected $casts = [
        'rate_per_liter' => 'decimal:2',
    ];

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function overhead(): BelongsTo
    {
        return $this->belongsTo(Overhead::class);
    }
}
