import {formatTenure} from './tenure.js';
const root=document.documentElement;
const menuButton=document.getElementById('menu-toggle');
const nav=document.getElementById('site-navigation');
function closeMenu(){nav?.classList.remove('open');menuButton?.setAttribute('aria-expanded','false');menuButton?.setAttribute('aria-label','Open navigation menu');}
if(menuButton&&nav){menuButton.hidden=false;menuButton.addEventListener('click',()=>{const open=nav.classList.toggle('open');menuButton.setAttribute('aria-expanded',String(open));menuButton.setAttribute('aria-label',open?'Close navigation menu':'Open navigation menu');});
 nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){closeMenu();menuButton.focus();}});
 document.addEventListener('click',e=>{if(nav.classList.contains('open')&&!nav.contains(e.target)&&!menuButton.contains(e.target))closeMenu();});
}
document.querySelectorAll('[data-tenure]').forEach(el=>{el.textContent=formatTenure(el.dataset.tenure);});
const year=document.getElementById('year');if(year)year.textContent=String(new Date().getFullYear());
if('IntersectionObserver' in window&&nav){const links=[...nav.querySelectorAll('a[href^="#"]')];const observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){links.forEach(link=>{const active=link.hash==='#'+e.target.id;link.classList.toggle('active',active);if(active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});}},{rootMargin:'-20% 0px -60% 0px'});links.forEach(a=>{const section=document.getElementById(a.hash.slice(1));if(section)observer.observe(section);});}
root.classList.add('js');root.dataset.ready='true';
