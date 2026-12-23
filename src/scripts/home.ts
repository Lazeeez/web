import { startField } from './field';

const artwork = document.querySelector<HTMLElement>('[data-signal]');
if (artwork) startField(artwork);

const shelf = document.querySelector<HTMLElement>('[data-shelf]');
const filters = document.querySelector<HTMLElement>('.filters');
if (filters && shelf) {
  const choices = [...filters.querySelectorAll<HTMLButtonElement>('[data-filter]')];
  const projects = [...shelf.querySelectorAll<HTMLElement>('[data-project]')].map(item => ({
    item, button: item.querySelector<HTMLButtonElement>('.select')!,
    panel: item.querySelector<HTMLElement>('.detail')!,
  }));
  const narrow = matchMedia('(max-width: 860px)');
  const announce = filters.querySelector('[role="status"]')!;
  function select(id: string) {
    for (const { item, button, panel } of projects) {
      const active = item.id === id;
      button.setAttribute('aria-expanded', String(active));
      panel.hidden = !active;
    }
  }

  function filter(choice: HTMLButtonElement) {
    const slugs = choice.dataset.filter!.split(' ');
    choices.forEach(button => button.setAttribute('aria-pressed', String(choice === button)));
    for (const {item} of projects) item.hidden = !slugs.includes(item.dataset.project!);
    shelf!.style.setProperty('--count', String(slugs.length));
    select(narrow.matches ? '' : 'project-' + slugs[0]);
    announce.textContent = `Showing ${slugs.length} of ${projects.length} projects`;
  }

  for (const {item, button} of projects) {
    button.hidden = false;
    button.addEventListener('click', () => {
      const collapse = narrow.matches && button.getAttribute('aria-expanded') === 'true';
      select(collapse ? '' : item.id);
      if (narrow.matches && !collapse) button.scrollIntoView({block: 'start', behavior: 'instant'});
    });
  }
  choices.forEach(choice => choice.addEventListener('click', () => filter(choice)));
  narrow.addEventListener('change', () => {
    if (!narrow.matches && !projects.some(p => !p.panel.hidden)) {
      select(projects.find(p => !p.item.hidden)!.item.id);
    }
  });
  filter(choices[0]);
  shelf.dataset.ready = '';
  filters.hidden = false;
}
