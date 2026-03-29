// auth-check.js - Gestion de l'authentification pour Petinder

// Fonction pour afficher un message/
function showMessage(elementId, text, type) {
    const messageDiv = document.getElementById(elementId); // Récupère l'élément du message par son ID
    if (messageDiv) { // Si l'élément existe
        messageDiv.textContent = text; // Définit le texte du message
        messageDiv.className = `message ${type}`; // Définit la classe CSS selon le type (success, error...)
        messageDiv.style.display = 'block'; // Affiche le message
        // Masquer après 8 secondes
        setTimeout(() => {
            messageDiv.style.display = 'none'; // Cache le message après 8 secondes
        }, 8000);
    }
}

// Fonction pour valider l'email
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // Regex pour valider l'email
    return emailRegex.test(email); // Retourne true si l'email est valide
}

// Fonction pour valider le mot de passe
function validatePassword(password) {
    return password.length >= 6; // Mot de passe valide si au moins 6 caractères
}

// Fonction pour vérifier si l'utilisateur est déjà connecté
function checkIfLoggedIn(redirectUrl  = 'accueilconnected.html') {
    const token = localStorage.getItem('auth_token'); // Récupère le token d'authentification
    if (!token) return false; // Si pas de token, l'utilisateur n'est pas connecté
    // Vérifie le token auprès du backend
    return fetch('http://localhost:5000/api/auth/check', {
        headers: { 'Authorization': `Bearer ${token}` } // Ajoute le token dans l'en-tête
    })
    .then(response => {
        if (response.ok) { // Si le token est valide
            if (redirectUrl && !window.location.href.includes(redirectUrl)) {
                window.location.href = redirectUrl; // Redirige si besoin
            }
            return true;
        } else {
            // Si le token n'est pas valide, on le supprime
            localStorage.removeItem('auth_token');
            localStorage.removeItem('user_email');
            localStorage.removeItem('user_name');
            localStorage.removeItem('user_id');
            return false;
        }
    })
    .catch(() => {
        localStorage.removeItem('auth_token'); // En cas d'erreur, supprime le token
        return false;
    });
}


// Fonction de connexion (pour seconnecter.html)
function handleLogin(event, emailId = 'email', passwordId = 'password', messageId = 'loginMessage') {
    event.preventDefault(); // Empêche le rechargement du formulaire
    
    const email = document.getElementById(emailId).value.trim(); // Récupère l'email saisi
    const password = document.getElementById(passwordId).value; // Récupère le mot de passe saisi
    
    if (!email || !password) { // Vérifie que les champs sont remplis
        showMessage(messageId, 'Veuillez remplir tous les champs', 'error');
        return false;
    }
    
    if (!validateEmail(email)) { // Vérifie la validité de l'email
        showMessage(messageId, 'Veuillez entrer une adresse email valide', 'error');
        return false;
    }

    if (!validatePassword(password)) { // Vérifie la validité du mot de passe
        showMessage(messageId, 'Le mot de passe doit contenir au moins 6 caractères', 'error');
        return false;
    }


    
    
    const submitBtn = event.target.querySelector('button[type="submit"]'); // Récupère le bouton de soumission
    const originalText = submitBtn.textContent; // Sauvegarde le texte original du bouton
    submitBtn.textContent = 'Connexion en cours...'; // Change le texte du bouton
    submitBtn.disabled = true; // Désactive le bouton
    
    // Envoie la requête de connexion au backend
    fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
            email: email,
            password: password
        })
    })
    .then(response => response.json()) // Parse la réponse JSON
    .then(data => {
        if (data.success) { // Si la connexion est réussie
            showMessage(messageId, 'Connexion réussie ! Redirection...', 'success');
            // Sauvegarder dans localStorage
            localStorage.setItem('auth_token', data.token); // Stocke le token
            localStorage.setItem('user_email', data.user.email); // Stocke l'email
            localStorage.setItem('user_name', data.user.name); // Stocke le nom
            localStorage.setItem('user_id', data.user._id); // Stocke l'id utilisateur
            // Rediriger après 2 secondes
            setTimeout(() => {
                window.location.href = 'accueilconnected.html'; // Redirige vers la page d'accueil connectée
            }, 2000);
        } else {
            showMessage(messageId, data.message || 'Email ou mot de passe incorrect', 'error'); // Affiche l'erreur
            submitBtn.textContent = originalText; // Restaure le texte du bouton
            submitBtn.disabled = false; // Réactive le bouton
        }
    })
    .catch(error => {
        console.error('Erreur:', error); // Affiche l'erreur dans la console
        showMessage(messageId, 'Erreur de connexion au serveur', 'error'); // Affiche un message d'erreur
        submitBtn.textContent = originalText; // Restaure le texte du bouton
        submitBtn.disabled = false; // Réactive le bouton
    });
    
    return false; // Empêche le rechargement de la page
}

// Fonction d'inscription (pour creercompta.html)
function handleRegister(event, nameId = 'fullName', emailId = 'registerEmail', passwordId = 'registerPassword', confirmId = 'confirmPassword', termsId = 'acceptTerms', messageId = 'registerMessage') {
    event.preventDefault(); // Empêche le rechargement du formulaire
    
    const name = document.getElementById(nameId).value.trim(); // Récupère le nom saisi
    const email = document.getElementById(emailId).value.trim(); // Récupère l'email saisi
    const password = document.getElementById(passwordId).value; // Récupère le mot de passe saisi
    const confirmPassword = document.getElementById(confirmId).value; // Récupère la confirmation du mot de passe
    const acceptTerms = document.getElementById(termsId).checked; // Vérifie si les CGU sont acceptées
    // Validation
    if (!name || !email || !password || !confirmPassword) { // Vérifie que tous les champs sont remplis
        showMessage(messageId, 'Veuillez remplir tous les champs', 'error');
        return false;
    }
    if (!validateEmail(email)) { // Vérifie la validité de l'email
        showMessage(messageId, 'Veuillez entrer une adresse email valide', 'error');
        return false;
    }
    if (!validatePassword(password)) { // Vérifie la longueur du mot de passe
        showMessage(messageId, 'Le mot de passe doit contenir au moins 6 caractères', 'error');
        return false;
    }
    if (password !== confirmPassword) { // Vérifie la correspondance des mots de passe
        showMessage(messageId, 'Les mots de passe ne correspondent pas', 'error');
        return false;
    }
    if (!acceptTerms) { // Vérifie l'acceptation des CGU
        showMessage(messageId, 'Veuillez accepter les conditions générales', 'error');
        return false;
    }
    // Désactiver le bouton
    const submitBtn = event.target.querySelector('button[type="submit"]'); // Récupère le bouton de soumission
    const originalText = submitBtn.textContent; // Sauvegarde le texte original
    submitBtn.textContent = 'Création en cours...'; // Change le texte du bouton
    submitBtn.disabled = true; // Désactive le bouton
    // Envoyer au backend
    fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
            name: name,
            email: email,
            password: password
        })
    })
    .then(response => response.json()) // Parse la réponse JSON
    .then(data => {
        console.log('Réponse backend:', data); // Affiche la réponse dans la console
        
        if (data.success) { // Si l'inscription a réussi
            showMessage(messageId, 'Compte créé avec succès ! Vous pouvez maintenant vous connecter.', 'success');
            // Rediriger après 2 secondes vers la page de connexion
            setTimeout(() => {
                window.location.href = 'seconnecter.html'; // Redirige vers la page de connexion
            }, 2000);
        } else {
            showMessage(messageId, data.message || 'Erreur lors de la création du compte', 'error'); // Affiche l'erreur
            submitBtn.textContent = originalText; // Restaure le texte du bouton
            submitBtn.disabled = false; // Réactive le bouton
        }
    })
    .catch(error => {
        console.error('Erreur:', error); // Affiche l'erreur dans la console
        showMessage(messageId, 'Erreur de connexion au serveur. Vérifiez que le backend est démarré.', 'error'); // Affiche un message d'erreur
        submitBtn.textContent = originalText; // Restaure le texte du bouton
        submitBtn.disabled = false; // Réactive le bouton
    });
    
    return false; // Empêche le rechargement de la page
}

// Fonction pour initialiser les formulaires sur la page
function initAuthForms() {
    // Formulaire de connexion
    const loginForm = document.getElementById('loginForm'); // Récupère le formulaire de connexion
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            handleLogin(e); // Ajoute l'écouteur pour la connexion
        });
    }
    // Formulaire d'inscription
    const registerForm = document.getElementById('registerForm'); // Récupère le formulaire d'inscription
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            handleRegister(e); // Ajoute l'écouteur pour l'inscription
        });
    }
    // Bouton de déconnexion supprimé
}

// Initialiser quand le DOM est chargé
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
        initAuthForms(); // Initialise les formulaires quand le DOM est prêt
        // Sur les pages de connexion/inscription, vérifier si déjà connecté
        if (window.location.pathname.includes('seconnecter.html') || 
            window.location.pathname.includes('creercompta.html')) {
            checkIfLoggedIn('accueilconnected.html'); // Vérifie si l'utilisateur est déjà connecté
        }
    });
} else {
    initAuthForms();
}

// Exporter les fonctions pour une utilisation globale
window.Auth = {
    showMessage, // Affichage des messages
    validateEmail, // Validation email
    validatePassword, // Validation mot de passe
    checkIfLoggedIn, // Vérification connexion
    handleLogin, // Connexion
    handleRegister, // Inscription
    initAuthForms // Initialisation des formulaires
};