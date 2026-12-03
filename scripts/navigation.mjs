import { readFileSync } from 'node:fs';

// [href, label, icon]
export const communityLinks = [
  ['https://discord.gg/P88g5WmsQS', 'Discord', 'discord'],
  ['https://x.com/splatico_game', 'X', 'x'],
  ['https://www.reddit.com/r/Splatico/', 'Reddit', 'reddit'],
  ['https://splatico.fandom.com/wiki/Splatico_Wiki', 'Wiki', 'fandom'],
];

const icon = name => readFileSync(new URL(`../src/assets/community-${name}.svg`, import.meta.url), 'utf8')
  .trim().replace(/class="[^"]*"/, 'class="icon"');

const external = 'target="_blank" rel="noopener noreferrer"';

// Square icon buttons: top right of the hero, and smaller in the footer.
const iconLinks = (className, size = '') => `<nav class="${className}" aria-label="Community">${communityLinks.map(([href, label, name]) =>
  `<a class="pixel-button button-dark button-icon${size}" href="${href}" ${external} aria-label="${label}" title="${label}">${icon(name)}</a>`).join('')}</nav>`;

export function pageParts(html) {
  return html
    .replace('<!-- COMMUNITY_LINKS -->', iconLinks('social'))
    .replace('<!-- FOOTER_LINKS -->', iconLinks('footer-social', ' button-icon-small'))
    .replace(/<!-- ICON (\w+) -->/g, (_, name) => icon(name));
}
