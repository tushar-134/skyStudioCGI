export function initRoyalApp(): void {
  const menu = document.querySelector<HTMLButtonElement>('.menu-toggle');
  const nav = document.querySelector<HTMLElement>('#navigation');

  menu?.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open));
    nav?.classList.toggle('open', open);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav?.classList.contains('open')) {
      nav.classList.remove('open');
      menu?.setAttribute('aria-expanded', 'false');
      menu?.focus();
    }
  });

  // Portfolio category filters
  const filters = [...document.querySelectorAll<HTMLButtonElement>('[data-filter]')];
  const cards = [...document.querySelectorAll<HTMLElement>('[data-category]')];

  function applyFilter(rawCategory: string): void {
    const normalized = rawCategory.toLowerCase();
    const category = ['all', 'exterior', 'interior'].includes(normalized) ? normalized : 'all';

    filters.forEach((button) => {
      const value = (button.dataset.filter || '').toLowerCase();
      button.setAttribute('aria-pressed', String(value === category));
    });

    cards.forEach((card) => {
      const cardCat = (card.dataset.category || '').toLowerCase();
      card.hidden = category !== 'all' && cardCat !== category;
    });

    document.querySelector('.project-grid')?.classList.toggle('filtered', category !== 'all');
    const status = document.querySelector<HTMLElement>('.filter-status');
    if (status) {
      const visibleCount = cards.filter((card) => !card.hidden).length;
      status.textContent = `${visibleCount} projects shown`;
    }
  }

  filters.forEach((button) => {
    button.addEventListener('click', () => applyFilter(button.dataset.filter || 'all'));
  });
  if (filters.length) {
    applyFilter(new URLSearchParams(window.location.search).get('category') || 'all');
  }

  // Native dialog lightbox
  const dialog = document.querySelector<HTMLDialogElement>('#lightbox');
  const image = document.querySelector<HTMLImageElement>('#lightbox-image');
  const title = document.querySelector<HTMLElement>('#lightbox-title');
  const counter = document.querySelector<HTMLElement>('#lightbox-count');
  const prevBtn = dialog?.querySelector<HTMLButtonElement>('[data-prev]') ?? null;
  const nextBtn = dialog?.querySelector<HTMLButtonElement>('[data-next]') ?? null;
  const closeBtn = dialog?.querySelector<HTMLButtonElement>('[data-close]') ?? null;

  const triggers = [...document.querySelectorAll<HTMLElement>('[data-lightbox]')];
  let visible: HTMLElement[] = [];
  let current = 0;
  let returnFocus: HTMLElement | null = null;

  function showSlide(index: number): void {
    if (!visible.length || !image) return;
    current = (index + visible.length) % visible.length;
    const item = visible[current];
    image.src = item.dataset.lightbox || '';
    image.alt = item.dataset.alt || '';
    if (title) title.textContent = item.dataset.title || 'Project image';
    if (counter) counter.textContent = `${current + 1} / ${visible.length}`;
    if (prevBtn) prevBtn.hidden = visible.length < 2;
    if (nextBtn) nextBtn.hidden = visible.length < 2;
  }

  triggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      if (!dialog) return;
      visible = triggers.filter((t) => !t.closest('[hidden]'));
      returnFocus = trigger;
      showSlide(Math.max(0, visible.indexOf(trigger)));
      dialog.showModal();
      document.body.classList.add('modal-open');
      closeBtn?.focus();
    });
  });

  closeBtn?.addEventListener('click', () => dialog?.close());
  prevBtn?.addEventListener('click', () => showSlide(current - 1));
  nextBtn?.addEventListener('click', () => showSlide(current + 1));

  dialog?.addEventListener('close', () => {
    document.body.classList.remove('modal-open');
    returnFocus?.focus();
  });

  dialog?.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    ) {
      dialog.close();
    }
  });

  dialog?.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      showSlide(current + 1);
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      showSlide(current - 1);
    }
  });
}
