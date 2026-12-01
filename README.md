# Solfège

Quiz d'intervalles avec un clavier de deux octaves, au clavier et à l'oreille.

Trois modes :

1. **Trouver la note** : la tierce mineure de Do ? (réponse : Mi♭)
2. **Nommer l'intervalle** : de Do à Mi♭, quel intervalle ?
3. **À l'oreille** : deux notes sont jouées, on choisit l'intervalle. Les intervalles
   qui sonnent pareil (quarte augmentée et quinte diminuée par exemple) sont sur le même bouton.

Chaque mode se joue en montant, en descendant ou les deux.

Intervalles (31) : tous les intervalles simples jusqu'à l'octave, y compris les rares
(seconde augmentée, tierce diminuée, sixte augmentée, septième diminuée…), et les intervalles
redoublés jusqu'à la treizième (neuvièmes, dixièmes, onzièmes, douzième, treizièmes).
Les 12 notes peuvent servir de départ,
et la réponse est toujours orthographiée correctement (quarte augmentée de Do = Fa♯,
quinte diminuée de Do = Sol♭).

## Accords

Même principe, avec trois modes :

1. **Construire l'accord** : Do mineur ? On choisit les notes (cases ou clavier), puis on valide.
2. **Nommer l'accord** : Do, Mi♭, Sol : quel accord ?
3. **À l'oreille** : l'accord est joué en arpège puis plaqué.

Avec l'option **Renversements**, l'accord peut être en position fondamentale ou renversé
(jusqu'au 4e renversement pour les accords de 5 notes). Pour construire, on commence par la basse ; pour nommer ou
reconnaître à l'oreille, on donne l'accord et sa position.

52 accords, en 7 familles :

- **Triades** : majeur, mineur, diminué, augmenté, majeur ♭5, quinte (power chord)
- **Suspendus** : sus2, sus4, 7sus4, 9sus4, 13sus4
- **Sixtes et notes ajoutées** : 6, m6, 6/9, m6/9, add9, m(add9), add11
- **Septièmes** : 7, maj7, m7, m(maj7), m7♭5, °7, °(maj7), 7♯5, maj7♯5, 7♭5
- **Neuvièmes** : 9, maj9, m9, m(maj9), m7♭9
- **Altérés** : 7♭9, 7♯9, 7♯11, 7♭13, 9♯5, 9♭5, 7♯5♭9, 7♯5♯9, 7♭5♭9, 7♭5♯9, maj7♯11
- **Onzièmes et treizièmes** : 11, m11, maj9♯11, 13, maj13, m13, 13♭9, 13♯11
  (les 13e sans la 11e, comme on les joue d'habitude)

Jusqu'à 5 notes, les accords se renversent (jusqu'au 4e renversement) ; au-delà, ils restent
en position fondamentale. Les notes sont toujours orthographiées correctement
(Si♭°7 = Si♭, Ré♭, Fa♭, La♭♭ ; Fa♯7♯9 = …, Sol♯♯).
Quand deux lectures donnent exactement les mêmes notes avec la même basse
(Do6 = Lam7 au 1er renversement, Do sus2 au 1er renversement = Sol sus4 au 2e),
les deux réponses sont acceptées.

## Clavier

Le clavier montre environ une octave, en grand, et glisse tout seul pour cadrer les notes
de la question. Une touche ne réagit qu'à un vrai tapotement (pas en faisant défiler la page).
En « Trouver la note », on choisit puis on valide (ou on touche deux fois la même note) ;
c'est désactivable dans les réglages.

## Écran d'accueil

L'appli s'installe comme une appli : sur iPhone, Safari → Partager → « Sur l'écran d'accueil » ;
sur Android, Chrome → menu → « Ajouter à l'écran d'accueil ». Icônes dans `icons/`
(source : `icons/icon-source.svg`).

## Sauvegarde des scores

Réglages → Sauvegarde des scores : télécharger un fichier `.json` ou copier un code texte
(`SOLFEGE1:…`), puis l'importer sur un autre appareil ou une autre adresse du site.
À l'import, tout est revérifié : seules les valeurs connues sont gardées.

## Hébergement

Site statique, sans build. Il fonctionne sur GitHub Pages et sur Cloudflare Pages
(répertoire de sortie : racine du dépôt, aucune commande de build). Sur Cloudflare,
le fichier `_headers` ajoute les en-têtes de sécurité (CSP, anti-iframe, HSTS…).

## En local

Ouvrir `index.html` dans un navigateur. Pas de dépendance, pas de build.

## Mise en ligne

GitHub Pages, branche `main`, dossier racine. Quand une nouvelle version est en ligne,
un bandeau propose d'actualiser la page.

## Police

Archivo (SIL Open Font License), dans `fonts/`.
