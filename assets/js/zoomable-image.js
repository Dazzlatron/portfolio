/*
 * Zoomable images
 * Any <img class="zoomable"> opens in a lightbox modal showing the whole
 * image fitted to 80% of the viewport width (see .zoom-container in
 * image-styles.css). Long images scroll vertically. Clicking the image
 * toggles full (natural) size. Close with the button, Escape, or a
 * click on the backdrop.
 */
document.addEventListener("DOMContentLoaded", function () {
    const zoomableImages = document.querySelectorAll(".zoomable");
    if (!zoomableImages.length) return;

    // ---- Build one shared modal ----
    const modal = document.createElement("div");
    modal.className = "zoom-container";
    modal.hidden = true;
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-label", "Enlarged image");

    const figure = document.createElement("figure");
    figure.className = "zoom-figure";

    const modalImage = document.createElement("img");
    modalImage.className = "zoom-image";
    modalImage.alt = "";

    const closeButton = document.createElement("button");
    closeButton.type = "button";
    closeButton.className = "close";
    closeButton.innerHTML = "&times;";
    closeButton.setAttribute("aria-label", "Close enlarged image");

    // Hint bar telling people how to zoom; also read out by screen readers
    const hint = document.createElement("p");
    hint.className = "zoom-hint";
    hint.id = "zoom-hint";
    modal.setAttribute("aria-describedby", "zoom-hint");

    figure.appendChild(modalImage);
    modal.appendChild(figure);
    modal.appendChild(closeButton);
    modal.appendChild(hint);
    document.body.appendChild(modal);

    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    function updateHint() {
        const full = modal.classList.contains("is-full");
        const enlargeable = modalImage.classList.contains("can-enlarge");
        if (isTouch) {
            hint.textContent = full ? "Tap the image to fit."
                : enlargeable ? "Tap the image for full size." : "Tap to close.";
        } else if (full) {
            hint.textContent = "Click the image or press − to fit. Esc to close.";
        } else if (enlargeable) {
            hint.textContent = "Click the image or press + for full size. Esc to close.";
        } else {
            hint.textContent = "Press Esc or click to close.";
        }
    }

    let trigger = null;
    let currentSrc = null;

    // Prefer an "_dark" variant of the image if one exists (it reads better
    // on the dark overlay). Results are cached so we only check once per image.
    const darkVariantCache = {};
    function showBestSource(src) {
        currentSrc = src;
        modalImage.src = src;
        const darkSrc = src.replace(/\.(png|jpe?g)(\?.*)?$/i, "_dark.$1$2");
        if (darkSrc === src) return;

        if (darkVariantCache[src] !== undefined) {
            if (darkVariantCache[src]) modalImage.src = darkSrc;
            return;
        }
        const probe = new Image();
        probe.onload = function () {
            darkVariantCache[src] = true;
            // Only swap if the modal is still showing this image
            if (!modal.hidden && currentSrc === src) {
                modalImage.src = darkSrc;
            }
        };
        probe.onerror = function () { darkVariantCache[src] = false; };
        probe.src = darkSrc;
    }

    function openModal(image) {
        trigger = image;
        showBestSource(image.currentSrc || image.src);
        modalImage.alt = image.alt || "";
        updateHint();
        modal.hidden = false;
        // Force a reflow so the fade-in transition runs
        void modal.offsetWidth;
        modal.classList.add("is-open");
        document.body.style.overflow = "hidden";
        closeButton.focus({ preventScroll: true });
    }

    function closeModal() {
        if (modal.hidden) return;
        modal.classList.remove("is-open", "is-full");
        modalImage.classList.remove("can-enlarge");
        modal.hidden = true;
        modal.scrollTop = 0;
        modal.scrollLeft = 0;
        modalImage.removeAttribute("src");
        currentSrc = null;
        document.body.style.overflow = "";
        if (trigger) trigger.focus({ preventScroll: true });
        trigger = null;
    }

    // Can the image be shown bigger than it currently is?
    function updateEnlargeable() {
        const enlargeable = modalImage.naturalWidth > modalImage.clientWidth + 1;
        modalImage.classList.toggle("can-enlarge", enlargeable);
        updateHint();
        return enlargeable;
    }
    modalImage.addEventListener("load", function () {
        if (!modal.classList.contains("is-full")) updateEnlargeable();
    });

    // Switch between fit-to-width and full size. The point (x, y) in the
    // viewport stays over the same part of the image. Returns false if
    // the image can't be shown any bigger.
    function setFullSize(goingFull, x, y) {
        if (goingFull === modal.classList.contains("is-full")) return true;
        if (goingFull && !updateEnlargeable()) return false;

        const before = modalImage.getBoundingClientRect();
        const rx = Math.min(Math.max((x - before.left) / before.width, 0), 1);
        const ry = Math.min(Math.max((y - before.top) / before.height, 0), 1);

        modal.classList.toggle("is-full", goingFull);

        const after = modalImage.getBoundingClientRect();
        modal.scrollLeft += after.left + rx * after.width - x;
        modal.scrollTop += after.top + ry * after.height - y;

        if (!goingFull) updateEnlargeable();
        updateHint();
        return true;
    }

    // Click the image to toggle full size; click the backdrop or button to close
    modal.addEventListener("click", function (e) {
        if (e.target === modalImage) {
            const goingFull = !modal.classList.contains("is-full");
            if (!setFullSize(goingFull, e.clientX, e.clientY)) closeModal();
        } else if (e.target !== hint) {
            closeModal();
        }
    });

    document.addEventListener("keydown", function (e) {
        if (modal.hidden) return;
        const centreX = window.innerWidth / 2;
        const centreY = window.innerHeight / 2;
        if (e.key === "Escape") {
            e.preventDefault();
            closeModal();
        } else if (e.key === "+" || e.key === "=") {
            // Full size, zooming in on the middle of the screen
            e.preventDefault();
            setFullSize(true, centreX, centreY);
        } else if (e.key === "-" || e.key === "_" || e.key === "0") {
            e.preventDefault();
            setFullSize(false, centreX, centreY);
        } else if (e.key === "Tab") {
            // The close button is the only focusable element: keep focus there
            e.preventDefault();
            closeButton.focus();
        }
    });

    // ---- Wire up each zoomable image ----
    const showMagnifyIcon = window.innerWidth <= 1024;
    const magnifyIcons = [];

    zoomableImages.forEach(function (image) {
        image.setAttribute("tabindex", "0");
        image.setAttribute("role", "button");
        image.setAttribute("aria-label", "Enlarge image" + (image.alt ? ": " + image.alt : ""));

        image.addEventListener("click", function (e) {
            e.preventDefault();
            openModal(image);
        });

        image.addEventListener("keydown", function (e) {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                openModal(image);
            }
        });

        // Touch devices have no hover cue, so show a magnify icon
        if (showMagnifyIcon && image.parentNode) {
            const icon = document.createElement("div");
            icon.className = "zoom-magnify-icon";
            icon.setAttribute("aria-hidden", "true");
            image.parentNode.style.position = "relative";
            image.parentNode.appendChild(icon);
            magnifyIcons.push(icon);
        }
    });

    if (magnifyIcons.length) {
        const updateIcons = function () {
            const isDark = document.body.classList.contains("dark-mode");
            const url = isDark
                ? 'url("/assets/images/magnify-icon-dark.svg")'
                : 'url("/assets/images/magnify-icon.svg")';
            magnifyIcons.forEach(function (icon) { icon.style.backgroundImage = url; });
        };
        updateIcons();
        new MutationObserver(updateIcons).observe(document.body, {
            attributes: true,
            attributeFilter: ["class"]
        });
    }
});
