<?php

namespace App\Http\Controllers;

use App\Models\Board;
use App\Models\BoardList;
use Illuminate\Http\Request;

class BoardListController extends Controller
{
    public function index(Board $board)
    {
        return $board->lists()->with('cards')->get();
    }

    public function store(Request $request, Board $board)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'position' => 'required|integer',
        ]);
        
        $list = $board->lists()->create($validated);
        $list->load('cards');
        return response()->json($list, 201);
    }

    public function update(Request $request, BoardList $list)
    {
        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'position' => 'sometimes|required|integer',
        ]);
        $list->update($validated);
        return $list;
    }

    public function destroy(BoardList $list)
    {
        $list->delete();
        return response()->json(null, 204);
    }
}
