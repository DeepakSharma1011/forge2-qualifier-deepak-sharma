<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\BoardController;
use App\Http\Controllers\BoardListController;
use App\Http\Controllers\CardController;
use App\Http\Controllers\TagController;
use App\Http\Controllers\MemberController;

// Enable CORS for frontend
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: *');
header('Access-Control-Allow-Headers: *');

// Boards
Route::apiResource('boards', BoardController::class);

// Lists
Route::get('boards/{board}/lists', [BoardListController::class, 'index']);
Route::post('boards/{board}/lists', [BoardListController::class, 'store']);
Route::put('lists/{list}', [BoardListController::class, 'update']);
Route::delete('lists/{list}', [BoardListController::class, 'destroy']);
Route::put('boards/{board}/lists/reorder', [BoardListController::class, 'reorder']);

// Cards
Route::get('lists/{list}/cards', [CardController::class, 'index']);
Route::post('lists/{list}/cards', [CardController::class, 'store']);
Route::get('cards/{card}', [CardController::class, 'show']);
Route::put('cards/{card}', [CardController::class, 'update']);
Route::delete('cards/{card}', [CardController::class, 'destroy']);
Route::put('cards/{card}/move', [CardController::class, 'move']);
Route::put('lists/{list}/cards/reorder', [CardController::class, 'reorder']);

// Tags
Route::get('boards/{board}/tags', [TagController::class, 'index']);
Route::post('boards/{board}/tags', [TagController::class, 'store']);
Route::delete('tags/{tag}', [TagController::class, 'destroy']);

// Members
Route::get('boards/{board}/members', [MemberController::class, 'index']);
Route::post('boards/{board}/members', [MemberController::class, 'store']);
Route::delete('members/{member}', [MemberController::class, 'destroy']);
