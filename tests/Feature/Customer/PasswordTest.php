<?php

namespace Tests\Feature\Customer;

use Illuminate\Support\Facades\Hash;
use PHPUnit\Framework\Attributes\DataProvider;

class PasswordTest extends CustomerAppTestCase
{
    public function test_it_changes_the_password(): void
    {
        $customer = $this->customer();

        $this->actingAs($customer, 'customer')
            ->putJson('/customer/api/password', $this->change('secret1', 'new@123'))
            ->assertOk()
            ->assertExactJson(['message' => 'Login Password Updated Successfully.']);

        $this->assertTrue(Hash::check('new@123', $customer->fresh()->password));
    }

    public function test_a_wrong_current_password_is_refused(): void
    {
        $customer = $this->customer();

        $this->actingAs($customer, 'customer')
            ->putJson('/customer/api/password', $this->change('wrong', 'new@123'))
            ->assertJsonValidationErrors(['current_password' => 'Incorrect Old Password Provided.']);

        $this->assertTrue(Hash::check('secret1', $customer->fresh()->password));
    }

    /**
     * @return array<string, array{array<string, string>, string, string}>
     */
    public static function invalidPasswords(): array
    {
        return [
            'nothing entered' => [[], 'current_password', 'Old Password Is Required.'],
            'no new password' => [['current_password' => 'secret1'], 'password', 'New Password Is Required.'],
            'too short' => [self::change('secret1', 'ab'), 'password', 'Password Must Be At Least 3 Characters.'],
            'characters not allowed' => [self::change('secret1', 'abc def'), 'password', 'Invalid Password Format (Alphanumeric With Special Characters Allowed).'],
            'not confirmed' => [self::change('secret1', 'abc123', 'abc124'), 'password', 'Confirm Password Must Match With New Password'],
        ];
    }

    /**
     * @param  array<string, string>  $input
     */
    #[DataProvider('invalidPasswords')]
    public function test_the_new_password_follows_the_portal_rules(array $input, string $field, string $message): void
    {
        $this->actingAs($this->customer(), 'customer')
            ->putJson('/customer/api/password', $input)
            ->assertJsonValidationErrors([$field => $message]);
    }

    public function test_an_inactive_customer_cannot_change_it(): void
    {
        $this->actingAs($this->customer(['activestatus' => 'N']), 'customer')
            ->putJson('/customer/api/password', $this->change('secret1', 'new@123'))
            ->assertJsonValidationErrors(['current_password' => 'User Not Found. Please Contact Admin']);
    }

    /**
     * @return array<string, string>
     */
    private static function change(string $current, string $new, ?string $confirmation = null): array
    {
        return ['current_password' => $current, 'password' => $new, 'password_confirmation' => $confirmation ?? $new];
    }
}
