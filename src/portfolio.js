import React, {useState,useEffect,useLayoutEffect,useRef} from 'react';
import {createRoot} from 'react-dom/client';
import {flushSync} from 'react-dom';
import {formatTenure} from './tenure.js';

const h=React.createElement;
const root=document.documentElement;
const source=document.querySelector('.site-shell');
const attrNames={class:'className',for:'htmlFor',tabindex:'tabIndex',viewbox:'viewBox','stroke-linecap':'strokeLinecap','stroke-linejoin':'strokeLinejoin','stroke-width':'strokeWidth','fill-rule':'fillRule','clip-rule':'clipRule',crossorigin:'crossOrigin'};
const booleans=new Set(['hidden','disabled','checked','multiple','required','selected','readonly','open']);
const voids=new Set(['area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr']);
function toTree(node){
 if(node.nodeType===3)return node.textContent;
 if(node.nodeType!==1)return null;
 const tag=node.localName;
 if(['script','iframe','object','embed'].includes(tag))return null;
 const props={};
 for(const attr of node.attributes){
  const name=attr.name;
  if(name.startsWith('on'))continue;
  if(name==='style'){const style={};for(const key of node.style){style[key.startsWith('--')?key:key.replace(/-([a-z])/g,(_,x)=>x.toUpperCase())]=node.style.getPropertyValue(key);}props.style=style;continue;}
  props[attrNames[name]||name]=booleans.has(name)?true:attr.value;
 }
 return {tag,props,children:voids.has(tag)?[]:Array.from(node.childNodes,toTree).filter(x=>x!==null)};
}
const staticTree=source?Array.from(source.childNodes,toTree).filter(x=>x!==null):[];
function getTheme(){try{return localStorage.getItem('aniket-portfolio-theme')==='light'?'light':'dark';}catch{return 'dark';}}
function reduceMotion(){return window.matchMedia('(prefers-reduced-motion: reduce)').matches;}
function enter(el,delay=0){if(!el.animate||reduceMotion())return;el.animate([{opacity:.87,transform:'translateY(9px)'},{opacity:1,transform:'translateY(0)'}],{duration:450,delay,easing:'cubic-bezier(.2,.7,.3,1)',fill:'none'});}
function Portfolio(){
 const [theme,setTheme]=useState(getTheme),[menu,setMenu]=useState(false),[filter,setFilter]=useState('all'),[active,setActive]=useState('');
 const container=useRef(null),animated=useRef(new WeakSet());
 useLayoutEffect(()=>{root.dataset.theme=theme;try{localStorage.setItem('aniket-portfolio-theme',theme);}catch{}},[theme]);
 useEffect(()=>{
  const close=e=>{if(e.key==='Escape')setMenu(false);};
  const click=e=>{if(!e.target.closest?.('#site-navigation,#menu-toggle'))setMenu(false);};
  document.addEventListener('keydown',close);document.addEventListener('click',click);
  return()=>{document.removeEventListener('keydown',close);document.removeEventListener('click',click);};
 },[]);
 useEffect(()=>{
  const box=container.current;if(!box)return;
  const items=Array.from(box.querySelectorAll('.reveal'));
  if(!('IntersectionObserver' in window))return;
  const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;observer.unobserve(entry.target);if(animated.current.has(entry.target))continue;animated.current.add(entry.target);enter(entry.target);}}, {threshold:0.06});
  items.forEach(el=>observer.observe(el));
  const sectionObserver=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting)setActive(entry.target.id);}}, {rootMargin:'-25% 0px -60% 0px'});
  box.querySelectorAll('main section[id]').forEach(el=>sectionObserver.observe(el));
  return()=>{observer.disconnect();sectionObserver.disconnect();};
 },[]);
 function render(node,key){
  if(typeof node==='string')return node;
  const {tag,props:original,children}=node,props={...original,key};
  const id=props.id;
  if(id==='theme-toggle'){props['aria-label']=theme==='light'?'Switch to dark mode':'Switch to light mode';props.onClick=()=>setTheme(t=>t==='light'?'dark':'light');}
  if(id==='menu-toggle'){props['aria-expanded']=menu;props['aria-label']=menu?'Close navigation menu':'Open navigation menu';props.onClick=()=>setMenu(v=>!v);}
  if(id==='site-navigation')props.className=original.className+(menu?' open':'');
  if(tag==='a'&&typeof props.href==='string'&&props.href.startsWith('#')){props.onClick=()=>setMenu(false);if(props.href==='#'+active&&key.startsWith('nav-'))props.className=(original.className||'')+' active';}
  if(props['data-filter']){const selected=props['data-filter']===filter;props.className=(original.className||'').split(/\s+/).filter(c=>c!=='active').join(' ')+(selected?' active':'');props['aria-pressed']=selected;props.onClick=()=>setFilter(props['data-filter']);}
  if(props['data-category'])props.hidden=filter!=='all'&&!props['data-category'].split(/\s+/).includes(filter);
  if(props['data-tenure'])return h(tag,props,formatTenure(props['data-tenure']));
  if(id==='year')return h(tag,props,String(new Date().getFullYear()));
  if(voids.has(tag))return h(tag,props);
  return h(tag,props,...children.map((child,i)=>render(child,id==='site-navigation'?'nav-'+i:key+'-'+i)));
 }
 return h('div',{ref:container,className:'site-shell'},...staticTree.map((node,i)=>render(node,String(i))));
}
// The static site is the fail-safe; mount on a detached host and swap only after a successful render.
if(source&&staticTree.length){
 const host=document.createElement('div');
 host.id='portfolio-react-root';
 let app;
 try{app=createRoot(host);flushSync(()=>app.render(h(Portfolio)));if(!host.querySelector('main')||!host.querySelector('#experience'))throw Error('Incomplete portfolio mount');source.replaceWith(host);root.dataset.react='ready';}
 catch(error){console.warn('Portfolio React enhancement unavailable; static site retained.',error);if(app)try{app.unmount();}catch{}}
}
