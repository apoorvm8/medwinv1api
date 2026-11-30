<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Http\Requests\Customer\UpdatePasswordRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class PasswordController extends Controller
{
    /**
     * Changes the customer's portal password after checking the current one.
     */
    public function update(UpdatePasswordRequest $request): JsonResponse
    {
        $customer = $request->user('customer');

        if ($customer->activestatus !== 'Y') {
            throw ValidationException::withMessages(['current_password' => 'User Not Found. Please Contact Admin']);
        }

        if (! Hash::check($request->validated('current_password'), $customer->password)) {
            throw ValidationException::withMessages(['current_password' => 'Incorrect Old Password Provided.']);
        }

        $customer->update(['password' => Hash::make($request->validated('password'))]);

        return response()->json(['message' => 'Login Password Updated Successfully.']);
    }
}
