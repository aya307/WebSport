
const express = require('express');//Framework minimaliste pour Node.js, utilisé pour créer des applications web et des API.
const mongoose = require('mongoose');//bibliotheque pour bosser avec mongodb
const bcrypt = require('bcryptjs');// pour le hachage des mots de passe, afin de les stocker de manière sécurisée dans la base de données.
const cors = require('cors');//Middleware pour permettre les requêtes cross-origin, nécessaire lorsque le front-end et le back-end sont sur des domaines différents.

const app = express();//Framework minimaliste pour Node.js, utilisé pour créer des applications web et des API.
app.use(cors());//Middleware pour permettre les requêtes cross-origin, nécessaire lorsque le front-end et le back-end sont sur des domaines différents.
app.use(express.json());//Middleware pour parser le corps des requêtes en JSON, ce qui permet de traiter les données envoyées par le client dans les routes d'authentification.

// Connexion MongoDB Atlas
// Remplace <username>, <password> et <dbname> par tes vraies informations
const MONGODB_URI = "mongodb+srv://znatniaya1234_db_user:GunF029axfPimc25@cluster.mrdahp3.mongodb.net/partielcms?retryWrites=true&w=majority";
mongoose.connect(MONGODB_URI)
  .then(() => console.log('MongoDB connecté'))//Si la connexion est réussie, un message de confirmation est affiché dans la console.
  .catch((err) => console.error('Erreur MongoDB:', err));//Si la connexion échoue, une erreur est affichée dans la console, ce qui permet de diagnostiquer les problèmes de connexion à la base de données.

// Schéma utilisateur
const userSchema = new mongoose.Schema({//Définit un schéma Mongoose pour les utilisateurs, qui spécifie la structure des documents dans la collection "users" de MongoDB. Le schéma inclut les champs "name", "email" et "password", avec des contraintes de validation pour s'assurer que les données sont correctement formatées et uniques.
  name: { type: String },//Le champ "name" est de type String et n'est pas requis, ce qui signifie que les utilisateurs peuvent s'inscrire sans fournir un nom.
  email: { type: String, required: true, unique: true },//Le champ "email" est de type String, est requis et doit être unique, ce qui garantit que chaque utilisateur a une adresse e-mail distincte.
  password: { type: String, required: true }//Le champ "password" est de type String et est requis, ce qui signifie que les utilisateurs doivent fournir un mot de passe pour s'inscrire.
});
const User = mongoose.model('User', userSchema);//Crée un modèle Mongoose à partir du schéma défini, ce qui permet d'interagir avec la collection "users" dans MongoDB en utilisant des méthodes fournies par Mongoose pour créer, lire, mettre à jour et supprimer des documents.

// Route d'inscription
app.post('/api/auth/register', async (req, res) => {//Définit une route POST pour l'inscription des utilisateurs à l'URL "/api/auth/register". Cette route reçoit les données d'inscription du client, vérifie leur validité, crée un nouvel utilisateur dans la base de données et retourne une réponse indiquant le succès ou l'échec de l'opération.
  const { name, email, password } = req.body;//Récupère les champs "name", "email" et "password" du corps de la requête, qui sont envoyés par le client lors de l'inscription. Ces données sont utilisées pour créer un nouvel utilisateur dans la base de données.
  if (!name || !email || !password) {//Vérifie que tous les champs requis sont présents. Si l
    return res.status(400).json({ success: false, message: 'Champs requis manquants' });//Si l'un des champs est manquant, une réponse avec un statut 400 (Bad Request) est renvoyée au client, indiquant que les champs requis sont manquants.
  }
  let user = await User.findOne({ email });//Recherche dans la base de données un utilisateur existant avec l'adresse e-mail fournie. Si un utilisateur est trouvé, cela signifie que l'adresse e-mail est déjà utilisée par un autre compte.
  if (user) {//Si un utilisateur avec l'adresse e-mail existe déjà, une réponse avec un statut 409 (Conflict) est renvoyée au client, indiquant que l'adresse e-mail est déjà utilisée.
    return res.status(409).json({ success: false, message: 'Email déjà utilisé' });//Le statut 409 est utilisé pour indiquer un conflit, ce qui est approprié dans ce cas où l'adresse e-mail est déjà associée à un compte existant.
  }
  const hashed = await bcrypt.hash(password, 10);//Hache le mot de passe fourni par l'utilisateur en utilisant bcrypt avec un coût de 10. Le hachage des mots de passe est une pratique de sécurité essentielle pour protéger les informations d'identification des utilisateurs dans la base de données.
  user = new User({ name, email, password: hashed });//Crée une nouvelle instance du modèle User avec les données fournies par le client, en utilisant le mot de passe haché. Cette instance représente un nouvel utilisateur qui sera enregistré dans la base de données.
  await user.save();//Enregistre le nouvel utilisateur dans la base de données MongoDB. Cette opération est asynchrone et retourne une promesse, ce qui permet de gérer les succès et les erreurs lors de l'enregistrement du nouvel utilisateur.
  // Simuler un token (à remplacer par JWT en prod)
  const token = 'fake-token';//Simule la génération d'un token d'authentification. Dans une application de production, il serait préférable d'utiliser JSON Web Tokens (JWT) pour générer des tokens sécurisés et signés, qui peuvent être utilisés pour authentifier les utilisateurs lors de leurs interactions avec l'API.
  res.json({ success: true, message: 'Compte créé', token, user });//Retourne une réponse JSON au client indiquant que le compte a été créé avec succès, en incluant un message de confirmation, un token d'authentification simulé et les informations de l'utilisateur nouvellement créé. Cette réponse permet au client de savoir que l'inscription a réussi et de recevoir les données nécessaires pour les interactions futures avec l'API.
});

// Route de connexion
app.post('/api/auth/login', async (req, res) => {//Définit une route POST pour la connexion des utilisateurs à l'URL "/api/auth/login". Cette route reçoit les données de connexion du client, vérifie leur validité, authentifie l'utilisateur en comparant le mot de passe fourni avec le mot de passe haché stocké dans la base de données, et retourne une réponse indiquant le succès ou l'échec de l'opération.
  const { email, password } = req.body;//Récupère les champs "email" et "password" du corps de la requête, qui sont envoyés par le client lors de la connexion. Ces données sont utilisées pour authentifier l'utilisateur en vérifiant que l'adresse e-mail existe dans la base de données et que le mot de passe fourni correspond au mot de passe haché stocké pour cet utilisateur.
  if (!email || !password) {//Vérifie que les champs requis sont présents. Si l'un des champs est manquant, une réponse avec un statut 400 (Bad Request) est renvoyée au client, indiquant que les champs requis sont manquants.
    return res.status(400).json({ success: false, message: 'Champs requis manquants' });///Si l'un des champs est manquant, une réponse avec un statut 400 (Bad Request) est renvoyée au client, indiquant que les champs requis sont manquants. Le statut 400 est utilisé pour indiquer une mauvaise requête, ce qui est approprié dans ce cas où les données nécessaires pour la connexion ne sont pas fournies.
  }
  const user = await User.findOne({ email });//Recherche dans la base de données un utilisateur avec l'adresse e-mail fournie. Si aucun utilisateur n'est trouvé, cela signifie que l'adresse e-mail n'est pas associée à un compte existant, et une réponse avec un statut 401 (Unauthorized) est renvoyée au client, indiquant que l'utilisateur n'est pas trouvé.
  if (!user) {//Si aucun utilisateur n'est trouvé avec l'adresse e-mail fournie, une réponse avec un statut 401 (Unauthorized) est renvoyée au client, indiquant que l'utilisateur n'est pas trouvé. Le statut 401 est utilisé pour indiquer que l'authentification a échoué, ce qui est approprié dans ce cas où l'adresse e-mail ne correspond à aucun compte existant.
    return res.status(401).json({ success: false, message: 'Utilisateur non trouvé' });//Si aucun utilisateur n'est trouvé avec l'adresse e-mail fournie, une réponse avec un statut 401 (Unauthorized) est renvoyée au client, indiquant que l'utilisateur n'est pas trouvé. Le statut 401 est utilisé pour indiquer que l'authentification a échoué, ce qui est approprié dans ce cas où l'adresse e-mail ne correspond à aucun compte existant.
  }
  const valid = await bcrypt.compare(password, user.password);//Compare le mot de passe fourni par le client avec le mot de passe haché stocké dans la base de données pour l'utilisateur correspondant à l'adresse e-mail. Si les mots de passe ne correspondent pas, une réponse avec un statut 401 (Unauthorized) est renvoyée au client, indiquant que le mot de passe est incorrect.
  if (!valid) {//Si les mots de passe ne correspondent pas, une réponse avec un statut 401 (Unauthorized) est renvoyée au client, indiquant que le mot de passe est incorrect. Le statut 401 est utilisé pour indiquer que l'authentification a échoué, ce qui est approprié dans ce cas où le mot de passe fourni ne correspond pas au mot de passe haché stocké pour l'utilisateur.
    return res.status(401).json({ success: false, message: 'Mot de passe incorrect' });//Si les mots de passe ne correspondent pas, une réponse avec un statut 401 (Unauthorized) est renvoyée au client, indiquant que le mot de passe est incorrect. Le statut 401 est utilisé pour indiquer que l'authentification a échoué, ce qui est approprié dans ce cas où le mot de passe fourni ne correspond pas au mot de passe haché stocké pour l'utilisateur.
  }
  // Simuler un token (à remplacer par JWT en prod)
  const token = 'fake-token';//Simule la génération d'un token d'authentification. Dans une application de production, il serait préférable d'utiliser JSON Web Tokens (JWT) pour générer des tokens sécurisés et signés, qui peuvent être utilisés pour authentifier les utilisateurs lors de leurs interactions avec l'API.
  res.json({ success: true, message: 'Connexion réussie', token, user });//Retourne une réponse JSON au client indiquant que la connexion a réussi, en incluant un message de confirmation, un token d'authentification simulé et les informations de l'utilisateur connecté. Cette réponse permet au client de savoir que la connexion a réussi et de recevoir les données nécessaires pour les interactions futures avec l'API.
});

// Route de vérification de connexion (simulée)
app.get('/api/auth/check', (req, res) => {
  // Ici, on simule toujours une connexion valide si un token est présent
  const auth = req.headers['authorization'];//Récupère le token d'authentification à partir des en-têtes de la requête. Dans une application de production, il serait nécessaire de vérifier que le token est valide et de le décoder pour extraire les informations de l'utilisateur, plutôt que de simplement vérifier sa présence.
  if (auth && auth.startsWith('Bearer ')) {//Vérifie que le token d'authentification est présent et qu'il commence par "Bearer ", ce qui est une convention courante pour les tokens d'authentification. Si le token est présent et correctement formaté, une réponse indiquant que le token est valide est renvoyée au client.
    return res.json({ success: true, message: 'Token valide' });//Si le token d'authentification est présent et correctement formaté, une réponse JSON est renvoyée au client indiquant que le token est valide. Cette réponse permet au client de savoir que la vérification du token a réussi, même si dans cette implémentation simulée, le token n'est pas réellement vérifié pour sa validité ou son contenu.
  }
  res.status(401).json({ success: false, message: 'Token manquant ou invalide' });//Si le token d'authentification est manquant ou ne commence pas par "Bearer ", une
});

const PORT = process.env.PORT || 5000;//Définit le port sur lequel le serveur écoute les requêtes. Il utilise la variable d'environnement PORT si elle est définie, sinon il utilise le port 5000 par défaut. Cela permet de configurer facilement le port en fonction de l'environnement de déploiement, tout en fournissant une valeur par défaut pour les environnements de développement.
app.listen(PORT, () => console.log('Serveur minimal démarré sur le port', PORT));//Démarre le serveur Express et écoute les requêtes entrantes sur le port spécifié. Lorsque le serveur démarre avec succès, un message de confirmation est affiché dans la console, indiquant que le serveur est opérationnel et prêt à recevoir des requêtes.