# Vue d'ensemble — données fournisseurs observées

La vue par défaut lit uniquement GET /api/supplier-history, route Preview
protégée par Vercel. Elle ne déclenche jamais POST /api/supplier-search et ne
charge aucune donnée de démonstration ni cache de session.

- Historique : dernier snapshot pour chaque couple plateforme/requête,
  limité aux 100 recherches les plus récentes. Une erreur de lecture affiche
  « indisponible » et des tirets, jamais des zéros fictifs.
- Offres : dédoublonnées par plateforme et URL HTTPS exacte (fragment ignoré),
  dernière collecte conservée. Ce n'est pas une identification SKU universelle.
- Fournisseurs : nombre de noms déclarés distincts par plateforme, à l'exclusion
  du nom inconnu ; ce n'est pas une vérification d'identité juridique.
- Prix et MOQ : tels que normalisés à la collecte, devise d'origine, non garantis.
  La date de collecte Mercantix est séparée de la date fournisseur si disponible.
- Les filtres et la pagination sont locaux. Actualiser relit Neon sans crédit API.SH.
- Ventes, stock physique, prix de revente et rentabilité réelle non connectés ;
  les modules de simulation restent indépendants et explicitement fictifs.
- Les recherches antérieures à l'activation Neon ne sont pas importées.
  Aucune transaction commerciale, modification du schéma ni secret ajouté.

Tests : tests/supplier-overview.test.ts couvre historique vide, dédoublonnage,
devises et liens invalides, noms inconnus et réponse invalide.
