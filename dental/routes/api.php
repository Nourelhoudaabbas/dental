<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Models\Dentiste;
use App\Models\Specialite;
use App\Models\Disponibilite;
use App\Models\Message;
use App\Models\Patient;
use App\Models\User;
use Illuminate\Support\Facades\DB;

// ─── Route par défaut de Laravel Sanctum (authentification) ───
// Retourne l'utilisateur connecté via token API
// Nécessite un en-tête Authorization: Bearer <token>
Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

// ─── Route de test pour vérifier que l'API Laravel répond ───
Route::get('/testdental', function () {
    return response()->json([
        'message' => 'API Laravel dental  OK'
    ]);
});

// ─── GET /api/dentistes ───
// Retourne la liste de tous les dentistes (sans filtre)
Route::get('/dentistes', function () {
    return Dentiste::all();
});

// ─── GET /api/specialites ───
// Retourne toutes les spécialités en JSON
// Utilisé par le frontend pour remplir le <select> des spécialités
// Exemple de retour : [{"id":1,"libelle":"ODF"}, {"id":2,"libelle":"Orthodontie"}, ...]
Route::get('/specialites', function () {
    return Specialite::all();
});

// ─── GET /api/dentistes-par-specialite/{id} ───
// Reçoit un ID de spécialité dans l'URL
// Filtre les dentistes dont la colonne "specialite" correspond à cet ID
// Utilisé par le frontend quand l'utilisateur choisit une spécialité
// Exemple : /api/dentistes-par-specialite/1 → dentistes ODF uniquement
Route::get('/dentistes-par-specialite/{id}', function ($id) {
    return Dentiste::where('specialite', $id)->get();
});

// ─── GET /api/disponibilites/{id_dentiste} ───
// Reçoit un ID de dentiste dans l'URL
// Retourne tous les créneaux déjà réservés de ce dentiste
// Paramètre optionnel ?date=YYYY-MM-DD pour filtrer par jour
//
// Utilisé par le frontend pour :
//   1. Récupérer tous les booked slots du dentiste choisi
//   2. Calculer les créneaux disponibles (ceux qui ne chevauchent PAS ces booked slots)
//
// Principe : disponibilite contient les rendez-vous DÉJÀ PRIS
//            Les créneaux libres sont TOUS les autres
// Exemple : /api/disponibilites/1 → tous les rendez-vous du dentiste 1
//           /api/disponibilites/1?date=2026-06-13 → ceux du 13 juin seulement
Route::get('/disponibilites/{id_dentiste}', function ($id_dentiste) {
    // Lire le paramètre optionnel "date" dans l'URL (ex: ?date=2026-06-13)
    $date = request('date');

    // Commencer par filtrer sur l'ID du dentiste
    $query = Disponibilite::where('id_dentiste', $id_dentiste);

    // Si une date est fournie, ne garder que les réservations de ce jour
    if ($date) {
        // whereDate compare uniquement la partie DATE (pas l'heure)
        $query->whereDate('date_debut', $date);
    }

    // Trier par date/heure croissante (du plus ancien au plus récent)
    return $query->orderBy('date_debut')->get();
});

// ─── POST /api/messages ───
// Reçoit les données du formulaire de contact et les insère dans la table message
// Attend un JSON avec : sender, email_sender, num_sender, id_dentiste, message
Route::post('/messages', function (Request $request) {
    $data = $request->validate([
        'sender' => 'required|string|max:250',
        'email_sender' => 'required|string|max:250',
        'num_sender' => 'required|string|max:20',
        'id_dentiste' => 'required|integer',
        'message' => 'required|string'
    ]);

    $message = Message::create($data);

    return response()->json([
        'success' => true,
        'message' => 'Message envoyé avec succès',
        'data' => $message
    ], 201);
});

// ─── POST /api/prendre-rendezvous ───
// Route publique (pas de token) pour le formulaire de prise de rendez-vous
// Insère dans la table disponibilite : nom, age, tel, id_dentiste, date_debut, date_fin
Route::post('/prendre-rendezvous', function (Request $request) {
    $data = $request->validate([
        'id_dentiste' => 'required|integer',
        'nom' => 'required|string|max:250',
        'age' => 'required|integer|min:0|max:150',
        'tel' => 'required|string|max:20',
        'date' => 'required|date_format:Y-m-d',
        'heure' => 'required|date_format:H:i',
    ]);

    $debut = $data['date'] . ' ' . $data['heure'] . ':00';
    $finTime = date('H:i:s', strtotime($data['heure'] . ' +30 minutes'));
    $fin = $data['date'] . ' ' . $finTime;

    $rdv = Disponibilite::create([
        'id_dentiste' => $data['id_dentiste'],
        'nom' => $data['nom'],
        'age' => $data['age'],
        'tel' => $data['tel'],
        'date_debut' => $debut,
        'date_fin' => $fin,
    ]);

    return response()->json([
        'success' => true,
        'message' => 'Rendez-vous enregistré avec succès',
        'rendezvous' => $rdv
    ], 201);
});

// ─── POST /api/login ───
// Reçoit email et password, vérifie dans la table users
// Si OK → crée un token Sanctum + retourne les infos user + dentiste
// Si pas trouvé → 401 "Ce dentiste n'existe pas"
//
// Le token Sanctum :
//   - Chaine unique générée aléatoirement par Laravel
//   - Liée à ce user.id (donc à ce dentiste via user.id_dentiste)
//   - Valable jusqu'à révocation (déconnexion)
//   - Envoyé dans chaque requête : Authorization: Bearer <token>
//   - Permet au backend de savoir QUEL dentiste fait la requête
//     SANS que l'ID du dentiste apparaisse dans l'URL
Route::post('/login', function (Request $request) {
    $data = $request->validate([
        'email' => 'required|string|max:250',
        'password' => 'required|string|max:250'
    ]);

    // Utiliser le modèle User (qui a le trait HasApiTokens) au lieu de DB::table
    // pour pouvoir appeler $user->createToken()
    $user = User::where('email', $data['email'])->first();

    // Si aucun utilisateur trouvé avec cet email
    if (!$user) {
        return response()->json([
            'success' => false,
            'message' => "Ce dentiste n'existe pas"
        ], 401);
    }

    // Vérifier le mot de passe
    if ($user->password !== $data['password']) {
        return response()->json([
            'success' => false,
            'message' => 'Mot de passe incorrect'
        ], 401);
    }

    // Récupérer les infos complètes du dentiste
    $dentiste = Dentiste::find($user->id_dentiste);

    // Création du token Sanctum :
    //   - $user est une instance du modèle User (qui utilise HasApiTokens)
    //   - createToken() génère une chaine aléatoire et la stocke (hachée) 
    //     dans la table personal_access_tokens
    //   - ->plainTextToken récupère la version en clair à renvoyer au frontend
    //   - Le token est lié à ce user.id → donc au bon dentiste
    $token = $user->createToken('auth-token')->plainTextToken;

    return response()->json([
        'success' => true,
        'message' => 'Connexion réussie',
        'token' => $token,
        'user' => [
            'id' => $user->id,
            'email' => $user->email,
            'id_dentiste' => $user->id_dentiste
        ],
        'dentiste' => $dentiste
    ]);
});

// ─── Routes protégées par token Sanctum ───
// Toutes ces routes nécessitent un header :
//   Authorization: Bearer <token>
// Le token est créé lors du login et stocké dans le localStorage du navigateur
// Le middleware 'auth:sanctum' vérifie le token et injecte $request->user()
//   qui contient l'utilisateur connecté (et donc son id_dentiste)
//
// Pourquoi POST et pas GET ?
//   - L'utilisateur ne veut RIEN dans l'URL bar (pas même un ?param=valeur)
//   - En POST, tout passe par le body ET le header Authorization
//   - L'URL reste propre : /api/mes-messages (sans ?id=1 ni rien)
Route::middleware('auth:sanctum')->group(function () {

    // ─── POST /api/mes-messages ───
    // Retourne tous les messages adressés au dentiste connecté
    // Le dentiste est identifié via $request->user()->id_dentiste
    // Tri du plus récent au plus ancien
    Route::post('/mes-messages', function (Request $request) {
        $id_dentiste = $request->user()->id_dentiste;
        return Message::where('id_dentiste', $id_dentiste)
            ->orderBy('id', 'desc')
            ->get();
    });

    // ─── POST /api/mes-patients ───
    // Retourne tous les patients du dentiste connecté
    // Les patients sont stockés dans la table patient (avec id_dentiste)
    // Un patient = nom, age, maladie, derniere_visite, description, dossier
    Route::post('/mes-patients', function (Request $request) {
        $id_dentiste = $request->user()->id_dentiste;
        return Patient::where('id_dentiste', $id_dentiste)->get();
    });

    // ─── POST /api/mes-rendezvous ───
    // Retourne tous les créneaux réservés (rendez-vous) du dentiste connecté
    // Tri du plus ancien au plus récent
    Route::post('/mes-rendezvous', function (Request $request) {
        $id_dentiste = $request->user()->id_dentiste;
        return Disponibilite::where('id_dentiste', $id_dentiste)
            ->orderBy('date_debut')
            ->get();
    });

    // ─── POST /api/ajouter-patient ───
    // Reçoit les données du formulaire d'ajout patient + fichiers (PDF/images)
    // id_dentiste est pris depuis le token (pas depuis le formulaire)
    // Les fichiers sont stockés dans storage/app/dossier/patient_{id}/ avec leur nom d'origine
    // La colonne dossier stocke juste les noms : "fichier1.pdf,fichier2.jpg"
    Route::post('/ajouter-patient', function (Request $request) {
        $data = $request->validate([
            'nom' => 'required|string|max:250',
            'age' => 'required|integer|min:0|max:150',
            'maladie' => 'nullable|string',
            'derniere_visite' => 'nullable|date',
            'description' => 'nullable|string|max:450',
        ]);

        $insertData = [
            'nom' => $data['nom'],
            'age' => $data['age'],
            'id_dentiste' => $request->user()->id_dentiste,
        ];
        if (!empty($data['maladie'])) $insertData['maladie'] = $data['maladie'];
        if (!empty($data['derniere_visite'])) $insertData['derniere_visite'] = $data['derniere_visite'];
        if (!empty($data['description'])) $insertData['description'] = $data['description'];

        $patient = Patient::create($insertData);

        // Traiter les fichiers uploadés
        $filenames = [];
        if ($request->hasFile('fichiers')) {
            $patientDir = 'dossier/patient_' . $patient->id;
            foreach ($request->file('fichiers') as $file) {
                $originalName = $file->getClientOriginalName();
                $file->storeAs($patientDir, $originalName, 'local');
                $filenames[] = $originalName;
            }
        }

        $patient->dossier = implode(',', $filenames);
        $patient->save();

        return response()->json([
            'success' => true,
            'message' => 'Patient ajouté avec succès',
            'patient' => $patient
        ], 201);
    });

    // ─── GET /api/dossier-file/{patient_id}/{index} ───
    // Télécharge/ouvre un fichier du dossier d'un patient
    // index = position dans la chaîne CSV de la colonne dossier
    Route::get('/dossier-file/{patient_id}/{index}', function ($patient_id, $index) {
        $patient = Patient::findOrFail($patient_id);
        if ($patient->id_dentiste !== request()->user()->id_dentiste) {
            abort(403);
        }
        $filenames = array_filter(explode(',', $patient->dossier ?? ''));
        if (!isset($filenames[$index])) {
            abort(404);
        }
        $filename = $filenames[$index];
        $fullPath = storage_path('app/dossier/patient_' . $patient_id . '/' . $filename);
        if (!file_exists($fullPath)) {
            abort(404);
        }
        $mime = mime_content_type($fullPath) ?: 'application/octet-stream';
        return response()->file($fullPath, [
            'Content-Type' => $mime,
            'Content-Disposition' => 'inline; filename="' . $filename . '"',
        ]);
    });

    // ─── POST /api/ajouter-rendezvous ───
    // Le dentiste connecté peut créer lui-même un rendez-vous (créneau réservé)
    // id_dentiste est pris depuis le token
    Route::post('/ajouter-rendezvous', function (Request $request) {
        $data = $request->validate([
            'date' => 'required|date_format:Y-m-d',
            'heure_debut' => 'required|date_format:H:i',
            'heure_fin' => 'required|date_format:H:i',
            'nom' => 'required|string|max:250',
            'age' => 'required|integer|min:0|max:150',
            'tel' => 'required|string|max:20',
        ]);

        $id_dentiste = $request->user()->id_dentiste;

        $rendezvous = Disponibilite::create([
            'id_dentiste' => $id_dentiste,
            'nom' => $data['nom'],
            'age' => $data['age'],
            'tel' => $data['tel'],
            'date_debut' => $data['date'] . ' ' . $data['heure_debut'] . ':00',
            'date_fin' => $data['date'] . ' ' . $data['heure_fin'] . ':00',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Rendez-vous ajouté avec succès',
            'rendezvous' => $rendezvous
        ], 201);
    });

    // ─── POST /api/patient/{id} ───
    // Retourne un patient spécifique (vérification propriété)
    Route::post('/patient/{id}', function (Request $request, $id) {
        $patient = Patient::with('dentiste')->findOrFail($id);
        if ($patient->id_dentiste !== $request->user()->id_dentiste) {
            abort(403);
        }
        return response()->json($patient);
    });

    // ─── POST /api/rendezvous/{id} ───
    // Retourne un rendez-vous spécifique (vérification propriété)
    Route::post('/rendezvous/{id}', function (Request $request, $id) {
        $rdv = Disponibilite::findOrFail($id);
        if ($rdv->id_dentiste !== $request->user()->id_dentiste) {
            abort(403);
        }
        return response()->json($rdv);
    });

    // ─── POST /api/modifier-patient/{id} ───
    // Modifie les informations d'un patient (sans toucher aux fichiers)
    Route::post('/modifier-patient/{id}', function (Request $request, $id) {
        $patient = Patient::findOrFail($id);
        if ($patient->id_dentiste !== $request->user()->id_dentiste) {
            abort(403);
        }
        $data = $request->validate([
            'nom' => 'required|string|max:250',
            'age' => 'required|integer|min:0|max:150',
            'maladie' => 'nullable|string',
            'derniere_visite' => 'nullable|date',
            'description' => 'nullable|string|max:450',
        ]);
        $patient->nom = $data['nom'];
        $patient->age = $data['age'];
        $patient->maladie = $data['maladie'] ?: null;
        $patient->derniere_visite = $data['derniere_visite'] ?: null;
        $patient->description = $data['description'] ?: null;
        $patient->save();
        return response()->json([
            'success' => true,
            'message' => 'Patient modifié avec succès',
            'patient' => $patient
        ]);
    });

    // ─── POST /api/modifier-rendezvous/{id} ───
    // Modifie un rendez-vous (créneau dans disponibilite)
    Route::post('/modifier-rendezvous/{id}', function (Request $request, $id) {
        $rdv = Disponibilite::findOrFail($id);
        if ($rdv->id_dentiste !== $request->user()->id_dentiste) {
            abort(403);
        }
        $data = $request->validate([
            'nom' => 'required|string|max:250',
            'age' => 'required|integer|min:0|max:150',
            'tel' => 'required|string|max:20',
            'date' => 'required|date_format:Y-m-d',
            'heure_debut' => 'required|date_format:H:i',
            'heure_fin' => 'required|date_format:H:i',
        ]);
        $rdv->nom = $data['nom'];
        $rdv->age = $data['age'];
        $rdv->tel = $data['tel'];
        $rdv->date_debut = $data['date'] . ' ' . $data['heure_debut'] . ':00';
        $rdv->date_fin = $data['date'] . ' ' . $data['heure_fin'] . ':00';
        $rdv->save();
        return response()->json([
            'success' => true,
            'message' => 'Rendez-vous modifié avec succès',
            'rendezvous' => $rdv
        ]);
    });
});
