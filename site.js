const theme = document.querySelector('.theme');
const toggle = document.querySelector('.toggle');
const nav = document.querySelector('nav');
const root = document.documentElement;
theme.hidden = toggle.hidden = false;
theme.setAttribute('aria-pressed', root.dataset.theme === 'dark');
function swapTheme() {
  const dark = root.dataset.theme !== 'dark';
  root.dataset.theme = dark ? 'dark' : 'light';
  theme.setAttribute('aria-pressed', dark);
  try { localStorage.setItem('fk-theme', root.dataset.theme); } catch {}
}
theme.addEventListener('click', () => {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    swapTheme();
    return;
  }
  const rect = theme.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const transition = document.startViewTransition(swapTheme);
  transition.ready.then(() => {
    root.animate({
      clipPath: [0, r].map(radius => 'circle(' + radius + 'px at ' + x + 'px ' + y + 'px)')
    }, { duration: 520, easing: 'cubic-bezier(.35,0,.15,1)', pseudoElement: '::view-transition-new(root)' });
  }, () => {}); // A second toggle can skip a transition before it starts.
});

function closeMenu() {
  toggle.setAttribute('aria-expanded', 'false');
}
toggle.addEventListener('click', () => {
  const open = toggle.getAttribute('aria-expanded') === 'true';
  toggle.setAttribute('aria-expanded', !open);
  if (!open) nav.querySelector('a').focus({preventScroll:true});
});
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    toggle.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!nav.contains(event.target) && event.target !== toggle) closeMenu();
});
const links = [...nav.querySelectorAll('a'), document.querySelector('.contact')];
const sections = links.map(link => document.querySelector(link.hash));
let offsets, pageHeight, selected = 0;
function measureSections() {
  offsets = sections.map(section => section.offsetTop);
  pageHeight = root.scrollHeight;
  markCurrentSection();
}
function markCurrentSection() {
  const y = Math.max(0, scrollY);
  const boundary = y + innerHeight * .4;
  let current = offsets.findLastIndex(top => top <= boundary);
  if (y + innerHeight >= pageHeight - 2) {
    const target = sections.findIndex(section => '#' + section.id === location.hash);
    current = target >= 0 && offsets[target] >= y
      ? target : links.length - 2;
  }
  if (current === selected) return;
  links[selected]?.removeAttribute('aria-current');
  links[current]?.setAttribute('aria-current', 'location');
  selected = current;
}
new ResizeObserver(measureSections).observe(document.body);
window.addEventListener('scroll', markCurrentSection, {passive:true});
window.addEventListener('resize', markCurrentSection);
window.addEventListener('hashchange', markCurrentSection);
measureSections();
