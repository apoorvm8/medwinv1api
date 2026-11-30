<?php

namespace App\Http\Resources\Customer;

use App\Models\CustomerData;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * The logged-in customer, the services they have and their outlets (own first, then linked).
 *
 * @mixin CustomerData
 */
class SessionResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $outletIds = $this->outletIds();
        $names = CustomerData::whereIn('acctno', $outletIds)->pluck('subdesc', 'acctno');

        return [
            'acctno' => (int) $this->acctno,
            'name' => $this->subdesc,
            'address' => [$this->subadd1, $this->subadd2, $this->subadd3],
            'services' => [
                'backup' => $this->hasActiveBackup(),
                'stock' => $this->hasActiveStockAccess(),
            ],
            'outlets' => array_map(
                fn (int $acctno) => ['acctno' => $acctno, 'name' => $names[$acctno] ?? (string) $acctno],
                $outletIds,
            ),
        ];
    }
}
