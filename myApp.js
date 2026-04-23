/* ============================================================
   myApp.js — Manipulation de base de données avec Mongoose
   ============================================================ */

/* Chargement des variables d'environnement depuis .env */
require('dotenv').config();

const mongoose = require('mongoose');

/* ─────────────────────────────────────────────────────────────
   1. CONNEXION À MONGODB ATLAS
   ───────────────────────────────────────────────────────────── */
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

/* ─────────────────────────────────────────────────────────────
   2. DÉFINITION DU SCHÉMA ET DU MODÈLE Person
   ───────────────────────────────────────────────────────────── */
const personSchema = new mongoose.Schema({
  /* Le nom est obligatoire */
  name: { type: String, required: true },
  /* L'âge est un nombre optionnel */
  age: Number,
  /* Liste des aliments préférés — tableau de chaînes */
  favoriteFoods: [String],
});

/* Création du modèle à partir du schéma */
const Person = mongoose.model('Person', personSchema);

/* ─────────────────────────────────────────────────────────────
   3. CRÉER ET SAUVEGARDER UN SEUL ENREGISTREMENT
   ───────────────────────────────────────────────────────────── */
const createAndSavePerson = (done) => {
  /* Instanciation d'un nouveau document Person */
  const person = new Person({
    name: 'Alice',
    age: 28,
    favoriteFoods: ['pizza', 'sushi'],
  });

  /* Sauvegarde du document dans la base de données */
  person.save(function (err, data) {
    if (err) return done(err);
    done(null, data);
  });
};

/* ─────────────────────────────────────────────────────────────
   4. CRÉER PLUSIEURS ENREGISTREMENTS AVEC Model.create()
   ───────────────────────────────────────────────────────────── */
const arrayOfPeople = [
  { name: 'Bob', age: 35, favoriteFoods: ['tacos', 'burgers'] },
  { name: 'Mary', age: 22, favoriteFoods: ['salad', 'pasta'] },
  { name: 'Mary', age: 30, favoriteFoods: ['burritos', 'tacos'] },
  { name: 'Charlie', age: 25, favoriteFoods: ['burritos', 'pizza'] },
  { name: 'Diana', age: 27, favoriteFoods: ['burritos', 'sushi'] },
];

const createManyPeople = (arrayOfPeople, done) => {
  /* Insertion en masse de tous les documents en une seule opération */
  Person.create(arrayOfPeople, function (err, people) {
    if (err) return done(err);
    done(null, people);
  });
};

/* ─────────────────────────────────────────────────────────────
   5. RECHERCHER TOUTES LES PERSONNES PAR NOM — Model.find()
   ───────────────────────────────────────────────────────────── */
const findPeopleByName = (personName, done) => {
  /* find() renvoie un tableau de tous les documents correspondants */
  Person.find({ name: personName }, function (err, people) {
    if (err) return done(err);
    done(null, people);
  });
};

/* ─────────────────────────────────────────────────────────────
   6. TROUVER UNE SEULE PERSONNE PAR ALIMENT — Model.findOne()
   ───────────────────────────────────────────────────────────── */
const findOneByFood = (food, done) => {
  /* findOne() renvoie le premier document correspondant trouvé */
  Person.findOne({ favoriteFoods: food }, function (err, person) {
    if (err) return done(err);
    done(null, person);
  });
};

/* ─────────────────────────────────────────────────────────────
   7. TROUVER UNE PERSONNE PAR _id — Model.findById()
   ───────────────────────────────────────────────────────────── */
const findPersonById = (personId, done) => {
  /* findById() utilise l'identifiant unique MongoDB */
  Person.findById(personId, function (err, person) {
    if (err) return done(err);
    done(null, person);
  });
};

/* ─────────────────────────────────────────────────────────────
   8. METTRE À JOUR : FIND → EDIT → SAVE
   ───────────────────────────────────────────────────────────── */
const findEditThenSave = (personId, done) => {
  /* Étape 1 : récupérer la personne par son _id */
  Person.findById(personId, function (err, person) {
    if (err) return done(err);

    /* Étape 2 : ajouter "hamburger" aux aliments préférés */
    person.favoriteFoods.push('hamburger');

    /* Étape 3 : sauvegarder le document modifié */
    person.save(function (err, updatedPerson) {
      if (err) return done(err);
      done(null, updatedPerson);
    });
  });
};

/* ─────────────────────────────────────────────────────────────
   9. MISE À JOUR DIRECTE — Model.findOneAndUpdate()
   ───────────────────────────────────────────────────────────── */
const findAndUpdate = (personName, done) => {
  /* { new: true } garantit que le document retourné est la version mise à jour */
  Person.findOneAndUpdate(
    { name: personName },       /* filtre */
    { age: 20 },                /* mise à jour */
    { new: true },              /* options : retourner le document mis à jour */
    function (err, updatedDoc) {
      if (err) return done(err);
      done(null, updatedDoc);
    }
  );
};

/* ─────────────────────────────────────────────────────────────
   10. SUPPRIMER UN DOCUMENT — Model.findByIdAndRemove()
   ───────────────────────────────────────────────────────────── */
const removeById = (personId, done) => {
  /* Suppression d'une personne identifiée par son _id */
  Person.findByIdAndRemove(personId, function (err, removedDoc) {
    if (err) return done(err);
    done(null, removedDoc);
  });
};

/* ─────────────────────────────────────────────────────────────
   11. SUPPRIMER PLUSIEURS DOCUMENTS — Model.remove()
   ───────────────────────────────────────────────────────────── */
const removeManyPeople = (done) => {
  /* Suppression de tous les documents dont le nom est "Mary" */
  Person.remove({ name: 'Mary' }, function (err, result) {
    if (err) return done(err);
    /* result contient { acknowledged, deletedCount } — pas les documents supprimés */
    done(null, result);
  });
};

/* ─────────────────────────────────────────────────────────────
   12. CHAÎNER LES HELPERS DE REQUÊTE — find + sort + limit + select
   ───────────────────────────────────────────────────────────── */
const queryChain = (done) => {
  Person
    .find({ favoriteFoods: 'burritos' })  /* filtre : aime les burritos */
    .sort({ name: 1 })                    /* tri alphabétique par nom (ascendant) */
    .limit(2)                             /* maximum 2 résultats */
    .select('-age')                       /* exclusion du champ age */
    .exec(function (err, data) {          /* exécution de la requête */
      if (err) return done(err);
      done(null, data);
    });
};

/* ─────────────────────────────────────────────────────────────
   DÉMONSTRATION — exécution séquentielle de toutes les opérations
   ───────────────────────────────────────────────────────────── */
const run = async () => {
  /* Attendre que la connexion soit établie */
  await mongoose.connection.once('open', () => {});

  console.log('\n=== Connexion MongoDB établie ===\n');

  /* --- 3. Créer et sauvegarder une personne --- */
  createAndSavePerson((err, person) => {
    if (err) return console.error('createAndSavePerson:', err);
    console.log('Personne créée :', person);

    /* --- 4. Créer plusieurs personnes --- */
    createManyPeople(arrayOfPeople, (err, people) => {
      if (err) return console.error('createManyPeople:', err);
      console.log('\nPersonnes créées en masse :', people.length, 'documents');

      /* --- 5. Rechercher par nom --- */
      findPeopleByName('Mary', (err, maries) => {
        if (err) return console.error('findPeopleByName:', err);
        console.log('\nPersonnes nommées Mary :', maries);

        /* --- 6. Rechercher par aliment préféré --- */
        findOneByFood('pizza', (err, p) => {
          if (err) return console.error('findOneByFood:', err);
          console.log('\nPersonne qui aime la pizza :', p);

          /* --- 7. Rechercher par _id --- */
          findPersonById(person._id, (err, found) => {
            if (err) return console.error('findPersonById:', err);
            console.log('\nPersonne trouvée par ID :', found);

            /* --- 8. Find → Edit → Save --- */
            findEditThenSave(person._id, (err, updated) => {
              if (err) return console.error('findEditThenSave:', err);
              console.log('\nAliments préférés après mise à jour :', updated.favoriteFoods);

              /* --- 9. findOneAndUpdate --- */
              findAndUpdate('Alice', (err, doc) => {
                if (err) return console.error('findAndUpdate:', err);
                console.log('\nÂge mis à jour pour Alice :', doc);

                /* --- 10. Supprimer par ID --- */
                removeById(person._id, (err, removed) => {
                  if (err) return console.error('removeById:', err);
                  console.log('\nDocument supprimé :', removed);

                  /* --- 11. Supprimer tous les "Mary" --- */
                  removeManyPeople((err, result) => {
                    if (err) return console.error('removeManyPeople:', err);
                    console.log('\nRésultat suppression Mary :', result);

                    /* --- 12. Chaîne de requête --- */
                    queryChain((err, data) => {
                      if (err) return console.error('queryChain:', err);
                      console.log('\nPersonnes qui aiment les burritos (triées, max 2, sans âge) :', data);

                      /* Fermeture propre de la connexion */
                      mongoose.connection.close();
                      console.log('\n=== Connexion fermée ===');
                    });
                  });
                });
              });
            });
          });
        });
      });
    });
  });
};

/* Lancement uniquement si le fichier est exécuté directement (pas importé) */
if (require.main === module) {
  run().catch(console.error);
}

/* Export des fonctions pour les tests externes (freeCodeCamp, etc.) */
module.exports = {
  PersonModel: Person,
  createAndSavePerson,
  createManyPeople,
  findPeopleByName,
  findOneByFood,
  findPersonById,
  findEditThenSave,
  findAndUpdate,
  removeById,
  removeManyPeople,
  queryChain,
};
