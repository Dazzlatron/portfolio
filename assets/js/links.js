// Makes each whole project tile on the home page clickable (desktop only).
// The destination is read from the tile's own "View case study" link, so
// reordering projects in projects-section.js can't put links out of sync.
document.addEventListener("DOMContentLoaded", function () {
  if (window.innerWidth < 768) return;

  document.querySelectorAll("#reveal-elements .project").forEach(function (project) {
    const link = project.querySelector("a.gradient-button[href]");
    if (!link || !link.getAttribute("href")) return;

    project.style.cursor = "pointer";
    project.classList.add("clickable");
    project.addEventListener("click", function (e) {
      // Let real link clicks (incl. ctrl/cmd-click for a new tab) behave normally
      if (e.target.closest("a")) return;
      window.location.href = link.href;
    });
  });
});
