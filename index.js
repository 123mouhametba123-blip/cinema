
function afficherPage(idPage) {
    const pages = ['page1', 'page2', 'page3'];
    pages.forEach(function (id) {
        const el = document.getElementById(id);
        if (id === idPage) {
            el.removeAttribute('hidden');
            if (id === 'page1' || id === 'page2') {
                el.style.display = 'flex';
            }
        } else {
            el.setAttribute('hidden', '');
            el.style.display = '';
        }
    });
}

function afficherErreur(element, message) {
    element.textContent = message;
    element.classList.add('visible');
}


async function chargerTousLesUtilisateurs() {
    let utilisateursJSON = [];
    let utilisateursLocaux = [];

    try {
        const response = await fetch('utilisateurs.json');
        if (response.ok) {
            const data = await response.json();
            utilisateursJSON = data.utilisateurs || [];
        }
    } catch (err) {
        console.warn('Impossible de lire utilisateurs.json :', err);
    }

    try {
        utilisateursLocaux = JSON.parse(localStorage.getItem('utilisateurs') || '[]');
    } catch (err) {
        utilisateursLocaux = [];
    }

    const tousLesUtilisateurs = [...utilisateursJSON];

    utilisateursLocaux.forEach(function (u) {
        const dejaPresent = tousLesUtilisateurs.find(function (x) {
            return x.email === u.email;
        });
        if (!dejaPresent) {
            tousLesUtilisateurs.push(u);
        }
    });

    return tousLesUtilisateurs;
}


async function inscrire() {
    const nom       = document.getElementById('inscription-nom').value.trim();
    const prenom    = document.getElementById('inscription-prenom').value.trim();
    const email     = document.getElementById('inscription-email').value.trim();
    const mdp       = document.getElementById('inscription-motdepasse').value;
    const confirmer = document.getElementById('inscription-confirmer').value;
    const erreur    = document.getElementById('erreur-inscription');

    if (!nom || !prenom || !email || !mdp || !confirmer) {
        afficherErreur(erreur, 'Veuillez remplir tous les champs.');
        return;
    }
    if (mdp !== confirmer) {
        afficherErreur(erreur, 'Les mots de passe ne correspondent pas.');
        return;
    }
    if (mdp.length < 6) {
        afficherErreur(erreur, 'Le mot de passe doit contenir au moins 6 caractères.');
        return;
    }

    const tousLesUtilisateurs = await chargerTousLesUtilisateurs();
    const dejaExistant = tousLesUtilisateurs.find(function (u) {
        return u.email === email;
    });

    if (dejaExistant) {
        afficherErreur(erreur, 'Cet email est déjà utilisé.');
        return;
    }

    const utilisateursLocaux = JSON.parse(localStorage.getItem('utilisateurs') || '[]');
    utilisateursLocaux.push({ nom, prenom, email, motdepasse: mdp });
    localStorage.setItem('utilisateurs', JSON.stringify(utilisateursLocaux));

    document.getElementById('inscription-nom').value       = '';
    document.getElementById('inscription-prenom').value    = '';
    document.getElementById('inscription-email').value     = '';
    document.getElementById('inscription-motdepasse').value = '';
    document.getElementById('inscription-confirmer').value  = '';
    erreur.classList.remove('visible');

    afficherPage('page2');
}


async function connecter() {
    const email  = document.getElementById('connexion-email').value.trim();
    const mdp    = document.getElementById('connexion-motdepasse').value;
    const erreur = document.getElementById('erreur-connexion');

    if (!email || !mdp) {
        afficherErreur(erreur, 'Veuillez remplir tous les champs.');
        return;
    }

    // Chercher l'utilisateur dans JSON + localStorage
    const tousLesUtilisateurs = await chargerTousLesUtilisateurs();
    const utilisateur = tousLesUtilisateurs.find(function (u) {
        return u.email === email && u.motdepasse === mdp;
    });

    if (!utilisateur) {
        afficherErreur(erreur, 'Email ou mot de passe incorrect.');
        return;
    }

    // Sauvegarder la session
    localStorage.setItem('sessionUtilisateur', JSON.stringify(utilisateur));

    // Afficher l'initiale dans la navbar
    const initiale = document.getElementById('initiale-profil');
    if (initiale) {
        initiale.textContent = utilisateur.prenom.charAt(0).toUpperCase();
    }

    // Réinitialiser le formulaire
    document.getElementById('connexion-email').value       = '';
    document.getElementById('connexion-motdepasse').value  = '';
    erreur.classList.remove('visible');

    afficherPage('page3');
}

// ─── Déconnexion ─────────────────────────────────────────────────────────────

function seDeconnecter() {
    localStorage.removeItem('sessionUtilisateur');
    afficherPage('page1');
}

// ─── Vérification de session au chargement ───────────────────────────────────

(function () {
    const session = localStorage.getItem('sessionUtilisateur');
    if (session) {
        const utilisateur = JSON.parse(session);
        const initiale = document.getElementById('initiale-profil');
        if (initiale) {
            initiale.textContent = utilisateur.prenom.charAt(0).toUpperCase();
        }
        afficherPage('page3');
    } else {
        afficherPage('page1');
    }
})();