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
