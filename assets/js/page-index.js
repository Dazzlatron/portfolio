document.addEventListener('DOMContentLoaded', function () {
  const index = document.querySelector('.page-index');
  if (!index) return;

  const items = Array.from(index.querySelectorAll('.page-index-item'));
  const sections = items.map(function (item) {
    const href = item.querySelector('a').getAttribute('href');
    return document.getElementById(href.replace('#', ''));
  });

  let ticking = false;

  function updateSelection() {
    // Active = last anchor that has passed 35% of the way down the viewport
    const threshold = window.innerHeight * 0.35;
    let activeIdx = -1;
    sections.forEach(function (section, i) {
      if (section && section.getBoundingClientRect().top <= threshold) {
        activeIdx = i;
      }
    });
    items.forEach(function (item, i) {
      item.classList.toggle('selected', i === activeIdx);
    });
  }

  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      updateSelection();
      ticking = false;
    });
  });

  updateSelection();
});
