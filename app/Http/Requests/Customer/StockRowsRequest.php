<?php

namespace App\Http\Requests\Customer;

use App\Services\CustomerStockAccessService;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StockRowsRequest extends FormRequest
{
    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'outlet' => ['required', 'string', 'regex:/^(all|\d+)$/'],
            'search' => ['nullable', 'string', 'max:100'],
            'sort' => ['nullable', Rule::in(array_keys(CustomerStockAccessService::STOCK_SORT_COLUMNS))],
            'direction' => ['nullable', Rule::in(['asc', 'desc'])],
            'page' => ['nullable', 'integer', 'min:1'],
            'per_page' => ['nullable', Rule::in([10, 15, 25, 50, 100])],
        ];
    }
}
