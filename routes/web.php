<?php

use App\Http\Controllers\Customer\CustomerPortalController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\Storefront\BankTransferSubmissionController;
use App\Http\Controllers\Storefront\CartController;
use App\Http\Controllers\Storefront\CatalogueController;
use App\Http\Controllers\Storefront\CheckoutController;
use App\Http\Controllers\Storefront\HomeController;
use App\Http\Controllers\Storefront\InfoPageController;
use App\Http\Controllers\Storefront\InvoiceController;
use App\Http\Controllers\Storefront\OrderTrackingController;
use App\Http\Controllers\Storefront\PaystackController;
use App\Http\Controllers\Storefront\WishlistController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

/*
|--------------------------------------------------------------------------
| Storefront Web Routes
|--------------------------------------------------------------------------
*/

// Homepage
Route::get('/', [HomeController::class, 'index'])->name('home');

// Catalogue & Products
Route::get('/shop', [CatalogueController::class, 'index'])->name('shop.index');
Route::get('/shop/products/{slug}', [CatalogueController::class, 'show'])->name('shop.product');

// Shopping Cart
Route::get('/cart', [CartController::class, 'index'])->name('cart.index');
Route::post('/cart', [CartController::class, 'store'])->name('cart.store');
Route::patch('/cart/{key}', [CartController::class, 'update'])->name('cart.update');
Route::delete('/cart/{key}', [CartController::class, 'destroy'])->name('cart.destroy');
Route::post('/cart/coupon', [CartController::class, 'applyCoupon'])->middleware('throttle:15,1')->name('cart.coupon.apply');
Route::delete('/cart/coupon', [CartController::class, 'removeCoupon'])->name('cart.coupon.remove');
Route::post('/cart/loyalty', [CartController::class, 'applyLoyalty'])->name('cart.loyalty.apply');
Route::delete('/cart/loyalty', [CartController::class, 'removeLoyalty'])->name('cart.loyalty.remove');

// Checkout & Pre-Order Payment First
Route::get('/checkout', [CheckoutController::class, 'index'])->name('checkout.index');
Route::post('/checkout', [CheckoutController::class, 'store'])->middleware('throttle:10,1')->name('checkout.store');
Route::get('/checkout/payment/{uuid}', [CheckoutController::class, 'payment'])->name('checkout.payment');
Route::post('/checkout/payment/{uuid}/bank-transfer', [CheckoutController::class, 'submitBankTransfer'])->middleware('throttle:10,1')->name('checkout.bank_transfer');

// Invoices & Receipts (Secure guest & user access)
Route::get('/invoices/{uuid}', [InvoiceController::class, 'show'])->name('invoices.show');
Route::get('/invoices/{uuid}/pdf', [InvoiceController::class, 'downloadPdf'])->middleware('throttle:30,1')->name('invoices.pdf');
Route::post('/invoices/{uuid}/email', [InvoiceController::class, 'emailPdf'])->middleware('throttle:10,1')->name('invoices.email');
Route::get('/receipts/{receiptNumber}/pdf', [InvoiceController::class, 'downloadReceiptPdf'])->middleware('throttle:20,1')->name('receipts.pdf');
Route::post('/invoices/{uuid}/bank-transfer', [BankTransferSubmissionController::class, 'store'])->middleware('throttle:10,1')->name('invoices.bank_transfer');

// Public Order Tracking (Guests & Clients)
Route::get('/orders/track', [OrderTrackingController::class, 'index'])->middleware('throttle:20,1')->name('orders.track');
Route::get('/orders/track/{uuid}', [OrderTrackingController::class, 'show'])->name('orders.track.show');

// Wishlist
Route::get('/wishlist', [WishlistController::class, 'index'])->name('wishlist.index');

// Information & Policy Pages
Route::get('/about', [InfoPageController::class, 'about'])->name('pages.about');
Route::get('/contact', [InfoPageController::class, 'contact'])->name('pages.contact');
Route::get('/faq', [InfoPageController::class, 'faq'])->name('pages.faq');
Route::get('/shipping-policy', [InfoPageController::class, 'shippingPolicy'])->name('pages.shipping_policy');
Route::get('/returns-policy', [InfoPageController::class, 'returnsPolicy'])->name('pages.returns_policy');
Route::get('/privacy-policy', [InfoPageController::class, 'privacyPolicy'])->name('pages.privacy_policy');
Route::get('/terms-and-conditions', [InfoPageController::class, 'terms'])->name('pages.terms');

// Public Health Check & Performance Telemetry
Route::get('/health', \App\Http\Controllers\HealthCheckController::class)->name('health');

// Paystack Online Payment Integration
Route::get('/paystack/checkout/{pendingUuid}', [PaystackController::class, 'initializeCheckout'])->middleware('throttle:15,1')->name('paystack.initialize_checkout');
Route::get('/paystack/initialize/{invoiceUuid}', [PaystackController::class, 'initialize'])->middleware('throttle:15,1')->name('paystack.initialize');
Route::get('/paystack/callback', [PaystackController::class, 'callback'])->name('paystack.callback');
Route::get('/paystack/simulate', [PaystackController::class, 'simulate'])->name('paystack.simulate');
Route::post('/webhooks/paystack', [PaystackController::class, 'webhook'])->name('paystack.webhook');

/*
|--------------------------------------------------------------------------
| Customer Self-Service Portal
|--------------------------------------------------------------------------
*/
Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/dashboard', [CustomerPortalController::class, 'dashboard'])->name('dashboard');
    Route::get('/customer/orders', [CustomerPortalController::class, 'orders'])->name('customer.orders');
    Route::get('/customer/orders/{uuid}', [CustomerPortalController::class, 'orderDetail'])->name('customer.orders.show');
    Route::get('/customer/invoices', [CustomerPortalController::class, 'invoices'])->name('customer.invoices');
});

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    // Customer Atelier Measurements
    Route::get('/customer/measurements', [\App\Http\Controllers\Customer\CustomerMeasurementController::class, 'index'])->name('customer.measurements.index');
    Route::post('/customer/measurements', [\App\Http\Controllers\Customer\CustomerMeasurementController::class, 'store'])->name('customer.measurements.store');
    Route::match(['put', 'patch', 'post'], '/customer/measurements/{id}', [\App\Http\Controllers\Customer\CustomerMeasurementController::class, 'update'])->name('customer.measurements.update');
    Route::delete('/customer/measurements/{id}', [\App\Http\Controllers\Customer\CustomerMeasurementController::class, 'destroy'])->name('customer.measurements.destroy');
    Route::patch('/customer/measurements/{id}/default', [\App\Http\Controllers\Customer\CustomerMeasurementController::class, 'setDefault'])->name('customer.measurements.default');

    // Customer Loyalty & VIP Sovereign Program
    Route::get('/customer/loyalty', [\App\Http\Controllers\Customer\CustomerLoyaltyController::class, 'index'])->name('customer.loyalty.index');
    Route::post('/customer/loyalty/referral', [\App\Http\Controllers\Customer\CustomerLoyaltyController::class, 'applyReferral'])->name('customer.loyalty.referral');
});

/*
|--------------------------------------------------------------------------
| Admin Command Center (Orders, Invoices, Fulfilment & Reporting)
|--------------------------------------------------------------------------
*/
Route::middleware(['auth', 'admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/dashboard', [\App\Http\Controllers\Admin\AdminDashboardController::class, 'index'])->name('dashboard');
    
    // Products & Media Management
    Route::get('/products', [\App\Http\Controllers\Admin\AdminProductController::class, 'index'])->name('products.index');
    Route::get('/products/create', [\App\Http\Controllers\Admin\AdminProductController::class, 'create'])->name('products.create');
    Route::post('/products', [\App\Http\Controllers\Admin\AdminProductController::class, 'store'])->name('products.store');
    Route::get('/products/{id}/edit', [\App\Http\Controllers\Admin\AdminProductController::class, 'edit'])->name('products.edit');
    Route::post('/products/{id}', [\App\Http\Controllers\Admin\AdminProductController::class, 'update'])->name('products.update');
    Route::patch('/products/{id}/toggle-status', [\App\Http\Controllers\Admin\AdminProductController::class, 'toggleStatus'])->name('products.toggle_status');

    // Inventory & Stock Ledger
    Route::get('/inventory', [\App\Http\Controllers\Admin\AdminInventoryController::class, 'index'])->name('inventory.index');
    Route::post('/inventory/adjust', [\App\Http\Controllers\Admin\AdminInventoryController::class, 'adjust'])->name('inventory.adjust');

    // Category Management
    Route::get('/categories', [\App\Http\Controllers\Admin\AdminCategoryController::class, 'index'])->name('categories.index');
    Route::post('/categories', [\App\Http\Controllers\Admin\AdminCategoryController::class, 'store'])->name('categories.store');
    Route::post('/categories/{id}', [\App\Http\Controllers\Admin\AdminCategoryController::class, 'update'])->name('categories.update');
    Route::patch('/categories/{id}/toggle-status', [\App\Http\Controllers\Admin\AdminCategoryController::class, 'toggleStatus'])->name('categories.toggle_status');

    // Collection Management
    Route::get('/collections', [\App\Http\Controllers\Admin\AdminCollectionController::class, 'index'])->name('collections.index');
    Route::post('/collections', [\App\Http\Controllers\Admin\AdminCollectionController::class, 'store'])->name('collections.store');
    Route::post('/collections/{id}', [\App\Http\Controllers\Admin\AdminCollectionController::class, 'update'])->name('collections.update');
    Route::patch('/collections/{id}/toggle-status', [\App\Http\Controllers\Admin\AdminCollectionController::class, 'toggleStatus'])->name('collections.toggle_status');

    // Orders & Fulfilment
    Route::get('/orders', [\App\Http\Controllers\Admin\AdminOrderController::class, 'index'])->name('orders.index');
    Route::get('/orders/{id}', [\App\Http\Controllers\Admin\AdminOrderController::class, 'show'])->name('orders.show');
    Route::patch('/orders/{id}/status', [\App\Http\Controllers\Admin\AdminOrderController::class, 'updateStatus'])->name('orders.status');
    Route::post('/orders/{id}/shipment', [\App\Http\Controllers\Admin\AdminOrderController::class, 'createShipment'])->name('orders.shipment');
    Route::get('/shipments/{id}/waybill', [\App\Http\Controllers\Admin\AdminOrderController::class, 'downloadWaybill'])->name('shipments.waybill');
    Route::post('/shipments/{id}/resend-email', [\App\Http\Controllers\Admin\AdminOrderController::class, 'resendDispatchEmail'])->name('shipments.resend-email');
    Route::patch('/shipments/{id}/status', [\App\Http\Controllers\Admin\AdminOrderController::class, 'updateShipmentStatus'])->name('shipments.status');

    // Invoices Management
    Route::get('/invoices', [\App\Http\Controllers\Admin\AdminInvoiceController::class, 'index'])->name('invoices.index');
    Route::get('/invoices/create', [\App\Http\Controllers\Admin\AdminInvoiceController::class, 'create'])->name('invoices.create');
    Route::post('/invoices', [\App\Http\Controllers\Admin\AdminInvoiceController::class, 'store'])->name('invoices.store');
    Route::post('/invoices/{id}/resend-email', [\App\Http\Controllers\Admin\AdminInvoiceController::class, 'resendEmail'])->name('invoices.resend-email');
    
    // Bank Transfer Verification
    Route::get('/bank-transfers', [\App\Http\Controllers\Admin\BankTransferVerificationController::class, 'index'])->name('bank_transfers.index');
    Route::post('/bank-transfers/{id}/verify', [\App\Http\Controllers\Admin\BankTransferVerificationController::class, 'verify'])->name('bank_transfers.verify');
    Route::post('/bank-transfers/{id}/reject', [\App\Http\Controllers\Admin\BankTransferVerificationController::class, 'reject'])->name('bank_transfers.reject');

    // Financial Reports & CSV Export
    Route::get('/reports/financial', [\App\Http\Controllers\Admin\FinancialReportController::class, 'index'])->name('reports.financial');
    Route::get('/reports/export-csv', [\App\Http\Controllers\Admin\FinancialReportController::class, 'exportCsv'])->name('reports.export_csv');

    // Promotional Marketing & Coupon Engine
    Route::get('/coupons', [\App\Http\Controllers\Admin\AdminCouponController::class, 'index'])->name('coupons.index');
    Route::post('/coupons', [\App\Http\Controllers\Admin\AdminCouponController::class, 'store'])->name('coupons.store');
    Route::patch('/coupons/{id}/toggle-status', [\App\Http\Controllers\Admin\AdminCouponController::class, 'toggleStatus'])->name('coupons.toggle_status');
    Route::delete('/coupons/{id}', [\App\Http\Controllers\Admin\AdminCouponController::class, 'destroy'])->name('coupons.destroy');

    // System Settings & Paystack Gateway Console
    Route::get('/settings', [\App\Http\Controllers\Admin\AdminSettingsController::class, 'index'])->name('settings.index');
    Route::post('/settings/paystack', [\App\Http\Controllers\Admin\AdminSettingsController::class, 'updatePaystack'])->name('settings.paystack');
    Route::post('/settings/paystack/test', [\App\Http\Controllers\Admin\AdminSettingsController::class, 'testPaystackConnection'])->name('settings.paystack.test');
    Route::post('/settings/store', [\App\Http\Controllers\Admin\AdminSettingsController::class, 'updateStore'])->name('settings.store');
});

require __DIR__.'/auth.php';
