(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hero = document.querySelector('.hero');
  const film = document.querySelector('.hero-film');
  const dock = document.querySelector('.film-dock');
  const toggle = document.querySelector('.film-toggle');
  const counter = document.querySelector('.film-count');
  const scene = document.querySelector('.film-scene');
  const bars = [...document.querySelectorAll('.film-bars i')];
  const scenes = ['Grounds maintenance', 'Plumbing service', 'Property repair'];
  let wantsPlayback = !reduced.matches && !navigator.connection?.saveData;
  let filmInView = false;

  function setFilmControl() {
    const playing = !film.paused;
    const label = playing ? 'Pause field film' : 'Play field film';
    toggle.classList.toggle('playing', playing);
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
  }

  function updateFilm() {
    if (!Number.isFinite(film.duration) || !film.duration) return;
    const progress = film.currentTime / film.duration * scenes.length;
    const current = Math.min(scenes.length - 1, Math.floor(progress));
    scene.textContent = scenes[current];
    counter.textContent = '0' + (current + 1) + ' / 03';
    bars.forEach((bar, i) => bar.style.setProperty('--fill', Math.min(1, Math.max(0, progress - i))));
  }

  function syncPlayback() {
    if (!filmInView || document.hidden || !wantsPlayback) {
      film.pause();
      return;
    }
    if (!film.hasAttribute('src')) film.src = film.dataset.src;
    film.muted = true;
    film.play().catch(setFilmControl);
  }

  dock.hidden = false;
  toggle.addEventListener('click', () => {
    wantsPlayback = film.paused;
    syncPlayback();
  });
  film.addEventListener('playing', () => film.classList.add('has-frame'));
  film.addEventListener('play', setFilmControl);
  film.addEventListener('pause', setFilmControl);
  film.addEventListener('timeupdate', updateFilm);
  film.addEventListener('error', () => {
    dock.hidden = true;
    film.classList.remove('has-frame');
  });
  new IntersectionObserver(([entry]) => {
    filmInView = entry.isIntersecting;
    syncPlayback();
  }).observe(hero);
  document.addEventListener('visibilitychange', syncPlayback);
  reduced.addEventListener('change', () => {
    wantsPlayback = !reduced.matches && !navigator.connection?.saveData;
    syncPlayback();
    queueScrollUpdate();
  });

  const sectorList = document.querySelector('.sector-list');
  const photo = document.querySelector('.sector-photo');
  const caption = document.querySelector('figcaption [data-caption]');
  const pictureCount = document.querySelector('.image-index');
  const sectorChoices = [...sectorList.querySelectorAll('input')];
  const descriptions = {
    hvac: 'A technician checks an outdoor condenser with manifold gauges.',
    build: 'Cranes above an active construction site.',
    field: 'Two utility workers service a power line from an aerial bucket.',
    plumbing: 'Gloved hands tighten a pipe connection.',
    systems: 'A technician works inside an industrial electrical cabinet.',
    facilities: 'A technician services a wall-mounted heating system in a workshop.',
    property: 'A grounds worker trims grass in the field.',
    roofing: 'A roofer installs shingles.',
    restoration: 'A worker resurfaces an interior wall with a plastering trowel.',
    construction: 'A paving crew lays fresh asphalt behind a paving machine.',
    janitorial: 'Two rope-access window cleaners wash the facade of a high-rise.'
  };
  let selection = 0;
  async function selectPhoto(input) {
    const request = ++selection;
    const preload = new Image();
    preload.src = 'media/sector-' + input.value + '.webp';
    try {
      await preload.decode();
      if (request !== selection) return;
      photo.src = preload.src;
      photo.alt = descriptions[input.value];
      caption.textContent = input.nextElementSibling.textContent;
      pictureCount.textContent = String(sectorChoices.indexOf(input) + 1).padStart(2, '0') + ' / 11';
      if (!reduced.matches) photo.animate([{opacity:.7}, {opacity:1}], {duration:240});
    } catch {
      if (request !== selection) return;
      const previous = sectorChoices.find(choice => photo.getAttribute('src').endsWith('sector-' + choice.value + '.webp'));
      if (previous) previous.checked = true;
    }
  }
  sectorList.addEventListener('change', event => selectPhoto(event.target));
  const restoredChoice = sectorChoices.find(choice => choice.checked);
  if (restoredChoice && !photo.getAttribute('src').endsWith('sector-' + restoredChoice.value + '.webp')) selectPhoto(restoredChoice);

  const menu = document.querySelector('.mobile-nav');
  const menuTrigger = menu.querySelector('summary');
  menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => { menu.open = false; }));
  document.addEventListener('click', event => {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      menuTrigger.focus();
    }
  });

  const statement = document.querySelector('.statement span');
  const words = statement.textContent.split(' ');
  statement.textContent = '';
  const wordNodes = words.map((word, i) => {
    const part = document.createElement('span');
    part.textContent = word;
    statement.append(part);
    if (i < words.length - 1) statement.append(' ');
    return part;
  });
  const steps = [...document.querySelectorAll('.steps li')];
  const meter = [...document.querySelectorAll('.process-meter i')];
  const signature = document.querySelector('.signature');
  const clamp = value => Math.max(0, Math.min(1, value));
  let scheduled = false;
  function updateScroll() {
    scheduled = false;
    const vh = window.innerHeight;
    const still = reduced.matches;
    const heroRect = hero.getBoundingClientRect();
    hero.style.setProperty('--erosion', still ? 0 : clamp(-heroRect.top / (vh * .44)));
    const pos = statement.getBoundingClientRect().top;
    const ink = still ? 1 : clamp((vh * .91 - pos) / (vh * .31));
    wordNodes.forEach((word, i) => {
      word.style.color = ink * words.length > i ? 'var(--ink)' : '#647662';
    });
    steps.forEach((step, i) => {
      const top = step.getBoundingClientRect().top;
      const progress = still ? 1 : clamp((vh * .82 - top) / (vh * .30));
      step.style.setProperty('--progress', progress);
      meter[i].classList.toggle('on', top < vh * .67);
    });
    const footerProgress = clamp((vh - signature.getBoundingClientRect().top) / (vh * .43));
    signature.style.setProperty('--rise', (still ? 0 : (1 - footerProgress) * 18) + 'px');
  }
  function queueScrollUpdate() {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(updateScroll);
    }
  }
  window.addEventListener('scroll', queueScrollUpdate, {passive:true});
  window.addEventListener('resize', queueScrollUpdate);
  document.fonts?.ready.then(queueScrollUpdate);
  updateScroll();
})();
