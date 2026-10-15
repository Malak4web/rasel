<?php

namespace Tests\Feature;

use App\Models\AgentDocument;
use App\Models\B2bAgent;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

/**
 * FE-17: the registration form's file upload was decorative; documents are now stored and reviewable.
 */
class AgentDocumentUploadTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
    }

    private function registration(array $overrides = []): array
    {
        return array_merge([
            'company_name' => 'Docs Travel', 'contact_person' => 'Mona', 'email' => 'docs@agency.test',
            'phone' => '+965 7', 'password' => 'Agency-Pass-2026', 'password_confirmation' => 'Agency-Pass-2026',
        ], $overrides);
    }

    public function test_uploaded_documents_are_stored_privately_and_linked_to_the_agency(): void
    {
        $this->post('/api/v1/b2b/register', $this->registration([
            'documents' => [
                UploadedFile::fake()->create('cr.pdf', 300, 'application/pdf'),
                UploadedFile::fake()->image('license.jpg'),
            ],
        ]), ['Accept' => 'application/json'])->assertStatus(201);

        $agent = B2bAgent::where('email', 'docs@agency.test')->sole();
        $docs = AgentDocument::where('b2b_agent_id', $agent->id)->get();

        $this->assertCount(2, $docs);
        $this->assertEqualsCanonicalizing(['cr.pdf', 'license.jpg'], $docs->pluck('original_name')->all());
        foreach ($docs as $doc) {
            Storage::disk('local')->assertExists($doc->path);
            $this->assertStringStartsWith("agent-documents/{$agent->id}/", $doc->path);
        }
    }

    public function test_registration_without_documents_still_works(): void
    {
        $this->postJson('/api/v1/b2b/register', $this->registration())->assertStatus(201);
    }

    public function test_disallowed_file_types_and_sizes_are_rejected(): void
    {
        $this->post('/api/v1/b2b/register', $this->registration([
            'documents' => [UploadedFile::fake()->create('virus.exe', 10, 'application/x-msdownload')],
        ]), ['Accept' => 'application/json'])->assertStatus(422)->assertJsonValidationErrors(['documents.0']);

        $this->post('/api/v1/b2b/register', $this->registration([
            'email' => 'big@agency.test',
            'documents' => [UploadedFile::fake()->create('huge.pdf', 11000, 'application/pdf')],
        ]), ['Accept' => 'application/json'])->assertStatus(422)->assertJsonValidationErrors(['documents.0']);

        $this->assertSame(0, B2bAgent::whereIn('email', ['docs@agency.test', 'big@agency.test'])->count());
    }

    public function test_staff_can_list_and_download_but_the_public_cannot(): void
    {
        $this->post('/api/v1/b2b/register', $this->registration([
            'documents' => [UploadedFile::fake()->create('cr.pdf', 50, 'application/pdf')],
        ]), ['Accept' => 'application/json'])->assertStatus(201);
        $agent = B2bAgent::where('email', 'docs@agency.test')->sole();
        $doc = AgentDocument::where('b2b_agent_id', $agent->id)->sole();
        $ops = User::where('role', 'operations_manager')->firstOrFail();

        $this->getJson("/api/v1/admin/b2b-agents/{$agent->id}/documents")->assertStatus(401);
        $this->actingAs(User::where('email', 'docs@agency.test')->sole(), 'sanctum')
            ->getJson("/api/v1/admin/agent-documents/{$doc->id}/download")->assertStatus(403);
        $this->app['auth']->forgetGuards();

        $this->actingAs($ops, 'sanctum')->getJson("/api/v1/admin/b2b-agents/{$agent->id}/documents")
            ->assertOk()->assertJsonPath('data.0.original_name', 'cr.pdf');
        $this->actingAs($ops, 'sanctum')->get("/api/v1/admin/agent-documents/{$doc->id}/download")
            ->assertOk()->assertDownload('cr.pdf');
    }
}
