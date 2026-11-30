<?php

namespace Tests\Feature\Customer;

use App\Models\CustomerBackup;

class SessionTest extends CustomerAppTestCase
{
    public function test_guests_are_unauthorized(): void
    {
        $this->getJson('/customer/api/session')->assertUnauthorized();
    }

    public function test_it_returns_the_customer_with_their_services_and_outlets(): void
    {
        $this->customer(['acctno' => 9902, 'subdesc' => 'QA LINKED OUTLET']);
        $customer = $this->customer(['linked_outlet_ids' => '9902, 9903']);
        CustomerBackup::create(['acctno' => 9901, 'folder_id' => $this->folder('zz_c9901_backup')->id, 'active' => 1]);

        $this->actingAs($customer, 'customer')
            ->getJson('/customer/api/session')
            ->assertOk()
            ->assertExactJson(['data' => [
                'acctno' => 9901,
                'name' => 'QA PORTAL OUTLET',
                'address' => ['Shop 4', 'Main Market', 'Delhi'],
                'services' => ['backup' => true, 'stock' => false],
                'outlets' => [
                    ['acctno' => 9901, 'name' => 'QA PORTAL OUTLET'],
                    ['acctno' => 9902, 'name' => 'QA LINKED OUTLET'],
                    ['acctno' => 9903, 'name' => '9903'],
                ],
            ]]);
    }
}
