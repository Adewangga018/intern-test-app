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
        Schema::create('materials', function (Blueprint $table) {
            $table->id();
            $table->string('code')->unique();
            $table->string('name');
            $table->enum('category', ['raw', 'support']);
            $table->string('unit');
            $table->decimal('standard_usage_per_bottle', 12, 4)->default(0);
            $table->decimal('unit_cost', 12, 2)->default(0);
            $table->decimal('stock_quantity', 12, 4)->default(0);
            $table->decimal('minimum_stock', 12, 4)->default(0);
            $table->boolean('is_active')->default(true);
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('materials');
    }
};
