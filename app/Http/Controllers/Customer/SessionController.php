<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Http\Resources\Customer\SessionResource;
use Illuminate\Http\Request;

class SessionController extends Controller
{
    public function show(Request $request): SessionResource
    {
        return new SessionResource($request->user('customer'));
    }
}
