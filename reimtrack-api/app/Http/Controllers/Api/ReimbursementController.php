<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Reimbursement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ReimbursementController extends Controller
{
    public function index()
    {
        // Mengambil semua data, diurutkan dari yang terbaru
        return Reimbursement::orderBy('created_at', 'desc')->get();
    }

    public function store(Request $request)
    {
        // Validasi Lengkap
        $request->validate([
            'employee_name' => 'required|string|max:255',
            'date'          => 'required|date',
            'description'   => 'required|string',
            'amount'        => 'required|numeric',
            'attachments.*' => 'nullable|file|max:5120', // Max 5MB per file
        ]);

        // Handle Upload File
        $filePaths = [];
        if ($request->hasFile('attachments')) {
            foreach ($request->file('attachments') as $file) {
                // Simpan ke folder storage/app/public/attachments
                $path = $file->store('attachments', 'public');
                $filePaths[] = asset('storage/' . $path);
            }
        }

        // Simpan ke Database
        return Reimbursement::create([
            'employee_name' => $request->employee_name,
            'date'          => $request->date,
            'description'   => $request->description,
            'amount'        => $request->amount,
            'attachments'   => json_encode($filePaths), // Simpan sebagai JSON
            'status'        => 'pending',
            'role_access'   => 'Employee'
        ]);
    }

    public function updateStatus(Request $request, $id)
    {
        $data = Reimbursement::findOrFail($id); // Perbaikan typo find0rFail
        $data->update(['status' => $request->status]);
        return response()->json($data);
    }
}
