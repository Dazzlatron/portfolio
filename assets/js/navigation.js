class NavigationComponent extends HTMLElement {
  connectedCallback() {
    const homeLink = this.getAttribute('home-link') || '../#projects';
    const assetPath = this.getAttribute('asset-path') || '../assets';
    const aboutMeLink = this.getAttribute('about-me-link') || '../#about-me';

    const arrowSvg = (width = 12, height = 12) => `
      <svg class="arrow-svg" width="${width}" height="${height}" viewBox="0 0 13 13" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
        <path d="M12 12L1 1" stroke="#A6A6A6" stroke-width="2" stroke-linecap="round"/>
        <path d="M12 3V12H3" stroke="#A6A6A6" stroke-width="2" stroke-linecap="round"/>
      </svg>
    `;

    this.innerHTML = `
      <header id="mobile-tablet-header" class="header hidden project-nav">
        <div class="nav-wrapper">
          <div class="logo">
            <a href="/">
              <img class="top-nav-logo" src="${assetPath}/images/logo-animation_rollover_05.25.gif" alt="Daryn Higginson logo">
            </a>
          </div>

          <!-- Horizontal navigation for tablet (768-1180px) -->
          <ul class="nav-links-tablet" aria-label="Tablet navigation">
            <li><a href="${homeLink}">Projects</a></li>
            <li><a href="${aboutMeLink}">About me</a></li>
            <li><a href="#contact">Contact</a></li>
          </ul>

          <nav class="main-nav">
            <button type="button" class="menu-btn" id="menu-btn"
              aria-label="Open navigation menu"
              aria-expanded="false"
              aria-controls="nav-links-cs">
              <div class="menu-btn__burger"></div>
            </button>
            <button type="button" class="theme-switch" aria-label="Toggle dark/light mode">
              <div class="toggle-switch">
                <div class="toggle-ball"></div>
              </div>
            </button>
          </nav>
        </div>
      </header>

      <!-- Mobile navigation -->
      <ul class="nav-links" id="nav-links-cs" aria-label="Mobile navigation">
        <li class="nav-item">
          <a href="${homeLink}">
            <span class="nav-text">&nbsp;Projects&nbsp;</span>
            <span class="nav-arrow" aria-hidden="true"></span>
          </a>
        </li>
        <li class="nav-item">
          <a href="${aboutMeLink}">
            <span class="nav-text">&nbsp;About me&nbsp;</span>
            <span class="nav-arrow" aria-hidden="true"></span>
          </a>
        </li>
        <li><a href="#contact">Contact</a></li>
      </ul>

      <aside id="project-nav" class="side-nav" aria-label="Site navigation">
        <nav id="top-nav" aria-label="Page sections">
          <div class="nav-style">
            <img class="top-logo" src="${assetPath}/images/logo-animation_rollover_05.25.gif" alt="Daryn Higginson logo">

            <ul class="menu">
              <li class="nav-item">
                <a href="${homeLink}">
                  <span class="nav-text">&nbsp;Projects&nbsp;</span>
                  <span class="nav-arrow" aria-hidden="true">${arrowSvg(12, 12)}</span>
                </a>
              </li>
              <li class="nav-item">
                <a href="${aboutMeLink}">
                  <span class="nav-text">&nbsp;About me&nbsp;</span>
                  <span class="nav-arrow about-me" aria-hidden="true">${arrowSvg(12, 12)}</span>
                </a>
              </li>
              <li class="nav-item">
                <a href="#contact">
                  <span class="nav-text">&nbsp;Contact&nbsp;</span>
                  <span class="nav-arrow" aria-hidden="true">${arrowSvg(12, 12)}</span>
                </a>
              </li>
              <li>
                <button type="button" class="theme-switch padding-top-10" aria-label="Toggle dark/light mode">
                  <div class="toggle-switch">
                    <div class="toggle-ball"></div>
                  </div>
                </button>
              </li>
            </ul>
          </div>
        </nav>
        <div class="top" role="button" tabindex="0" aria-label="Back to top">
          <img class="to-top-icon" src="${assetPath}/images/to-top.svg" alt="">
        </div>
      </aside>
    `;
  }
}

customElements.define("navigation-component", NavigationComponent);
