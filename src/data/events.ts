export type BistroEvent = {
  id: string;
  title: string;
  eventDate: string;
  eventTime?: string | null;
  summary: string;
  details?: string | null;
  imageUrl?: string | null;
  ctaLabel?: string | null;
  ctaUrl?: string | null;
  isPublished: boolean;
};

// Weekly continuation through the end of 2026 confirmed by Elisa & Flo.
export const oysterSundays = {
  dates: ['2026-12-06', '2026-12-13', '2026-12-20', '2026-12-27'],
  imageUrl: '/images/instagram/huitres-party.webp',
  instagramUrl: 'https://www.instagram.com/auplatane_ardeche/reel/DgH0x4yR_7k/'
};

// Announced on Instagram on 30 November 2026. Expired dates are filtered automatically.
export const announcedEvents: BistroEvent[] = [
  {
    id: 'instagram-tournoi-echecs-2026-12-13',
    title: 'Tournoi d’échecs',
    eventDate: '2026-12-13',
    eventTime: '15h',
    summary: 'Débutants ou confirmés, on se retrouve autour de l’échiquier ! Participation : 5 €. Des lots à gagner. Inscription par téléphone avant le 12 décembre.',
    imageUrl: '/images/instagram/tournoi-echecs.webp',
    ctaLabel: 'Voir l’annonce',
    ctaUrl: 'https://www.instagram.com/auplatane_ardeche/p/DgXLEYhIiXC/',
    isPublished: true
  }
];
