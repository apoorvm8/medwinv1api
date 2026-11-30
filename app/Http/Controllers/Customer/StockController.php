<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Http\Requests\Customer\StockRowsRequest;
use App\Http\Resources\Customer\StockRowResource;
use App\Models\CustomerData;
use App\Services\CustomerStockAccessService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class StockController extends Controller
{
    public function __construct(private readonly CustomerStockAccessService $stock) {}

    /**
     * One page of stock for one of the customer's outlets, or for all of them.
     */
    public function index(StockRowsRequest $request): AnonymousResourceCollection
    {
        $outletIds = $this->customerWithStockAccess($request)->outletIds();
        $outlet = $request->validated('outlet');

        if ($outlet !== 'all') {
            abort_unless(in_array((int) $outlet, $outletIds, true), Response::HTTP_FORBIDDEN, 'This outlet is not one of yours.');
            $outletIds = [(int) $outlet];
        }

        return StockRowResource::collection($this->stock->stockRows(
            $outletIds,
            $request->validated('search'),
            $request->validated('sort') ?? 'item_name',
            $request->validated('direction') ?? 'asc',
            (int) ($request->validated('per_page') ?? 15),
        ));
    }

    /**
     * When each outlet's stock file was last imported from the cloud; outlets never imported are missing or null.
     */
    public function fileTimes(Request $request): JsonResponse
    {
        $times = $this->stock->stockFileTimes($this->customerWithStockAccess($request)->outletIds());

        return response()->json([
            'data' => array_map(fn (?Carbon $time) => $time?->toIso8601String(), $times),
        ]);
    }

    /**
     * Imports the latest stock CSV from the cloud for every outlet of the customer.
     */
    public function refresh(Request $request): JsonResponse
    {
        $outletIds = $this->customerWithStockAccess($request)->outletIds();
        $result = $this->stock->refreshStockForAllOutlets($outletIds);
        $names = CustomerData::whereIn('acctno', $outletIds)->pluck('subdesc', 'acctno');

        $result['outlets'] = array_map(
            fn (array $outlet) => [...$outlet, 'outlet_name' => $names[$outlet['acctno']] ?? null],
            $result['outlets'],
        );

        return response()->json(['data' => $result]);
    }

    /**
     * Stock data needs the customer's own stock access, as in the old portal.
     */
    private function customerWithStockAccess(Request $request): CustomerData
    {
        $customer = $request->user('customer');
        abort_unless($customer->hasActiveStockAccess(), Response::HTTP_FORBIDDEN, 'Stock access is not enabled.');

        return $customer;
    }
}
