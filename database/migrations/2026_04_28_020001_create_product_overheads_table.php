<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('product_overheads', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained()->cascadeOnDelete();
            $table->foreignId('overhead_id')->constrained()->restrictOnDelete();
            $table->decimal('rate_per_liter', 12, 2)->nullable();
            $table->timestamps();

            $table->unique(['product_id', 'overhead_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('product_overheads');
    }
};
