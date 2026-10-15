<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Route guard backed by config/permissions.php: `permission:bookings.delete`.
 * The 403 body keeps the shape (message + error_code) the API used with role checks.
 */
class EnsurePermission
{
    public function handle(Request $request, Closure $next, string $permission): Response
    {
        $user = $request->user();

        if (! $user) {
            return response()->json(['success' => false, 'message' => 'Unauthenticated.'], 401);
        }

        if ($user->can($permission)) {
            return $next($request);
        }

        return response()->json([
            'success' => false,
            'message' => 'Forbidden. Insufficient role permissions.',
            'error_code' => 'RBAC_FORBIDDEN_ROLE',
            'required_permission' => $permission,
            'current_role' => $user->role,
        ], 403);
    }
}
