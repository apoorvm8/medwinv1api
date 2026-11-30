<?php

namespace App\Http\Requests\Customer;

use Illuminate\Foundation\Http\FormRequest;

class UpdatePasswordRequest extends FormRequest
{
    /**
     * The old portal's rules: letters, digits and @$!%*#?& only, at least 3 characters.
     *
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'current_password' => ['required', 'string'],
            'password' => ['required', 'string', 'min:3', 'regex:/^[a-z0-9@$!%*#?&]{2,}$/i', 'confirmed'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'current_password.required' => 'Old Password Is Required.',
            'password.required' => 'New Password Is Required.',
            'password.min' => 'Password Must Be At Least 3 Characters.',
            'password.regex' => 'Invalid Password Format (Alphanumeric With Special Characters Allowed).',
            'password.confirmed' => 'Confirm Password Must Match With New Password',
        ];
    }
}
