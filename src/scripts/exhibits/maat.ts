// The build renders the reports so the audit stays in place while this module loads.
export async function mount(root: HTMLElement) {
  const buttons = root.querySelectorAll<HTMLButtonElement>('[data-runs] button');
  const receipts = root.querySelectorAll<HTMLElement>('[data-receipt]');
  for (const button of buttons) {
    button.disabled = false;
    button.addEventListener('click', () => {
      for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
      for (const receipt of receipts) {
        const active = receipt.dataset.receipt === button.dataset.name;
        receipt.setAttribute('aria-hidden', String(!active));
        receipt.classList.toggle('printing', active);
      }
    });
  }
}
