<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateDossierFilesTable extends Migration
{
    public function up()
    {
        Schema::create('dossier_files', function (Blueprint $table) {
            $table->id();
            $table->integer('patient_id');
            $table->string('filename', 250);
            $table->string('path', 500);
            $table->string('mime_type', 100)->nullable();
            $table->integer('size')->nullable();
            $table->foreign('patient_id')->references('id')->on('patient')->onDelete('cascade');
        });
    }

    public function down()
    {
        Schema::dropIfExists('dossier_files');
    }
}
