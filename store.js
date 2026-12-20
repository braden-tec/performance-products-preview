'use strict';
// With no dialog support, anchors still lead to the visit block or the full-size photo.
if (typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal) {
  const maps = document.querySelector('#directions');
  const viewer = document.querySelector('#photo');
  const feature = document.querySelector('.feature');
  const featured = document.querySelector('#featured');
  const items = Array.from(document.querySelectorAll('.gallery a'));
  const photos = items.map(link => ({
    title: link.querySelector('span').textContent,
    alt: link.querySelector('img').alt,
    small: link.querySelector('img').getAttribute('src'),
    large: link.getAttribute('href')
  }));
  let featuredIndex = 0;
  let viewerIndex = 0;

  function openFrom(link, dialog, prepare) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (prepare) prepare();
      dialog.addEventListener('close', () => link.focus({preventScroll: true}), {once: true});
      dialog.showModal();
    });
  }
  for (const dialog of [maps, viewer]) {
    dialog.querySelector('.close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
  }
  maps.querySelector('#options').append(document.querySelector('.visit .maps').cloneNode(true));
  document.querySelectorAll('[data-maps]').forEach(link => openFrom(link, maps));

  function render(panel, index) {
    const n = (index + photos.length) % photos.length;
    const data = photos[n];
    const img = panel.querySelector('img');
    if (panel === feature) {
      featuredIndex = n;
      featured.setAttribute('href', data.large);
      featured.setAttribute('aria-label', `Enlarge photo: ${data.title}`);
      img.srcset = `${data.small} 512w, ${data.large} 1360w`;
    } else {
      viewerIndex = n;
    }
    img.alt = data.alt;
    img.src = data.large;
    panel.querySelector('.caption').textContent = data.title;
    panel.querySelector('.count').textContent = `${String(n + 1).padStart(2, '0')} / ${photos.length}`;
  }
  items.forEach((link, i) => {
    link.setAttribute('aria-label', `Enlarge photo: ${photos[i].title}`);
    openFrom(link, viewer, () => render(viewer, i));
    const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    icon.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS(icon.namespaceURI, 'use');
    use.setAttribute('href', '#zoom');
    icon.append(use);
    link.append(icon);
  });
  openFrom(featured, viewer, () => render(viewer, featuredIndex));
  feature.querySelector('.switch').hidden = false;
  for (const panel of [feature, viewer]) {
    const change = delta => render(panel, (panel === feature ? featuredIndex : viewerIndex) + delta);
    panel.querySelectorAll('[data-step]').forEach(button => {
      button.addEventListener('click', () => change(Number(button.dataset.step)));
    });
    panel.addEventListener('keydown', event => {
      if (event.altKey || event.metaKey || event.ctrlKey) return;
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        change(event.key === 'ArrowRight' ? 1 : -1);
      }
    });
  }
}
