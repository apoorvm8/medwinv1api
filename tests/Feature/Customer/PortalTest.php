<?php

namespace Tests\Feature\Customer;

use PHPUnit\Framework\Attributes\DataProvider;

class PortalTest extends CustomerAppTestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        $this->withoutVite();
    }

    /**
     * @return array<string, array{string}>
     */
    public static function portalPages(): array
    {
        return [
            'dashboard' => ['/customer'],
            'backups, as the old portal addressed it' => ['/customer/backup'],
            'stock data, as the old portal addressed it' => ['/customer/stock-data'],
            'change password, as the old portal addressed it' => ['/customer/change-password'],
        ];
    }

    #[DataProvider('portalPages')]
    public function test_every_portal_address_serves_the_app(string $path): void
    {
        $this->actingAs($this->customer(), 'customer')
            ->get($path)
            ->assertOk()
            ->assertViewIs('customer.app')
            ->assertSee('<title>Customer Dashboard</title>', false);
    }

    #[DataProvider('portalPages')]
    public function test_guests_are_sent_to_the_homepage(string $path): void
    {
        $this->get($path)->assertRedirect(route('index'));
    }

    public function test_an_unknown_api_address_is_not_found_instead_of_serving_the_app(): void
    {
        $this->actingAs($this->customer(), 'customer')
            ->getJson('/customer/api/nope')
            ->assertNotFound();
    }

    public function test_a_download_link_that_does_not_decrypt_goes_back_to_the_dashboard(): void
    {
        $this->actingAs($this->customer(), 'customer')
            ->get('/customer/file-download/not-an-encrypted-id')
            ->assertRedirect(route('customer.dashboard'));
    }

    public function test_guests_cannot_download(): void
    {
        $this->get('/customer/file-download/not-an-encrypted-id')->assertRedirect(route('index'));
    }
}
