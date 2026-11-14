document.addEventListener('DOMContentLoaded', function() {
    const themeSwitches = document.querySelectorAll('.theme-switch');

    // Check for saved theme preference, default to dark if none or storage is blocked
    let savedTheme = null;
    try {
        savedTheme = localStorage.getItem('theme');
    } catch (e) {}
    const currentTheme = savedTheme || 'dark'; // Default to dark

    // Apply the theme (dark is default, only remove if explicitly light)
    if (currentTheme === 'light') {
        document.body.classList.remove('dark-mode');
    } else {
        document.body.classList.add('dark-mode');
    }

    // Sync aria-pressed and aria-label on every toggle button to match current mode
    function syncThemeAriaState() {
        const isDark = document.body.classList.contains('dark-mode');
        themeSwitches.forEach(btn => {
            btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
            btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
        });
    }

    // Set correct initial state
    syncThemeAriaState();

    // Handle theme switch click for all toggles
    themeSwitches.forEach(themeSwitch => {
      themeSwitch.addEventListener('click', function() {
        document.body.classList.toggle('dark-mode');
        const theme = document.body.classList.contains('dark-mode') ? 'dark' : 'light';
        try {
            localStorage.setItem('theme', theme);
        } catch (e) {}
        syncThemeAriaState();
      });
    });
});
