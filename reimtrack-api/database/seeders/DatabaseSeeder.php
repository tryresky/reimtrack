<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    // database/seeders/DatabaseSeeder.php
    public function run(): void
    {
        User::create([
            'name' => 'Karyawan User',
            'email' => 'employee@reimtrack.com',
            'password' => bcrypt('password123'),
            'role' => 'Employee',
        ]);

        User::create([
            'name' => 'Manager User',
            'email' => 'manager@reimtrack.com',
            'password' => bcrypt('password123'),
            'role' => 'Manager',
        ]);

        User::create([
            'name' => 'Finance User',
            'email' => 'finance@reimtrack.com',
            'password' => bcrypt('password123'),
            'role' => 'Finance',
        ]);
    }
}
