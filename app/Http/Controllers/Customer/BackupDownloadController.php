<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Services\FolderService;
use App\Traits\HashIds;
use Illuminate\Contracts\Encryption\DecryptException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Crypt;

class BackupDownloadController extends Controller
{
    use HashIds;

    /**
     * The backups page's Download link: streams the file from storage. An id that doesn't decrypt
     * goes back to the dashboard.
     */
    public function __invoke(string $fileId, FolderService $folders): ?RedirectResponse
    {
        try {
            $id = Crypt::decrypt($fileId);
        } catch (DecryptException) {
            return redirect()->route('customer.dashboard');
        }

        // The service sends the file itself, straight to the browser.
        $folders->downloadFile($this->encode(['id' => $id]));

        return null;
    }
}
