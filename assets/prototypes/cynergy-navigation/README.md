# Cynergy Navigation

A working HTML, CSS and JavaScript build of the Cynergy intranet navigation, taken from the Figma file "Cynergy Information Architecture". No frameworks and no build step.

## Run it

Open `index.html` in a browser. That is all.

## What it does

- Main menu items (Our company, Work, People & culture, Tools & Support) and the stock ticker open their dropdown on click.
- Only one dropdown is open at a time. Clicking the open item again, clicking elsewhere, pressing Escape, or tabbing out of the dropdown closes it.
- Links underline on hover and on keyboard focus.
- Keyboard and screen reader friendly: menu buttons use `aria-expanded` and `aria-controls`, and focus returns to the button when Escape is pressed.

## Files

```
index.html     Markup for the bar and all five dropdowns
style.css      Styles, with design tokens at the top (:root)
script.js      Open and close behaviour
assets/        Logo and icons exported from Figma
assets/fonts/  Open Sans and Roboto (self-hosted, open source licences included)
```

## Notes

- All dropdown links point to `#` as placeholders. Replace them with real URLs.
- The stock price, change and date in the ticker are static text from the design.
- Segoe UI is used where it is installed (Windows). Everywhere else the page falls back to the bundled Open Sans, which is a close match.
- This is a desktop navigation. The Figma file has no mobile layout, so below roughly 1200px wide the bar becomes cramped.
