<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\GoodReceiptController;
use App\Http\Controllers\MaterialController;
use App\Http\Controllers\OverheadController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\ProductionController;
use App\Http\Controllers\PurchaseOrderController;
use App\Http\Controllers\ReportController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');
    Route::get('masters/raw-materials', [MaterialController::class, 'index'])->defaults('category', 'raw')->name('masters.raw-materials.index');
    Route::post('masters/raw-materials', [MaterialController::class, 'store'])->defaults('category', 'raw')->name('masters.raw-materials.store');
    Route::put('masters/raw-materials/{material}', [MaterialController::class, 'update'])->defaults('category', 'raw')->name('masters.raw-materials.update');
    Route::delete('masters/raw-materials/{material}', [MaterialController::class, 'destroy'])->defaults('category', 'raw')->name('masters.raw-materials.destroy');

    Route::get('masters/support-materials', [MaterialController::class, 'index'])->defaults('category', 'support')->name('masters.support-materials.index');
    Route::post('masters/support-materials', [MaterialController::class, 'store'])->defaults('category', 'support')->name('masters.support-materials.store');
    Route::put('masters/support-materials/{material}', [MaterialController::class, 'update'])->defaults('category', 'support')->name('masters.support-materials.update');
    Route::delete('masters/support-materials/{material}', [MaterialController::class, 'destroy'])->defaults('category', 'support')->name('masters.support-materials.destroy');

    Route::get('masters/products', [ProductController::class, 'index'])->name('masters.products.index');
    Route::post('masters/products', [ProductController::class, 'store'])->name('masters.products.store');
    Route::put('masters/products/{product}', [ProductController::class, 'update'])->name('masters.products.update');
    Route::delete('masters/products/{product}', [ProductController::class, 'destroy'])->name('masters.products.destroy');

    Route::get('masters/overheads', [OverheadController::class, 'index'])->name('masters.overheads.index');
    Route::post('masters/overheads', [OverheadController::class, 'store'])->name('masters.overheads.store');
    Route::put('masters/overheads/{overhead}', [OverheadController::class, 'update'])->name('masters.overheads.update');
    Route::delete('masters/overheads/{overhead}', [OverheadController::class, 'destroy'])->name('masters.overheads.destroy');

    Route::get('transactions/purchase-orders', [PurchaseOrderController::class, 'index'])->name('transactions.purchase-orders.index');
    Route::post('transactions/purchase-orders', [PurchaseOrderController::class, 'store'])->name('transactions.purchase-orders.store');

    Route::get('transactions/good-receipts', [GoodReceiptController::class, 'index'])->name('transactions.good-receipts.index');
    Route::post('transactions/good-receipts', [GoodReceiptController::class, 'store'])->name('transactions.good-receipts.store');

    Route::get('transactions/productions', [ProductionController::class, 'index'])->name('transactions.productions.index');
    Route::post('transactions/productions', [ProductionController::class, 'store'])->name('transactions.productions.store');

    Route::get('reports/hpp', [ReportController::class, 'index'])->name('reports.hpp.index');
    Route::get('reports/hpp/export/csv', [ReportController::class, 'exportCsv'])->name('reports.hpp.export.csv');
    Route::get('reports/hpp/export/excel', [ReportController::class, 'exportExcel'])->name('reports.hpp.export.excel');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
