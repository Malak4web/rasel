<?php

namespace App\Policies;

use App\Models\Booking;
use App\Models\User;

class BookingPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can('bookings.view');
    }

    /**
     * Staff with bookings.view, or the customer / agency the booking belongs to.
     */
    public function view(User $user, Booking $booking): bool
    {
        if ($user->can('bookings.view')) {
            return true;
        }

        return $user->isCustomer()
            && ($booking->user_id === $user->id || ($user->agent_id && $booking->b2b_agent_id === $user->agent_id));
    }

    public function update(User $user, Booking $booking): bool
    {
        return $user->can('bookings.manage');
    }

    /**
     * Deleting refunds wallet payments and removes the record from every list.
     */
    public function delete(User $user, Booking $booking): bool
    {
        return $user->can('bookings.delete');
    }
}
