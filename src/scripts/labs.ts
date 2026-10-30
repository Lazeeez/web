// Labs open on request in a dialog, so nothing runs until someone asks for it.

interface Runner {
  step: () => void;
  interval: number;
}

interface Lab {
  mount: (root: HTMLElement) => Runner | null | Promise<Runner | null>;
}

const loaders: Record<string, () => Promise<Lab>> = {
  epzero: () => import('./labs/epzero'),
  allfather: () => import('./labs/allfather'),
  khonsu: () => import('./labs/khonsu'),
  maat: () => import('./labs/maat'),
};

export async function openLab(name: string) {
  const dialog = document.createElement('dialog');
  dialog.className = 'lab-dialog';
  dialog.setAttribute('aria-label', 'Interactive lab');
  dialog.innerHTML = `
    <div class="lab-bar">
      <span>A browser model of the idea. The numbers on the page come from the real system.</span>
      <button class="chip" data-close>Close</button>
    </div>
    <div class="lab"><p class="lab-note">Loading the lab…</p></div>`;
  document.body.append(dialog);
  document.body.dataset.labOpen = 'true';
  document.dispatchEvent(new Event('labchange'));
  dialog.showModal();

  let timer = 0;
  dialog.querySelector('[data-close]')!.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    clearInterval(timer);
    dialog.remove();
    delete document.body.dataset.labOpen;
    document.dispatchEvent(new Event('labchange'));
  });

  const root = dialog.querySelector<HTMLElement>('.lab')!;
  const lab = await loaders[name]();
  const runner = await lab.mount(root);
  if (!runner) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) runner.step();
  else if (dialog.open) timer = window.setInterval(runner.step, runner.interval);
}
