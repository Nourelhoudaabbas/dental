<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Patient extends Model
{
    protected $table = 'patient';

    public $timestamps = false;

    protected $fillable = [
        'id',
        'nom',
        'age',
        'maladie',
        'derniere_visite',
        'description',
        'dossier',
        'id_dentiste'
    ];

    public function dentiste()
    {
        return $this->belongsTo(Dentiste::class, 'id_dentiste', 'id');
    }
}
