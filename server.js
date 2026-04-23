/* ============================================================
   server.js — Serveur Express pour visualiser les opérations
               Mongoose dans le navigateur
   ============================================================ */

require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');

/* Import de toutes les fonctions Mongoose depuis myApp.js */
const {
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
} = require('./myApp');

const app = express();
const PORT = 3000;

/* ─────────────────────────────────────────────────────────────
   HELPER — renvoie une page HTML simple avec les résultats
   ───────────────────────────────────────────────────────────── */
const html = (title, content) => `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <title>${title}</title>
  <style>
    body { font-family: sans-serif; max-width: 900px; margin: 40px auto; padding: 0 20px; background: #f5f5f5; }
    h1   { color: #2d6a4f; }
    h2   { color: #40916c; border-bottom: 2px solid #95d5b2; padding-bottom: 6px; }
    pre  { background: #fff; border: 1px solid #ddd; border-radius: 6px; padding: 16px; overflow-x: auto; }
    nav  { background: #2d6a4f; padding: 12px 20px; border-radius: 8px; margin-bottom: 30px; }
    nav a{ color: #fff; margin-right: 16px; text-decoration: none; font-weight: bold; }
    nav a:hover { text-decoration: underline; }
    .badge { display:inline-block; background:#95d5b2; color:#1b4332; border-radius:4px; padding:2px 8px; font-size:0.85em; }
  </style>
</head>
<body>
  <nav>
    <a href="/">Accueil</a>
    <a href="/create-one">Créer 1</a>
    <a href="/create-many">Créer plusieurs</a>
    <a href="/find-by-name">Chercher par nom</a>
    <a href="/find-by-food">Chercher par aliment</a>
    <a href="/query-chain">Requête chaînée</a>
  </nav>
  <h1>${title}</h1>
  ${content}
</body>
</html>`;

/* ─────────────────────────────────────────────────────────────
   ROUTE — page d'accueil avec toutes les routes disponibles
   ───────────────────────────────────────────────────────────── */
app.get('/', (req, res) => {
  res.send(html('Projet Mongoose', `
    <h2>Toutes les opérations disponibles</h2>
    <ul>
      <li><a href="/create-one">POST simulé — Créer et sauvegarder 1 personne</a></li>
      <li><a href="/create-many">POST simulé — Créer plusieurs personnes</a></li>
      <li><a href="/find-by-name">GET — Trouver toutes les personnes par nom</a></li>
      <li><a href="/find-by-food">GET — Trouver une personne par aliment préféré</a></li>
      <li><a href="/query-chain">GET — Requête chaînée (burritos, triés, limités, sans âge)</a></li>
    </ul>
  `));
});

/* ─────────────────────────────────────────────────────────────
   ROUTE — créer et sauvegarder 1 personne
   ───────────────────────────────────────────────────────────── */
app.get('/create-one', (req, res) => {
  createAndSavePerson((err, data) => {
    if (err) return res.send(html('Erreur', `<pre>${err}</pre>`));
    res.send(html('Personne créée', `
      <h2>Document sauvegardé <span class="badge">save()</span></h2>
      <pre>${JSON.stringify(data, null, 2)}</pre>
    `));
  });
});

/* ─────────────────────────────────────────────────────────────
   ROUTE — créer plusieurs personnes
   ───────────────────────────────────────────────────────────── */
app.get('/create-many', (req, res) => {
  const people = [
    { name: 'Bob',     age: 35, favoriteFoods: ['tacos', 'burgers'] },
    { name: 'Mary',    age: 22, favoriteFoods: ['salad', 'pasta']   },
    { name: 'Charlie', age: 25, favoriteFoods: ['burritos', 'pizza'] },
    { name: 'Diana',   age: 27, favoriteFoods: ['burritos', 'sushi'] },
  ];
  createManyPeople(people, (err, data) => {
    if (err) return res.send(html('Erreur', `<pre>${err}</pre>`));
    res.send(html('Plusieurs personnes créées', `
      <h2>${data.length} documents créés <span class="badge">Model.create()</span></h2>
      <pre>${JSON.stringify(data, null, 2)}</pre>
    `));
  });
});

/* ─────────────────────────────────────────────────────────────
   ROUTE — trouver toutes les personnes par nom
   ───────────────────────────────────────────────────────────── */
app.get('/find-by-name', (req, res) => {
  /* Paramètre optionnel ?name=Alice — par défaut "Alice" */
  const name = req.query.name || 'Alice';
  findPeopleByName(name, (err, data) => {
    if (err) return res.send(html('Erreur', `<pre>${err}</pre>`));
    res.send(html(`Personnes nommées "${name}"`, `
      <h2>${data.length} résultat(s) <span class="badge">Model.find()</span></h2>
      <p>Changez le nom : <a href="?name=Mary">Mary</a> | <a href="?name=Bob">Bob</a> | <a href="?name=Alice">Alice</a></p>
      <pre>${JSON.stringify(data, null, 2)}</pre>
    `));
  });
});

/* ─────────────────────────────────────────────────────────────
   ROUTE — trouver une personne par aliment préféré
   ───────────────────────────────────────────────────────────── */
app.get('/find-by-food', (req, res) => {
  /* Paramètre optionnel ?food=pizza — par défaut "pizza" */
  const food = req.query.food || 'pizza';
  findOneByFood(food, (err, data) => {
    if (err) return res.send(html('Erreur', `<pre>${err}</pre>`));
    res.send(html(`Personne qui aime "${food}"`, `
      <h2>Premier résultat <span class="badge">Model.findOne()</span></h2>
      <p>Changez l'aliment : <a href="?food=pizza">pizza</a> | <a href="?food=burritos">burritos</a> | <a href="?food=sushi">sushi</a></p>
      <pre>${JSON.stringify(data, null, 2)}</pre>
    `));
  });
});

/* ─────────────────────────────────────────────────────────────
   ROUTE — requête chaînée (burritos, triés, 2 max, sans âge)
   ───────────────────────────────────────────────────────────── */
app.get('/query-chain', (req, res) => {
  queryChain((err, data) => {
    if (err) return res.send(html('Erreur', `<pre>${err}</pre>`));
    res.send(html('Requête chaînée', `
      <h2>Résultats <span class="badge">.find().sort().limit().select().exec()</span></h2>
      <p>Personnes qui aiment les burritos — triées par nom — max 2 — sans le champ âge</p>
      <pre>${JSON.stringify(data, null, 2)}</pre>
    `));
  });
});

/* ─────────────────────────────────────────────────────────────
   DÉMARRAGE DU SERVEUR
   ───────────────────────────────────────────────────────────── */
app.listen(PORT, () => {
  console.log(`Serveur démarré → http://localhost:${PORT}`);
});
