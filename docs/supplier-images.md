# Images des offres fournisseurs
Les réponses normalisées conservent désormais l'URL de l'image fournie par
Alibaba ou 1688 (champ `image`, ou première URL valide de `images`).
Seuls les liens HTTPS du CDN alicdn.com sont acceptés. Les images sont chargées
directement par le navigateur, sans proxy serveur ni recherche d'image de substitution.
Une photo absente ou inaccessible affiche un état neutre.

Dans la Vue d'ensemble, « Récupérer les photos · 0 crédit » utilise uniquement les
endpoints de compte et de récupération d'API.SH :
https://api.sh/docs (sections Account API et Fetch a past response again).
Le re-téléchargement est annoncé gratuit pendant 30 jours. Il est limité aux cinq
identifiants récents par plateforme et à dix réponses par action. En cas d'échec
de lecture des logs, l'identifiant exact d'une requête peut être saisi.
Aucune recherche fournisseur nouvelle n'est lancée. Les prix, MOQ, dates et
nombre de snapshots préexistants restent inchangés. Seules les photos manquantes
associées au même couple plateforme/requête et à la même URL produit sont enrichies.
L'identifiant de requête et la clé restent côté serveur sauf saisie manuelle de
l'identifiant dans l'interface protégée. Ne jamais journaliser la clé ni les données brutes.
Les photos archivées sont indicatives et peuvent ne plus être accessibles sur le CDN.
Les conditions de réutilisation des contenus fournisseurs s'appliquent.

Les titres sont affichés sur deux lignes avec expansion locale, dans les cartes
et dans le tableau. La navigation latérale autorise les retours à la ligne.
Tests : tests/supplier-images.test.ts.

## Ajustement de la vue
La table utilise des largeurs fixes : Produit 42 %, Fournisseur 15 %, les
autres colonnes se partagent le solde. Les miniatures (80 px) s'agrandissent au
survol, au focus clavier ou au clic. Escape, le défilement ou la perte de focus
ferment l'aperçu ; la photo reste la même que celle enregistrée. L'interface
distingue URL non enregistrée et image inaccessible, et indique le nombre de
photos enregistrées. Les logs JSON et NDJSON et réponses archivées encapsulées
sont acceptés avec des diagnostics explicites. Le fallback par Request ID reste
disponible et ne lance aucune nouvelle collecte.
