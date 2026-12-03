# Déclaration d'utilisation de l'IA

- L'entièreté du HTML et du CSS a été réalisée à l'aide de l'IA, sous ma direction.
- Le chronomètre de tour (*timer*), le composant `BoardMinion`, `HandCard` et `PlayerCardBanner` ainsi que les icônes (`HeartIcon`, `SwordIcon`) ont également été réalisés à l'aide de l'IA, sous ma direction.
- Les composants du tchat et du deck sont à la base placer par moi dans le fichier lobby puis ont été refactorer par un agent pour les placer dans un components.
- L'utilisation de l'IA a uniquement été faite par des agents.
- L'entièreté des images a été générée à l'aide d'une IA locale (Fooocus) et d'un script pour automatiser la génération des 112 images de cartes.
- Les commentaires sont faits par ia.

# Animations

## 1. Animations CSS personnalisées (`src/css/global.css`)
- **Battlecry (`.animate-battlecry-shake`)** : combine deux `@keyframes` :
  - `battlecry-shake` : tremblement rapide en translation (`translate3d`) et rotation (±1,5° à ±3°), `0.25s ease-in-out` répété 8 fois (2 s au total).
  - `battlecry-glow` : halo lumineux ambre/orange (`box-shadow`) qui s'estompe en `2s ease-out forwards`.
- Déclenchée dans `src/pages/gamePVP.jsx` (`triggerBattlecryShake`, durée de 2000 ms) lorsqu'un nouveau serviteur *Battlecry* apparaît sur le plateau (joueur ou adversaire) et appliquée dans `src/components/boardMinion.jsx` avec le badge `⚡ Battlecry !`.

## 2. Page de connexion (`src/pages/login.jsx`)
- **Transition cinématographique vers le lobby (à la connexion réussie, 2 s avant redirection)** :
  - Zoom de l'arrière-plan (`scale-100` → `scale-[4]`, `transformOrigin: 50% 55%`, `2200ms ease-in-out`).
  - Dissipation du voile sombre et du flou (`opacity-100 backdrop-blur-[2px]` → `opacity-10 backdrop-blur-none`, `2000ms ease-in-out`).
  - Apparition en fondu d'une lueur dorée d'immersion (`bg-amber-400/25`, `opacity-0` → `opacity-100`, `1200ms ease-out`, délai `1000ms`).
  - Disparition du formulaire de connexion en fondu, rétrécissement, flou et translation vers le haut (`opacity-0 scale-75 blur-xs -translate-y-4`, `700ms ease-in-out`).
- **Micro-interactions** : transitions (`transition-all duration-200`) sur les champs au focus et sur le bouton « Connecter » (`active:scale-[0.98]`, lueur au survol).

## 3. Salon / Lobby (`src/pages/lobby.jsx`)
- **Transition de zoom vers une table (PVP, Entraînement ou Observation, durée minimale de 1600 ms avant redirection)** :
  - Zoom de la scène (`scale-100` → `scale-[3.8]`, `1800ms ease-in-out`) centré dynamiquement selon le choix (`transformOrigin` : `28.5% 67%` pour la table de Duel/PVP, `73.5% 67%` pour la table d'Entraînement, `center center` pour l'observation).
  - Disparition du bouton de table cliqué (`opacity-0 scale-75`, `300ms ease-out`).
  - Fondu de sortie de l'en-tête et du pied de page (`opacity-100` → `opacity-0`, `700ms`).
  - Apparition en fondu d'une lueur dorée d'immersion (`bg-amber-400/20`, `1000ms ease-out`, délai `700ms`).
- **Effets de survol et d'interaction** :
  - Halos lumineux floutés au-dessus des deux tables s'intensifiant au survol (`transition-all duration-300`).
  - Effets d'échelle au survol et au clic (`hover:scale-105 active:scale-95 transition-all duration-200`) sur les boutons (*Jouer*, *Pratique*, *Quitter*, *Observe*, *Game Logs*, *Changer Deck*) et transitions de couleur dans la modale *Game Logs*.

## 4. Plateau de jeu (`src/pages/gamePVP.jsx`)
- **Overlay d'attente d'adversaire (`WAITING`)** :
  - Entrée en fondu (`animate-in fade-in duration-300`).
  - Orbe arcanique composé d'un halo pulsant (`animate-pulse`), d'un anneau extérieur en rotation lente (`animate-spin`, durée `12s`), d'un anneau intérieur en rotation inverse (`animate-spin`, direction `reverse`, durée `8s`), d'une icône `⚔️` pulsante et de points de suspension `...` pulsants (`animate-pulse`).
- **Overlay de fin de partie (`WON` / `LOST`)** :
  - Apparition avec effet de zoom (`animate-in zoom-in-95 duration-300`) et compte à rebours dynamique (5 s → 0 s).
- **Indicateurs de tour et chronomètre** :
  - Pastille verte pulsante (`animate-pulse`) pendant votre tour.
  - Alerte de fin de tour (`remainingTurnTime <= 5` pendant votre tour) : pulsation rouge du chronomètre (`animate-pulse`) et rebond du bouton **Fin du Tour** (`animate-bounce`).
  - Sablier en rotation (`animate-spin`) sur le bouton **Fin du Tour** pendant l'envoi de l'action (`END_TURN`).
- **Ciblage du héros adverse** :
  - Pulsation rouge et agrandissement (`animate-pulse scale-105 transition-all duration-200`) sur le portrait du héros adverse lorsqu'il est attaquable directement.
- **Autres animations du plateau** :
  - Notification flottante d'avertissement (`actionFeedback`, 3 s) avec entrée en fondu et glissement (`animate-in fade-in slide-in-from-top-2`).
  - Soulèvement au survol (`hover:-translate-y-1 transition-transform`) sur les deux pioches et les dos de cartes de la main adverse.
  - Surbrillance et agrandissement au survol (`hover:scale-105 transition-colors`) des emplacements vides lorsqu'une carte en main est sélectionnée.
  - Effet d'échelle sur le bouton du pouvoir héroïque (`hover:scale-105 active:scale-95`, icône `⚡` en `group-hover:scale-110 transition-transform`).

## 5. Composants de cartes, bannière et interface
- **Serviteurs sur le plateau (`src/components/boardMinion.jsx`)** :
  - Animation Battlecry (`.animate-battlecry-shake`, 2 s).
  - Pulsations (`animate-pulse`) sur une cible adverse valide (désactivée pendant le Battlecry), sur le badge `🎯 Cible`, sur le badge `💤 Sommeil` et sur le badge `⚔️ Prêt`.
  - Agrandissement au survol/sélection (`scale-105`, `hover:scale-105`, `transition-all duration-200`) et léger zoom sur l'illustration au survol (`group-hover:scale-105 transition-transform duration-300`).
- **Cartes en main (`src/components/handCard.jsx`)** :
  - Inclinaison dynamique en éventail (`rotate`) qui se redresse (`rotate(0deg)`) à la sélection.
  - Soulèvement et zoom au survol (`hover:-translate-y-8 hover:scale-110`) ou à la sélection (`-translate-y-10 scale-110`, `transition-all duration-200`) + léger zoom sur l'illustration (`group-hover:scale-105 transition-transform duration-300`).
- **Bannière de carte jouée (`src/components/playedCardBanner.jsx`)** :
  - Apparition en fondu et glissement depuis le haut (`animate-in fade-in slide-in-from-top-4 transition-all duration-300`), affichée pendant 3,5 s (ou fermeture manuelle au clic).
- **Tchat et modale de deck (`src/components/chat.jsx`, `src/components/deckModal.jsx`)** :
  - Transitions d'échelle (`hover:scale-105 active:scale-95 transition-all duration-200`) sur le bouton du tchat flottant et transitions de couleur (`transition-colors` / `transition-all`) sur les boutons d'action.

# Signification du glow des cartes

## 1. Sur le plateau (`src/components/boardMinion.jsx`, `src/css/global.css`)
- **Vert émeraude intense (anneau épais)** : serviteur allié **sélectionné** pour attaquer.
- **Vert émeraude** : serviteur allié **prêt à attaquer** ce tour-ci (votre tour, réveillé, `ATK > 0`).
- **Rouge vif pulsant** : serviteur adverse (ou héros adverse dans `src/pages/gamePVP.jsx`) **ciblable** par l'attaquant sélectionné.
- **Grisé / estompé (sans glow, `opacity-40`)** : serviteur adverse **bloqué** et non ciblable car un serviteur adverse possède *Provocation (Taunt)*.
- **Doré / ambre épais (`border-3`)** : serviteur possédant la mécanique **Provocation (*Taunt*)** (au repos / hors ciblage).
- **Doré / ambre léger** : serviteur allié **au repos** (endormi, sans attaque ou hors de votre tour).
- **Bordure rouge (sans pulsation)** : serviteur adverse au repos lorsqu'aucun attaquant n'est sélectionné.
- **Bleu ciel (`sky-400`)** : serviteur possédant **Bouclier divin (*Divine Shield*)**.
- **Doré / orange intense temporaire (2 s, `battlecry-glow`)** : serviteur **Battlecry** venant d'entrer en jeu et déclenchant son effet.

## 2. Dans la main du joueur (`src/components/handCard.jsx`)
- **Doré / ambre intense (anneau épais)** : carte **jouable et sélectionnée**, prête à être posée sur le plateau.
- **Doré / ambre au survol** : carte **jouable** actuellement **survolée** par le curseur.
- **Mauve / violet permanent (s'intensifiant au survol)** : carte **non jouable** actuellement (manque de mana, plateau plein à 7 serviteurs ou tour adverse).
- **Mauve / violet intense (anneau épais)** : carte **non jouable et sélectionnée**.
- **Bordure dorée plus marquée (`border-amber-400`)** : carte jouable (non sélectionnée) avec **Provocation (*Taunt*)**.
- **Anneau bleu ciel (`ring-sky-400/80`)** : carte jouable (non sélectionnée) avec **Bouclier divin (*Divine Shield*)**.

## 3. Emplacements du plateau et bannière (`src/pages/gamePVP.jsx`, `src/components/playedCardBanner.jsx`)
- **Emplacement vide avec glow doré** : une carte en main est sélectionnée et peut être posée sur cet emplacement.
- **Bannière de carte jouée** : glow **doré** pour une carte jouée par le joueur, glow **rouge** pour une carte jouée par l'adversaire.


