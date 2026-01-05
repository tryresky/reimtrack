<?php

use App\Http\Controllers\Api\ReimbursementController;
use App\Http\Controllers\AuthController;
use Illuminate\Support\Facades\Route;


Route::post('/login', [AuthController::class, 'login']);

Route::get('/reimbursements', [ReimbursementController::class, 'index']);
Route::post('/reimbursements', [ReimbursementController::class, 'store']);
Route::patch('/reimbursements/{id}/status', [ReimbursementController::class, 'updateStatus']);
