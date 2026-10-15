<?php

namespace Database\Seeders;

use App\Models\B2bAgent;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $agentAlofok = B2bAgent::where('agent_code', 'AGT-901')->first();
        $agentId = $agentAlofok ? $agentAlofok->id : null;

        $passwordHash = Hash::make('password123');

        $users = [
            // Standard / Dispatch Demo Accounts (@raseel.com)
            [
                'name' => 'م. خالد الرشيدي (المدير العام)',
                'email' => 'super_admin@raseel.com',
                'phone' => '+965 22284645',
                'role' => 'super_admin',
                'password' => $passwordHash,
                'avatar' => 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
                'agent_id' => null,
                'active' => true,
            ],
            [
                'name' => 'فاطمة العوضي (مدير العمليات)',
                'email' => 'operations@raseel.com',
                'phone' => '+965 99881122',
                'role' => 'operations_manager',
                'password' => $passwordHash,
                'avatar' => 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
                'agent_id' => null,
                'active' => true,
            ],
            [
                'name' => 'أحمد الكندري (مسؤول الحجوزات)',
                'email' => 'agent@raseel.com',
                'phone' => '+965 66778811',
                'role' => 'booking_agent',
                'password' => $passwordHash,
                'avatar' => 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
                'agent_id' => null,
                'active' => true,
            ],
            [
                'name' => 'نورة السالم (محرر المحتوى)',
                'email' => 'editor@raseel.com',
                'phone' => '+965 55443311',
                'role' => 'content_editor',
                'password' => $passwordHash,
                'avatar' => 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80',
                'agent_id' => null,
                'active' => true,
            ],
            [
                'name' => 'طارق المنصور (خبير السيو)',
                'email' => 'seo@raseel.com',
                'phone' => '+965 99002233',
                'role' => 'seo_specialist',
                'password' => $passwordHash,
                'avatar' => 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
                'agent_id' => null,
                'active' => true,
            ],
            [
                'name' => 'خالد المنصور (وكالة الأفق)',
                'email' => 'customer@raseel.com',
                'phone' => '+965 22441188',
                'role' => 'customer',
                'password' => $passwordHash,
                'avatar' => 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
                'agent_id' => $agentId,
                'active' => true,
            ],

            // Authoritative Spec & Frontend AuthStore Demo Accounts
            [
                'name' => 'م. خالد الرشيدي',
                'email' => 'admin@raseeltravels.com.kw',
                'phone' => '+965 22284645',
                'role' => 'super_admin',
                'password' => $passwordHash,
                'avatar' => 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
                'agent_id' => null,
                'active' => true,
            ],
            [
                'name' => 'فاطمة العوضي',
                'email' => 'operations@raseeltravels.com.kw',
                'phone' => '+965 99881122',
                'role' => 'operations_manager',
                'password' => $passwordHash,
                'avatar' => 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
                'agent_id' => null,
                'active' => true,
            ],
            [
                'name' => 'أحمد الكندري',
                'email' => 'reservations@raseeltravels.com.kw',
                'phone' => '+965 66778811',
                'role' => 'booking_agent',
                'password' => $passwordHash,
                'avatar' => 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
                'agent_id' => null,
                'active' => true,
            ],
            [
                'name' => 'نورة السالم',
                'email' => 'content@raseeltravels.com.kw',
                'phone' => '+965 55443311',
                'role' => 'content_editor',
                'password' => $passwordHash,
                'avatar' => 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80',
                'agent_id' => null,
                'active' => true,
            ],
            [
                'name' => 'طارق المنصور',
                'email' => 'seo@raseeltravels.com.kw',
                'phone' => '+965 99002233',
                'role' => 'seo_specialist',
                'password' => $passwordHash,
                'avatar' => 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
                'agent_id' => null,
                'active' => true,
            ],
            [
                'name' => 'خالد المنصور (وكالة الأفق)',
                'email' => 'client@alofoktravel.com',
                'phone' => '+965 22441188',
                'role' => 'customer',
                'password' => $passwordHash,
                'avatar' => 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
                'agent_id' => $agentId,
                'active' => true,
            ],
        ];

        foreach ($users as $userData) {
            User::updateOrCreate(
                ['email' => $userData['email']],
                $userData
            );
        }
    }
}
