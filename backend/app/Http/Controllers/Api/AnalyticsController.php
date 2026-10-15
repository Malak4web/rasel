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
use Illuminate\Support\Carbon;

class AnalyticsController extends Controller
{
    use ApiResponseTrait;

    /**
     * Statuses whose money is real: pending bookings aren't paid yet and cancelled ones were refunded.
     */
    private const REVENUE_STATUSES = [BookingStatus::Confirmed, BookingStatus::Completed];

    /**
     * Operational KPIs computed from bookings and agencies. Visitor traffic and conversion rate need a web
     * analytics source that the platform doesn't have yet, so they are reported as null instead of invented.
     */
    public function index(): JsonResponse
    {
        $byStatus = Booking::query()
            ->selectRaw('status, count(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status')
            ->map(fn ($n) => (int) $n);

        $statusCounts = collect(BookingStatus::cases())
            ->mapWithKeys(fn (BookingStatus $s) => [$s->value => $byStatus[$s->value] ?? 0]);

        $revenue = round((float) Booking::whereIn('status', self::REVENUE_STATUSES)->sum('total_price_kwd'), 3);
        $b2bNet = round((float) Booking::whereIn('status', self::REVENUE_STATUSES)->where('is_b2b', true)->sum('net_price_kwd'), 3);
        $activeAgents = B2bAgent::where('status', AgentStatus::Approved)->count();
        $totalBookings = $statusCounts->sum();

        return $this->successResponse([
            'total_bookings' => $totalBookings,
            'bookings_by_status' => $statusCounts,
            'total_revenue_kwd' => $revenue,
            'b2b_net_revenue_kwd' => $b2bNet,
            'active_agents' => $activeAgents,
            'packages_count' => Package::count(),
            'destinations_count' => Destination::count(),
            'pending_bookings' => $statusCounts[BookingStatus::Pending->value],
            'monthly_bookings' => $this->monthlyBookings(),
            'top_packages' => $this->topPackages(),
            'kpis' => [
                'visitors' => null,
                'conversion_rate' => null,
                'bookings' => $totalBookings,
                'active_agents' => $activeAgents,
                'revenue_kwd' => $revenue,
            ],
            'traffic_tracking_connected' => false,
        ], 'Analytics data retrieved successfully.');
    }

    /**
     * Bookings created per month for the last 12 months (oldest first), excluding cancelled ones.
     */
    private function monthlyBookings(): array
    {
        $start = Carbon::now()->startOfMonth()->subMonths(11);

        $counts = Booking::where('created_at', '>=', $start)
            ->where('status', '!=', BookingStatus::Cancelled)
            ->pluck('created_at')
            ->countBy(fn ($date) => Carbon::parse($date)->format('Y-m'));

        return collect(range(0, 11))->map(function (int $i) use ($start, $counts) {
            $month = $start->copy()->addMonths($i);

            return ['month' => $month->format('Y-m'), 'count' => (int) ($counts[$month->format('Y-m')] ?? 0)];
        })->all();
    }

    /**
     * The five packages with the most non-cancelled bookings.
     */
    private function topPackages(): array
    {
        return Booking::query()
            ->whereNotNull('package_id')
            ->where('status', '!=', BookingStatus::Cancelled)
            ->selectRaw('package_id, count(*) as bookings_count')
            ->groupBy('package_id')
            ->orderByDesc('bookings_count')
            ->limit(5)
            ->with('package:id,title_ar,title_en,slug')
            ->get()
            ->map(fn (Booking $row) => [
                'package_id' => $row->package_id,
                'slug' => $row->package?->slug,
                'title' => ['ar' => $row->package?->title_ar, 'en' => $row->package?->title_en],
                'bookings' => (int) $row->bookings_count,
            ])
            ->all();
    }
}
