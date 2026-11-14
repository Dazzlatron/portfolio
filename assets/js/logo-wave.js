function logoWaveInit() {
    var svg = document.getElementById('logo-wave');
    if (!svg) { return; }

    var rects = Array.prototype.slice.call(svg.querySelectorAll('rect'));

    // Pre-compute diagonal score for each rect (drives the wave order)
    var scored = rects.map(function (el) {
        return {
            el: el,
            score: parseFloat(el.getAttribute('x') || 0) + parseFloat(el.getAttribute('y') || 0)
        };
    });
    var maxScore = Math.max.apply(null, scored.map(function (r) { return r.score; }));
    var minScore = Math.min.apply(null, scored.map(function (r) { return r.score; }));

    // --- WAVE ANIMATION (page load, rollover, periodic repeat) ---
    var activeWaveAnims = [];
    var isAnimating = false;

    function playWave() {
        activeWaveAnims.forEach(function (a) { try { a.cancel(); } catch (e) {} });
        isAnimating = true;

        var pending = scored.length;
        function onDone() {
            pending -= 1;
            if (pending <= 0) { isAnimating = false; }
        }

        activeWaveAnims = scored.map(function (r) {
            var norm = (maxScore - r.score) / (maxScore - minScore); // 0 = first, 1 = last
            // Tight stagger: the whole span (330ms) is far shorter than one
            // block's run (640ms), so every block is mid-air together.
            var delay = norm * 330;
            var lift = -32 - (norm * 24);          // first -32px, last blocks up to -56px
            var sc = 1.32 + (norm * 0.16);         // last blocks: up to 1.48
            var anim = r.el.animate([
                // up: quick out, easing into the peak
                { transform: 'translateY(0) scale(1)', easing: 'cubic-bezier(0.25, 0.9, 0.4, 1)' },
                // peak early (0.3), so ~70% of the run is a long, decelerating descent
                { transform: 'translateY(' + lift + 'px) scale(' + sc + ')', offset: 0.25, easing: 'cubic-bezier(0.18, 1, 0.28, 1)' },
                // land gently at rest
                { transform: 'translateY(0) scale(1)' }
            ], {
                duration: 850, delay: delay, fill: 'none'
            });
            anim.onfinish = onDone;
            anim.oncancel = onDone;
            return anim;
        });
    }

    // Replay the whole wave on rollover; ignore while one is already running
    svg.addEventListener('mouseenter', function () {
        if (!isAnimating) { playWave(); }
    });

    // Initial wave + periodic repeat (skipped while animating)
    setInterval(function () { if (!isAnimating) { playWave(); } }, 24000);
    playWave();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', logoWaveInit);
} else {
    logoWaveInit();
}
