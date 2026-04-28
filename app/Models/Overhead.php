<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Model;

class Overhead extends Model
{
    protected $fillable = [
        'name',
        'cost_per_liter',
        'is_active',
        'description',
    ];

    protected $casts = [
        'cost_per_liter' => 'decimal:2',
        'is_active' => 'boolean',
    ];

    public function productionOverheads(): HasMany
    {
        return $this->hasMany(ProductionOverhead::class);
    }
}
