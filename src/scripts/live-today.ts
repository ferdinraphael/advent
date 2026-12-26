// The homepage follows the current date in India even when GitHub Actions
// delays the static deployment. Archive URLs remain fixed, not automatic.
// All JSON lives in the site's public GitHub repository; NEVER fetch a future date.
import { dateLabel, indiaDate, FIRST_ADVENT_DAY, LAST_PREPARED_DAY, dateHref } from '../data/date-navigation';

type DayData = {
  date: string;
  season: 'advent' | 'christmas';
  seasonLabel: string;
  observance: string;
  thought: string;
  visualColor: string;
  art: {kind: 'advent-wreath'; week: number} | {kind: 'special-day'; key: string};
};

const app = document.querySelector<HTMLElement>('#app');
if (app?.dataset.liveHome === 'true') {
  const buildDate = app.dataset.contentDate ?? '';
  const homeUrl = app.dataset.homeUrl ?? '/';
  const status = document.querySelector<HTMLElement>('#date-status');
  let shownDate = buildDate;
  let checking = false;

  // A featured final day can stay on the homepage after its calendar date.
  // Only describe the displayed date as Today while it really is today in India.
  function syncDateStatus() {
    if (!status) return;
    status.textContent = 'Today';
    status.style.display = shownDate === indiaDate() ? '' : 'none';
  }
  syncDateStatus();

  function showDay(day: DayData) {
    const season = document.querySelector<HTMLElement>('#day-season');
    const quote = document.querySelector<HTMLElement>('#day-quote');
    const label = document.querySelector<HTMLElement>('#display-date');
    const calendarButton = document.querySelector<HTMLButtonElement>('#open-calendar');
    const readingsLink = document.querySelector<HTMLAnchorElement>('#daily-mass-readings');
    const childrensLink = document.querySelector<HTMLAnchorElement>('#childrens-activities-link');
    const art = document.querySelector<HTMLElement>('#daily-art');

    if (!season || !quote || !label || !calendarButton || !art) return false;
    const templateId = day.art.kind === 'special-day' && day.art.key === 'christmas-nativity'
      ? 'christmas-art-template'
      : day.art.kind === 'special-day' && day.art.key === 'immaculate-conception'
      ? 'immaculate-art-template' : 'wreath-art-template';
    const template = document.getElementById(templateId) as HTMLTemplateElement | null;
    if (!template) return false;

    const fragment = template.content.cloneNode(true) as DocumentFragment;
    if (day.art.kind === 'advent-wreath') {
      if (!Number.isInteger(day.art.week) || day.art.week < 1 || day.art.week > 4) return false;
      for (const flame of fragment.querySelectorAll<SVGGElement>('[data-flame-index]')) {
        flame.style.display = Number(flame.dataset.flameIndex) <= day.art.week ? '' : 'none';
      }
      const wreath = fragment.querySelector<HTMLElement>('[data-wreath-week]');
      if (wreath) {
        wreath.dataset.wreathWeek = String(day.art.week);
        wreath.setAttribute('aria-label', `Minimalist line drawing of an Advent wreath with four candles; ${day.art.week} ${day.art.week === 1 ? 'candle is' : 'candles are'} lit.`);
      }
    }

    art.replaceChildren(fragment);
    app!.dataset.contentDate = day.date;
    app!.dataset.visualColor = day.visualColor;
    app!.dataset.season = day.season;
    const brand = document.querySelector<HTMLElement>('.brand');
    if (brand) brand.textContent = day.season.toUpperCase();
    const drawerSubtitle = document.querySelector<HTMLElement>('#drawer-season-subtitle');
    if (drawerSubtitle) drawerSubtitle.textContent = day.season === 'christmas' ? 'Christmas, a season of joy' : 'Advent, one day at a time';
    const calendarEyebrow = document.querySelector<HTMLElement>('#calendar-season-eyebrow');
    if (calendarEyebrow) calendarEyebrow.textContent = day.season === 'christmas' ? 'Advent & Christmas 2026' : 'Advent 2026';
    const calendarFooter = document.querySelector<HTMLElement>('#calendar-season-footer');
    if (calendarFooter) calendarFooter.textContent = day.season === 'christmas' ? 'You can revisit the days of Advent and Christmas Day.' : 'You can revisit past days. New days appear as Advent unfolds.';
    season.textContent = day.seasonLabel;
    quote.textContent = `“${day.thought}”`;
    label.textContent = dateLabel(day.date);
    calendarButton.setAttribute('aria-label', `Change date, currently ${dateLabel(day.date)}`);
    const [year, month, dayNumber] = day.date.split('-');
    if (readingsLink) {
      readingsLink.href = `https://bible.usccb.org/bible/readings/${month}${dayNumber}${year.slice(-2)}.cfm`;
      readingsLink.setAttribute('aria-label', `Daily Mass readings for ${day.date} on USCCB (opens in a new tab)`);
    }
    if (childrensLink) {
      const activitiesUrl = new URL('childrens-activities/', window.location.origin + homeUrl);
      activitiesUrl.searchParams.set('from', day.date);
      childrensLink.href = activitiesUrl.pathname + activitiesUrl.search;
    }
    document.title = `${day.season === 'christmas' ? 'Christmas' : 'Advent'} — ${day.observance}`;

    // The previous published day now has a dated archive URL.
    // Today's unreleased static URL stays unlinked: / is always the canonical today.
    const previous = document.querySelector<HTMLElement>(`[data-date="${shownDate}"]`);
    if (previous) {
      previous.classList.remove('selected');
      previous.removeAttribute('aria-current');
      if (previous instanceof HTMLAnchorElement && shownDate < day.date) {
        previous.href = dateHref(shownDate, homeUrl);
        previous.setAttribute('aria-label', `${dateLabel(shownDate)}, available`);
      }
    }
    const current = document.querySelector<HTMLElement>(`[data-date="${day.date}"]`);
    if (current) {
      const link = current instanceof HTMLAnchorElement
        ? current : document.createElement('a');
      if (link !== current) current.replaceWith(link);
      link.className = 'calendar-day available selected';
      link.dataset.date = day.date;
      link.textContent = String(Number(dayNumber));
      link.href = homeUrl;
      link.setAttribute('aria-label', `${dateLabel(day.date)}, available, selected, opens live homepage`);
      link.setAttribute('aria-current', 'date');
      link.removeAttribute('aria-disabled');
      link.removeAttribute('title');
      document.dispatchEvent(new CustomEvent('advent:show-month', {detail: day.date.slice(0, 7)}));
    }
    shownDate = day.date;
    syncDateStatus();
    return true;
  }

  async function checkForNewDay() {
    if (document.hidden || checking) return;
    const today = indiaDate();
    if (today <= shownDate || today < FIRST_ADVENT_DAY || today > LAST_PREPARED_DAY) return;
    checking = true;
    try {
      // We only read today's already-authored content, never a future date.
      const url = `https://raw.githubusercontent.com/ferdinraphael/advent/main/src/content/days/${today}.json`;
      const response = await fetch(url, {cache: 'no-store'});
      if (!response.ok) throw new Error('Daily content unavailable');
      const day = await response.json() as DayData;
      if (day.date !== today || typeof day.thought !== 'string' || !day.thought ||
          typeof day.seasonLabel !== 'string' || !day.art ||
          !['advent-wreath', 'special-day'].includes(day.art.kind)) {
        throw new Error('Invalid daily content');
      }
      showDay(day);
    } catch {
      syncDateStatus();
      // Continue showing a truthful date and try again when the page gains focus.
    } finally {
      checking = false;
    }
  }

  // After the scheduled static build catches up, switch back to its canonical markup.
  async function checkDeployment() {
    if (document.hidden || !buildDate || shownDate <= buildDate) return;
    try {
      const response = await fetch(homeUrl, {cache: 'no-store'});
      if (!response.ok) return;
      const html = await response.text();
      const publishedDate = new DOMParser().parseFromString(html, 'text/html')
        .querySelector<HTMLElement>('#app')?.dataset.contentDate;
      if (publishedDate && publishedDate >= shownDate) window.location.reload();
    } catch {
      // Network outages do not interrupt the already visible reading.
    }
  }

  const refresh = () => {
    syncDateStatus();
    void checkForNewDay().then(checkDeployment);
  };
  window.addEventListener('pageshow', refresh);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) refresh();
  });
  window.addEventListener('focus', refresh);
  window.setInterval(refresh, 2 * 60 * 1000);
  refresh();
}
export {};
