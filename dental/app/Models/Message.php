<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Message extends Model
{
    protected $table = 'message';

    public $timestamps = false;

    protected $fillable = [
        'sender',
        'email_sender',
        'num_sender',
        'id_dentiste',
        'message'
    ];

    public function dentiste()
    {
        return $this->belongsTo(Dentiste::class, 'id_dentiste', 'id');
    }
}
