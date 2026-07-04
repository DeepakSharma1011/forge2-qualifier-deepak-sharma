<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Card extends Model
{
    protected $fillable = ['board_list_id', 'title', 'description', 'position', 'due_date'];

    protected $appends = ['tag_ids', 'member_ids', 'list_id'];

    public function boardList()
    {
        return $this->belongsTo(BoardList::class);
    }

    public function tags()
    {
        return $this->belongsToMany(Tag::class);
    }

    public function members()
    {
        return $this->belongsToMany(Member::class);
    }

    public function getTagIdsAttribute()
    {
        return $this->tags->pluck('id');
    }

    public function getMemberIdsAttribute()
    {
        return $this->members->pluck('id');
    }

    public function getListIdAttribute()
    {
        return $this->board_list_id;
    }
}
