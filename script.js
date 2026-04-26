/* ================================================
   SCRIPT.JS — TaskFlow
   Organisation du fichier :
   1. Initialisation & variables globales
   2. Initialisation EmailJS
   3. Gestion des boutons de complétion
   4. Fonction principale : ajouter une tâche
   5. Fonction : créer une carte HTML
   6. Fonction : mettre à jour la progression
   7. Fonction : couleur selon le pourcentage
   8. Fonction : programmer les rappels
   9. Fonction : sauvegarder dans localStorage
   10. Fonction : charger depuis localStorage
   11. Mise à jour du compteur
================================================ */


/* ================================================
   1. INITIALISATION & VARIABLES GLOBALES
   On récupère les éléments HTML dont on a besoin
   et on prépare le tableau qui stocke les tâches.
================================================ */

/*
  document.getElementById("id") :
  Cherche dans toute la page HTML l'élément unique
  qui possède cet id. Retourne l'élément ou null si
  l'id n'existe pas — d'où l'importance de ne pas
  renommer les ids dans index.html sans changer ici.
*/
const inputTache = document.getElementById("input-tache");
const inputDate = document.getElementById("input-date");
const inputEmail = document.getElementById("input-email");
const btnAjouter = document.getElementById("btn-ajouter");
const listeTaches = document.getElementById("liste-taches");
const compteurEl = document.getElementById("compteur");

/*
  let vs const :
  - const : la variable ne sera jamais réassignée (sa référence est fixe)
  - let : la variable peut changer de valeur plus tard

  taches : tableau qui contient TOUTES les tâches en mémoire.
  Chaque tâche est un objet JavaScript { id, titre, date, email, completion }
  Ce tableau est aussi sauvegardé dans localStorage pour survivre
  à la fermeture du navigateur.
*/
let taches = [];

/*
  completionSelectionnee : mémorise quel bouton % est actif
  dans le formulaire. Commence à 0 (aucune complétion).
*/
let completionSelectionnee = 0;


/* ================================================
   2. INITIALISATION EMAILJS
   EmailJS permet d'envoyer des emails directement
   depuis le navigateur sans serveur backend.
   Tu dois créer un compte sur emailjs.com pour
   obtenir ta clé publique et configurer un template.
================================================ */

/*
  emailjs.init() : initialise le service EmailJS
  avec ta clé publique (Public Key).
  À remplacer par TA clé trouvée sur :
  emailjs.com → Account → API Keys
*/
emailjs.init("TA_CLE_PUBLIQUE_ICI");
/*
  ⚠️ IMPORTANT : cette clé est visible dans le code source.
  EmailJS est prévu pour ça — la clé publique n'est pas secrète.
  Ne jamais mettre une clé privée ou un mot de passe ici.
*/


/* ================================================
   3. GESTION DES BOUTONS DE COMPLÉTION
   Les boutons 0% / 25% / 50% / 75% / 100%
   dans le formulaire d'ajout.
================================================ */

/*
  document.querySelectorAll(".btn-completion") :
  Retourne une NodeList (liste) de TOUS les éléments
  qui ont la classe "btn-completion".
  Différence avec getElementById : retourne plusieurs éléments.
*/
const boutonsCompletion = document.querySelectorAll(".btn-completion");

/*
  forEach : méthode qui parcourt chaque élément d'une liste.
  Pour chaque bouton, on lui attache un écouteur de clic.
  "btn" représente le bouton courant à chaque itération.
*/
boutonsCompletion.forEach(function(btn) {
  btn.addEventListener("click", function() {
    /*
      Quand on clique sur un bouton de complétion :
      1. On retire la classe "actif" de TOUS les boutons
      2. On ajoute "actif" uniquement sur celui cliqué
      → Un seul bouton peut être actif à la fois
    */

    /* Retire "actif" de tous les boutons */
    boutonsCompletion.forEach(function(b) {
      b.classList.remove("actif");
      /*
        classList : objet qui gère les classes CSS d'un élément.
        .remove("actif") → retire la classe "actif"
        .add("actif") → ajoute la classe "actif"
        .toggle("actif") → ajoute si absente, retire si présente
      */
    });

    /* Ajoute "actif" sur le bouton cliqué */
    btn.classList.add("actif");

    /*
      dataset.valeur : lit l'attribut data-valeur="25" du bouton HTML.
      Retourne toujours une chaîne de texte ("25", pas 25).
      Number() convertit le texte en nombre entier.
    */
    completionSelectionnee = Number(btn.dataset.valeur);
  });
});


/* ================================================
   4. FONCTION PRINCIPALE : AJOUTER UNE TÂCHE
   Déclenchée au clic sur "Ajouter" ou touche Entrée.
================================================ */

/* Écoute le clic sur le bouton Ajouter */
btnAjouter.addEventListener("click", ajouterTache);

/* Écoute aussi la touche Entrée dans le champ texte */
inputTache.addEventListener("keypress", function(e) {
  /*
    e (ou "event") : objet automatiquement passé par le navigateur
    qui contient toutes les infos sur l'événement.
    e.key : la touche pressée sous forme de texte ("Enter", "a", " "...)
  */
  if (e.key === "Enter") {
    ajouterTache();
  }
});

function ajouterTache() {
  /*
    .value : propriété d'un input qui contient le texte saisi.
    .trim() : supprime les espaces en début et fin de chaîne.
    Ex: "  Faire les courses  " → "Faire les courses"
  */
  const titre = inputTache.value.trim();

  /*
    Garde-fou : si le champ est vide, on arrête tout.
    "return" sans valeur = sortie immédiate de la fonction.
    Rien de ce qui suit ne s'exécute.
  */
  if (titre === "") {
    inputTache.focus();
    /*
      .focus() : replace le curseur dans l'input.
      Utile sur iPad pour rouvrir le clavier automatiquement.
    */
    return;
  }

  const dateChoisie = inputDate.value;
  /*
    Pour input type="datetime-local", .value retourne
    une chaîne au format ISO : "2024-03-15T14:30"
    Chaîne vide "" si l'utilisateur n'a rien sélectionné.
  */

  const emailRappel = inputEmail.value.trim();

  /*
    Création de l'objet tâche.
    Un objet JavaScript = collection de propriétés { clé: valeur }.
    C'est notre "modèle de données" : la structure d'une tâche.
  */
  const nouvelleTache = {
    id: Date.now(),
    /*
      Date.now() : retourne le nombre de millisecondes
      depuis le 1er janvier 1970 (timestamp Unix).
      Ex: 1710505234567
      Utilisé comme identifiant UNIQUE car deux tâches
      créées à des moments différents auront des ids différents.
    */

    titre: titre,
    date: dateChoisie,
    email: emailRappel,
    completion: completionSelectionnee
    /*
      Valeur actuelle de completionSelectionnee (0, 25, 50, 75 ou 100).
      Si l'utilisateur n'a pas cliqué de bouton → 0 par défaut.
    */
  };

  /*
    .push() : ajoute un élément à la fin d'un tableau.
    taches était [] au départ, il grandit à chaque ajout.
  */
  taches.push(nouvelleTache);

  /* Crée et affiche la carte HTML pour cette tâche */
  creerCarte(nouvelleTache);

  /* Programme les rappels (notification + email) */
  programmerRappels(nouvelleTache);

  /* Sauvegarde le tableau mis à jour dans localStorage */
  sauvegarder();

  /* Met à jour le compteur dans le header */
  mettreAJourCompteur();

  /* Réinitialise le formulaire pour la prochaine tâche */
  inputTache.value = "";
  inputDate.value = "";
  inputEmail.value = "";
  completionSelectionnee = 0;

  /* Retire la classe "actif" de tous les boutons de complétion */
  boutonsCompletion.forEach(function(b) {
    b.classList.remove("actif");
  });

  /* Replace le curseur dans le champ titre */
  inputTache.focus();
}


/* ================================================
   5. FONCTION : CRÉER UNE CARTE HTML
   Prend un objet tâche et génère la carte visuelle
   correspondante dans la page.
================================================ */

function creerCarte(tache) {
  /*
    document.createElement("div") :
    Crée un nouvel élément <div> en mémoire.
    Il n'est pas encore visible dans la page.
    On le configure d'abord, on l'insère ensuite.
  */
  const carte = document.createElement("div");
  carte.classList.add("carte-tache");
  /*
    Ajoute la classe CSS "carte-tache" à notre div.
    C'est cette classe qui lui donne son apparence
    (définie dans style.css).
  */

  /*
    On stocke l'id de la tâche sur l'élément HTML
    via dataset. Pratique pour retrouver quelle tâche
    correspond à cette carte plus tard.
  */
  carte.dataset.id = tache.id;

  /*
    Formate la date pour l'affichage.
    tache.date = "2024-03-15T14:30" (format ISO brut)
    On veut afficher "15/03/2024 à 14:30" (format lisible)
  */
  let dateAffichee = "";
  if (tache.date) {
    /*
      new Date("2024-03-15T14:30") : crée un objet Date JavaScript
      à partir d'une chaîne ISO. Donne accès à des méthodes
      de formatage.
    */
    const dateObj = new Date(tache.date);
    dateAffichee = dateObj.toLocaleDateString("fr-FR", {
      /*
        toLocaleDateString : formate la date selon la locale.
        "fr-FR" = format français.
        Les options précisent quels éléments afficher.
      */
      day: "2-digit",    /* 01, 02... 31 */
      month: "2-digit",  /* 01, 02... 12 */
      year: "numeric",   /* 2024 */
      hour: "2-digit",   /* 14 */
      minute: "2-digit"  /* 30 */
    });
  }

  /*
    Template literal (backticks ` `) :
    Permet d'écrire du HTML sur plusieurs lignes
    et d'insérer des variables avec ${}.
    C'est la façon moderne de construire du HTML en JS.

    Opérateur ternaire : condition ? siVrai : siFaux
    Ex: tache.date ? "..." : "" 
    → si tache.date existe et n'est pas vide → affiche le meta-item date
    → sinon → affiche rien ("")
  */
  carte.innerHTML = `
    <div class="carte-header">
      <span class="carte-titre">${tache.titre}</span>
      <button class="btn-supprimer" title="Supprimer la tâche">
        <i class="fa-solid fa-xmark"></i>
      </button>
    </div>

    <div class="carte-meta">
      ${tache.date ? `
        <span class="meta-item">
          <i class="fa-regular fa-calendar"></i>
          ${dateAffichee}
        </span>
      ` : ""}
      ${tache.email ? `
        <span class="meta-item">
          <i class="fa-regular fa-envelope"></i>
          ${tache.email}
        </span>
      ` : ""}
    </div>

    <div class="progression-zone">
      <div class="progression-header">
        <span class="progression-label">Progression</span>
        <span class="progression-pourcentage">${tache.completion}%</span>
      </div>
      <div class="progression-piste">
        <div class="progression-barre"></div>
      </div>
      <div class="progression-choix">
        <button class="btn-completion" data-valeur="0">0%</button>
        <button class="btn-completion" data-valeur="25">25%</button>
        <button class="btn-completion" data-valeur="50">50%</button>
        <button class="btn-completion" data-valeur="75">75%</button>
        <button class="btn-completion" data-valeur="100">100%</button>
      </div>
    </div>
  `;

  /*
    On applique immédiatement la progression initiale
    (largeur de la barre + couleur).
  */
  mettreAJourProgression(carte, tache.completion);

  /*
    On attache les écouteurs d'événements sur les boutons
    de cette carte spécifiquement.
  */
  attacherEvenementsCartes(carte, tache);

  /*
    listeTaches.prepend() : insère la carte EN PREMIER dans la liste.
    La nouvelle tâche apparaît donc en haut.
    (appendChild l'ajouterait en dernier)
  */
  listeTaches.prepend(carte);
}


/* ================================================
   6. FONCTION : METTRE À JOUR LA PROGRESSION
   Modifie la largeur et la couleur de la barre
   selon le pourcentage donné.
================================================ */

function mettreAJourProgression(carte, pourcentage) {
  /*
    carte.querySelector(".progression-barre") :
    Cherche .progression-barre DANS cette carte uniquement.
    (pas dans toute la page comme document.querySelector)
    Indispensable car il y a une barre par carte.
  */
  const barre = carte.querySelector(".progression-barre");
  const pourcentageEl = carte.querySelector(".progression-pourcentage");

  /*
    element.style.propriete : modifie un style CSS inline.
    Priorité maximale — écrase les règles du fichier style.css.
    On l'utilise ici car la valeur est dynamique (variable).
  */
  barre.style.width = pourcentage + "%";
  /*
    Exemples :
    pourcentage = 0   → barre.style.width = "0%"   → barre invisible
    pourcentage = 50  → barre.style.width = "50%"  → barre à moitié
    pourcentage = 100 → barre.style.width = "100%" → barre pleine
  */

  barre.style.background = couleurProgression(pourcentage);
  /* La couleur est calculée par la fonction ci-dessous */

  pourcentageEl.textContent = pourcentage + "%";
  /*
    .textContent : modifie le texte d'un élément.
    Plus sûr que .innerHTML quand on insère du texte simple
    (pas de risque d'injection HTML).
  */

  pourcentageEl.style.color = couleurProgression(pourcentage);
  /* Le texte du % prend aussi la couleur de la progression */

  /*
    Si 100% → on ajoute la classe "terminee" à la carte.
    Si moins → on la retire (au cas où on revient en arrière).
    classList.toggle(classe, condition) :
    ajoute la classe si condition est true, la retire si false.
  */
  carte.classList.toggle("terminee", pourcentage === 100);
}


/* ================================================
   7. FONCTION : COULEUR SELON LE POURCENTAGE
   Retourne une couleur CSS selon l'avancement.
   0%→gris  25%→rouge  50%→orange  75%→bleu  100%→vert
================================================ */

function couleurProgression(pourcentage) {
  /*
    Structure if/else if/else :
    Le premier "if" dont la condition est vraie s'exécute.
    Les suivants sont ignorés.
  */
  if (pourcentage === 0)   return "#e5e7eb"; /* Gris neutre */
  if (pourcentage === 25)  return "#ef4444"; /* Rouge */
  if (pourcentage === 50)  return "#f59e0b"; /* Orange */
  if (pourcentage === 75)  return "#3b82f6"; /* Bleu */
  if (pourcentage === 100) return "#10b981"; /* Vert */
  return "#e5e7eb"; /* Valeur par défaut si aucune condition */
}


/* ================================================
   8. FONCTION : ATTACHER LES ÉVÉNEMENTS SUR UNE CARTE
   Branche les clics sur les boutons de progression
   et le bouton supprimer de chaque carte.
================================================ */

function attacherEvenementsCartes(carte, tache) {

  /* --- Bouton supprimer --- */
  const btnSupprimer = carte.querySelector(".btn-supprimer");

  btnSupprimer.addEventListener("click", function() {
    /*
      Animation de disparition avant suppression.
      On modifie le style inline pour déclencher la transition CSS.
    */
    carte.style.opacity = "0";
    carte.style.transform = "translateX(20px)";
    /*
      translateX(20px) : déplace de 20px vers la droite.
      Combiné à opacity:0 → la carte "glisse et disparaît".
    */

    /*
      setTimeout : exécute une fonction après un délai.
      300ms = durée de l'animation CSS (transition: all 0.2s...)
      On attend que l'animation soit finie avant de supprimer.
    */
    setTimeout(function() {
      carte.remove();
      /*
        Supprime la carte du DOM (Document Object Model = la page HTML).
        L'élément n'existe plus — pas juste caché, vraiment supprimé.
      */

      /*
        On retire aussi la tâche du tableau taches[].
        .filter() crée un NOUVEAU tableau sans l'élément indésirable.
        On garde toutes les tâches dont l'id est DIFFÉRENT de celui supprimé.
      */
      taches = taches.filter(function(t) {
        return t.id !== tache.id;
        /*
          t.id !== tache.id :
          → true (on garde) si l'id est différent
          → false (on exclut) si c'est la tâche supprimée
        */
      });

      sauvegarder();
      mettreAJourCompteur();
    }, 300);
  });

  /* --- Boutons de progression sur la carte --- */
  const boutonsProgression = carte.querySelectorAll(".btn-completion");

  boutonsProgression.forEach(function(btn) {
    btn.addEventListener("click", function() {
      const nouveauPourcentage = Number(btn.dataset.valeur);

      /* Met à jour visuellement la barre */
      mettreAJourProgression(carte, nouveauPourcentage);

      /*
        Met à jour l'objet tâche dans le tableau taches[].
        .find() retourne le PREMIER élément qui satisfait la condition.
        On cherche la tâche dont l'id correspond à cette carte.
      */
      const tacheAMaj = taches.find(function(t) {
        return t.id === tache.id;
      });

      if (tacheAMaj) {
        tacheAMaj.completion = nouveauPourcentage;
        /*
          On modifie directement la propriété de l'objet trouvé.
          Comme taches[] contient une référence à cet objet,
          le tableau est automatiquement mis à jour.
        */
      }

      /* Sauvegarde le nouveau pourcentage */
      sauvegarder();
    });
  });
}


/* ================================================
   9. FONCTION : PROGRAMMER LES RAPPELS
   Déclenche une notification navigateur ET envoie
   un email 5 minutes avant l'échéance de la tâche.
================================================ */

function programmerRappels(tache) {

  /* Si pas de date choisie → pas de rappel */
  if (!tache.date) return;

  const dateEcheance = new Date(tache.date);
  /*
    new Date("2024-03-15T14:30") :
    Convertit la chaîne ISO en objet Date manipulable.
  */

  const maintenant = new Date();
  /* new Date() sans argument = date et heure actuelles */

  const delaiRappel = dateEcheance - maintenant - (5 * 60 * 1000);
  /*
    Calcul du délai en millisecondes :
    dateEcheance - maintenant = millisecondes jusqu'à l'échéance
    5 * 60 * 1000 = 5 minutes en millisecondes (5 min × 60s × 1000ms)
    On déclenche le rappel 5 MINUTES AVANT l'échéance.
  */

  /* Si l'échéance est déjà passée ou dans moins de 5 min → annulé */
  if (delaiRappel <= 0) return;

  /* --- Rappel par notification navigateur --- */
  setTimeout(function() {

    /*
      Notification.permission : état actuel de la permission.
      "granted" = l'utilisateur a autorisé les notifications.
      "denied" = refusé.
      "default" = pas encore demandé.
    */
    if (Notification.permission === "granted") {
      envoyerNotification(tache);
    } else if (Notification.permission !== "denied") {
      /*
        requestPermission() : affiche la popup du navigateur
        "Autoriser les notifications ?"
        Retourne une Promise (opération asynchrone).
        .then() s'exécute quand la promesse est résolue.
      */
      Notification.requestPermission().then(function(permission) {
        if (permission === "granted") {
          envoyerNotification(tache);
        }
      });
    }

    /* --- Rappel par email --- */
    if (tache.email) {
      envoyerEmailRappel(tache);
    }

  }, delaiRappel);
  /*
    setTimeout(fonction, delai) :
    Exécute "fonction" après "delai" millisecondes.
    ⚠️ Fonctionne uniquement si l'onglet reste ouvert.
    Si tu fermes le navigateur, le timer est perdu.
    Pour des rappels persistants, il faudrait un serveur
    (on verra ça en Phase 3 de ta roadmap).
  */
}

function envoyerNotification(tache) {
  /*
    new Notification(titre, options) :
    Crée et affiche une notification système.
    Apparaît en dehors du navigateur, comme une notif d'app.
  */
  new Notification("⏰ Rappel TaskFlow", {
    body: `La tâche "${tache.titre}" arrive à échéance dans 5 minutes !`,
    /*
      body : texte de la notification (sous le titre).
      Template literal pour insérer le titre de la tâche.
    */
    icon: "https://cdn-icons-png.flaticon.com/512/1827/1827392.png"
    /* Icône affichée dans la notification (URL d'image) */
  });
}

function envoyerEmailRappel(tache) {
  /*
    emailjs.send(serviceId, templateId, parametres) :
    Envoie un email via ton compte EmailJS.

    ⚠️ À CONFIGURER sur emailjs.com :
    1. Créer un compte gratuit
    2. Add Service → Gmail (ou autre)
    3. Email Templates → créer un template avec les variables :
       {{to_email}}, {{task_name}}, {{task_date}}
    4. Remplacer les chaînes ci-dessous par tes vrais IDs
  */
  emailjs.send(
    "TON_SERVICE_ID",
    /*
      Service ID : trouvé dans EmailJS → Email Services
      Ex: "service_abc123"
    */

    "TON_TEMPLATE_ID",
    /*
      Template ID : trouvé dans EmailJS → Email Templates
      Ex: "template_xyz456"
    */

    {
      to_email: tache.email,
      task_name: tache.titre,
      task_date: new Date(tache.date).toLocaleDateString("fr-FR", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      })
      /*
        Ces clés (to_email, task_name, task_date) doivent correspondre
        EXACTEMENT aux variables dans ton template EmailJS :
        {{to_email}}, {{task_name}}, {{task_date}}
      */
    }
  ).then(function() {
    console.log("Email de rappel envoyé !");
    /*
      console.log() : affiche un message dans la console du navigateur.
      Sur iPad Safari : Réglages → Safari → Avancé → Inspecteur web
      Sur Codespaces : onglet "Ports" puis ouvrir dans le navigateur
    */
  }).catch(function(erreur) {
    console.error("Erreur envoi email :", erreur);
    /*
      .catch() : s'exécute si l'envoi échoue.
      Permet de gérer les erreurs sans planter toute l'app.
    */
  });
}


/* ================================================
   10. SAUVEGARDE & CHARGEMENT (localStorage)
   localStorage = mémoire persistante du navigateur.
   Survit à la fermeture de l'onglet et du navigateur.
   Stocke uniquement du TEXTE → on convertit avec JSON.
================================================ */

function sauvegarder() {
  /*
    JSON.stringify(tableau) :
    Convertit le tableau JavaScript en chaîne de texte JSON.
    Ex: [{id:1, titre:"Courses"}] → '[{"id":1,"titre":"Courses"}]'
    localStorage ne peut stocker que du texte.
  */
  localStorage.setItem("taskflow-taches", JSON.stringify(taches));
  /*
    setItem(clé, valeur) : stocke la valeur sous cette clé.
    "taskflow-taches" = nom qu'on choisit pour retrouver les données.
    Utilise un nom spécifique pour éviter les conflits avec d'autres apps.
  */
}

function charger() {
  /*
    getItem(clé) : récupère la valeur stockée sous cette clé.
    Retourne null si la clé n'existe pas (premier lancement).
  */
  const donnees = localStorage.getItem("taskflow-taches");

  if (!donnees) return;
  /*
    !donnees : true si donnees est null (rien de stocké).
    On sort de la fonction — pas de données à charger.
  */

  /*
    JSON.parse(texte) :
    Reconvertit la chaîne JSON en tableau JavaScript.
    Opération inverse de JSON.stringify.
  */
  taches = JSON.parse(donnees);

  /*
    On recrée toutes les cartes depuis les données sauvegardées.
    Les tâches sont dans l'ordre d'insertion — on les affiche
    en ordre inverse pour avoir la plus récente en haut.
  */
  const tachesInversees = [...taches].reverse();
  /*
    [...taches] : spread operator — crée une COPIE du tableau.
    On ne modifie pas taches[] directement, juste pour l'affichage.
    .reverse() : inverse l'ordre du tableau copié.
  */

  tachesInversees.forEach(function(tache) {
    creerCarte(tache);
  });

  mettreAJourCompteur();
}


/* ================================================
   11. MISE À JOUR DU COMPTEUR
   Affiche le nombre de tâches dans le header.
================================================ */

function mettreAJourCompteur() {
  const total = taches.length;
  /*
    .length : propriété d'un tableau qui retourne son nombre d'éléments.
    [] → 0, ["a"] → 1, ["a","b","c"] → 3
  */

  const terminees = taches.filter(function(t) {
    return t.completion === 100;
  }).length;
  /*
    Chaîne de méthodes :
    1. .filter(...) → nouveau tableau avec seulement les tâches à 100%
    2. .length → nombre d'éléments de ce tableau filtré
  */

  /*
    Ternaire pour le pluriel :
    total > 1 ? "tâches" : "tâche"
    → "tâches" si plus d'une, "tâche" sinon
  */
  compteurEl.textContent =
    `${total} ${total > 1 ? "tâches" : "tâche"} · ${terminees} terminée${terminees > 1 ? "s" : ""}`;
}


/* ================================================
   DÉMARRAGE DE L'APPLICATION
   Cette ligne est exécutée en dernier, une fois que
   toutes les fonctions sont définies.
   Elle charge les tâches sauvegardées au lancement.
================================================ */
charger();
/*
  Pourquoi en dernier ?
  JavaScript lit le fichier de haut en bas.
  Si on appelait charger() avant de définir creerCarte(),
  le navigateur lèverait une erreur "creerCarte is not defined".
  En appelant charger() tout en bas, toutes les fonctions
  sont déjà connues du navigateur.
*/