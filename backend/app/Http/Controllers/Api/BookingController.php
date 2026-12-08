<?php

namespace App\Http\Controllers\Api;

use App\Enums\AgentStatus;
use App\Enums\BookingStatus;
use App\Exceptions\InsufficientWalletBalanceException;
use App\Http\Controllers\Controller;
use App\Http\Requests\BookingRequest;
use App\Http\Resources\BookingResource;
use App\Models\B2bAgent;
use App\Models\Booking;
use App\Models\Package;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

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
            $query->where('status', BookingStatus::normalize($request->status));
        }

        if ($request->has('is_b2b')) {
            $isB2b = filter_var($request->is_b2b, FILTER_VALIDATE_BOOLEAN);
            $query->where('is_b2b', $isB2b);
        }

        if ($request->filled('search')) {
            $search = '%'.$request->search.'%';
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

        Gate::authorize('view', $booking);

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

        // Who is booking decides what the client may set:
        // - anonymous visitor (public route): an inquiry only, priced and reviewed by the server;
        // - customer (portal route): their own booking; agency users may pay from their own wallet;
        // - staff (admin route): may set status, attribute to an agent and quote custom trips, never spend a wallet.
        $isStaff = $user !== null && $user->role !== 'customer';

        $agent = null;
        if ($isStaff) {
            $agent = ! empty($data['b2b_agent_id']) ? B2bAgent::find($data['b2b_agent_id']) : null;
        } elseif ($user?->agent_id) {
            $agent = $user->agent;

            if ($agent && $agent->status !== AgentStatus::Approved) {
                return $this->errorResponse('B2B agent account is not approved.', 403, null, 'B2B_AGENT_NOT_APPROVED');
            }
        }

        $requestedMethod = $data['payment_method'] ?? null;

        if ($requestedMethod === 'wallet' && ($isStaff || ! $agent)) {
            return $this->errorResponse(
                'Wallet payments can only be made by the agency that owns the wallet.',
                403,
                null,
                'WALLET_PAYMENT_FORBIDDEN'
            );
        }

        $package = ! empty($data['package_id']) ? Package::find($data['package_id']) : null;
        $guestsCount = (int) ($data['guests_count'] ?? 1);

        // Price always comes from the catalog; only staff may quote a trip that has no package.
        $totalPrice = match (true) {
            $package !== null => round((float) $package->price_kwd * $guestsCount, 3),
            $isStaff => round((float) ($data['total_price_kwd'] ?? 0), 3),
            default => 0.000,
        };

        $netPrice = $totalPrice;
        $agentProfit = 0.000;
        if ($agent) {
            $agentProfit = round($totalPrice * ((float) $agent->commission_rate / 100), 3);
            $netPrice = round($totalPrice - $agentProfit, 3);
        }

        // A trip with no catalog price is quoted by staff later, so there is nothing to debit yet.
        $payWithWallet = $agent !== null && ! $isStaff && $netPrice > 0 && ($requestedMethod ?? 'wallet') === 'wallet';

        $fields = [
            'package_id' => $package?->id,
            'package_name' => $package?->title_ar ?? ($data['package_name'] ?? null),
            'customer_name' => $data['customer_name'],
            'customer_email' => $data['customer_email'] ?? null,
            'customer_phone' => $data['customer_phone'],
            'guests_count' => $guestsCount,
            'travel_date' => $data['travel_date'] ?? null,
            'notes' => $data['notes'] ?? null,
            'total_price_kwd' => $totalPrice,
            'net_price_kwd' => $netPrice,
            'agent_profit_kwd' => $agentProfit,
            'is_b2b' => $agent !== null,
            'b2b_agent_id' => $agent?->id,
            'user_id' => $user?->id,
            'status' => $isStaff ? ($data['status'] ?? BookingStatus::Pending->value) : BookingStatus::Pending->value,
            'payment_status' => $isStaff ? ($data['payment_status'] ?? 'في انتظار التحويل') : 'في انتظار التحويل',
            'payment_method' => match (true) {
                $payWithWallet => 'wallet',
                $agent !== null || $isStaff => ($requestedMethod === 'wallet' ? null : $requestedMethod) ?? 'bank_transfer',
                default => 'inquiry',
            },
        ];

        // Booking row, wallet debit, ledger entry and agent stats commit together or not at all.
        $booking = DB::transaction(function () use ($fields, $agent, $payWithWallet, $netPrice, $totalPrice) {
            $booking = Booking::create($fields + [
                'booking_code' => Booking::generateCode($agent ? 'B2B-' : 'INQ-'),
            ]);

            if ($payWithWallet) {
                try {
                    $agent->debitWallet($netPrice, "سداد حجز {$booking->booking_code} ({$agent->company_name})", $booking->id);
                    $booking->update(['status' => BookingStatus::Confirmed, 'payment_status' => 'مدفوع من المحفظة']);
                } catch (InsufficientWalletBalanceException) {
                    $booking->update([
                        'payment_method' => 'bank_transfer',
                        'payment_status' => 'في انتظار التحويل (رصيد المحفظة غير كافٍ)',
                    ]);
                }
            }

            if (in_array($booking->status, [BookingStatus::Confirmed, BookingStatus::Completed], true) && $agent) {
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

        Gate::authorize('update', $booking);

        // Prices are fixed when the booking is created (and may already have been charged to a wallet),
        // so only the workflow fields are editable here.
        $request->merge(['status' => BookingStatus::normalize($request->input('status'))]);
        if ($request->input('status') === null) {
            $request->request->remove('status');
        }

        $fields = $request->validate([
            'status' => ['sometimes', Rule::enum(BookingStatus::class)],
            'notes' => 'nullable|string',
            'payment_status' => 'nullable|string|max:100',
        ]);

        $error = DB::transaction(function () use ($id, $fields) {
            $locked = Booking::whereKey($id)->lockForUpdate()->first();
            if (! $locked) {
                return [404, 'Booking not found.'];
            }

            $wasCancelled = $locked->status === BookingStatus::Cancelled;
            // Completed trips also counted in the agency's stats
            $wasConfirmed = in_array($locked->status, [BookingStatus::Confirmed, BookingStatus::Completed], true);
            $nextStatus = isset($fields['status']) ? BookingStatus::from($fields['status']) : $locked->status;

            // A booking whose wallet payment was already refunded cannot be confirmed/completed without re-charging.
            if (
                in_array($nextStatus, [BookingStatus::Confirmed, BookingStatus::Completed], true)
                && ! $wasConfirmed
                && $locked->refundTransaction()->exists()
            ) {
                return [422, 'Cannot confirm a booking whose wallet payment was refunded.'];
            }

            $locked->update($fields);

            $isNowConfirmed = in_array($locked->status, [BookingStatus::Confirmed, BookingStatus::Completed], true);

            if (! $wasConfirmed && $isNowConfirmed && $locked->b2b_agent_id) {
                $agent = B2bAgent::withTrashed()->find($locked->b2b_agent_id);
                if ($agent) {
                    $agent->increment('total_bookings');
                    $agent->increment('total_revenue_kwd', (float) $locked->total_price_kwd);
                }
            } elseif ($wasConfirmed && ! $isNowConfirmed && $locked->b2b_agent_id) {
                $this->reverseAgentStats($locked);
            }

            if (! $wasCancelled && $locked->status === BookingStatus::Cancelled) {
                if ($locked->refundWalletPayment('إلغاء الحجز')) {
                    $locked->update(['payment_status' => 'مسترد للمحفظة']);
                }
            }

            return null;
        });

        if ($error !== null) {
            return $this->errorResponse($error[1], $error[0]);
        }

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

        Gate::authorize('delete', $booking);

        // Removing a booking that was paid from a wallet gives the money back first.
        DB::transaction(function () use ($booking) {
            if ($booking->refundWalletPayment('حذف الحجز')) {
                $booking->update(['payment_status' => 'مسترد للمحفظة']);
            }
            if (in_array($booking->status, [BookingStatus::Confirmed, BookingStatus::Completed], true)) {
                $this->reverseAgentStats($booking);
            }
            $booking->delete();
        });

        return $this->successResponse(
            null,
            'Booking deleted successfully.'
        );
    }

    private function reverseAgentStats(Booking $booking): void
    {
        $agent = $booking->b2b_agent_id ? B2bAgent::withTrashed()->whereKey($booking->b2b_agent_id)->lockForUpdate()->first() : null;
        if ($agent && $agent->total_bookings > 0) {
            $agent->total_bookings = max(0, $agent->total_bookings - 1);
            $agent->total_revenue_kwd = max(0.0, round((float) $agent->total_revenue_kwd - (float) $booking->total_price_kwd, 3));
            $agent->save();
        }
    }

    /**
     * Retrieve current authenticated customer's bookings.
     */
    public function customerBookings(Request $request): JsonResponse
    {
        $user = $request->user();

        $query = Booking::with(['package', 'b2bAgent']);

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
