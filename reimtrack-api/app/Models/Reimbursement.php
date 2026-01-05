<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Reimbursement extends Model
{
    use HasFactory;

    // Menentukan nama tabel (opsional jika nama file sudah jamak, tapi aman untuk ditulis)
    protected $table = 'reimbursements';

    protected $fillable = [
        'employee_name',
        'date',
        'description',
        'amount',
        'attachments',
        'status',
        'role_access'
    ];

    protected $casts = [
        'attachments' => 'array',
    ];
}
