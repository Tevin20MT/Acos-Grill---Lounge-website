// Paste the official page addresses between the quotes
const SOCIAL={facebook:"",instagram:"https://www.instagram.com/acosgrillxlounge/"};
document.querySelectorAll('[data-s]').forEach(a=>{const u=SOCIAL[a.dataset.s];if(u){a.href=u;a.target='_blank';a.rel='noopener'}});
