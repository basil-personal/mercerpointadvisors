(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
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
})();
