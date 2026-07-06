<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Disponibilite extends Model
{
    // Nom de la table : "disponibilite"
    // Chaque ligne = un créneau déjà réservé (un rendez-vous existant)
    protected $table = 'disponibilite';

    // Pas de created_at / updated_at dans cette table
    public $timestamps = false;

    // Colonnes autorisées pour les insertions massives
    // - id_dentiste : le dentiste concerné par ce rendez-vous (clé étrangère)
    // - date_debut  : date et heure de début du rendez-vous (ex: 2026-06-13 09:00:00)
    // - date_fin    : date et heure de fin du rendez-vous   (ex: 2026-06-13 10:00:00)
    protected $fillable = [
        'id',
        'id_dentiste',
        'nom',
        'age',
        'tel',
        'date_debut',
        'date_fin'
    ];

    // Convertit automatiquement les colonnes date_debut et date_fin
    // en objets Carbon (une classe PHP qui gère les dates)
    // Permet de faire : $dispo->date_debut->format('H:i') → "09:00"
    // Sans ça, on aurait une simple chaîne de caractères "2026-06-13 09:00:00"
    protected $casts = [
        'date_debut' => 'datetime',
        'date_fin' => 'datetime'
    ];

    // Relation "une disponibilité appartient à un dentiste"
    // BelongsTo = "appartient à"
    // - Dentiste::class   : le modèle parent
    // - 'id_dentiste'     : la colonne clé étrangère dans la table disponibilite
    // - 'id'              : la colonne clé primaire dans la table dentiste
    // Utilisation : $disponibilite->dentiste → l'objet Dentiste concerné
    public function dentiste()
    {
        return $this->belongsTo(Dentiste::class, 'id_dentiste', 'id');
    }
}
