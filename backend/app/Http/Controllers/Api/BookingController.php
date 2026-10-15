<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\BookingRequest;
use App\Http\Resources\BookingResource;
use App\Models\B2bAgent;
use App\Models\Booking;
use App\Models\Package;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class BookingController extends Controller
{
    use ApiResponseTrait;

    /**
     * Display a listing of bookings (Admin).
     */
    public function index(Request $request): JsonResponse
    {
        $query = Booking::with(['package', 'b2bAgent']);

        if ($request->filled('status') && $request->status !== 'الكل') {
            $query->where('status', $request->status);
        }

        if ($request->has('is_b2b')) {
            $isB2b = filter_var($request->is_b2b, FILTER_VALIDATE_BOOLEAN);
            $query->where('is_b2b', $isB2b);
        }

        if ($request->filled('search')) {
            $search = '%' . $request->search . '%';
            $query->where(function ($q) use ($search) {
                $q->where('booking_code', 'like', $search)
                    ->orWhere('customer_name', 'like', $search)
                    ->orWhere('customer_email', 'like', $search)
                    ->orWhere('customer_phone', 'like', $search)
                    ->orWhere('package_name', 'like', $search);
            });
        }

        $bookings = $query->latest('id')->get();

        return $this->successResponse(
            BookingResource::collection($bookings),
            'Bookings retrieved successfully.'
        );
    }

    /**
     * Display the specified booking.
     */
    public function show(int $id): JsonResponse
    {
        $booking = Booking::with(['package', 'b2bAgent', 'walletTransaction'])->find($id);

        if (! $booking) {
            return $this->errorResponse('Booking not found.', 404);
        }

        return $this->successResponse(
            new BookingResource($booking),
            'Booking retrieved successfully.'
        );
    }

    /**
     * Store a newly created booking (Standard inquiry or B2B partner booking).
     */
    public function store(BookingRequest $request): JsonResponse
    {
        $user = $request->user();
        $data = $request->validated();

        $package = null;
        if (! empty($data['package_id'])) {
            $package = Package::find($data['package_id']);
        }

        // Determine if B2B
        $isB2b = filter_var($data['is_b2b'] ?? false, FILTER_VALIDATE_BOOLEAN);
        $agent = null;

        if ($user && $user->agent_id) {
            $isB2b = true;
            $agent = $user->agent;
        } elseif (! empty($data['b2b_agent_id'])) {
            $isB2b = true;
            $agent = B2bAgent::find($data['b2b_agent_id']);
        }

        // Generate unique booking code
        $prefix = $isB2b ? 'B2B-' : 'INQ-';
        $code = $prefix . mt_rand(1000, 9999);
        while (Booking::where('booking_code', $code)->exists()) {
            $code = $prefix . mt_rand(1000, 9999);
        }
        $data['booking_code'] = $code;

        // Snapshot package name
        if ($package && empty($data['package_name'])) {
            $data['package_name'] = $package->title_ar;
        }

        // Compute total retail price if not specified
        $guestsCount = (int) ($data['guests_count'] ?? 1);
        if (! isset($data['total_price_kwd']) && $package) {
            $data['total_price_kwd'] = (float) $package->price_kwd * $guestsCount;
        }
        $totalPrice = (float) ($data['total_price_kwd'] ?? 0);

        // B2B Pricing & Wallet Deduction
        $netPrice = $totalPrice;
        $agentProfit = 0.000;
        $status = $data['status'] ?? 'قيد المراجعة';
        $paymentStatus = $data['payment_status'] ?? 'في انتظار التحويل';
        $paymentMethod = $data['payment_method'] ?? ($isB2b ? 'wallet' : 'inquiry');

        $walletTx = null;

        if ($isB2b && $agent) {
            $data['is_b2b'] = true;
            $data['b2b_agent_id'] = $agent->id;

            $commissionRate = (float) $agent->commission_rate;
            $discount = round($totalPrice * ($commissionRate / 100), 3);
            $netPrice = max(0, round($totalPrice - $discount, 3));
            $agentProfit = $discount;

            if ($paymentMethod === 'wallet') {
                $currentBalance = (float) $agent->wallet_balance_kwd;
                if ($currentBalance >= $netPrice) {
                    // Atomically debit wallet
                    $walletTx = $agent->debitWallet(
                        $netPrice,
                        "سداد حجز {$code} ({$agent->company_name})"
                    );
                    $status = 'مؤكد';
                    $paymentStatus = 'مدفوع من المحفظة';
                } else {
                    $status = 'قيد المراجعة';
                    $paymentStatus = 'في انتظار التحويل (رصيد المحفظة غير كافٍ)';
                }
            }
        }

        $data['net_price_kwd'] = $netPrice;
        $data['agent_profit_kwd'] = $agentProfit;
        $data['status'] = $status;
        $data['payment_status'] = $paymentStatus;
        $data['payment_method'] = $paymentMethod;

        if ($user) {
            $data['user_id'] = $user->id;
        }

        $booking = DB::transaction(function () use ($data, $walletTx, $agent, $status, $totalPrice) {
            $booking = Booking::create($data);

            if ($walletTx) {
                $walletTx->update(['reference_booking_id' => $booking->id]);
            }

            if ($status === 'مؤكد' && $agent) {
                $agent->increment('total_bookings');
                $agent->increment('total_revenue_kwd', $totalPrice);
            }

            return $booking;
        });

        $booking->load(['package', 'b2bAgent', 'walletTransaction']);

        return $this->successResponse(
            new BookingResource($booking),
            'Booking created successfully.',
            201
        );
    }

    /**
     * Update the specified booking status or notes.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $booking = Booking::find($id);

        if (! $booking) {
            return $this->errorResponse('Booking not found.', 404);
        }

        $allowedFields = $request->only([
            'status',
            'notes',
            'payment_status',
            'net_price_kwd',
            'agent_profit_kwd',
        ]);

        $booking->update($allowedFields);

        return $this->successResponse(
            new BookingResource($booking->fresh(['package', 'b2bAgent'])),
            'Booking updated successfully.'
        );
    }

    /**
     * Remove the specified booking.
     */
    public function destroy(int $id): JsonResponse
    {
        $booking = Booking::find($id);

        if (! $booking) {
            return $this->errorResponse('Booking not found.', 404);
        }

        $booking->delete();

        return $this->successResponse(
            null,
            'Booking deleted successfully.'
        );
    }

    /**
     * Retrieve current authenticated customer's bookings.
     */
    public function customerBookings(Request $request): JsonResponse
    {
        $user = $request->user();

        $query = Booking::with('package');

        if ($user->agent_id) {
            $query->where('b2b_agent_id', $user->agent_id);
        } else {
            $query->where('user_id', $user->id);
        }

        $bookings = $query->latest('id')->get();

        return $this->successResponse(
            BookingResource::collection($bookings),
            'Customer bookings retrieved successfully.'
        );
    }
}
