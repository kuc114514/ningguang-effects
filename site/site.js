import '../src/index.js';
const $=s=>document.querySelector(s), components=[...document.querySelectorAll('ng-capsule,ng-menu,ng-slider')];
function apply(){const theme=$('#theme').value;document.documentElement.dataset.theme=theme==='auto'?(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'):theme;for(const c of components){c.setAttribute('theme',theme);c.toggleAttribute('opaque',$('#opaque').checked);c.setAttribute('motion',$('#motion').checked?'reduce':'auto');}}
for(const id of ['theme','opaque','motion'])$('#'+id).addEventListener('change',apply);matchMedia('(prefers-color-scheme:dark)').addEventListener('change',apply);apply();
$('ng-capsule').addEventListener('ng-change',e=>$('#nav-state').textContent='当前：'+e.detail.value);
$('ng-menu').addEventListener('ng-select',e=>$('#menu-state').textContent='已选择：'+e.detail.value);
$('ng-slider').addEventListener('ng-input',e=>$('#slider-state').textContent='强度：'+e.detail.value);
$('#copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('#snippet').textContent);$('#copy-state').textContent='已复制';}catch{const r=document.createRange();r.selectNodeContents($('#snippet'));getSelection().removeAllRanges();getSelection().addRange(r);$('#copy-state').textContent='已选中，请手动复制';}});
