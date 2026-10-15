<?php

namespace App\Policies;

use App\Models\B2bAgent;
use App\Models\User;

class B2bAgentPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can('b2b.manage');
    }

    /**
     * Staff with b2b.manage, or a user of that same agency.
     */
    public function view(User $user, B2bAgent $agent): bool
    {
        return $user->can('b2b.manage') || ($user->agent_id !== null && $user->agent_id === $agent->id);
    }

    public function update(User $user, B2bAgent $agent): bool
    {
        return $user->can('b2b.manage');
    }

    /**
     * Wallet credits/debits are staff-only; an agency never adjusts its own balance.
     */
    public function adjustWallet(User $user, B2bAgent $agent): bool
    {
        return $user->can('b2b.manage');
    }

    public function delete(User $user, B2bAgent $agent): bool
    {
        return $user->can('b2b.manage');
    }

    public function restore(User $user, B2bAgent $agent): bool
    {
        return $user->can('b2b.manage');
    }
}
