import { loadRemoteMenu, type RuntimeMenu } from './menu-runtime';
import type { BistroEvent } from '../data/events';
import { renderEventCards, upcomingEvents, upcomingOysterDates, oysterDateLabel } from './events';

type GalleryPhoto = {
  id: string;
  title: string;
  category: string;
  alt?: string | null;
  imageUrl: string;
  sortOrder: number;
  isPublished: boolean;
};

type EditorialContent = {
  menu: RuntimeMenu;
  suggestions: {
    dish: string;
    drink: string;
    beer: string;
    updatedAt: string;
  };
  events: BistroEvent[];
  gallery: GalleryPhoto[];
};

const editorialContentCacheKey = 'au_platane_editorial_content_v1';
let contentRuntimeRequest: Promise<void> | null = null;

const readCachedEditorialContent = () => {
  try {
    const value = window.localStorage.getItem(editorialContentCacheKey);
    if (!value) return null;
    return JSON.parse(value) as EditorialContent;
  } catch (_error) {
    return null;
  }
};

const writeCachedEditorialContent = (content: EditorialContent) => {
  try {
    window.localStorage.setItem(editorialContentCacheKey, JSON.stringify(content));
  } catch (_error) {
    // The live content can still render without localStorage.
  }
};

const setText = (selector: string, value: string) => {
  if (!value) return;

  document.querySelectorAll<HTMLElement>(selector).forEach((element) => {
    element.textContent = value;
  });
};

const escapeHtml = (value: string | null | undefined) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');

const escapeUrl = (value: string | null | undefined) => {
  const url = String(value ?? '');
  if (!url.startsWith('data:image/') && !/^https?:\/\//.test(url)) return '';
  return escapeHtml(url);
};

const hiddenPriceValues = new Set([
  '',
  '0',
  '0€',
  '0 €',
  '0,0',
  '0,0€',
  '0,0 €',
  '0,00',
  '0,00€',
  '0,00 €',
  '0.0',
  '0.0€',
  '0.0 €',
  '0.00',
  '0.00€',
  '0.00 €'
]);

const normalizePriceValue = (value: string | null | undefined) =>
  String(value ?? '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');

const shouldShowPrice = (value: string | null | undefined) => !hiddenPriceValues.has(normalizePriceValue(value));

const formatPriceValue = (value: string | null | undefined) => {
  const price = String(value ?? '').trim();
  if (!price || price.includes('€')) return price;
  return /^\+?\d+(?:[,.]\d{1,2})?$/.test(price) ? `${price} €` : price;
};

const normalizeMenuLabel = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

const menuSectionId = (title: string) => {
  const normalized = normalizeMenuLabel(title);
  if (normalized.includes('partager')) return 'soir-a-partager';
  if (normalized.includes('douceurs') || normalized.includes('apres-midi')) return 'douceurs-apres-midi';
  return normalized.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
};

const isSweetsSection = (title: string) => {
  const normalized = normalizeMenuLabel(title);
  return normalized.includes('douceurs') || normalized.includes('apres-midi');
};

const publicMenuSectionTitle = (title: string) => {
  const normalized = normalizeMenuLabel(title);
  return normalized.includes('soir') && normalized.includes('partager') ? 'À partager' : title;
};

const publicMenuNote = (note: string) => {
  const normalized = normalizeMenuLabel(note);
  if (normalized.includes('tapas') || normalized.includes('menu de la semaine')) {
    return 'Pour connaître les plats et formules disponibles aujourd’hui, appelez-nous : l’ardoise peut changer d’un service à l’autre.';
  }

  return note;
};

const renderMenuSectionNav = (menu: RuntimeMenu) => {
  const node = document.querySelector<HTMLElement>('[data-menu-section-nav]');
  if (!node) return;

  const sweetsSection = menu.sections.find((section) => isSweetsSection(section.title));
  const sectionLinks = menu.sections
    .filter((section) => !isSweetsSection(section.title))
    .map(
      (section) =>
        `<a href="#${escapeHtml(menuSectionId(section.title))}">${escapeHtml(publicMenuSectionTitle(section.title))}</a>`
    )
    .join('');

  node.innerHTML = `
    <a href="#ardoise-du-moment">L’ardoise</a>
    ${sweetsSection ? '<a href="#douceurs-apres-midi">Douceurs</a>' : ''}
    ${sectionLinks}
  `;
};

const renderSuggestions = (suggestions: EditorialContent['suggestions']) => {
  const node = document.querySelector<HTMLElement>('[data-live-suggestions]');
  if (!node) return;

  const items = [
    ['Plat du jour', suggestions.dish],
    ['Boisson du moment', suggestions.drink],
    ['Bière pression', suggestions.beer]
  ].filter(([, value]) => value);

  if (!items.length) {
    node.hidden = true;
    return;
  }

  node.hidden = false;
  node.innerHTML = `
    <div class="section-heading">
      <p class="eyebrow">Aujourd'hui au comptoir</p>
      <h2>Les suggestions du moment.</h2>
      ${suggestions.updatedAt ? `<p class="lead">Mis à jour le ${escapeHtml(suggestions.updatedAt)}</p>` : ''}
    </div>
    <div class="live-suggestion-grid">
      ${items
        .map(
          ([label, value]) => `
            <article class="live-suggestion">
              <span>${escapeHtml(label)}</span>
              <strong>${escapeHtml(value)}</strong>
            </article>
          `
        )
        .join('')}
    </div>
  `;
};

let currentEvents: BistroEvent[] = [];

const renderEvents = (events: BistroEvent[]) => {
  currentEvents = events;
  const oysterDates = upcomingOysterDates();
  document.querySelectorAll<HTMLElement>('[data-oyster-promotion]').forEach(node => { node.hidden = !oysterDates.length; });
  if (oysterDates.length) setText('[data-oyster-dates]', oysterDateLabel(oysterDates));
  const node = document.querySelector<HTMLElement>('[data-event-list]');
  if (!node) return;
  const html = renderEventCards(upcomingEvents(events));
  if (node.innerHTML !== html) node.innerHTML = html;
};

// Keep a long-open tab current when a date expires in the restaurant's timezone.
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) renderEvents(currentEvents);
});
window.setInterval(() => renderEvents(currentEvents), 60_000);

const renderGallery = (gallery: GalleryPhoto[]) => {
  const node = document.querySelector<HTMLElement>('[data-gallery-grid]');
  if (!node) return;
  const photos = gallery.filter(photo => photo.isPublished && escapeUrl(photo.imageUrl)).sort((a, b) => a.sortOrder - b.sortOrder).slice(0, 9);
  // The permanent photo selection remains visible when the admin gallery is empty.
  if (!photos.length) return;
  node.innerHTML = photos.map(photo => `
    <figure class="moment">
      <button type="button" data-photo-button data-caption="${escapeHtml(photo.title)}" aria-label="Agrandir : ${escapeHtml(photo.title)}">
        <img src="${escapeUrl(photo.imageUrl)}" alt="${escapeHtml(photo.alt || photo.title)}" loading="lazy" width="480" height="640" />
        <span class="moment__zoom" aria-hidden="true">+</span>
      </button>
      <figcaption>${escapeHtml(photo.title)}</figcaption>
    </figure>
  `).join('');
};

const hydrateMenuDom = (menu: RuntimeMenu) => {
  setText('[data-menu-title]', menu.title);
  setText('[data-menu-period]', menu.period);
  setText('[data-menu-intro]', menu.intro);
  setText('[data-menu-source-badge]', 'Carte synchronisée depuis l’admin');

  const updatedLabel = menu.updatedAt ? `Mis à jour le ${menu.updatedAt}` : 'Carte mise à jour depuis l’admin';
  setText('[data-menu-updated-at]', updatedLabel);

  renderMenuSectionNav(menu);

  const sweetsCard = document.querySelector<HTMLElement>('[data-afternoon-sweets]');
  const sweetsList = document.querySelector<HTMLElement>('[data-afternoon-sweets-list]');
  if (sweetsCard && sweetsList) {
    const sweetsSection = menu.sections.find((section) => isSweetsSection(section.title));
    sweetsCard.hidden = !sweetsSection || sweetsSection.items.length === 0;
    sweetsList.innerHTML = sweetsSection
      ? sweetsSection.items
          .map(
            (item) => `
              <li>
                <div class="afternoon-sweets-card__item-head">
                  <strong>${escapeHtml(item.name)}</strong>
                  ${shouldShowPrice(item.price) ? `<span class="afternoon-sweets-card__price">${escapeHtml(formatPriceValue(item.price))}</span>` : ''}
                </div>
                ${item.description ? `<span>${escapeHtml(item.description)}</span>` : ''}
              </li>
            `
          )
          .join('')
      : '';
  }

  const sections = document.querySelector<HTMLElement>('[data-menu-sections]');
  if (sections) {
    sections.innerHTML = menu.sections
      .filter((section) => !isSweetsSection(section.title))
      .map(
        (section) => `
          <article class="menu-group is-visible" id="${escapeHtml(menuSectionId(section.title))}" data-reveal>
            <h2 class="menu-group__title">${escapeHtml(publicMenuSectionTitle(section.title))}</h2>
            <ul class="menu-list">
              ${section.items
                .map(
                  (item) => `
                    <li class="menu-list__item">
                      <div class="menu-list__head">
                        <h3 class="menu-list__name">${escapeHtml(item.name)}</h3>
                        ${shouldShowPrice(item.price) ? `<span class="menu-list__price">${escapeHtml(formatPriceValue(item.price))}</span>` : ''}
                      </div>
                      ${item.description ? `<p class="menu-list__description">${escapeHtml(item.description)}</p>` : ''}
                    </li>
                  `
                )
                .join('')}
            </ul>
          </article>
        `
      )
      .join('');
  }

  const notes = document.querySelector<HTMLElement>('[data-menu-notes]');
  if (notes) {
    notes.innerHTML = menu.notes.map((note) => `<li>${escapeHtml(publicMenuNote(note))}</li>`).join('');
  }
};

const hydrateEditorialContent = (content: EditorialContent) => {
  hydrateMenuDom(content.menu);
  renderSuggestions(content.suggestions);
  renderEvents(content.events);
  renderGallery(content.gallery);
};

export const initContentRuntime = async (apiRoot: string) => {
  renderEvents(currentEvents);
  const cachedContent = readCachedEditorialContent();
  if (cachedContent) {
    hydrateEditorialContent(cachedContent);
  }

  if (contentRuntimeRequest) {
    return contentRuntimeRequest;
  }

  contentRuntimeRequest = loadFreshEditorialContent(apiRoot, Boolean(cachedContent)).finally(() => {
    contentRuntimeRequest = null;
  });

  return contentRuntimeRequest;
};

const loadFreshEditorialContent = async (apiRoot: string, hasCachedContent: boolean) => {
  try {
    const response = await fetch(`${apiRoot}/content/editorial`, { cache: 'no-store' });
    if (!response.ok) throw new Error('content');
    const content = (await response.json()) as EditorialContent;

    writeCachedEditorialContent(content);
    hydrateEditorialContent(content);
  } catch (error) {
    if (!hasCachedContent) {
      console.error('Content runtime error:', error);
    }
  }
};

export { loadRemoteMenu };
