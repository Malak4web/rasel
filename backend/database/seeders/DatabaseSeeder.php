<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            B2bAgentSeeder::class,
            UserSeeder::class,
            DestinationSeeder::class,
            PackageSeeder::class,
            BookingSeeder::class,
            WalletTransactionSeeder::class,
            OfferSeeder::class,
            BlogPostSeeder::class,
            ReviewSeeder::class,
            FaqSeeder::class,
            PageSeoSettingSeeder::class,
        ]);
    }
}
