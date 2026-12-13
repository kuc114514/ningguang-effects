/* DOM synthetic regression; controlled stepping is NOT natural motion/FPS. */
window.runRefinementTests=async function(){
 const p=buttonPreview,a=p.api,r=a.root,$=id=>r.getElementById(id),tests=[];
 const check=(name,ok,detail)=>tests.push({name,pass:!!ok,detail});
 const step=()=>a.advance(240);
 const pointer=(el,type,id=71)=>{const b=el.getBoundingClientRect();el.dispatchEvent(new PointerEvent(type,{bubbles:true,composed:true,pointerId:id,button:0,clientX:b.x+b.width/2,clientY:b.y+b.height/2}));};
 const node=p.integration.nodes.find(n=>n.which==='search');
 a.reset();step();
 $('searchHit').click();step();check('search opens',a.state.search===1&&a.state.mode==='search');
 $('query').value='读书';$('query').dispatchEvent(new Event('input',{bubbles:true}));check('query callback',document.querySelector('#status').textContent.includes('读书'));
 check('typing updates transition hint',$('hint').textContent==='读书');
 $('moreHit').click();check('close keeps last hint',$('hint').textContent==='读书');
 check('close clears input',$('query').value==='');
 a.advance(1);check('closing can reopen immediately',$('searchHit').style.pointerEvents==='auto');
 $('searchHit').click();step();check('reverse settles open',a.state.search===1&&a.state.searchTarget===1);
 for(let i=0;i<20;i++){ $('moreHit').click();a.advance(2);$('searchHit').click();a.advance(2); }
 step();check('20 rapid reversals settle',a.state.search===1&&a.state.menuTarget===0);
 check('open search removed from tab order',$('searchHit').tabIndex===-1);
 a.reset();step();pointer($('searchHit'),'pointerdown');node.life.step(.2);check('synthetic press activates light',node.life.pointer===71&&node.life.progress>0);
 document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));check('Escape cancels light ownership',node.life.pointer===null);check('Escape cancels gesture',a.state.gesture===null);
 for(let i=0;i<240;i++)node.life.step(1/120);check('cancel light reaches zero controlled',node.life.progress===0);
 p.integration.group.reset(); // Isolate the next case from a failed Escape ownership check.
 a.reset();step();pointer($('searchHit'),'pointerdown',72);pointer($('searchHit'),'pointercancel',72);check('pointercancel does not open',a.state.searchTarget===0&&a.state.gesture===null&&node.life.pointer===null);
 pointer($('searchHit'),'pointerdown',73);pointer($('searchHit'),'lostpointercapture',73);check('lostcapture cancels',a.state.gesture===null&&node.life.pointer===null);
 pointer($('searchHit'),'pointerdown',74);window.dispatchEvent(new Event('blur'));check('blur clears light',node.life.pointer===null&&node.life.progress===0&&a.state.gesture===null);
 pointer($('searchHit'),'pointerdown',75);window.dispatchEvent(new Event('pagehide'));check('pagehide cancels gesture',a.state.gesture===null&&a.bodies.search.tp===0);
 a.reset();step();$('moreHit').click();step();check('menu opens',a.state.menuTarget===1);r.querySelectorAll('#menu button')[1].click();step();check('menu selects',document.querySelector('#status').textContent.includes('最近删除')&&a.state.menuTarget===0);
 check('material constants preserved',SimulationConfig.button.blurCSS===4.2&&SimulationConfig.menu.blurCSS===10&&p.nativeEquivalent===false);
 check('no runtime errors',previewErrors.length===0&&previewConsoleErrors.length===0,{errors:previewErrors,console:previewConsoleErrors});
 a.reset();step();window.refinementResults={kind:'synthetic DOM and controlled advance, not native or natural FPS',hidden:document.hidden,tests,passed:tests.filter(t=>t.pass).length,total:tests.length};return refinementResults;
};
