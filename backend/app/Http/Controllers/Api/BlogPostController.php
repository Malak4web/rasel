<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\BlogPostRequest;
use App\Http\Resources\BlogPostResource;
use App\Models\BlogPost;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class BlogPostController extends Controller
{
    use ApiResponseTrait;

    /**
     * Display a listing of blog posts.
     */
    public function index(Request $request): JsonResponse
    {
        $query = BlogPost::query();

        // ?all=1 used to reveal hidden items to anyone; only the admin route lists them now.
        if (! $this->isAdminRoute()) {
            $query->where('is_published', true);
        }

        if ($request->filled('category')) {
            $cat = $request->category;
            $query->where(function ($q) use ($cat) {
                $q->where('category_ar', $cat)->orWhere('category_en', $cat);
            });
        }

        $posts = $query->latest('id')->get();

        return $this->successResponse(
            BlogPostResource::collection($posts),
            'Blog posts retrieved successfully.'
        );
    }

    /**
     * Display the specified blog post by slug or ID.
     */
    public function show(string $slugOrId): JsonResponse
    {
        $post = BlogPost::where('slug', $slugOrId)
            ->orWhere('id', is_numeric($slugOrId) ? (int) $slugOrId : 0)
            ->first();

        if (! $post || (! $this->isAdminRoute() && ! $post->is_published)) {
            return $this->errorResponse('Article not found.', 404);
        }

        return $this->successResponse(
            new BlogPostResource($post),
            'Article retrieved successfully.'
        );
    }

    /**
     * Store a newly created blog post.
     */
    public function store(BlogPostRequest $request): JsonResponse
    {
        $data = $request->validated();

        if (empty($data['slug'])) {
            $baseSlug = Str::slug($data['title_en'] ?? $data['title_ar'] ?? 'post');
            $slug = $baseSlug;
            $counter = 1;
            while (BlogPost::where('slug', $slug)->exists()) {
                $slug = "{$baseSlug}-{$counter}";
                $counter++;
            }
            $data['slug'] = $slug;
        }

        if (! isset($data['published_at']) && ($data['is_published'] ?? false)) {
            $data['published_at'] = now();
        }

        $post = BlogPost::create($data);

        return $this->successResponse(
            new BlogPostResource($post),
            'Article created successfully.',
            201
        );
    }

    /**
     * Update the specified blog post.
     */
    public function update(BlogPostRequest $request, string $id): JsonResponse
    {
        $post = BlogPost::where('id', is_numeric($id) ? (int) $id : 0)
            ->orWhere('slug', $id)
            ->first();

        if (! $post) {
            return $this->errorResponse('Article not found.', 404);
        }

        $data = $request->validated();

        if (isset($data['is_published']) && $data['is_published'] && ! $post->published_at) {
            $data['published_at'] = now();
        }

        $post->update($data);

        return $this->successResponse(
            new BlogPostResource($post->fresh()),
            'Article updated successfully.'
        );
    }

    /**
     * Remove the specified blog post.
     */
    public function destroy(string $id): JsonResponse
    {
        $post = BlogPost::where('id', is_numeric($id) ? (int) $id : 0)
            ->orWhere('slug', $id)
            ->first();

        if (! $post) {
            return $this->errorResponse('Article not found.', 404);
        }

        $post->delete();

        return $this->successResponse(
            null,
            'Article deleted successfully.'
        );
    }
}
