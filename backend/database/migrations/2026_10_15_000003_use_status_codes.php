<?php

use App\Enums\AgentStatus;
use App\Enums\BookingStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Statuses were stored as Arabic display text. Store language-neutral codes instead (the UI translates them),
     * add the missing "completed" booking status, and index the column for filtering.
     * Steps: widen to string -> rewrite values -> narrow to the new enum (keeps a DB-level constraint).
     */
    public function up(): void
    {
        $this->convert('bookings', BookingStatus::legacyMap(), BookingStatus::values(), 'pending');
        $this->convert('b2b_agents', AgentStatus::legacyMap(), AgentStatus::values(), 'pending');
    }

    public function down(): void
    {
        $this->convert('bookings', array_flip(BookingStatus::legacyMap()), ['مؤكد', 'قيد المراجعة', 'ملغي', 'مكتمل'], 'قيد المراجعة', false);
        $this->convert('b2b_agents', array_flip(AgentStatus::legacyMap()), ['معتمد', 'قيد المراجعة', 'موقوف', 'مرفوض'], 'قيد المراجعة', false);
    }

    private function convert(string $table, array $map, array $allowed, string $default, bool $index = true): void
    {
        Schema::table($table, fn (Blueprint $t) => $t->string('status', 30)->default($default)->change());

        foreach ($map as $from => $to) {
            DB::table($table)->where('status', $from)->update(['status' => $to]);
        }

        Schema::table($table, function (Blueprint $t) use ($allowed, $default, $index) {
            $column = $t->enum('status', $allowed)->default($default);
            if ($index) {
                $column->index();
            }
            $column->change();
        });
    }
};
