<?php

namespace Tests\Feature\Customer;

use App\Models\CustomerData;
use App\Models\CustomerStockAccess;
use App\Services\CustomerStockAccessService;
use Illuminate\Support\Facades\DB;
use Mockery\MockInterface;

class StockTest extends CustomerAppTestCase
{
    private CustomerData $stockCustomer;

    protected function setUp(): void
    {
        parent::setUp();

        $this->customer(['acctno' => 9902, 'subdesc' => 'QA LINKED OUTLET']);
        $this->customer(['acctno' => 9903, 'subdesc' => 'QA OTHER CUSTOMER']);
        $this->stockCustomer = $this->customer(['linked_outlet_ids' => '9902']);

        $folderId = $this->folder('zz_c9901_stock')->id;
        CustomerStockAccess::create(['acctno' => 9901, 'folder_id' => $folderId, 'active' => 1, 'last_modified_at' => '2026-10-20 18:45:00']);
        CustomerStockAccess::create(['acctno' => 9902, 'folder_id' => $folderId, 'active' => 1]);

        $this->stock([
            [9901, 'PARACETAMOL 500', 'CIPLA', '25.50', 5],
            [9901, 'AZITHROMYCIN 250', 'ALKEM', '110.00', 2],
            [9901, 'ZINC TABLETS', 'CIPLA', '60.00', 0],
            [9902, 'CETIRIZINE 10', 'DR REDDY', '18.75', 3],
            [9903, 'IBUPROFEN 400', 'ABBOTT', '30.00', 9],
        ]);
    }

    public function test_it_lists_one_outlets_items_in_stock_by_item_name(): void
    {
        $response = $this->actingAs($this->stockCustomer, 'customer')
            ->getJson('/customer/api/stock?outlet=9901')
            ->assertOk()
            ->assertJsonPath('meta.total', 2)
            ->assertJsonPath('meta.per_page', 15)
            ->assertJsonPath('data.0', [
                'outlet_id' => 9901,
                'outlet_name' => 'OUTLET 9901',
                'item_name' => 'AZITHROMYCIN 250',
                'company_name' => 'ALKEM',
                'packing' => '10 TAB',
                'pack_size' => '10.00',
                'mrp' => '110.00',
                'stock' => 2,
                'last_date' => '2026-10-20',
                'last_time' => '18:45',
            ]);

        $this->assertSame(['AZITHROMYCIN 250', 'PARACETAMOL 500'], $response->json('data.*.item_name'));
    }

    public function test_all_lists_every_outlet_of_the_customer_and_no_one_elses(): void
    {
        $this->assertSame(['AZITHROMYCIN 250', 'CETIRIZINE 10', 'PARACETAMOL 500'], $this->itemNames('outlet=all'));
    }

    public function test_it_searches_item_and_company_names(): void
    {
        $this->assertSame(['PARACETAMOL 500'], $this->itemNames('outlet=all&search=para'));
        $this->assertSame(['CETIRIZINE 10'], $this->itemNames('outlet=all&search=reddy'));
    }

    public function test_every_word_of_a_search_must_match_the_item_or_company(): void
    {
        $this->assertSame(['PARACETAMOL 500'], $this->itemNames('outlet=all&search='.urlencode('para cipla')));
        $this->assertSame([], $this->itemNames('outlet=all&search='.urlencode('para alkem')));
    }

    public function test_it_sorts_by_the_chosen_column(): void
    {
        $this->assertSame(['AZITHROMYCIN 250', 'PARACETAMOL 500', 'CETIRIZINE 10'], $this->itemNames('outlet=all&sort=mrp&direction=desc'));
        $this->assertSame(['PARACETAMOL 500', 'CETIRIZINE 10', 'AZITHROMYCIN 250'], $this->itemNames('outlet=all&sort=stock&direction=desc'));
    }

    public function test_it_pages_the_rows(): void
    {
        $this->stock(array_map(fn (int $n) => [9901, sprintf('ITEM %02d', $n), 'TEST', '1.00', 1], range(1, 10)));

        $response = $this->actingAs($this->stockCustomer, 'customer')
            ->getJson('/customer/api/stock?outlet=9901&per_page=10&page=2')
            ->assertOk()
            ->assertJsonPath('meta.total', 12);

        $this->assertSame(['ITEM 10', 'PARACETAMOL 500'], $response->json('data.*.item_name'));
    }

    public function test_another_customers_outlet_is_refused(): void
    {
        $this->actingAs($this->stockCustomer, 'customer')
            ->getJson('/customer/api/stock?outlet=9903')
            ->assertForbidden()
            ->assertJson(['message' => 'This outlet is not one of yours.']);
    }

    public function test_customers_without_stock_access_are_refused(): void
    {
        $this->actingAs(CustomerData::findOrFail(9903), 'customer');

        $this->getJson('/customer/api/stock?outlet=all')->assertForbidden()->assertJson(['message' => 'Stock access is not enabled.']);
        $this->getJson('/customer/api/stock/file-times')->assertForbidden();
        $this->postJson('/customer/api/stock/refresh')->assertForbidden();
    }

    public function test_invalid_parameters_are_rejected(): void
    {
        $this->actingAs($this->stockCustomer, 'customer');

        $this->getJson('/customer/api/stock')->assertJsonValidationErrors('outlet');
        $this->getJson('/customer/api/stock?outlet=all&per_page=7')->assertJsonValidationErrors('per_page');
        $this->getJson('/customer/api/stock?outlet=all&sort=price')->assertJsonValidationErrors('sort');
    }

    public function test_it_returns_when_each_outlets_stock_file_was_imported(): void
    {
        $this->actingAs($this->stockCustomer, 'customer')
            ->getJson('/customer/api/stock/file-times')
            ->assertOk()
            ->assertExactJson(['data' => ['9901' => '2026-10-20T18:45:00+05:30', '9902' => null]]);
    }

    public function test_refresh_imports_every_outlet_and_names_them(): void
    {
        $this->mock(CustomerStockAccessService::class, function (MockInterface $mock) {
            $mock->shouldReceive('refreshStockForAllOutlets')->once()->with([9901, 9902])->andReturn([
                'success' => true,
                'message' => 'Stock data refreshed.',
                'imported_count' => 1,
                'skipped_count' => 1,
                'failed_count' => 0,
                'outlets' => [
                    ['acctno' => 9901, 'status' => 'imported', 'message' => 'Stock CSV was downloaded from cloud and imported successfully.'],
                    ['acctno' => 9902, 'status' => 'skipped', 'message' => 'Already latest stock updated.'],
                ],
            ]);
        });

        $this->actingAs($this->stockCustomer, 'customer')
            ->postJson('/customer/api/stock/refresh')
            ->assertOk()
            ->assertJsonPath('data.imported_count', 1)
            ->assertJsonPath('data.outlets.0.outlet_name', 'QA PORTAL OUTLET')
            ->assertJsonPath('data.outlets.1.outlet_name', 'QA LINKED OUTLET');
    }

    /**
     * @param  list<array{int, string, string, string, int}>  $rows  outlet, item, company, MRP, stock
     */
    private function stock(array $rows): void
    {
        DB::table('stock_view_data')->insert(array_map(fn (array $row, int $code) => [
            'Outlet_Id' => $row[0],
            'Outlet_Name' => "OUTLET {$row[0]}",
            'Item_code' => $code,
            'Item_Name' => $row[1],
            'Company_name' => $row[2],
            'PackDesc' => '10 TAB',
            'PackSize' => '10.00',
            'MRP' => $row[3],
            'BatchQty' => $row[4],
            'Dateofsending' => '2026-10-20',
            'Timeofsending' => '18:45',
        ], $rows, array_keys($rows)));
    }

    /**
     * @return list<string> the item names one stock request returns
     */
    private function itemNames(string $query): array
    {
        return $this->actingAs($this->stockCustomer, 'customer')
            ->getJson("/customer/api/stock?$query")
            ->assertOk()
            ->json('data.*.item_name');
    }
}
