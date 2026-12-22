<h1 align="center">Monde des Robots</h1>

<p align="center">
  <b>Une ville animée où chaque agent d'IA de votre ordinateur devient un robot habitant, en temps réel.</b>
</p>

<p align="center"><a href="README.md">English</a> · <a href="README.pt-BR.md">Português</a> · <a href="README.es.md">Español</a> · <b>Français</b></p>

<p align="center">
  <img alt="Node.js 22.12+" src="https://img.shields.io/badge/node-%E2%89%A522.12-5fa04e?logo=node.js&logoColor=white" />
  <img alt="Version 1.0.0" src="https://img.shields.io/badge/version-1.0.0-f2a65a" />
  <img alt="Licence MIT" src="https://img.shields.io/badge/licence-MIT-4fa3ff" />
  <img alt="Interface en portugais, anglais, espagnol et français" src="https://img.shields.io/badge/interface-PT%20%C2%B7%20EN%20%C2%B7%20ES%20%C2%B7%20FR-a98bff" />
</p>

<p align="center">
  <img src="docs/screenshots/cidade-cartoon.png" width="820" alt="Ville Cartoon HD du Monde des Robots, avec des robots colorés qui travaillent dans les bâtiments et se promènent dans les rues" />
</p>

---

Vous laissez Claude Code tourner dans un projet, Codex dans un autre, Antigravity dans un troisième… et vous ne savez
plus qui fait quoi. Le **Monde des Robots** (Mundo dos Robôs) montre tout dans une seule ville : chaque agent est un
robot avec sa couleur et sa tête, qui va dans la salle du projet quand il travaille, lève la main quand il a besoin de
vous et sort se promener quand il s'arrête.

Tout tourne sur votre ordinateur. Le Monde des Robots lit seulement les sessions que les agents écrivent eux-mêmes sur
le disque ; il n'ouvre jamais de fichiers de mots de passe, de jetons ou d'identifiants.

## Sommaire

- [Ce qu'il y a dedans](#ce-quil-y-a-dedans)
- [Agents pris en charge](#agents-pris-en-charge)
- [Installation](#installation)
- [Mettre à jour](#mettre-à-jour)
- [Connecter vos propres bots](#connecter-vos-propres-bots)
- [Confidentialité](#confidentialité)
- [Configuration avancée](#configuration-avancée)
- [Développement](#développement)
- [Licence](#licence)

## Ce qu'il y a dedans

**Trois villes et le bureau.** Le sélecteur en haut change la carte :

| Thème | À quoi ça ressemble |
| --- | --- |
| **Ville Cartoon HD** (par défaut) | Une ville en dessin animé, avec des rues, des bâtiments et des habitants. |
| **Ville 2D** | La même ville en pixel art. |
| **Ville 3D** | La ville en 3D, avec une caméra libre. |
| **Bureau classique** | Une salle par projet, vue de dessus. |

<p align="center">
  <img src="docs/screenshots/cidade-2d.png" width="49%" alt="Ville 2D en pixel art" />
  <img src="docs/screenshots/cidade-3d.png" width="49%" alt="Ville 3D" />
</p>

Dans les villes, chaque agent réel prend l'emploi d'un habitant. Cliquer sur un robot fait suivre la caméra, et changer
de thème continue de suivre le même robot.

**Familles en haut.** Les boutons `Monde | Engenhocas | <vos bots>` filtrent l'écran :

- **Monde :** tous les robots ensemble, avec une carte de chiffres par famille.
- **Engenhocas** (« bidules ») : les agents de programmation (Claude Code, Codex, Antigravity…).
- **Vos propres bots :** chaque bot connecté reçoit son bouton et son bâtiment (par exemple « l'Empire de Geralt », un
  bot WhatsApp avec une équipe de robots, un par partie du bot).

**Carte de l'agent.** En cliquant sur un robot : ce qu'il fait en ce moment, le dossier, le modèle, les sous-agents,
le dernier outil utilisé et depuis combien de temps il est sur la tâche.

<p align="center">
  <img src="docs/screenshots/cartao-agente.png" width="420" alt="Carte d'un agent avec l'activité en cours, le dossier, le modèle et les sous-agents" />
</p>

**Tableau de bord.** Liste latérale des robots avec recherche, fil d'activité, utilisation des comptes Claude Code
(session de 5 heures et semaine), notifications quand un agent a besoin de vous, Tour (la caméra passe de robot en
robot) et mode visiteur.

<p align="center">
  <img src="docs/screenshots/painel.png" width="820" alt="Tableau de bord avec la liste des robots, l'activité et l'utilisation des comptes" />
</p>

**Mode visiteur.** Dans **Réglages**, chaque famille peut être réglée sur « Les visiteurs voient » ou « Vous seul
voyez ». Vous pouvez envoyer des liens personnels (`?convite=`) qui montrent une seule famille et peuvent être
révoqués à tout moment.

## Agents pris en charge

Chaque agent est détecté automatiquement, sans configuration, à partir des fichiers de session qu'il écrit lui-même.
Les sous-agents apparaissent avec la petite tête, dans la couleur de l'agent principal.

| Agent | Couleur | Où le Monde des Robots lit | Désactiver |
| --- | --- | --- | --- |
| Claude Code | ![#F2A65A](https://img.shields.io/badge/-F2A65A-F2A65A) orange | sessions et transcripts de chaque compte (`~/.claude*`) | — |
| Codex | ![#5FD3B0](https://img.shields.io/badge/-5FD3B0-5FD3B0) menthe | sessions Codex (`~/.codex*`) | `HABBLAUD_CODEX=0` |
| Antigravity | ![#A98BFF](https://img.shields.io/badge/-A98BFF-A98BFF) lavande | `~/.gemini/antigravity*/conversations` | `HABBLAUD_ANTIGRAVITY=0` |
| Grok Build | ![#A98BFF](https://img.shields.io/badge/-A98BFF-A98BFF) lavande | sessions Grok (`~/.grok*`) | `HABBLAUD_GROK=0` |
| OpenCode | ![#4FA3FF](https://img.shields.io/badge/-4FA3FF-4FA3FF) bleu | `~/.local/share/opencode/opencode.db` | `HABBLAUD_OPENCODE_LOCAL=0` |
| Kilo Code | ![#F5D547](https://img.shields.io/badge/-F5D547-F5D547) jaune | `~/.local/share/kilo/kilo.db` | `HABBLAUD_KILO=0` |
| Cline | ![#EDEFF5](https://img.shields.io/badge/-EDEFF5-EDEFF5) blanc | `~/.cline/data/db/sessions.db` (Cline 4+) et le globalStorage de l'éditeur | `HABBLAUD_CLINE=0` |
| Roo Code | ![#FF6FB5](https://img.shields.io/badge/-FF6FB5-FF6FB5) rose | tâches dans le globalStorage de VS Code, Cursor, Windsurf et VSCodium | `HABBLAUD_ROO=0` |
| GitHub Copilot CLI | ![#A3E635](https://img.shields.io/badge/-A3E635-A3E635) vert citron | `~/.copilot/session-state/<id>/events.jsonl` | `HABBLAUD_COPILOT=0` |
| Hermes | ![#E5484D](https://img.shields.io/badge/-E5484D-E5484D) rouge | `state.db` (seulement les tables `sessions` et `messages`) | `HABBLAUD_HERMES=0` |
| Kiro | ![#C04CF0](https://img.shields.io/badge/-C04CF0-C04CF0) magenta | `data.sqlite3` (seulement la table `conversations_v2`) | `HABBLAUD_KIRO=0` |
| DeepSeek Harness | ![#5B6CFF](https://img.shields.io/badge/-5B6CFF-5B6CFF) indigo | `~/.dsh/sessions` | `HABBLAUD_DSH=0` |
| Assistant / sous-agent | ![#9DB3C6](https://img.shields.io/badge/-9DB3C6-9DB3C6) gris | — | — |

Les couleurs et les têtes sont dans une seule table, [`shared/visual-agentes.ts`](shared/visual-agentes.ts).

D'autres outils peuvent entrer en envoyant des événements à `POST /api/external/events` (un exemple en ligne de
commande se trouve dans `scripts/agent-event.mjs`).

## Installation

**Prérequis :** Windows 10/11, macOS ou Linux ; **Node.js 22.12 ou plus récent** et npm ; Git.

```bash
git clone https://github.com/Naoriky-VFX/worldofrobots.git
cd worldofrobots
npm ci
npm run build
npm start
```

Ouvrez **http://localhost:4747** (le port par défaut ; pour le changer, utilisez `HABBLAUD_PORT`). Ensuite, ouvrez
n'importe quel agent pris en charge dans un projet et regardez son robot arriver.

**Facultatif :**

- `npm run mod:install` : installe le plugin Claude Code qui transmet l'utilisation des comptes (5 heures et semaine)
  et affiche, sous le prompt, qui vous attend. `npm run mod:uninstall` le retire.
- `npm run codex:install` : active les événements Codex en temps réel (qui a besoin de vous, fin de tour). Ensuite,
  approuvez les nouveaux hooks dans Codex, via `/hooks`.
- `npm run docker:up` : le lance dans Docker, avec redémarrage en même temps que Docker. Dans le conteneur, seuls
  Claude Code et Codex sont visibles ; pour les autres agents, utilisez le mode Node ci-dessus.
- **Windows, toujours allumé :** `servico-mundo-dos-robos.bat` démarre le serveur sur le port 4748, avec les données
  dans `%USERPROFILE%\.mundo-dos-robos`, et le relance s'il tombe. Placez un raccourci dans le dossier Démarrage.
- **Linux et WSL :** `npm run service:install` l'installe comme service utilisateur.

## Mettre à jour

**Depuis le Monde des Robots lui-même :** dans **Réglages › À propos**, le bouton **Mettre à jour maintenant**
récupère la dernière version depuis notre GitHub
([Naoriky-VFX/worldofrobots](https://github.com/Naoriky-VFX/worldofrobots)) et redémarre.

**En ligne de commande :**

```bash
git pull
npm ci
npm run build
```

Puis redémarrez le serveur (`npm start` ou le service). Le contenu de chaque version est dans
[`CHANGELOG.md`](CHANGELOG.md).

## Connecter vos propres bots

N'importe quel bot (WhatsApp, Discord, service client…) peut entrer dans le monde avec un bâtiment et une équipe de
robots, un par partie du bot. Il suffit de deux appels HTTP, faits **depuis le même ordinateur** :

1. **Bonjour** (`POST /api/bots/ola`) : présente le bot (nom, couleur, qui le voit) et l'équipe (nom, rôle et objet de
   chaque robot). Envoyez-le au démarrage puis toutes les 60 secondes ; c'est aussi le signal de vie.
2. **Événement** (`POST /api/bots/evento`) : dit ce que fait une partie : `trabalhando` (au travail), `parado` (à
   l'arrêt) ou `erro` (erreur), avec une étiquette générique facultative (« a cherché », « a calculé la simulation »).

```json
{ "bot": "financeiro", "robo": "pre-analise", "evento": "trabalhando", "rotulo": "calculou a simulação" }
```

Sans bonjour ni événement pendant 3 minutes, le bot est considéré comme éteint : ses robots partent et son bouton
devient gris. Les bots marqués `"visivel": "dono"` (par défaut) ne sont visibles que par vous.

**Règle de confidentialité :** le bot n'envoie que des étiquettes génériques, jamais de texte de conversation, de nom,
de téléphone, de numéro de document ni de montant. Le guide complet, avec tous les champs et objets, se trouve dans
[`docs/CONECTOR-DE-BOTS.md`](docs/CONECTOR-DE-BOTS.md) (en portugais). `HABBLAUD_BOTS=0` désactive le connecteur.

## Confidentialité

- **Tout en local.** Par défaut, le serveur n'accepte que les connexions du même ordinateur. Pas de télémétrie, pas de
  compte.
- **Lecture seule.** Les détecteurs lisent les sessions et les outils utilisés ; ils n'ouvrent jamais de fichiers
  d'identifiants (`auth.json`, `.env`, `secrets.json`, `.credentials.yaml`, tables de comptes) et n'écrivent jamais
  dans les dossiers des agents.
- **Secrets masqués.** Les jetons et mots de passe aux formats connus deviennent `***` avant d'arriver à l'écran.
- **Les visiteurs en voient moins.** Le port visiteurs (`HABBLAUD_PUBLICO_PORTA`) est en lecture seule et toujours
  filtré : ni e-mails, ni dossiers, ni utilisation des comptes, ni détails. Terminal, messages, approbations et Nouvel
  agent n'existent que pour le propriétaire, depuis le même ordinateur.
- **Le seul appel sortant** est la vérification de nouvelle version sur GitHub (toutes les 6 heures, sans rien envoyer
  sur vos sessions). `HABBLAUD_UPDATE_CHECK=0` la désactive.

## Configuration avancée

Tout fonctionne sans configuration. Si besoin, utilisez des variables d'environnement :

| Variable | Par défaut | Rôle |
| --- | --- | --- |
| `HABBLAUD_PORT` | `4747` | Port du serveur. |
| `HABBLAUD_HOST` | `127.0.0.1` | Interface d'écoute du serveur. Hors de l'ordinateur local, terminal et messages restent désactivés. |
| `HABBLAUD_DATA_DIR` | `~/.habblaud` | Où le Monde des Robots garde ses données (noms, salles, chronologie). |
| `HABBLAUD_CLAUDE_DIRS` | détection automatique | Dossiers des comptes Claude Code, séparés par des virgules. |
| `HABBLAUD_CODEX_DIRS` | détection automatique | Dossiers Codex, séparés par des virgules. |
| `HABBLAUD_ACCOUNTS` | — | JSON pour donner un nom, une lettre ou une couleur à chaque compte. |
| `HABBLAUD_LANG` | langue du système | Langue des textes du serveur : `pt-BR`, `en`, `es` ou `fr`. |
| `HABBLAUD_BOTS` | activé | `0` désactive le connecteur de bots. |
| `HABBLAUD_GERALT` / `HABBLAUD_GERALT_URL` | activé / `http://127.0.0.1:8765` | Adaptateur du bot Geralt. |
| `HABBLAUD_EXTERNAL` / `HABBLAUD_EXTERNAL_TTL` | activé / `30` | Événements d'outils externes, et minutes avant que le robot parte tout seul. |
| `HABBLAUD_PUBLICO_PORTA` | désactivé | Active le port visiteurs (ex. `4749`). |
| `HABBLAUD_PUBLICO_HOST` / `HABBLAUD_PUBLICO_URL` | `127.0.0.1` / — | Où écoute le port visiteurs, et l'adresse publique utilisée dans les liens. |
| `HABBLAUD_TERMINAL` | activé (local uniquement) | `0` désactive le terminal, les messages et l'éditeur de personnage. |
| `HABBLAUD_PTY` | désactivé | `1` active le terminal interactif et Nouvel agent. |
| `HABBLAUD_PUSH` | activé | `0` désactive les notifications. |
| `HABBLAUD_TIMELINE` | activé | `0` arrête l'enregistrement de la chronologie du jour. |
| `HABBLAUD_UPDATE_CHECK` | activé | `0` désactive la vérification de nouvelle version. |
| `HABBLAUD_OPENCODE_URL` | désactivé | Adresse d'un `opencode serve`, pour lire OpenCode en direct depuis son serveur. |
| `HABBLAUD_DEMO` | désactivé | `1` démarre avec des robots de démonstration. |

## Développement

```bash
npm run dev           # serveur avec rechargement automatique
npm run dev:client    # interface (Vite)
npm test              # tests (Vitest)
npm run typecheck     # types
npm run i18n:check    # textes dans les 4 langues
```

La ville se trouve dans `cidade/` et est assemblée par `npm run build:cidade`. Nouvelles versions : montez la version
dans `package.json`, écrivez sa section dans `CHANGELOG.md` et lancez `npm run release`.

## Licence

[MIT](LICENSE). Ce projet n'est affilié ni à Anthropic, ni à OpenAI, ni à Google, ni à GitHub, ni à aucun des autres
éditeurs d'agents cités ; les noms sont des marques de leurs propriétaires et n'apparaissent ici que pour indiquer avec
quoi le Monde des Robots fonctionne.

---

<sub>Initialement basé sur [Habblaud](https://github.com/marmottajr/habblaud), de Márcio Junior (MIT).</sub>
