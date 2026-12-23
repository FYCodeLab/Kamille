# Kamille

[![Read in English](https://img.shields.io/badge/%F0%9F%87%AC%F0%9F%87%A7_Read_in_English-012169?style=for-the-badge)](README.md)

Kamille Code LED est un site de programmation pour les débutants, les enfants, les adolescents et les adultes curieux de robotique et d'ingénierie. L'utilisateur décrit une idée en français, une IA écrit un programme CircuitPython pour une matrice LED 16x16, et l'utilisateur envoie le code sur un ESP32-C3 SuperMini.

Application en ligne : **https://codekamille.netlify.app/** (protégée par mot de passe, voir ci-dessous)

![Le système Kamille : le site sur un ordinateur portable et la matrice LED 16x16 encadrée affichant un cœur rouge](assets/kamille-system.jpg)

*Le système Kamille : décrivez une idée sur le site, l'IA écrit le programme CircuitPython, et la matrice LED l'affiche.*

## Mode d'emploi

![L'application Kamille](assets/app-screenshot.png)

Ouvrez l'application en ligne et déverrouillez-la avec le mot de passe magique, puis :

1. Branchez l'ESP32-C3 à l'ordinateur avec un câble USB, puis cliquez sur le bouton de connexion en haut à droite (« ESP32-C3 · GPIO3 · non connecté »), choisissez « USB/JTAG » dans la fenêtre USB du navigateur, et cliquez sur « Connecter ». La pastille devient rouge quand la carte est connectée. (Chrome, Edge ou Opera uniquement.)
2. Écrivez votre idée dans la zone à gauche (« Dis à l'IA ce que tu veux créer »), par exemple « Dessine un cœur rouge qui bat trois fois, puis s'éteint. »
3. Cliquez sur « Générer le code ». Le programme Python apparaît dans l'éditeur à droite ; vous pouvez le lire et le modifier.
4. Cliquez sur « Envoyer sur l'ESP32 » pour envoyer le programme sur la carte. Il démarre aussitôt sur la matrice LED.
5. Appuyez sur Play pour le relancer, sur Stop pour l'arrêter et éteindre les LED. Pendant qu'un programme tourne, le code ne peut pas être modifié ; arrêtez-le d'abord.

## Vidéos

Trois courtes vidéos expliquent le kit. Elles défilent ci-dessous en aperçu animé ; cliquez sur l'une d'elles pour la regarder avec les contrôles du lecteur sur la [page vidéos](https://fycodelab.github.io/Kamille/videos.html). Chaque dossier vidéo dans `assets/videos/` contient aussi sa source Remotion dans un sous-dossier `source/`.

1. **C'est quoi, l'ESP32 ?** (23 s, voix française : Troy, ElevenLabs ; script et mp3 dans `assets/videos/01-esp32-cerveau/`)

[![C'est quoi, l'ESP32 ?](assets/videos/01-esp32-cerveau/preview.gif)](https://fycodelab.github.io/Kamille/videos.html#esp32)

2. **Comment brancher l'écran LED à l'ESP32** (37 s)

[![Comment brancher l'écran LED à l'ESP32](assets/videos/02-branchement-ecran/preview.gif)](https://fycodelab.github.io/Kamille/videos.html#branchement)

3. **Contenu et montage du kit** (20 s)

[![Contenu et montage du kit](assets/videos/03-contenu-montage-kit/preview.gif)](https://fycodelab.github.io/Kamille/videos.html#montage)

## Matériel

![Câblage ESP32-C3 SuperMini : matrice LED 16x16 sur GPIO3, bouton A sur GPIO0, bouton B sur GPIO4](assets/wiring-diagram.png)

- ESP32-C3 SuperMini, CircuitPython
- Matrice LED WS2812B, 16x16 (256 LED), données (DIN) sur GPIO3, alimentée par la broche 5V, niveau 10 (jamais plus de 15 par canal)
- Bouton A (gauche) sur GPIO0, bouton B (droite) sur GPIO4 ; A+B ensemble = troisième action, seulement si nécessaire. Pas de potentiomètre.
- Les programmes durent 60 secondes (programmes interactifs : 60 secondes après le dernier appui sur un bouton), puis éteignent toutes les LED (`try/finally`)
- Ne jamais utiliser GPIO6 : c'est l'horloge de la mémoire flash, il fait planter la carte (voir les notes ci-dessous)

## Fonctionnement

```
Idée de l'utilisateur (en français, 2000 caractères max)
  → kamillevapp.html  (aucune clé dans la page)
  → POST /.netlify/functions/chat  {prompt, model, password}
  → chat.js vérifie le mot de passe, crée une tâche, lance le worker en arrière-plan
  → chat-background.js ajoute le prompt système, appelle OpenRouter, stocke le résultat
  → la page interroge /.netlify/functions/chat-result jusqu'à ce que le code soit prêt
  → code CircuitPython renvoyé à la page, modifiable dans l'éditeur intégré
```

Le modèle de langage reçoit exactement deux messages, et aucune mémoire. Chaque génération repart de zéro :

1. **Message système** — un prompt système fixe en français (v2), environ 36 000 caractères, conservé côté serveur dans `netlify/functions/chat-background.js`, jamais dans le navigateur. Il définit le matériel fixe, le mapping en serpentin `xy_to_index`, le minuteur de 60 secondes avec extinction, les règles des boutons, dix dessins de référence, un moteur de défilement de texte non bloquant, une section serveur web (point d'accès « Kamille » sans mot de passe, http://192.168.4.1) et un refus de sécurité : les demandes inadaptées renvoient un petit programme valide qui affiche « Bien essayé, mais aujourd'hui c'est non ! » dans la console, sans rien afficher sur les LED.
2. **Message utilisateur** — le prompt tapé par l'utilisateur, tel quel, sans espaces superflus, 2000 caractères max. Rien d'autre n'est envoyé : pas de prompts précédents, pas de code de l'éditeur, pas d'image, pas de mot de passe, pas de nom.

Réglages : `temperature: 0.2`, `max_completion_tokens` 3 000 simple / 6 000 intermédiaire / 10 000 complexe, décidé par des mots-clés dans le prompt. L'utilisateur choisit le modèle dans un menu déroulant ; seuls ces 6 modèles sont autorisés :

- `openai/gpt-4.1-mini` (par défaut)
- `mistralai/mistral-small-3.2-24b-instruct`
- `mistralai/codestral-2508`
- `qwen/qwen3-coder-flash`
- `anthropic/claude-haiku-4.5`
- `anthropic/claude-sonnet-4.5`

## Le fichier de l'application : `kamillevapp.html`

Le fichier stable de l'application, une copie de la v13, **pas** une version numérotée. C'est le fichier que le site Netlify sert à la racine `/`.

- Pas de champ pour la clé OpenRouter, pas de clé dans le code, pas d'appel direct à OpenRouter.
- N'appelle que `/.netlify/functions/chat` (démarrer une tâche) et `/.netlify/functions/chat-result` (interroger le résultat).

Les versions archivées (v1 à v13, voir ci-dessous) et ce fichier apparaissent aussi sur GitHub Pages, mais la génération n'y fonctionne pas : la clé OpenRouter est cachée dans Netlify, côté serveur dans la fonction, et GitHub Pages n'a pas de fonction serveur. L'application ne fonctionne que sur Netlify.

## Les fonctions serveur : `netlify/functions/`

Trois fonctions Netlify (Node.js). La génération tourne dans une fonction en arrière-plan, car un long programme (un jeu, par exemple) prend bien plus que la limite de 10 secondes d'une fonction synchrone normale, qui échouait avant avec un simple HTTP 502.

- `chat.js` — vérifie le mot de passe, crée une tâche dans Netlify Blobs, lance le worker, renvoie l'identifiant de la tâche. Gère aussi le déverrouillage et la notification ntfy.
- `chat-background.js` — worker en arrière-plan (jusqu'à 15 minutes), seul endroit qui parle à OpenRouter. Vérifie le mot de passe à nouveau, ajoute le prompt système, stocke `{content, usage, model, level, finish_reason}` ou un message d'erreur dans Blobs.
- `chat-result.js` — la page l'interroge avec l'identifiant de la tâche ; renvoie `{status: "pending"}` jusqu'à ce que le résultat soit prêt, puis le renvoie une fois et le supprime.

- Clé uniquement depuis la variable d'environnement Netlify `OPENROUTER_API_KEY`. Jamais dans les fichiers, jamais dans le HTML, jamais dans le dépôt.
- Prompt système conservé côté serveur, dans le worker.
- Modèles autorisés uniquement : les 6 listés ci-dessus.
- Prompt de 2000 caractères max.

`netlify.toml` : publie `.`, fonctions dans `netlify/functions`, la racine `/` réécrit vers `/kamillevapp.html` (statut 200).

## Verrouillage par mot de passe

L'application s'ouvre sur un écran de verrouillage plein écran : **« Mot de passe magique »**.

- Le mot de passe n'existe que comme variable d'environnement Netlify `KAMILLE_PASSWORD`. Jamais dans le code ni dans le dépôt.
- Lettres majuscules uniquement (A–Z). Tout ce qui est tapé est mis en majuscules, tout ce qui n'est pas A–Z est supprimé. Le serveur compare en majuscules.
- Vérifié côté serveur dans `chat.js`, et à nouveau dans le worker, avant tout appel à OpenRouter. Mot de passe incorrect = 401, aucun coût.
- Le mot de passe n'est conservé que dans cet onglet du navigateur (`sessionStorage`). Fermez l'onglet, il se reverrouille.
- Chaque saisie du mot de passe (déverrouillage, correct ou incorrect) envoie une notification à un topic ntfy privé — le message indique seulement correct/incorrect, l'action et l'heure, jamais le mot de passe. La génération n'envoie aucune notification. Si ntfy est en panne, la vérification du mot de passe fonctionne quand même.

## Variables d'environnement (Netlify, jamais dans le dépôt)

| Variable | Ce que c'est |
|---|---|
| `OPENROUTER_API_KEY` | Clé OpenRouter, `sk-or-...` |
| `KAMILLE_PASSWORD` | Le mot de passe magique, lettres majuscules uniquement |

À définir dans Netlify : Site configuration → Environment variables, puis redéployer une fois (Deploys → Trigger deploy → Deploy site).

## Fichiers

| Fichier | Ce que c'est |
|---|---|
| `kamillevapp.html` | L'application en ligne (verrouillage + prompt + éditeur de code) |
| `netlify/functions/chat.js` | Démarre une tâche de génération, vérification du mot de passe, notification ntfy |
| `netlify/functions/chat-background.js` | Worker en arrière-plan : prompt système, appel OpenRouter, stocke le résultat |
| `netlify/functions/chat-result.js` | Interrogé par la page pour le résultat de la génération |
| `package.json` | Dépendance `@netlify/blobs` pour le stockage des tâches |
| `netlify.toml` | Build Netlify, fonctions, réécriture de la racine |
| `README.md` | Ce README en anglais |
| `assets/esp.png` | Schéma de câblage affiché dans l'application |
| `assets/wiring-diagram.png` | Schéma de câblage complet, section Matériel de ce README |
| `assets/app-screenshot.png` | Capture d'écran de l'application, section Mode d'emploi de ce README |
| `assets/kamille-system.jpg` | Photo du système (ordinateur portable et matrice LED encadrée), en haut de ce README |
| `assets/videos/` | Trois vidéos explicatives (ESP32, branchement, montage du kit), chacune avec son image d'aperçu et sa source Remotion dans son sous-dossier `source/` |
| `assets/pip.webp`, `assets/pip-padlock.webp` | Images de la mascotte (en-tête, page de mot de passe) |
| `assets/favicon.ico`, `assets/pip-icon.png` | Favicon / icône de l'application |
| `llmcompare.htm` | Une page qui envoie le même prompt à 6 modèles, du moins cher au plus cher, avec nombre de tokens et prix |
| `kamillev1.html` … `kamillev13.html` | Versions archivées, conservées, jamais remplacées (pas de v11) |

## Versions 1 à 13 (archives)

Les versions 1 à 13 sont des archives, conservées telles quelles et jamais remplacées. Elles ne génèrent plus de code : la clé OpenRouter est cachée dans Netlify, seule l'application en ligne sur Netlify fonctionne. Aucune v11 n'a été publiée (la v12 suit la v10), et `index.html` reste figé sur la v3.

- v13 : https://fycodelab.github.io/Kamille/kamillev13.html — prompt système : ergonomie des boutons — combinaison A+B (pas d'appui long) pour une troisième action, priorité absolue à A+B, fenêtre de détection 50–80 ms, anti-rebond, répétition symétrique
- v12 : https://fycodelab.github.io/Kamille/kamillev12.html — prompt système : « Priorité absolue — fonctionnalités essentielles et jouabilité » (test Tetris : la rotation est essentielle) + programmes de référence validés (texte défilant, adafruit_framebuf)
- v10 : https://fycodelab.github.io/Kamille/kamillev10.html — l'exemple de prompt est maintenant un placeholder gris (non soumis) ; prompt système : A = gauche, B = droite par défaut pour le déplacement horizontal
- v9 : https://fycodelab.github.io/Kamille/kamillev9.html — prompt système retravaillé : « Simplification intelligente » (préserver les actions essentielles, utiliser A/B/P si nécessaire, associer les actions supplémentaires à des appuis/combinaisons), mots-clés de jeu dans la détection de complexité, champ de règles supplémentaires supprimé
- v8 : https://fycodelab.github.io/Kamille/kamillev8.html — le tiroir Config est maintenant fixe, hors écran depuis le bord gauche ; prompt système : matériel fixe + contrôles A/B/P optionnels seulement si pertinents
- v7 : https://fycodelab.github.io/Kamille/kamillev7.html — le panneau Config est maintenant un tiroir flottant au-dessus du schéma de câblage (pas de reflow)
- v6 : https://fycodelab.github.io/Kamille/kamillev6.html — schéma de câblage (assets/esp.png) sous la zone de prompt
- v5 : https://fycodelab.github.io/Kamille/kamillev5.html — 6 modèles (Mistral Small 3.2, Codestral 2508, Qwen3 Coder Flash, GPT-4.1 mini ⭐, Claude Haiku 4.5, Claude Sonnet 4.5), estimation de coût retravaillée
- v4 : https://fycodelab.github.io/Kamille/kamillev4.html — ESP32-C3 SuperMini, GPIO7, test IA
- v3 : https://fycodelab.github.io/Kamille/kamillev3.html — menu déroulant de modèles (nano / mini / GPT-5 mini / GPT-4.1), panneau Config repliable, compteur tokens/coût pour les 4 modèles
- v2 : https://fycodelab.github.io/Kamille/kamillev2.html — GPT-4.1 mini, compteur tokens/coût
- v1 : https://fycodelab.github.io/Kamille/kamillev1.html — GPT-4o mini

## Notes tirées de l'expérience

Leçons tirées de la construction et de l'utilisation de Kamille, conservées ici pour ne pas les réapprendre deux fois.

### Câblage et matériel

- GPIO6 est l'horloge de la mémoire flash. Ne jamais l'utiliser comme bouton : il fait planter la carte et le REPL ne répond plus. C'est ce qui a causé l'erreur d'envoi ci-dessous.
- GPIO9 est la broche de démarrage (boot), pas GPIO0. Maintenir le bouton A au reset est sans danger.
- Le niveau des LED est 10, jamais plus de 15 par canal. La matrice est alimentée par la broche 5V de l'ESP32, gardez donc une faible luminosité et un courant limité.

### Quand la carte ne répond pas

- « Préparation de l'ESP32 — Pas de réponse attendue: ">>> " » signifie que la carte n'est pas au REPL : un programme tourne, ou elle a planté. Appuyez sur Stop, attendez que les LED s'éteignent, puis Envoyer.
- Mode sans échec (safe mode) : appuyez sur Reset, puis de nouveau sur Reset environ 1 seconde plus tard (un double-clic lent). La LED jaune clignote 3 fois et `code.py` ne s'exécute pas. Envoyez un nouveau programme, puis Reset une fois pour sortir.
- Après le branchement, Ctrl-C est ignoré pendant que `code.py` tourne. Stop fonctionne parce que les programmes générés écoutent le signal d'arrêt (`supervisor.runtime.serial_bytes_available`). Les anciens programmes sans cette vérification ne peuvent pas être arrêtés avant la fin de leurs 60 secondes.

### Programmes générés

- 60 secondes toujours. Les programmes interactifs comptent 60 secondes après le dernier appui sur un bouton, donc une partie en cours n'est jamais coupée.
- Boutons seulement si demandés ou essentiels. Une animation n'a jamais de boutons.
- Tout texte défile de droite à gauche par défaut. Un texte plus large que 16 colonnes (3 caractères ou plus) défile toujours, même si « fixe » est demandé. Largeur = caractères × 6 − 1, donc PAUL fait 23 pixels et SUZANNE 41. Un grand framebuffer ne fait pas tenir un texte long : l'écran reste de 16 colonnes, et centrer un texte long avec un `x_start` négatif coupe son début.
- L'écran est tourné de 90° dans le sens horaire ; le mapping `xy_to_index` le corrige. Les anciens programmes doivent être régénérés pour obtenir la correction.

### Comportement de l'application

- Branchement : `code.py` se charge dans l'éditeur et le programme reste arrêté. Appuyez sur Play pour le lancer.
- Le code ne peut pas être modifié pendant qu'un programme tourne. Arrêtez d'abord ; la modification n'est possible que lorsque l'écran est éteint.
- Après une mise à jour de l'application, rechargez en forçant (Ctrl+F5) ou le navigateur affiche l'ancienne page.
- Le mot de passe est en lettres majuscules uniquement, affiché en clair pour les utilisateurs. La notification ntfy n'est envoyée qu'au déverrouillage, jamais à la génération.
