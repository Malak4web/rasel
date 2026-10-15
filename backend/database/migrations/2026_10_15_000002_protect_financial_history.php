<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Agencies and bookings are soft-deleted, and the wallet ledger can no longer be wiped by
     * deleting its agency (the old cascadeOnDelete erased every financial record with it).
     */
    public function up(): void
    {
        Schema::table('b2b_agents', function (Blueprint $table) {
            $table->softDeletes();
        });

        Schema::table('bookings', function (Blueprint $table) {
            $table->softDeletes();
        });

        // Databases created before this fix have ON DELETE CASCADE on the ledger; fresh installs already get
        // RESTRICT from the create migration. SQLite (tests) is always fresh, and rebuilding its table here
        // would drop the CHECK constraint on `type`, so only existing MySQL/MariaDB/Postgres schemas are altered.
        if ($this->alterLedgerForeignKey()) {
            Schema::table('wallet_transactions', function (Blueprint $table) {
                $table->dropForeign(['b2b_agent_id']);
                $table->foreign('b2b_agent_id')->references('id')->on('b2b_agents')->restrictOnDelete();
            });
        }
    }

    public function down(): void
    {
        if ($this->alterLedgerForeignKey()) {
            Schema::table('wallet_transactions', function (Blueprint $table) {
                $table->dropForeign(['b2b_agent_id']);
                $table->foreign('b2b_agent_id')->references('id')->on('b2b_agents')->cascadeOnDelete();
            });
        }

        Schema::table('bookings', function (Blueprint $table) {
            $table->dropSoftDeletes();
        });

        Schema::table('b2b_agents', function (Blueprint $table) {
            $table->dropSoftDeletes();
        });
    }

    private function alterLedgerForeignKey(): bool
    {
        return Schema::getConnection()->getDriverName() !== 'sqlite';
    }
};
