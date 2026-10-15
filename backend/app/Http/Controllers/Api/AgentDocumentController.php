<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AgentDocument;
use App\Models\B2bAgent;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AgentDocumentController extends Controller
{
    use ApiResponseTrait;

    public function index(string $id): JsonResponse
    {
        $agent = B2bAgent::withTrashed()
            ->where(fn ($q) => $q->where('id', is_numeric($id) ? (int) $id : 0)->orWhere('agent_code', $id))
            ->first();

        if (! $agent) {
            return $this->errorResponse('B2B agent not found.', 404);
        }

        $documents = AgentDocument::where('b2b_agent_id', $agent->id)->latest('id')->get();

        return $this->successResponse($documents->map->toApiArray(), 'Agent documents retrieved.');
    }

    public function download(int $id): StreamedResponse|JsonResponse
    {
        $document = AgentDocument::find($id);

        if (! $document || ! Storage::disk('local')->exists($document->path)) {
            return $this->errorResponse('Document not found.', 404);
        }

        return Storage::disk('local')->download($document->path, $document->original_name);
    }
}
