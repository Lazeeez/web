import { startField } from './field';
import { ja } from './text';

// Walkthroughs used to live on this page. Old links still reach them.
const tour = location.hash.match(/^#tour-([a-z-]+)$/)?.[1];
if (tour && document.getElementById('project-' + tour)) location.replace(`${ja ? '/ja' : ''}/work/${tour}#how`);

const artwork = document.querySelector<HTMLElement>('[data-signal]');
if (artwork) startField(artwork);

// Wide screens show one project beside the list. Phones open each project in place.
const shelf = document.querySelector<HTMLElement>('[data-shelf]')!;
const rows = [...shelf.querySelectorAll<HTMLElement>('[data-project]')];
const buttons = rows.map(row => row.querySelector<HTMLButtonElement>('.select')!);
const narrow = matchMedia('(max-width: 860px)');
const expanded = (row: HTMLElement) => row.hasAttribute(narrow.matches ? 'data-open' : 'data-active');
const announce = () => buttons.forEach((button, i) => button.setAttribute('aria-expanded', String(expanded(rows[i]))));

function choose(index: number) {
  if (narrow.matches) rows[index].toggleAttribute('data-open');
  else {
    rows.forEach((row, i) => row.toggleAttribute('data-active', i === index));
    shelf.style.setProperty('--at', String(index));
  }
  announce();
}

buttons.forEach((button, index) => {
  button.addEventListener('click', () => choose(index));
  button.addEventListener('keydown', event => {
    const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
    const next = buttons[index + step];
    if (!step || !next) return;
    event.preventDefault();
    next.focus({ preventScroll: true });
    next.scrollIntoView({ block: 'nearest' });
    if (!narrow.matches) choose(index + step);
  });
});
narrow.addEventListener('change', announce);
announce();
