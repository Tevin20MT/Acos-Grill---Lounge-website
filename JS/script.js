{
    const nav = document.querySelector('nav');
    const toggle = document.createElement('button');
    toggle.className = 'toggle';
    toggle.type = 'button';
    nav.firstElementChild.after(toggle);
    nav.setAttribute('aria-label', 'Main');
    function expand(open) {
        toggle.textContent = open ? 'Close' : 'Menu';
        toggle.setAttribute('aria-expanded', String(open));
        nav.classList.toggle('open', open);
    }
    expand(false);
    toggle.onclick = () => expand(!nav.classList.contains('open'));
    document.addEventListener('click', event => {
        if (!nav.contains(event.target) || event.target.closest('a')) expand(false);
    });
    nav.addEventListener('focusout', event => {
        if (event.relatedTarget && !nav.contains(event.relatedTarget)) expand(false);
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && nav.classList.contains('open')) {
            expand(false);
            toggle.focus();
        }
    });

    const viewer = document.createElement('dialog');
    viewer.setAttribute('aria-label', 'Photo viewer');
    viewer.innerHTML = '<button autofocus>Close</button><img alt=""><p></p>';
    document.body.append(viewer);
    viewer.onclick = event => {
        if (event.target === viewer || event.target.closest('button')) viewer.close();
    };
    document.querySelectorAll('.grid img, #event img').forEach(photo => {
        const caption = photo.alt || photo.closest('figure')?.querySelector('figcaption')?.textContent || 'Photo';
        const zoom = document.createElement('button');
        zoom.className = 'zoom';
        zoom.setAttribute('aria-label', 'Enlarge ' + caption);
        photo.replaceWith(zoom);
        zoom.append(photo);
        zoom.onclick = () => {
            viewer.querySelector('img').src = photo.src;
            viewer.querySelector('p').textContent = caption;
            viewer.showModal();
        };
    });
    const clips = document.querySelectorAll('#videos video');
    clips.forEach(clip => clip.onplay = () => {
        clips.forEach(other => { if (other !== clip) other.pause(); });
    });
}

{
    const hero = document.querySelector('.bg');
    if (hero) {
        for (let i = 0; i < 26; i++) {
            const spark = document.createElement('i');
            spark.className = 'ember';
            spark.setAttribute('aria-hidden', 'true');
            spark.style.left = (i + Math.random()) * 100 / 26 + '%';
            spark.style.setProperty('--duration', 6 + Math.random() * 7 + 's');
            spark.style.setProperty('--drift', Math.random() * 160 - 80 + 'px');
            spark.style.animationDelay = -Math.random() * 13 + 's';
            hero.append(spark);
        }
    }

    const motion = matchMedia('(prefers-reduced-motion: no-preference)');
    if (motion.matches && 'IntersectionObserver' in window) {
        const observer = new IntersectionObserver(entries => {
            let order = 0;
            for (const {target, isIntersecting} of entries) {
                if (!isIntersecting) continue;
                observer.unobserve(target);
                target.style.setProperty('--delay', Math.min(order++, 4) * 85 + 'ms');
                target.style.setProperty('--angle', order % 2 ? '-3deg' : '3deg');
                target.classList.add('arriving');
            }
        });
        document.querySelectorAll('.stories a, .grid > *, .discover h2, #event .zoom')
            .forEach(item => observer.observe(item));
    }

    document.querySelectorAll('.stories a').forEach(card => {
        card.addEventListener('pointermove', event => {
            if (!motion.matches || event.pointerType !== 'mouse') return;
            const rect = card.getBoundingClientRect();
            card.style.setProperty('--rx', (0.5 - (event.clientY - rect.top) / rect.height) * 12 + 'deg');
            card.style.setProperty('--ry', ((event.clientX - rect.left) / rect.width - 0.5) * 14 + 'deg');
        });
        card.addEventListener('pointerleave', () => {
            card.style.removeProperty('--rx');
            card.style.removeProperty('--ry');
        });
    });
}
