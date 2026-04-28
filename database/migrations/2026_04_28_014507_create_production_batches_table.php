<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('production_batches', function (Blueprint $table) {
            $table->id();
            $table->string('batch_number')->unique();
            $table->foreignId('product_id')->constrained()->restrictOnDelete();
            $table->date('production_date');
            $table->unsignedInteger('bottle_quantity');
            $table->decimal('total_volume_liters', 12, 3);
            $table->decimal('total_material_cost', 12, 2);
            $table->decimal('total_overhead_cost', 12, 2);
            $table->decimal('total_cost', 12, 2);
            $table->decimal('hpp_per_bottle', 12, 2);
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('production_batches');
    }
};
