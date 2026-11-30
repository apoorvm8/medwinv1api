<?php

namespace App\Http\Resources\Customer;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * One stock_view_data row. Prices and pack sizes stay strings so their decimals are exact.
 */
class StockRowResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'outlet_id' => $this->resource->Outlet_Id,
            'outlet_name' => $this->resource->Outlet_Name,
            'item_name' => $this->resource->Item_Name,
            'company_name' => $this->resource->Company_name,
            'packing' => $this->resource->PackDesc,
            'pack_size' => $this->resource->PackSize,
            'mrp' => $this->resource->MRP,
            'stock' => $this->resource->BatchQty,
            'last_date' => $this->resource->Dateofsending,
            'last_time' => $this->resource->Timeofsending,
        ];
    }
}
