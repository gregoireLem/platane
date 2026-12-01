export type MenuFormula = {
  name: string;
  price?: string;
  description: string;
};

export type MenuItem = {
  name: string;
  price?: string;
  description?: string;
};

export type MenuSection = {
  title: string;
  items: MenuItem[];
};

export const weeklyMenu = {
  "title": "La carte du moment",
  "period": "Cuisine de saison",
  "updatedAt": "1er décembre 2026",
  "intro": "Une cuisine simple, locale et faite sur place à partir de produits frais, pensée au rythme des arrivages et du territoire.",
  "weeklyMenu": {
    "label": "La carte du moment",
    "price": "",
    "description": "Les propositions changent régulièrement selon les arrivages.",
    "supplementPrice": "",
    "supplementDescription": ""
  },
  "formulas": [],
  "sections": [
    {
      "title": "Entrées",
      "items": [
        {
          "name": "Le potage Dubarry revisité",
          "price": "8 €",
          "description": ""
        },
        {
          "name": "Poireau rôti, sauce raifort et bleu d’Auvergne",
          "price": "8 €",
          "description": ""
        },
        {
          "name": "La terrine aux deux truites",
          "price": "9 €",
          "description": ""
        }
      ]
    },
    {
      "title": "Plats",
      "items": [
        {
          "name": "Le cordon bleu à l’Ossau-Iraty",
          "price": "19 €",
          "description": "Poulet fermier des Volailles du Velay, purée maison, légumes glacés du moment, sauce au parmesan et salade."
        },
        {
          "name": "Le Végé",
          "price": "17 €",
          "description": "Butternut braisé au four, polenta de sarrasin et chou-fleur en tempura."
        },
        {
          "name": "Le bourguignon croustillant",
          "price": "21 €",
          "description": "Cromesquis de bœuf, purée maison, légumes glacés du moment et jus réduit."
        }
      ]
    },
    {
      "title": "Desserts",
      "items": [
        {
          "name": "Dessert du moment",
          "price": "",
          "description": ""
        },
        {
          "name": "Espuma chocolat-café",
          "price": "6 €",
          "description": ""
        },
        {
          "name": "Brioche perdue aux zestes d’orange",
          "price": "8 €",
          "description": "Glace vanille et chantilly."
        }
      ]
    }
  ],
  "notes": [
    "Nos légumes sont bio et proviennent des Frères Royé."
  ]
} as const;
