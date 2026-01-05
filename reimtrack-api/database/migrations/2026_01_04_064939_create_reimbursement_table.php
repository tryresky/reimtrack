<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('reimbursements', function ($table) {
            $table->id();
            $table->string('employee_name'); // Nama Karyawan
            $table->date('date');            // Tanggal
            $table->text('description');     // Deskripsi
            $table->decimal('amount', 15, 2); // Jumlah
            $table->text('attachments')->nullable();
            $table->string('status')->default('pending');
            $table->string('role_access')->default('Employee');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('reimbursement');
    }
};
