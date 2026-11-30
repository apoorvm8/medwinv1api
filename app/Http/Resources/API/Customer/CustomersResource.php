<?php

namespace App\Http\Resources\API\Customer;

use Carbon\Carbon;
use Illuminate\Http\Resources\Json\JsonResource;

class CustomersResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return array|\Illuminate\Contracts\Support\Arrayable|\JsonSerializable
     */
    public function toArray($request)
    {
        $customers = $this->resource->toArray();
        foreach($customers["data"] as $key => $customer) {
            $customer["address"] = $customer["subadd1"] . "<br>" . $customer["subadd2"] . "<br>" . $customer["subadd3"];
            $customer["installdate"] = Carbon::parse($customer["installdate"])->format('d/m/Y');
            $customer["nextamcdate"] = Carbon::parse($customer["nextamcdate"])->format('d/m/Y');

            // The services' dates go out as d/m/Y too
            foreach(['customer_backup', 'e_invoice', 'customer_stock_access'] as $service) {
                if($customer[$service]) {
                    foreach(['install_date', 'next_amc_date'] as $field) {
                        $date = $customer[$service][$field];
                        $customer[$service][$field] = $date ? Carbon::parse($date)->format('d/m/Y') : null;
                    }
                }
            }

            $customers["data"][$key] = $customer;
        }
        return $customers;
    }
}
