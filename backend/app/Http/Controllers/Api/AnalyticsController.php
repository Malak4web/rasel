<?php

namespace App\Http\Controllers\Api;

use App\Enums\AgentStatus;
use App\Enums\BookingStatus;
use App\Http\Controllers\Controller;
use App\Models\B2bAgent;
use App\Models\Booking;
use App\Models\Destination;
use App\Models\Package;
use Illuminate\Http\JsonResponse;

class AnalyticsController extends Controller
{
    use ApiResponseTrait;

    /**
     * Return operational analytics and KPIs.
     */
    public function index(): JsonResponse
    {
        $totalBookings = Booking::count();
        $totalRevenue = (float) Booking::sum('total_price_kwd');
        $activeAgents = B2bAgent::where('status', AgentStatus::Approved)->count();
        $packagesCount = Package::count();
        $destinationsCount = Destination::count();
        $pendingBookings = Booking::where('status', BookingStatus::Pending)->count();

        return $this->successResponse([
            'total_bookings' => $totalBookings,
            'total_revenue_kwd' => $totalRevenue,
            'active_agents' => $activeAgents,
            'packages_count' => $packagesCount,
            'destinations_count' => $destinationsCount,
            'pending_bookings' => $pendingBookings,
            'kpis' => [
                'visitors' => '48.2K',
                'bookings' => (string) $totalBookings,
                'conversion_rate' => '2.7%',
                'active_agents' => (string) $activeAgents,
            ],
        ], 'Analytics data retrieved successfully.');
    }
}
