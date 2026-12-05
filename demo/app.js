'use strict';
// Original, offline-only implementation. No vendor code or service integration.
const $ = id => document.getElementById(id);
const KEY = 'independent-design-study-v1';
const samples = [
 {id:'sample-1',title:'给生活留一点空白',body:'不必填满每一刻。\n散步、看云，把今天的小小发现记下来。',favorite:true,updated:'2026-01-01T10:00:00Z'},
 {id:'sample-2',title:'周末的灵感清单',body:'去旧书店找一本没读过的书\n尝试一条新的步行路线\n给窗边的植物换个位置',favorite:false,updated:'2026-01-01T09:00:00Z'},
 {id:'sample-3',title:'关于这个小实验',body:'这是一份独立设计研究演示。卡片的节奏来自静态证据，文字、实现与示例都是原创。没有账户，也没有云端连接。',favorite:false,updated:'2026-01-01T08:00:00Z'}
];
let notes = structuredClone(samples), filter = 'all', current = null, origin = null, timer;
let dark = matchMedia('(prefers-color-scheme: dark)').matches;
let storageWarning = '';
try {
 const raw = localStorage.getItem(KEY);
 if (raw) {
  const saved = JSON.parse(raw);
  if (!Array.isArray(saved.notes) || saved.notes.length > 1000 || !saved.notes.every(n => n && typeof n.id === 'string' && typeof n.title === 'string' && typeof n.body === 'string' && typeof n.favorite === 'boolean' && typeof n.updated === 'string' && Number.isFinite(Date.parse(n.updated)))) throw Error('invalid data');
  notes = saved.notes; dark = !!saved.dark;
 }
} catch {storageWarning = '本地数据不可读，当前使用演示副本。';}
function announce(text) {clearTimeout(timer);$('status').textContent=text;timer=setTimeout(()=>$('status').textContent='',4500);}
function persist() {
 try {localStorage.setItem(KEY,JSON.stringify({notes,dark}));return true;}
 catch {announce('无法写入本地存储；更改仅保留在本次页面。');return false;}
}
function theme() {
 document.documentElement.classList.toggle('dark',dark);
 $('themeColor').content=dark?'#000000':'#f0f1f2';
 $('theme').textContent=dark?'切换浅色模式':'切换深色模式';
}
function render() {
 const q=$('search').value.trim().toLocaleLowerCase();
 const result=notes.filter(n=>(filter!=='favorites'||n.favorite)&&(!q||(n.title+' '+n.body).toLocaleLowerCase().includes(q))).sort((a,b)=>Date.parse(b.updated)-Date.parse(a.updated));
 $('list').replaceChildren();document.body.classList.toggle('searching',!!q);
 $('sectionTitle').textContent=q?'搜索结果':filter==='favorites'?'收藏笔记':'所有笔记';
 $('count').textContent=`${result.length} 条`;$('empty').hidden=!!result.length;
 $('all').setAttribute('aria-pressed',String(filter==='all'));$('favorites').setAttribute('aria-pressed',String(filter==='favorites'));
 result.forEach(n=>{
  const card=document.createElement('button');card.className='note';
  const title=document.createElement('h3');title.textContent=n.title||'未命名笔记';
  const body=document.createElement('p');body.textContent=n.body||'暂无正文';
  const footer=document.createElement('footer'),time=document.createElement('span'),flag=document.createElement('span');
  time.textContent=new Intl.DateTimeFormat('zh-CN',{month:'long',day:'numeric'}).format(new Date(n.updated));flag.textContent=n.favorite?'已收藏':'编辑 ↗';
  footer.append(time,flag);card.append(title,body,footer);card.setAttribute('aria-label',`编辑：${n.title||'未命名笔记'}`);
  card.addEventListener('click',()=>edit(n,card));$('list').append(card);
 });
}
function edit(note,trigger) {
 current=note?.id||null;origin=trigger;
 $('title').setCustomValidity('');
 $('title').value=note?.title||'';$('body').value=note?.body||'';$('favorite').checked=note?.favorite||false;
 $('delete').hidden=!note;$('editorHeading').textContent=note?'编辑笔记':'新增笔记';
 $('chars').textContent=`${$('body').value.length} 字`;$('editor').showModal();
 // Do not force keyboard open; user chooses title/body explicitly.
 $('cancel').focus();
}
function closeEditor() {$('editor').close();if(origin?.isConnected)origin.focus();else $('add').focus();}
$('search').addEventListener('input',render);
$('all').onclick=()=>{filter='all';render();};$('favorites').onclick=()=>{filter='favorites';render();};
$('add').onclick=()=>edit(null,$('add'));
$('cancel').onclick=closeEditor;
$('editor').addEventListener('cancel',e=>{e.preventDefault();closeEditor();});
$('body').addEventListener('input',()=>$('chars').textContent=`${$('body').value.length} 字`);
$('editForm').addEventListener('submit',e=>{
 e.preventDefault();const title=$('title').value.trim(),body=$('body').value.trim();
 if(!title&&!body){$('title').focus();$('title').setCustomValidity('请填写标题或正文');$('title').reportValidity();return;}
 const note={id:current||`note-${Date.now()}-${Math.random().toString(36).slice(2)}`,title,body,favorite:$('favorite').checked,updated:new Date().toISOString()};
 const index=notes.findIndex(n=>n.id===current);if(index<0)notes.unshift(note);else notes[index]=note;
 const ok=persist();render();closeEditor();if(ok)announce('已保存到当前浏览器');
});
$('title').oninput=()=>$('title').setCustomValidity('');
$('body').addEventListener('input',()=>$('title').setCustomValidity(''));
$('delete').onclick=()=>{$('confirmDelete').showModal();$('noDelete').focus();};
$('noDelete').onclick=()=>$('confirmDelete').close();
$('yesDelete').onclick=()=>{notes=notes.filter(n=>n.id!==current);const ok=persist();$('confirmDelete').close();render();closeEditor();if(ok)announce('笔记已删除');};
$('openMenu').onclick=()=>$('menu').showModal();$('closeMenu').onclick=()=>$('menu').close();
$('theme').onclick=()=>{dark=!dark;theme();persist();};
$('about').onclick=()=>{alert('独立原创演示，非官方产品。\n只实现本地文本笔记和收藏。无远程请求、无云端同步。\n所有视觉差异及证据分级见仓库 docs/。');};
theme();render();if(storageWarning)announce(storageWarning);
