<?php

namespace App\Http\Controllers;

use App\Models\Board;
use Illuminate\Http\Request;

class BoardController extends Controller
{
    public function index()
    {
        try {
            return Board::withCount(['lists', 'cards'])->get();
        } catch (\Exception $e) {
            return Board::withCount(['lists'])->get();
        }
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
        ]);
        return response()->json(Board::create($validated), 201);
    }

    public function show(Board $board)
    {
        return $board->load(['lists.cards' => function ($query) {
            $query->orderBy('position');
        }]);
    }

    public function update(Request $request, Board $board)
    {
        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'description' => 'nullable|string',
        ]);
        $board->update($validated);
        return $board;
    }

    public function destroy(Board $board)
    {
        $board->delete();
        return response()->json(null, 204);
    }
}
