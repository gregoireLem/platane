import { announcedEvents, oysterSundays, type BistroEvent } from '../data/events';

export const parisDateKey = (date = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);

export const upcomingOysterDates = (now = new Date()) => oysterSundays.dates.filter(date => date >= parisDateKey(now));

export const oysterDateLabel = (dates: string[]) => `${dates.map(date => Number(date.slice(-2))).join(' · ')} décembre 2026`;

const eventKey = (event: BistroEvent) => `${event.eventDate.slice(0, 10)}:${event.title.trim().toLocaleLowerCase('fr')}`;

export const upcomingEvents = (events: BistroEvent[], now = new Date()) => {
  const today = parisDateKey(now);
  const unique = new Map<string, BistroEvent>();
  // The admin version takes priority over an announcement with the same title and date.
  [...announcedEvents, ...events].forEach(event => unique.set(eventKey(event), event));
  return [...unique.values()]
    .filter(event => event.isPublished && /^\d{4}-\d{2}-\d{2}/.test(event.eventDate) && event.eventDate.slice(0, 10) >= today && Number.isFinite(Date.parse(event.eventDate)))
    .sort((a, b) => a.eventDate.slice(0, 10).localeCompare(b.eventDate.slice(0, 10)))
    .slice(0, 6);
};

const escape = (value: string | null | undefined) => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[char]!));
const imageUrl = (value: string | null | undefined) => value && (/^https?:\/\//i.test(value) || /^\/(?!\/)/.test(value) || /^data:image\/(?:png|jpe?g|webp|gif);base64,/i.test(value)) ? escape(value) : '';
const linkUrl = (value: string | null | undefined) => value && /^(?:https?:\/\/|tel:)/i.test(value) ? escape(value) : '';

export const renderEventCards = (events: BistroEvent[]) => {
  if (!events.length) return '<div class="agenda-empty"><p class="eyebrow">À suivre</p><h3>Le prochain rendez-vous se prépare.</h3><p>Retrouvez les nouvelles dates et les nouvelles du bistrot sur Instagram.</p><a class="text-link" href="https://www.instagram.com/auplatane_ardeche/" target="_blank" rel="noopener noreferrer">Suivre la programmation</a></div>';
  return events.map(event => {
    const date = new Date(`${event.eventDate.slice(0, 10)}T12:00:00+01:00`);
    const label = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', weekday: 'long', day: 'numeric', month: 'long' }).format(date);
    const image = imageUrl(event.imageUrl);
    const cta = linkUrl(event.ctaUrl);
    const details = event.details?.trim();
    return `<article class="event-ticket" data-event-date="${escape(event.eventDate.slice(0, 10))}">
      ${image ? `<a class="event-ticket__poster" href="${cta || 'tel:0756444955'}" aria-label="${escape(event.title)} — ${escape(cta ? event.ctaLabel || 'voir les détails' : 'réserver par téléphone')}"><img src="${image}" alt="Affiche : ${escape(event.title)}" loading="lazy" width="484" height="640" /></a>` : '<div class="event-ticket__art" aria-hidden="true">On se<br /><em>retrouve ?</em></div>'}
      <div class="event-ticket__body"><time datetime="${escape(event.eventDate.slice(0, 10))}">${escape(label)}${event.eventTime ? ` · ${escape(event.eventTime)}` : ''}</time><h3>${escape(event.title)}</h3><p>${escape(event.summary)}</p>${details && details !== event.summary.trim() ? `<details class="event-ticket__details"><summary>Le programme en détail</summary><p>${escape(details)}</p></details>` : ''}<div class="event-ticket__actions"><a class="button button--primary" href="tel:0756444955">Réserver sa place</a>${cta ? `<a class="text-link" href="${cta}" target="_blank" rel="noopener noreferrer">${escape(event.ctaLabel || 'En savoir plus')}</a>` : ''}</div></div></article>`;
  }).join('');
};
