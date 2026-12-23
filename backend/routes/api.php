<?php

use App\Http\Controllers\Api\AgentDocumentController;
use App\Http\Controllers\Api\AnalyticsController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\B2bAgentController;
use App\Http\Controllers\Api\B2bTierController;
use App\Http\Controllers\Api\BlogPostController;
use App\Http\Controllers\Api\BookingController;
use App\Http\Controllers\Api\ContactMessageController;
use App\Http\Controllers\Api\DestinationController;
use App\Http\Controllers\Api\FaqController;
use App\Http\Controllers\Api\OfferController;
use App\Http\Controllers\Api\PackageController;
use App\Http\Controllers\Api\PageSeoSettingController;
use App\Http\Controllers\Api\ReviewController;
use App\Http\Controllers\Api\RoleController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\WalletTopupRequestController;
use App\Http\Controllers\Api\WalletTransactionController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {

    // =========================================================================
    // 1. Authentication Routes
    // =========================================================================
    Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:login');

    Route::middleware(['auth:sanctum', 'active'])->group(function () {
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::get('/auth/me', [AuthController::class, 'me']);
    });

    // =========================================================================
    // 2. Public Catalog & Inquiries Routes
    // =========================================================================
    Route::get('/destinations', [DestinationController::class, 'index']);
    Route::get('/destinations/{slug}', [DestinationController::class, 'show']);

    Route::get('/packages', [PackageController::class, 'index']);
    Route::get('/packages/{slug}', [PackageController::class, 'show']);

    Route::get('/offers', [OfferController::class, 'index']);
    Route::get('/offers/{slug}', [OfferController::class, 'show']);

    Route::get('/blog-posts', [BlogPostController::class, 'index']);
    Route::get('/blog-posts/{slug}', [BlogPostController::class, 'show']);

    Route::get('/reviews', [ReviewController::class, 'index']);
    Route::post('/reviews', [ReviewController::class, 'store'])->middleware('throttle:10,1');

    Route::get('/faqs', [FaqController::class, 'index']);
    Route::get('/faqs/{id}', [FaqController::class, 'show']);

    Route::get('/seo/{identifier}', [PageSeoSettingController::class, 'showByRoute']);

    // Public inquiries & booking submissions
    Route::post('/bookings', [BookingController::class, 'store'])->middleware('throttle:public-booking');
    Route::post('/inquiries', [BookingController::class, 'store'])->middleware('throttle:public-booking');

    // Public "contact us" messages (kept apart from bookings)
    Route::post('/contact-messages', [ContactMessageController::class, 'store'])->middleware('throttle:10,1');

    // Public B2B agent self-registration
    Route::post('/b2b/register', [B2bAgentController::class, 'register'])->middleware('throttle:5,1');

    // =========================================================================
    // 3. Customer & B2B Portal Routes (role: customer)
    // =========================================================================
    Route::prefix('customer')->middleware(['auth:sanctum', 'active', 'role:customer'])->group(function () {
        Route::get('/profile', [B2bAgentController::class, 'profile']);
        Route::get('/b2b-profile', [B2bAgentController::class, 'profile']);
        Route::get('/wallet', [WalletTransactionController::class, 'customerTransactions']);
        Route::get('/bookings', [BookingController::class, 'customerBookings']);
        Route::get('/bookings/{id}', [BookingController::class, 'show']);
        Route::post('/bookings', [BookingController::class, 'store']);
        // No payment gateway yet: agencies file a bank-transfer top-up request that staff approve.
        Route::get('/wallet/topup-requests', [WalletTopupRequestController::class, 'customerIndex']);
        Route::post('/wallet/topup-requests', [WalletTopupRequestController::class, 'store']);
    });

    // Direct B2B route aliases for customer portal
    Route::prefix('b2b')->middleware(['auth:sanctum', 'active', 'role:customer'])->group(function () {
        Route::get('/profile', [B2bAgentController::class, 'profile']);
        Route::get('/wallet', [WalletTransactionController::class, 'customerTransactions']);
        Route::get('/bookings', [BookingController::class, 'customerBookings']);
        Route::get('/bookings/{id}', [BookingController::class, 'show']);
        Route::post('/bookings', [BookingController::class, 'store']);
        Route::get('/wallet/topup-requests', [WalletTopupRequestController::class, 'customerIndex']);
        Route::post('/wallet/topup-requests', [WalletTopupRequestController::class, 'store']);
    });

    // =========================================================================
    // 4. Admin Management Routes
    //    Each group requires one permission from config/permissions.php (super_admin has all).
    // =========================================================================
    Route::prefix('admin')->middleware(['auth:sanctum', 'active'])->group(function () {

        // --- Users & RBAC (super_admin) ---
        Route::middleware('permission:users.manage')->group(function () {
            Route::get('/users', [UserController::class, 'index']);
            Route::get('/users/{id}', [UserController::class, 'show']);
            Route::post('/users', [UserController::class, 'store']);
            Route::put('/users/{id}', [UserController::class, 'update']);
            Route::delete('/users/{id}', [UserController::class, 'destroy']);

            Route::get('/roles', [RoleController::class, 'index']);
            Route::post('/roles', [RoleController::class, 'store']);
            Route::put('/roles/{id}', [RoleController::class, 'update']);
            Route::delete('/roles/{id}', [RoleController::class, 'destroy']);
        });

        // --- Analytics & revenue (super_admin, operations_manager) ---
        Route::middleware('permission:analytics.view')->group(function () {
            Route::get('/analytics', [AnalyticsController::class, 'index']);
            Route::get('/analytics/dashboard', [AnalyticsController::class, 'index']);
        });

        // --- Bookings: view / manage (super_admin, operations_manager, booking_agent) ---
        Route::middleware('permission:bookings.view')->group(function () {
            Route::get('/bookings', [BookingController::class, 'index']);
            Route::get('/bookings/{id}', [BookingController::class, 'show']);
        });
        Route::middleware('permission:bookings.manage')->group(function () {
            Route::post('/bookings', [BookingController::class, 'store']);
            Route::put('/bookings/{id}', [BookingController::class, 'update']);
            Route::patch('/bookings/{id}/status', [BookingController::class, 'update']);
        });
        Route::middleware('permission:bookings.view')->group(function () {
            Route::get('/contact-messages', [ContactMessageController::class, 'index']);
        });
        Route::middleware('permission:bookings.manage')->group(function () {
            Route::patch('/contact-messages/{id}/handled', [ContactMessageController::class, 'markHandled']);
        });
        // Deleting a booking moves money (refunds) and removes records: managers only.
        Route::delete('/bookings/{id}', [BookingController::class, 'destroy'])->middleware('permission:bookings.delete');

        // --- B2B agents & wallets (super_admin, operations_manager) ---
        Route::middleware('permission:b2b.manage')->group(function () {
            Route::get('/b2b-agents', [B2bAgentController::class, 'index']);
            Route::post('/b2b-agents', [B2bAgentController::class, 'store']);
            Route::get('/b2b-agents/{id}', [B2bAgentController::class, 'show']);
            Route::put('/b2b-agents/{id}', [B2bAgentController::class, 'update']);
            Route::patch('/b2b-agents/{id}', [B2bAgentController::class, 'update']);
            Route::put('/b2b-agents/{id}/commission', [B2bAgentController::class, 'updateCommission']);
            Route::patch('/b2b-agents/{id}/commission', [B2bAgentController::class, 'updateCommission']);
            Route::post('/b2b-agents/{id}/wallet', [B2bAgentController::class, 'adjustWallet']);
            Route::delete('/b2b-agents/{id}', [B2bAgentController::class, 'destroy']);
            Route::post('/b2b-agents/{id}/restore', [B2bAgentController::class, 'restore']);
            Route::get('/b2b-agents/{id}/documents', [AgentDocumentController::class, 'index']);
            Route::get('/agent-documents/{id}/download', [AgentDocumentController::class, 'download']);

            Route::get('/wallet-transactions', [WalletTransactionController::class, 'index']);

            Route::get('/wallet-topup-requests', [WalletTopupRequestController::class, 'adminIndex']);
            Route::post('/wallet-topup-requests/{id}/approve', [WalletTopupRequestController::class, 'approve']);
            Route::post('/wallet-topup-requests/{id}/reject', [WalletTopupRequestController::class, 'reject']);

            Route::get('/b2b-tiers', [B2bTierController::class, 'index']);
            Route::post('/b2b-tiers', [B2bTierController::class, 'store']);
            Route::put('/b2b-tiers/{id}', [B2bTierController::class, 'update']);
            Route::delete('/b2b-tiers/{id}', [B2bTierController::class, 'destroy']);
        });

        // --- Packages: view (also reservations staff) / manage ---
        Route::middleware('permission:packages.view')->group(function () {
            Route::get('/packages', [PackageController::class, 'index']);
            Route::get('/packages/{id}', [PackageController::class, 'show']);
        });
        Route::middleware('permission:packages.manage')->group(function () {
            Route::post('/packages', [PackageController::class, 'store']);
            Route::put('/packages/{id}', [PackageController::class, 'update']);
            Route::delete('/packages/{id}', [PackageController::class, 'destroy']);
        });

        // --- Content catalogs (super_admin, content_editor) ---
        Route::middleware('permission:destinations.manage')->group(function () {
            Route::get('/destinations', [DestinationController::class, 'index']);
            Route::post('/destinations', [DestinationController::class, 'store']);
            Route::get('/destinations/{id}', [DestinationController::class, 'show']);
            Route::put('/destinations/{id}', [DestinationController::class, 'update']);
            Route::delete('/destinations/{id}', [DestinationController::class, 'destroy']);
        });

        Route::middleware('permission:offers.manage')->group(function () {
            Route::get('/offers', [OfferController::class, 'index']);
            Route::post('/offers', [OfferController::class, 'store']);
            Route::get('/offers/{id}', [OfferController::class, 'show']);
            Route::put('/offers/{id}', [OfferController::class, 'update']);
            Route::delete('/offers/{id}', [OfferController::class, 'destroy']);
        });

        Route::middleware('permission:blog.manage')->group(function () {
            Route::get('/blog-posts', [BlogPostController::class, 'index']);
            Route::post('/blog-posts', [BlogPostController::class, 'store']);
            Route::get('/blog-posts/{id}', [BlogPostController::class, 'show']);
            Route::put('/blog-posts/{id}', [BlogPostController::class, 'update']);
            Route::delete('/blog-posts/{id}', [BlogPostController::class, 'destroy']);
        });

        Route::middleware('permission:reviews.manage')->group(function () {
            Route::get('/reviews', [ReviewController::class, 'adminIndex']);
            Route::post('/reviews', [ReviewController::class, 'store']);
            Route::put('/reviews/{id}', [ReviewController::class, 'update']);
            Route::patch('/reviews/{id}/toggle-approval', [ReviewController::class, 'toggleApproval']);
            Route::delete('/reviews/{id}', [ReviewController::class, 'destroy']);
        });

        Route::middleware('permission:faq.manage')->group(function () {
            Route::get('/faqs', [FaqController::class, 'index']);
            Route::post('/faqs', [FaqController::class, 'store']);
            Route::get('/faqs/{id}', [FaqController::class, 'show']);
            Route::put('/faqs/{id}', [FaqController::class, 'update']);
            Route::delete('/faqs/{id}', [FaqController::class, 'destroy']);
        });

        // --- SEO settings (super_admin, seo_specialist) ---
        Route::middleware('permission:seo.manage')->group(function () {
            Route::get('/seo', [PageSeoSettingController::class, 'index']);
            Route::get('/seo/pages', [PageSeoSettingController::class, 'index']);
            Route::put('/seo/pages/{identifier}', [PageSeoSettingController::class, 'update']);
            Route::put('/seo/global', [PageSeoSettingController::class, 'updateGlobal']);
        });
    });
});
