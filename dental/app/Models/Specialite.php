<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Specialite extends Model
{
    // Nom de la table SQL correspondant à ce modèle
    // Sans cette ligne, Laravel aurait cherché une table "specialites" (avec un s)
    protected $table = 'specialite';

    // Désactive les colonnes automatiques created_at / updated_at
    // Car la table specialite n'a pas ces colonnes
    public $timestamps = false;

    // Liste des colonnes autorisées à être remplies en masse
    // Ex: Specialite::create(['libelle' => 'ODF']) fonctionnera
    // Toute colonne non listée ici sera ignorée par les insertions massives
    protected $fillable = [
        'id',
        'libelle'
    ];

    // Relation "une spécialité a plusieurs dentistes"
    // HasMany = "a plusieurs"
    // - Dentiste::class : le modèle cible
    // - 'specialite'    : la colonne clé étrangère dans la table dentiste
    // - 'id'            : la colonne clé primaire dans la table specialite
    // Utilisation : $specialite->dentistes → collection de tous les dentistes de cette spé
    public function dentistes()
    {
        return $this->hasMany(Dentiste::class, 'specialite', 'id');
    }
}
