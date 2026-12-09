export function enhancePostContents() {
  const reading = document.querySelector('.post-reading--with-toc');
  const toc = reading?.querySelector<HTMLDetailsElement>('.post-toc');
  const body = reading?.querySelector('.post-body');
  if (!toc || !body) return;

  const desktop = window.matchMedia('(min-width: 641px)');
  toc.open = desktop.matches;
  desktop.addEventListener('change', (event) => { toc.open = event.matches; });

  for (const link of body.querySelectorAll<HTMLAnchorElement>('a[href]')) {
    if ((link.protocol === 'http:' || link.protocol === 'https:') && link.origin !== location.origin) {
      link.target = '_blank';
      link.rel = 'noopener';
    }
  }

  const links = new Map(
    [...toc.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')]
      .map((link) => [decodeURIComponent(link.hash.slice(1)), link]),
  );
  const headings = [...body.querySelectorAll<HTMLHeadingElement>('h2[id], h3[id]')];
  const footer = document.querySelector('.site-footer');
  for (const heading of headings) {
    const anchor = document.createElement('a');
    anchor.href = `#${encodeURIComponent(heading.id)}`;
    anchor.className = 'heading-anchor';
    anchor.setAttribute('aria-label', `Link to ${heading.textContent}`);
    heading.append(anchor);
  }

  let active: HTMLAnchorElement | undefined;
  function highlightSection() {
    const last = headings.at(-1);
    const lastSectionVisible = last && last.getBoundingClientRect().top < window.innerHeight
      && footer && footer.getBoundingClientRect().top < window.innerHeight;
    const current = lastSectionVisible
      ? last
      : headings.findLast((heading) => heading.getBoundingClientRect().top <= window.innerHeight * 0.3);
    const next = current ? links.get(current.id) : undefined;
    if (next === active) return;
    active?.removeAttribute('aria-current');
    next?.setAttribute('aria-current', 'location');
    active = next;
  }

  const observer = new IntersectionObserver(highlightSection, { rootMargin: '0px 0px -70% 0px' });
  for (const heading of headings) observer.observe(heading);
  if (footer) new IntersectionObserver(highlightSection).observe(footer);
  window.addEventListener('hashchange', highlightSection);
  highlightSection();
}
