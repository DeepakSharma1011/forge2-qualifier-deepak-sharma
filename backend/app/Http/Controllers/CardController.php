<?php

namespace App\Http\Controllers;

use App\Models\BoardList;
use App\Models\Card;
use Illuminate\Http\Request;

class CardController extends Controller
{
    public function store(Request $request, BoardList $list)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'position' => 'required|integer',
        ]);
        
        $card = $list->cards()->create($validated);
        $card->load(['tags', 'members']);
        return response()->json($card, 201);
    }

    public function show(Card $card)
    {
        return $card;
    }

    public function update(Request $request, Card $card)
    {
        $validated = $request->validate([
            'title' => 'sometimes|required|string|max:255',
            'description' => 'nullable|string',
            'due_date' => 'nullable|date',
            'list_id' => 'sometimes|exists:board_lists,id',
            'tags' => 'sometimes|array',
            'tags.*' => 'exists:tags,id',
            'members' => 'sometimes|array',
            'members.*' => 'exists:members,id',
        ]);

        if (isset($validated['list_id'])) {
            $validated['board_list_id'] = $validated['list_id'];
            unset($validated['list_id']);
        }

        $card->update($validated);

        if (isset($validated['tags'])) {
            $card->tags()->sync($validated['tags']);
        }

        if (isset($validated['members'])) {
            $card->members()->sync($validated['members']);
        }

        $card->load(['tags', 'members']);
        return $card;
    }

    public function move(Request $request, Card $card)
    {
        $validated = $request->validate([
            'list_id' => 'required|exists:board_lists,id',
            'position' => 'required|integer',
        ]);

        $card->update([
            'board_list_id' => $validated['list_id'],
            'position' => $validated['position'],
        ]);

        // Fix positions of other cards in the target list
        Card::where('board_list_id', $validated['list_id'])
            ->where('id', '!=', $card->id)
            ->where('position', '>=', $validated['position'])
            ->increment('position');

        return response()->json(['message' => 'Card moved successfully']);
    }

    public function destroy(Card $card)
    {
        $card->delete();
        return response()->json(null, 204);
    }
}
