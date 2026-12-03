import { readFileSync } from 'node:fs';

export const config = JSON.parse(readFileSync(new URL('../src/site-config.json', import.meta.url), 'utf8'));
if (!['soon', 'wishlist', 'buy'].includes(config.steamButtonMode)) {
  throw new Error('src/site-config.json: steamButtonMode must be "soon", "wishlist" or "buy".');
}
if (!Number.isInteger(config.launchYear) || config.launchYear < 2000 || config.launchYear > 2100) {
  throw new Error('src/site-config.json: launchYear must be a year between 2000 and 2100.');
}
const siteUrl = new URL(config.siteUrl);
if (siteUrl.protocol !== 'https:' || !siteUrl.pathname.endsWith('/')) {
  throw new Error('src/site-config.json: siteUrl must be an HTTPS URL ending in /.');
}
if (new URL(config.steamUrl).protocol !== 'https:') {
  throw new Error('src/site-config.json: steamUrl must be an HTTPS URL.');
}
export const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);

const labels = { soon: 'Wishlist soon', wishlist: 'Wishlist on Steam', buy: 'Buy on Steam' };

// "soon": the Steam page is not public yet. Steam buttons become plain labels and
// other Steam links (the footer) are left out.
function comingSoon(html) {
  return html.replace(/<a\b([^>]*)\bdata-link="steam"([^>]*)>([\s\S]*?)<\/a>/g, (link, before, after, content) => {
    const tag = before + after;
    const classes = /class="([^"]*)"/.exec(tag)?.[1] ?? '';
    if (!classes.includes('pixel-button')) return '';
    return `<span class="${classes} button-soon" aria-disabled="true">${content}</span>`;
  });
}

export function applySiteSettings(html) {
  const mode = config.steamButtonMode;
  html = html
    .replaceAll('{{STEAM_BUTTON_LABEL}}', labels[mode])
    .replaceAll('{{STEAM_URL}}', escapeHtml(config.steamUrl))
    .replaceAll('{{LAUNCH_NOTICE}}', mode === 'buy' ? '' : ` Launching ${config.launchYear}.`);
  return mode === 'soon' ? comingSoon(html) : html;
}
