<?php

namespace Tests\Feature\Customer;

use App\Models\CustomerData;
use App\Models\FolderMaster;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

/**
 * Shared setup for the customer app's JSON endpoints. Runs against the local database inside a
 * transaction that is rolled back, with a fake S3. Test customers use accounts 9901 to 9903.
 */
abstract class CustomerAppTestCase extends TestCase
{
    use DatabaseTransactions;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('s3');
    }

    /**
     * An active customer (account 9901 unless given) whose portal password is "secret1".
     *
     * @param  array<string, mixed>  $attributes
     */
    protected function customer(array $attributes = []): CustomerData
    {
        return CustomerData::create([
            'acctno' => 9901,
            'subdesc' => 'QA PORTAL OUTLET',
            'subadd1' => 'Shop 4',
            'subadd2' => 'Main Market',
            'subadd3' => 'Delhi',
            'installdate' => '2026-04-01',
            'nextamcdate' => '2027-03-31',
            'activestatus' => 'Y',
            'password' => Hash::make('secret1'),
            ...$attributes,
        ]);
    }

    /**
     * A folder (or file) row under $parent, or under the root folder.
     */
    protected function folder(
        string $name,
        ?FolderMaster $parent = null,
        string $type = FolderMaster::RESOURCE_TYPE_FOLDER,
        ?string $createdAt = null,
    ): FolderMaster {
        $parent ??= FolderMaster::where('slug', 'root')->firstOrFail();

        return FolderMaster::create([
            'parent_id' => $parent->id,
            'name' => $name,
            'depth' => $parent->depth + 1,
            'path' => "$parent->path/$name",
            'resource_type' => $type,
            'resource_module' => 'backup',
            'created_at' => $createdAt ?? now(),
        ]);
    }
}
