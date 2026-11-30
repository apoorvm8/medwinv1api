<?php

namespace App\Http\Resources\Customer;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Crypt;

/**
 * One backup file, as CustomerBackupService::backupFiles() describes it. Downloads go through the
 * existing encrypted link, which the old portal used as well.
 */
class BackupFileResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'name' => $this->resource['name'],
            'size' => $this->resource['size'],
            'last_updated_at' => $this->resource['last_updated_at']->toIso8601String(),
            'download_url' => url('customer/file-download/'.Crypt::encrypt($this->resource['id'])),
        ];
    }
}
