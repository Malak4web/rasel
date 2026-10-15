<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Rejects bearer tokens that belong to a deactivated account (runs after auth:sanctum on every protected route).
 * Login only checks `active` once; without this, a token issued before deactivation kept working.
 */
class EnsureUserIsActive
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user && ! $user->active) {
            $user->currentAccessToken()?->delete();

            return response()->json([
                'success' => false,
                'message' => 'Account is deactivated.',
                'error_code' => 'ACCOUNT_DEACTIVATED',
            ], 401);
        }

        return $next($request);
    }
}
