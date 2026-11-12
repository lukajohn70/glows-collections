<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\Storefront\BankTransferSubmissionController;
use App\Http\Controllers\Storefront\CartController;
use App\Http\Controllers\Storefront\CatalogueController;
use App\Http\Controllers\Storefront\CheckoutController;
use App\Http\Controllers\Storefront\InvoiceController;
use App\Http\Controllers\Storefront\PaystackController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

/*
|--------------------------------------------------------------------------
| Storefront Web Routes
|--------------------------------------------------------------------------
*/

// Homepage
Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
})->name('home');

// Catalogue & Products
Route::get('/shop', [CatalogueController::class, 'index'])->name('shop.index');
Route::get('/shop/products/{slug}', [CatalogueController::class, 'show'])->name('shop.product');

// Shopping Cart
Route::get('/cart', [CartController::class, 'index'])->name('cart.index');
Route::post('/cart', [CartController::class, 'store'])->name('cart.store');
Route::patch('/cart/{variantId}', [CartController::class, 'update'])->name('cart.update');
Route::delete('/cart/{variantId}', [CartController::class, 'destroy'])->name('cart.destroy');

// Checkout
Route::get('/checkout', [CheckoutController::class, 'index'])->name('checkout.index');
Route::post('/checkout', [CheckoutController::class, 'store'])->name('checkout.store');

// Invoices (Secure guest & user access)
Route::get('/invoices/{uuid}', [InvoiceController::class, 'show'])->name('invoices.show');
Route::get('/invoices/{uuid}/pdf', [InvoiceController::class, 'downloadPdf'])->name('invoices.pdf');
Route::post('/invoices/{uuid}/bank-transfer', [BankTransferSubmissionController::class, 'store'])->name('invoices.bank_transfer');

// Paystack Online Payment Integration
Route::get('/paystack/initialize/{invoiceUuid}', [PaystackController::class, 'initialize'])->name('paystack.initialize');
Route::get('/paystack/callback', [PaystackController::class, 'callback'])->name('paystack.callback');
Route::get('/paystack/simulate', [PaystackController::class, 'simulate'])->name('paystack.simulate');
Route::post('/webhooks/paystack', [PaystackController::class, 'webhook'])->name('paystack.webhook');

/*
|--------------------------------------------------------------------------
| Customer Account & Profile
|--------------------------------------------------------------------------
*/
Route::get('/dashboard', function () {
    return Inertia::render('Dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
