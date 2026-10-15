<?php

namespace App\Policies;

use App\Models\User;

class UserPolicy
{
    public function viewAny(User $actor): bool
    {
        return $actor->can('users.manage');
    }

    public function view(User $actor, User $target): bool
    {
        return $actor->can('users.manage') || $actor->is($target);
    }

    public function create(User $actor): bool
    {
        return $actor->can('users.manage');
    }

    public function update(User $actor, User $target): bool
    {
        return $actor->can('users.manage');
    }

    /**
     * Nobody removes their own account (it would lock the last administrator out).
     */
    public function delete(User $actor, User $target): bool
    {
        return $actor->can('users.manage') && ! $actor->is($target);
    }
}
