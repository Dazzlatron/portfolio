document.addEventListener("DOMContentLoaded", function () {
    const header = document.getElementById("mobile-tablet-header");
    const menuBtn = document.getElementById("menu-btn");
    const navLinks = document.querySelector(".nav-links");
    const hero = document.getElementById("hero-section");
    const links = document.querySelectorAll(".nav-links li");

    // Check if we're on a project page (not index.html)
    const isProjectPage = window.location.pathname !== '/' &&
                         window.location.pathname !== '/index.html' &&
                         !window.location.pathname.endsWith('index.html');

    function updateHeaderVisibility() {
      const width = window.innerWidth;

      // Always disconnect observer before re-evaluating
      if (window.heroObserver && hero) {
        window.heroObserver.disconnect();
        window.heroObserver = null;
      }

      if (width < 1180) {
        // For mobile and tablet (below 1180px), always show header
        header.classList.remove("hidden");
      } else {
        header.classList.add("hidden");
      }
    }

    window.addEventListener("resize", updateHeaderVisibility);
    updateHeaderVisibility();

    // Helper: sync hamburger ARIA state with the actual open/closed state
    function setMenuOpen(isOpen) {
      if (!menuBtn) return;
      menuBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
      menuBtn.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
    }

    // Toggle Menu
    if (menuBtn) {
      // Ensure correct initial state
      setMenuOpen(false);

      menuBtn.addEventListener("click", () => {
        const isOpen = navLinks.classList.toggle("open");
        menuBtn.classList.toggle("open");
        links.forEach(link => link.classList.toggle("fade"));
        setMenuOpen(isOpen);
      });
    }

    // Add click event to each nav link — close menu and reset ARIA
    links.forEach(link => {
      link.addEventListener('click', (e) => {
        // Don't close menu if clicking on overview link (dropdown)
        if (link.querySelector('.overview-link')) {
          return;
        }
        menuBtn.classList.remove('open');
        navLinks.classList.remove('open');
        setMenuOpen(false);
      });
    });

    // Handle mobile submenu dropdowns
    const overviewLinks = document.querySelectorAll('.overview-link');
    overviewLinks.forEach(overviewLink => {
      overviewLink.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();

        // Toggle the active class on the overview link
        overviewLink.classList.toggle('active');

        // Find the associated submenu
        const submenu = overviewLink.closest('li').querySelector('.t-submenu');
        if (submenu) {
          const submenuOpen = submenu.classList.toggle('open');
          overviewLink.setAttribute('aria-expanded', submenuOpen ? 'true' : 'false');
        }

        // Close other open submenus
        overviewLinks.forEach(otherLink => {
          if (otherLink !== overviewLink) {
            otherLink.classList.remove('active');
            otherLink.setAttribute('aria-expanded', 'false');
            const otherSubmenu = otherLink.closest('li').querySelector('.t-submenu');
            if (otherSubmenu) {
              otherSubmenu.classList.remove('open');
            }
          }
        });
      });
    });

    // Mobile header behavior
    const mobileHeader = document.getElementById('mobile-tablet-header');
    const mobileNavLinks = document.querySelector('.nav-links');

    if (mobileHeader) {
      // Close mobile nav on scroll and reset ARIA
      window.addEventListener('scroll', () => {
        if (mobileNavLinks && mobileNavLinks.classList.contains('open')) {
          mobileNavLinks.classList.remove('open');
        }
        if (menuBtn && menuBtn.classList.contains('open')) {
          menuBtn.classList.remove('open');
          setMenuOpen(false);
        }
      });
    }

    // Keyboard activation for the to-top role="button" element
    const toTopBtn = document.querySelector('.top[role="button"]');
    if (toTopBtn) {
      toTopBtn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          // The scroll handler lives on the icon inside the button
          (toTopBtn.querySelector('.to-top-icon') || toTopBtn).click();
        }
      });
    }
});
