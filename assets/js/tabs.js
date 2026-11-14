// Accessible tabs (WAI-ARIA tabs pattern). The markup stays as styled divs;
// roles, state and keyboard support are added here so the look is unchanged.
const tabs = Array.from(document.querySelectorAll(".tab"));
const highlight = document.querySelector(".highlight");
const tabList = document.querySelector(".tab-container");

if (tabs.length && tabList) {
  tabList.setAttribute("role", "tablist");
  if (highlight) highlight.setAttribute("aria-hidden", "true");

  tabs.forEach((tab, i) => {
    const index = tab.dataset.index;
    const panel = document.getElementById(`content-${index}`);
    const isActive = tab.classList.contains("active");

    tab.id = tab.id || `tab-${index}`;
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-selected", isActive ? "true" : "false");
    tab.setAttribute("tabindex", isActive ? "0" : "-1");
    tab.querySelectorAll("svg").forEach(svg => svg.setAttribute("aria-hidden", "true"));

    if (panel) {
      tab.setAttribute("aria-controls", panel.id);
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", tab.id);
      panel.setAttribute("tabindex", "0");
    }

    tab.addEventListener("click", () => selectTab(tab));
    tab.addEventListener("keydown", (e) => {
      let next = null;
      if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
      else if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (e.key === "Home") next = tabs[0];
      else if (e.key === "End") next = tabs[tabs.length - 1];
      else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectTab(tab); return; }
      if (next) {
        e.preventDefault();
        selectTab(next);
        next.focus();
      }
    });
  });
}

function selectTab(tab) {
  // Update active tab
  tabs.forEach(t => {
    t.classList.remove("active");
    t.setAttribute("aria-selected", "false");
    t.setAttribute("tabindex", "-1");
  });
  tab.classList.add("active");
  tab.setAttribute("aria-selected", "true");
  tab.setAttribute("tabindex", "0");

  // Slide highlight
  const index = tab.dataset.index;
  if (highlight) highlight.style.transform = `translateX(${index * 100}%)`;

  // Show matching content
  document.querySelectorAll(".tab-content").forEach(c => c.classList.remove("active"));
  const panel = document.getElementById(`content-${index}`);
  if (panel) panel.classList.add("active");
}
