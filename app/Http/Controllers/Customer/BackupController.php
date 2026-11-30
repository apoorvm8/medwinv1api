<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Http\Resources\Customer\BackupFileResource;
use App\Models\CustomerBackup;
use App\Services\CustomerBackupService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;

class BackupController extends Controller
{
    public function __construct(private readonly CustomerBackupService $backups) {}

    /**
     * The files of one backup folder. Logging in needs backup access, so a customer whose access was
     * switched off meanwhile is logged out, as the old portal did.
     */
    public function index(Request $request, string $type): AnonymousResourceCollection
    {
        $backup = CustomerBackup::where('acctno', $request->user('customer')->acctno)->where('active', 1)->first();

        if (! $backup) {
            Auth::guard('customer')->logout();
            abort(Response::HTTP_UNAUTHORIZED);
        }

        return BackupFileResource::collection($this->backups->backupFiles($backup->folder_id, $type));
    }
}
