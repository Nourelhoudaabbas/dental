<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DossierFile extends Model
{
    protected $table = 'dossier_files';

    public $timestamps = false;

    protected $fillable = [
        'patient_id',
        'filename',
        'path',
        'mime_type',
        'size'
    ];

    public function patient()
    {
        return $this->belongsTo(Patient::class, 'patient_id', 'id');
    }
}
