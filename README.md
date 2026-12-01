# Au Platane

Site Astro pour le restaurant **Au Platane**.

## Lancer le projet

```bash
npm install
npm run dev
```

## Direction artistique et contenu de l’accueil

La refonte du 1er décembre 2026 reprend la palette crème, brun, olive et ocre du [compte Instagram Au Platane](https://www.instagram.com/auplatane_ardeche/), ses typographies à empattements, ses affiches et ses photos du lieu et de la cuisine.

- Les photos sélectionnées sur le compte sont dans `public/images/instagram/`. Les versions WebP des photos déjà présentes dans le projet sont dans `public/images/optimized/`. Les originaux sont conservés.
- La sélection permanente de la galerie se trouve dans `src/pages/index.astro`. Une galerie publiée depuis l’administration la remplace ; les photos restent agrandissables au clavier comme à la souris.
- L’agenda utilise les événements de l’administration et les annonces de secours dans `src/data/events.ts`. Le [tournoi d’échecs du 13 décembre 2026](https://www.instagram.com/auplatane_ardeche/p/DgXLEYhIiXC/) est issu de l’annonce Instagram. Une version administrée portant le même titre et la même date est prioritaire, y compris si elle est dépubliée. Retirer également l’annonce de secours si l’événement est annulé ou déplacé.
- Seuls les événements publiés, du jour ou à venir, apparaissent, dans l’ordre des dates (six au maximum). Le changement de jour suit le fuseau de Paris ; un onglet ouvert réévalue les dates chaque minute.
- Le rendez-vous huîtres du dimanche possède un bloc dédié avant les événements, avec le visuel du [reel d’annonce](https://www.instagram.com/auplatane_ardeche/reel/DgH0x4yR_7k/) et un accès dès l’accueil. Les dimanches de décembre 2026 sont définis dans `oysterSundays` (`src/data/events.ts`) ; les dates passées sont retirées et le bloc disparaît après le dernier dimanche. La récurrence jusqu’à fin décembre a été confirmée par le propriétaire ; le visuel original conserve la date du lancement du 29 novembre.
- Les styles publics sont dans `src/styles/public.css`, et la navigation et le pied de page dans `src/styles/shell.css`. L’administration conserve `src/styles/global.css`.

La carte fournie le 1er décembre 2026 est enregistrée dans l’administration et dans `src/data/menu.ts` pour l’affichage initial et le secours. Elle comporte trois entrées, trois plats et trois desserts ; le « Dessert du moment » n’a pas de prix renseigné. Les réservations se font par téléphone et le formulaire de contact prépare un email dans la messagerie du visiteur.

## Modifier la carte

Le site peut fonctionner de 2 façons.

### Option 1. Google Sheets

C’est l’option recommandée si vous ne voulez **pas utiliser Git** pour modifier la carte.

Le site sait lire une Google Sheet publique avec 3 onglets :

1. `Settings`
2. `Formules`
3. `Carte`

Il faut ensuite renseigner une seule variable d’environnement côté hébergement :

```bash
PUBLIC_GOOGLE_SHEET_ID=votre_id_google_sheet
```

Colonnes attendues :

#### Onglet `Settings`

| key | value |
| --- | --- |
| title | La cuisine du Platane |
| period | L’ardoise du moment |
| updated_at | 24 avril 2026 |
| intro | Carte à l’ardoise, courte et de saison |
| note | La carte change selon le marché |
| note | Appelez pour connaître les propositions du moment |

#### Onglet `Formules`

| name | price | description | active |
| --- | --- | --- | --- |
| Formule du moment | 24 € | Selon l’ardoise du jour | 1 |
| Pause salon de thé | 8 € | Boisson chaude et douceur | 1 |

#### Onglet `Carte`

| section | item | price | description | active |
| --- | --- | --- | --- | --- |
| Entrées | Oeufs mimosa | 8 € | Paprika fumé et herbes fraîches | 1 |
| Entrées | Velouté de saison | 9 € | Huile d’olive et croûtons dorés | 1 |
| Plats | Volaille rôtie | 18 € | Jus réduit et pommes grenaille | 1 |
| Desserts | Tarte fine | 8 € | Fruits du jour | 1 |

Une fois la feuille publiée, vous modifiez simplement la Google Sheet et le site affiche les changements sans passer par Git.

### Option 2. Fichier local de secours

Si la Google Sheet n’est pas encore configurée, le site utilise [`src/data/menu.ts`](./src/data/menu.ts).

Vous pouvez y changer :

- `period` pour la période ou l’ardoise affichée
- `updatedAt` pour la date de mise à jour
- `formulas` pour les formules
- `sections` pour les entrées, plats, desserts, boissons

## Publier la Google Sheet

Dans Google Sheets :

1. créez la feuille avec les 3 onglets
2. remplissez les colonnes indiquées ci-dessus
3. utilisez `Fichier > Partager > Publier sur le Web`
4. laissez la feuille accessible publiquement en lecture

## Variables d’environnement

Un exemple est fourni dans [`.env.example`](./.env.example).

Pour les reservations avec backend :

```bash
PUBLIC_RESERVATION_API_URL=http://127.0.0.1:8787
```

En production, cette variable doit pointer vers l'URL publique du backend reservations.
Le workflow GitHub Pages du projet la renseigne actuellement avec :

```bash
https://platane-backend.onrender.com
```

## Déploiement recommandé

Le plus simple :

1. stocker le code sur GitHub
2. connecter le dépôt à Vercel ou Netlify
3. laisser le déploiement automatique se faire à chaque mise à jour

### Pourquoi pas GitHub Pages seul ?

GitHub Pages fonctionne pour un site Astro statique, mais c’est moins pratique si vous voulez :

- un formulaire de contact réellement relié à un service d’envoi
- des previews automatiques par branche
- une configuration plus simple pour l’équipe

### Recommandation

- **GitHub** pour stocker le code
- **Vercel** ou **Netlify** pour l’hébergement

## Réservations avec backend

Le projet contient maintenant un backend separé dans [`backend/`](./backend) pour gerer :

- les demandes de reservation
- la capacite midi / soir
- le statut des reservations
- une page d'administration sur `/admin`

En local :

1. lancer le backend
2. lancer le front Astro
3. ouvrir `/admin`

```bash
cd backend
npm install
npm run prisma:generate
npm run prisma:migrate
npm run dev
```

```bash
npm run dev
```

L'URL du backend utilisee par le front se regle avec :

```bash
PUBLIC_RESERVATION_API_URL=http://127.0.0.1:8787
```

En production sur GitHub Pages, cette URL est injectee dans [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml).

Si vous voulez, la prochaine étape peut être :

- brancher un vrai formulaire d’envoi
- ajouter vos photos réelles
- connecter la Google Sheet réelle au site
