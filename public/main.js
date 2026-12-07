document.documentElement.classList.add('js');
const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
if (menu && nav) menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Close' : 'Menu';
  nav.classList.toggle('open', open);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu?.getAttribute('aria-expanded') === 'true') {
    menu.click(); menu.focus();
  }
});
const lightbox = document.querySelector('.lightbox');
if (lightbox) {
  const image = lightbox.querySelector('img');
  const caption = lightbox.querySelector('p');
  document.querySelectorAll('.gallery-item').forEach(button => button.addEventListener('click', () => {
    image.src = button.dataset.full;
    image.alt = button.querySelector('img').alt;
    caption.textContent = button.querySelector('span').textContent;
    lightbox.showModal();
  }));
  lightbox.querySelector('button').addEventListener('click', () => lightbox.close());
  lightbox.addEventListener('click', event => { if (event.target === lightbox) lightbox.close(); });
}

const film = document.querySelector('.landing-film');
if (film && 'IntersectionObserver' in window) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let autoPlayAllowed = !reducedMotion.matches && !navigator.connection?.saveData;
  // Once a visitor uses the player, leave playback entirely in their hands.
  film.addEventListener('pointerdown', () => { autoPlayAllowed = false; });
  film.addEventListener('keydown', () => { autoPlayAllowed = false; });
  film.addEventListener('musicrequested', () => { autoPlayAllowed = false; });
  reducedMotion.addEventListener('change', event => {
    if (event.matches) { autoPlayAllowed = false; film.pause(); }
  });
  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) film.pause();
      else if (autoPlayAllowed) { film.muted = true; film.play().catch(() => {}); }
    }
  }, { threshold: 0.25 });
  visibility.observe(film);
  document.addEventListener('visibilitychange', () => { if (document.hidden) film.pause(); });
}

const filmSound = document.querySelector('.film-sound');
if (film && filmSound) {
  filmSound.hidden = false;
  const updateSoundLabel = () => {
    filmSound.textContent = film.muted || film.volume === 0 ? 'Turn music on' : 'Mute music';
  };
  film.addEventListener('volumechange', updateSoundLabel);
  filmSound.addEventListener('click', () => {
    film.dispatchEvent(new Event('musicrequested'));
    const enable = film.muted || film.volume === 0;
    film.muted = !enable;
    if (enable) {
      film.volume = 1;
      film.play().catch(() => {});
    }
    updateSoundLabel();
  });
}
