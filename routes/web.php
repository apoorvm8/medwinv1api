<?php

use App\Http\Controllers\API\Software\FileApiController;
use App\Http\Controllers\Customer\BackupController;
use App\Http\Controllers\Customer\BackupDownloadController;
use App\Http\Controllers\Customer\PasswordController;
use App\Http\Controllers\Customer\SessionController;
use App\Http\Controllers\Customer\StockController;
use App\Http\Controllers\Web\Auth\CustomerLoginController;
use App\Http\Controllers\Web\CustomerMsgController;
use App\Http\Controllers\Web\PagesController;
use App\Services\CustomerBackupService;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Here is where you can register web routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| contains the "web" middleware group. Now create something great!
|
*/

Route::get("sitemap.xml" , function () {
    return \Illuminate\Support\Facades\Redirect::to('sitemap.xml');
});

Route::post('/backup-file-bysoft', [FileApiController::class, 'backupFileBySoft']);
Route::get('/downloadBySoft', [FileApiController::class, 'downloadBySoft']);
Route::get('/downloadBySoftOther', [FileApiController::class, 'downloadBySoftOther']);
Route::post('/uploadBySoft', [FileApiController::class, 'uploadBySoft']);

// Redirect to frontend
Route::get('/admin', function() {
    return redirect(config('app.frontend_url'));
});

Route::group(['prefix' => 'customer'], function() {
    Route::post('/login', [CustomerLoginController::class, 'login'])->name('customer.login');
    Route::post('/logout', [CustomerLoginController::class, 'logout'])->name('customer.logout');
    Route::get('/file-download/{fileId}', BackupDownloadController::class)
        ->middleware('auth:customer')
        ->name('customer.file-download');

    // The JSON endpoints the customer portal calls (session login, CSRF-protected like any web route).
    Route::prefix('api')->middleware('auth:customer')->name('customer.api.')->group(function () {
        Route::get('/session', [SessionController::class, 'show'])->name('session');
        Route::get('/backups/{type}', [BackupController::class, 'index'])
            ->whereIn('type', CustomerBackupService::BACKUP_TYPES)
            ->name('backups');
        Route::get('/stock', [StockController::class, 'index'])->name('stock');
        Route::get('/stock/file-times', [StockController::class, 'fileTimes'])->name('stock.file-times');
        Route::post('/stock/refresh', [StockController::class, 'refresh'])->name('stock.refresh');
        Route::put('/password', [PasswordController::class, 'update'])->name('password');
    });

    // The customer portal is a Vue app (resources/js/customer): every page address returns the
    // same HTML, and the app's router shows the page.
    Route::middleware('auth:customer')->group(function () {
        Route::view('/', 'customer.app')->name('customer.dashboard');
        Route::view('/{page}', 'customer.app')->where('page', '(?!api/).+')->name('customer.app');
    });
});

/*
| Public marketing / guest routes — logged-in customers are sent to the customer dashboard.
*/
Route::middleware('redirect_if_customer')->group(function () {
    Route::get('/', [PagesController::class, 'index'])->name('index');
    Route::get('/contact', [PagesController::class, 'contact'])->name('contact');
    Route::get('/terms_and_conditions', [PagesController::class, 'terms_and_condition'])->name('terms_and_conditions');
    Route::get('retail/pharma', [PagesController::class, 'retail_pharma'])->name('pharmacy');
    Route::get('retail/bookstore', [PagesController::class, 'retail_bookstore'])->name('bookstore');
    Route::get('retail/footwear', [PagesController::class, 'retail_footwear'])->name('footwear');
    Route::get('retail/departmental', [PagesController::class, 'retail_departmental'])->name('departmental');
    Route::get('/downloads', [PagesController::class, 'downloads'])->name('downloads');
    Route::get('/file_download/{fileId}', [PagesController::class, 'file_download'])->name('pages.download');
    //Route::get('/file_download_all', 'PagesController@file_download_all')->name('pages.download.all');
    Route::get('getFiles', [PagesController::class, 'getFiles'])->name('pages.getFiles');
    // Function to download file by software
    Route::get('/fileDownloadByName/{fileName}', [PagesController::class, 'fileDownloadByName']);
    Route::post('/contact', [CustomerMsgController::class, 'store'])->name('customer.msg.submit');
});
