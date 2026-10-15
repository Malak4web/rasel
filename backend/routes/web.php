<?php

use App\Http\Controllers\SeoFilesController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

// Generated from the SEO settings edited in the admin panel
Route::get('/robots.txt', [SeoFilesController::class, 'robots']);
Route::get('/sitemap.xml', [SeoFilesController::class, 'sitemap']);
