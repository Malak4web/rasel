<?php

namespace App\Policies;

use App\Enums\AgentStatus;
use App\Models\User;
use App\Models\WalletTopupRequest;

class WalletTopupRequestPolicy
{
    /**
     * Only approved agency accounts may request a wallet top-up.
     */
    public function create(User $user): bool
    {
        return $user->isCustomer()
            && $user->agent_id !== null
            && $user->agent?->status === AgentStatus::Approved;
    }

    public function view(User $user, WalletTopupRequest $request): bool
    {
        return $user->can('b2b.manage') || ($user->agent_id !== null && $user->agent_id === $request->b2b_agent_id);
    }

    /**
     * Approving credits real money, so the requesting agency can never do it.
     */
    public function review(User $user, WalletTopupRequest $request): bool
    {
        return $user->can('b2b.manage');
    }
}
