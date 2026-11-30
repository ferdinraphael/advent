// Keep the canonical homepage fresh if a browser tab stays open overnight.
// Archive pages intentionally never advance: only / follows the current published day.
import { indiaDate } from '../data/date-navigation';

const app = document.querySelector<HTMLElement>('#app');
if (app?.dataset.liveHome === 'true') {
  const contentDate = app.dataset.contentDate;
  const homeUrl = app.dataset.homeUrl;
  const status = document.querySelector<HTMLElement>('#date-status');
  let checking = false;

  const checkForNewDay = async () => {
    if (!contentDate || !homeUrl || document.hidden || checking) return;
    const today = indiaDate();
    if (today <= contentDate) return;

    // The scheduled Pages build can run after midnight. Don't call yesterday "today".
    if (status) status.textContent = 'Latest available';

    checking = true;
    try {
      const response = await fetch(homeUrl, { cache: 'no-store' });
      if (!response.ok) return;
      const html = await response.text();
      const latestDate = new DOMParser().parseFromString(html, 'text/html')
        .querySelector<HTMLElement>('#app')?.dataset.contentDate;
      if (latestDate && latestDate > contentDate && latestDate <= today) {
        window.location.reload();
      }
    } catch {
      // Remain usable offline or during a delayed deployment; retry later.
    } finally {
      checking = false;
    }
  };

  window.addEventListener('pageshow', checkForNewDay);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) void checkForNewDay();
  });
  window.addEventListener('focus', checkForNewDay);
  window.setInterval(checkForNewDay, 2 * 60 * 1000);
  void checkForNewDay();
}
export {};
