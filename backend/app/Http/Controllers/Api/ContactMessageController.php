<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ContactMessage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ContactMessageController extends Controller
{
    use ApiResponseTrait;

    /**
     * Public "contact us" form.
     */
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'nullable|email|max:191',
            'phone' => 'required|string|max:50',
            'subject' => 'nullable|string|max:255',
            'message' => 'required|string|max:5000',
        ]);

        $message = ContactMessage::create($data + ['status' => ContactMessage::NEW]);

        return $this->successResponse($message->toApiArray(), 'Message received.', 201);
    }

    public function index(Request $request): JsonResponse
    {
        $query = ContactMessage::latest('id');
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        return $this->successResponse($query->get()->map->toApiArray(), 'Contact messages retrieved.');
    }

    public function markHandled(Request $request, int $id): JsonResponse
    {
        $message = ContactMessage::find($id);
        if (! $message) {
            return $this->errorResponse('Message not found.', 404);
        }

        $message->update(['status' => ContactMessage::HANDLED, 'handled_by' => $request->user()->id, 'handled_at' => now()]);

        return $this->successResponse($message->fresh()->toApiArray(), 'Message marked as handled.');
    }
}
