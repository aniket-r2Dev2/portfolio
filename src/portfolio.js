import {formatTenure} from './tenure.js';
const root=document.documentElement;
document.querySelectorAll('[data-tenure]').forEach(el=>{el.textContent=formatTenure(el.dataset.tenure);});
const year=document.getElementById('year');if(year)year.textContent=String(new Date().getFullYear());
const print=document.getElementById('print-resume');if(print){print.hidden=false;print.addEventListener('click',()=>window.print());}
root.dataset.ready='true';
