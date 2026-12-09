import type { postInfo } from '../blog';

export function initBlog() {
  const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
  const toolbar = byId('post-toolbar');
  const search = byId<HTMLInputElement>('post-search');
  const sort = byId<HTMLSelectElement>('post-sort');
  const toggle = byId<HTMLButtonElement>('filter-toggle');
  const panel = byId<HTMLFormElement>('tag-filter');
  const tagSearch = byId<HTMLInputElement>('tag-search');
  const options = [...panel.querySelectorAll<HTMLInputElement>('input[name="tag"]')];
  const tags = new Set(options.map((option) => option.value));
  const active = byId('active-tags');
  const list = byId('post-list');
  const empty = byId('empty-posts');
  const status = byId('post-status');
  const posts: ReturnType<typeof postInfo>[] = JSON.parse(byId('post-index').textContent ?? '[]');
  const rows = new Map([...list.querySelectorAll<HTMLElement>('[data-url]')].map((row) => [row.dataset.url, row]));
  let selected = new Set<string>();

  function readUrl() {
    const params = new URLSearchParams(location.search);
    search.value = params.get('q') ?? '';
    sort.value = params.get('sort') === 'old' ? 'old' : 'new';
    selected = new Set((params.get('tags') ?? '').split(',').filter((tag) => tags.has(tag)));
  }

  function writeUrl(push: boolean) {
    const url = new URL(location.href);
    url.searchParams.delete('tags');
    url.searchParams.delete('q');
    url.searchParams.delete('sort');
    if (selected.size) url.searchParams.set('tags', [...selected].join(','));
    if (search.value.trim()) url.searchParams.set('q', search.value.trim());
    if (sort.value === 'old') url.searchParams.set('sort', 'old');
    if (url.href !== location.href) {
      if (push) history.pushState(null, '', url);
      else history.replaceState(null, '', url);
    }
  }

  function updatePosts() {
    const query = search.value.trim().toLowerCase();
    const ordered = sort.value === 'old' ? [...posts].reverse() : posts;
    let count = 0;
    for (const post of ordered) {
      const row = rows.get(post.url)!;
      const matchesTags = [...selected].every((tag) => post.tags.includes(tag));
      const matchesQuery = [post.title, post.excerpt, ...post.tags].some((text) => text.toLowerCase().includes(query));
      row.hidden = !matchesTags || !matchesQuery;
      if (!row.hidden) count++;
      list.append(row);
    }
    empty.hidden = count !== 0;
    status.textContent = count === 1 ? '1 post found.' : `${count} posts found.`;
  }

  function renderChips() {
    active.replaceChildren();
    active.hidden = selected.size === 0;
    for (const tag of selected) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'tag active';
      chip.dataset.tag = tag.toLowerCase();
      chip.setAttribute('aria-label', `Remove ${tag} filter`);
      chip.textContent = `${tag} ⊗`;
      chip.addEventListener('click', () => {
        selected.delete(tag);
        if (!panel.hidden) resetOptions();
        updateFilters();
        (active.querySelector('button') ?? toggle).focus();
      });
      active.append(chip);
    }
  }

  function updateFilters() {
    writeUrl(true);
    renderChips();
    updatePosts();
  }

  function findOptions() {
    const query = tagSearch.value.trim().toLowerCase();
    let found = false;
    for (const option of options) {
      const label = option.closest('label')!;
      label.hidden = !option.value.toLowerCase().includes(query);
      found ||= !label.hidden;
    }
    byId('no-tags').hidden = found;
  }

  function resetOptions() {
    tagSearch.value = '';
    for (const option of options) option.checked = selected.has(option.value);
    findOptions();
  }

  function close(returnFocus: boolean) {
    panel.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    if (returnFocus) toggle.focus();
  }

  toggle.addEventListener('click', () => {
    if (!panel.hidden) {
      close(true);
      return;
    }
    resetOptions();
    panel.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    tagSearch.focus();
  });
  panel.addEventListener('submit', (event) => {
    event.preventDefault();
    selected = new Set(options.filter((option) => option.checked).map((option) => option.value));
    updateFilters();
    close(true);
  });
  byId('clear-tags').addEventListener('click', () => {
    selected.clear();
    updateFilters();
    close(true);
  });
  tagSearch.addEventListener('input', findOptions);
  document.addEventListener('keydown', (event) => {
    if (!panel.hidden && event.key === 'Escape') {
      event.preventDefault();
      close(true);
    }
  });
  document.addEventListener('click', (event) => {
    if (!panel.hidden && event.target instanceof Node && !panel.contains(event.target) && !toggle.contains(event.target)) close(false);
  });
  search.addEventListener('input', () => {
    writeUrl(false);
    updatePosts();
  });
  sort.addEventListener('change', () => {
    writeUrl(true);
    updatePosts();
  });
  window.addEventListener('popstate', () => {
    close(false);
    readUrl();
    renderChips();
    updatePosts();
  });

  readUrl();
  renderChips();
  updatePosts();
  toolbar.hidden = false;
}
