<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Dentiste extends Model
{
    // Nom de la table : "dentiste"
    protected $table = 'dentiste';

    // Pas de created_at / updated_at
    public $timestamps = false;

    // Colonnes autorisées pour insertion massive
    // - specialite : c'est un entier (clé étrangère vers specialite.id)
    // - etat       : entier (1 = actif, 0 = inactif, etc.)
    protected $fillable = [
        'id',
        'nom',
        'specialite',
        'description',
        'etat'
    ];

    // Relation "un dentiste appartient à une spécialité"
    // BelongsTo = "appartient à"
    // - Specialite::class : le modèle cible
    // - 'specialite'      : la colonne dans dentiste qui stocke l'ID de la spécialité
    // - 'id'              : la colonne clé primaire dans la table specialite
    //
    // Pourquoi "specialiteRel" et pas "specialite" ?
    // Parce que la colonne s'appelle déjà "specialite" (un entier).
    // Si on nommait la méthode "specialite()", Laravel serait confus :
    //   - l'attribut "$dentiste->specialite" retournerait l'entier (l'ID)
    //   - la relation "$dentiste->specialite" ne pourrait pas exister
    // Donc on utilise un nom différent pour la relation
    //
    // Utilisation : $dentiste->specialiteRel → l'objet Specialite
    public function specialiteRel()
    {
        return $this->belongsTo(Specialite::class, 'specialite', 'id');
    }

    // Relation "un dentiste a plusieurs disponibilités (rendez-vous)"
    // HasMany = "a plusieurs"
    // - Disponibilite::class : le modèle cible
    // - 'id_dentiste'        : la colonne clé étrangère dans disponibilite
    // - 'id'                 : la colonne clé primaire dans dentiste
    // Utilisation : $dentiste->disponibilites → collection de ses rendez-vous
    public function disponibilites()
    {
        return $this->hasMany(Disponibilite::class, 'id_dentiste', 'id');
    }

    // Relation "un dentiste a plusieurs messages"
    public function messages()
    {
        return $this->hasMany(Message::class, 'id_dentiste', 'id');
    }

    // Relation "un dentiste a plusieurs patients"
    public function patients()
    {
        return $this->hasMany(Patient::class, 'id_dentiste', 'id');
    }
}
