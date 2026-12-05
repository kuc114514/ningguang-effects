import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Spring} from '../src/spring.js';
globalThis.requestAnimationFrame=()=>1;globalThis.cancelAnimationFrame=()=>{};
test('retarget and drag/release preserve x and velocity',()=>{const s=new Spring(()=>{});s.to(1);s.step(.02);const {x,v}=s;s.to(.2);assert.equal(s.x,x);assert.equal(s.v,v);s.to(.8);assert.equal(s.v,v);for(let i=0;i<500;i++)s.step(.016);assert.ok(Math.abs(s.x-.8)<1e-7);});
test('reduced motion snaps and stops',()=>{const s=new Spring(()=>{},()=>true);s.to(1);assert.equal(s.x,1);assert.equal(s.v,0);assert.equal(s.raf,0);});
