<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckRole
{
    /**
     * Handle an incoming request and enforce strict role-based access control.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     * @param  string  ...$roles
     */
    public function handle(Request $request, Closure $next, ...$roles): Response
    {
        $user = $request->user();

        if (! $user) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthenticated.',
            ], 401);
        }

        // Parse and flatten permitted roles from arguments (supporting comma and pipe delimiters)
        $allowedRoles = [];
        foreach ($roles as $roleArg) {
            foreach (explode(',', (string) $roleArg) as $part) {
                foreach (explode('|', $part) as $role) {
                    $trimmed = trim($role);
                    if ($trimmed !== '') {
                        $allowedRoles[] = $trimmed;
                    }
                }
            }
        }

        // Super admin has unrestricted access or explicit role match
        if ($user->role === 'super_admin' || in_array($user->role, $allowedRoles, true)) {
            return $next($request);
        }

        return response()->json([
            'success' => false,
            'message' => 'Forbidden. Insufficient role permissions.',
            'error_code' => 'RBAC_FORBIDDEN_ROLE',
            'required_roles' => array_values(array_unique($allowedRoles)),
            'current_role' => $user->role,
        ], 403);
    }
}
