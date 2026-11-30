<?php

namespace Tests\Feature\Customer;

use App\Models\CustomerBackup;
use App\Models\FolderMaster;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class BackupsTest extends CustomerAppTestCase
{
    public function test_it_lists_a_backup_folder_oldest_first_with_sizes_and_download_links(): void
    {
        $customer = $this->customer();
        $customerFolder = $this->folder('zz_c9901_backup', $this->folder('zz_customersbackup'));
        $currentYear = $this->folder('currentyear', $customerFolder);
        $older = $this->folder('older.rar', $currentYear, FolderMaster::RESOURCE_TYPE_FILE, '2026-10-01 10:00:00');
        $this->folder('newer.rar', $currentYear, FolderMaster::RESOURCE_TYPE_FILE, '2026-10-02 10:00:00');
        Storage::disk('s3')->put("$currentYear->path/older.rar", str_repeat('x', 1500));
        Storage::disk('s3')->put("$currentYear->path/newer.rar", str_repeat('x', 3000));
        CustomerBackup::create(['acctno' => 9901, 'folder_id' => $customerFolder->id, 'active' => 1]);

        $response = $this->actingAs($customer, 'customer')->getJson('/customer/api/backups/currentyear')->assertOk();

        $this->assertSame(['older.rar', 'newer.rar'], $response->json('data.*.name'));
        $this->assertSame([1500, 3000], $response->json('data.*.size'));
        $this->assertSame('2026-10-01T10:00:00+05:30', $response->json('data.0.last_updated_at'));
        $encryptedId = Str::after($response->json('data.0.download_url'), '/customer/file-download/');
        $this->assertSame($older->id, Crypt::decrypt($encryptedId));
    }

    public function test_a_missing_backup_folder_lists_nothing(): void
    {
        $customer = $this->customer();
        $customerFolder = $this->folder('zz_c9901_backup', $this->folder('zz_customersbackup'));
        CustomerBackup::create(['acctno' => 9901, 'folder_id' => $customerFolder->id, 'active' => 1]);

        $this->actingAs($customer, 'customer')
            ->getJson('/customer/api/backups/lastyear')
            ->assertOk()
            ->assertExactJson(['data' => []]);
    }

    public function test_a_customer_without_backup_access_is_logged_out(): void
    {
        $this->actingAs($this->customer(), 'customer')
            ->getJson('/customer/api/backups/currentyear')
            ->assertUnauthorized();

        $this->assertGuest('customer');
    }

    public function test_unknown_backup_folders_are_not_found(): void
    {
        $this->actingAs($this->customer(), 'customer')
            ->getJson('/customer/api/backups/nope')
            ->assertNotFound();
    }
}
