
javascript:(function(){
var d=document,w=window;

/* 既存UIと処理の終了 */
if(w.acP){w.acP.remove();w.acP=null;}
if(w.acS){w.acS.remove();w.acS=null;}
['acT','egT','stT'].forEach(function(k){
if(w[k]){clearInterval(w[k]);w[k]=null;}
});
if(w.acO){w.acO.disconnect();w.acO=null;}
if(w.acF)cancelAnimationFrame(w.acF);
if(w.acRainF)cancelAnimationFrame(w.acRainF);
if(w.acRain){w.acRain.remove();w.acRain=null;}
if(w.acZoom){w.acZoom.remove();w.acZoom=null;}
if(w.acResize){w.removeEventListener('resize',w.acResize);w.acResize=null;}

/* ズーム抑制 */
var zoom=d.createElement('style');
zoom.id='acZoomControl';
zoom.textContent='html,body{touch-action:pan-x pan-y!important}';
(d.head||d.documentElement).appendChild(zoom);
w.acZoom=zoom;

/* デジタルレイン */
var rain=d.createElement('canvas');
rain.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:2147483646;pointer-events:none;';
d.body.appendChild(rain);
w.acRain=rain;

var ctx=rain.getContext('2d');
var chars='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz{}[]<>/\\|#$%&@';
var drops=[],fontSize=13,cols=0;

function resize(){
var ratio=Math.min(w.devicePixelRatio||1,2);
rain.width=Math.floor(w.innerWidth*ratio);
rain.height=Math.floor(w.innerHeight*ratio);
ctx.setTransform(ratio,0,0,ratio,0,0);
cols=Math.ceil(w.innerWidth/fontSize);
drops=Array.from({length:cols},function(){
return Math.random()*-80;
});
}
resize();
w.acResize=resize;
w.addEventListener('resize',resize);

function rainLoop(){
ctx.fillStyle='rgba(0,0,0,0.10)';
ctx.fillRect(0,0,w.innerWidth,w.innerHeight);
ctx.font=fontSize+'px ui-monospace,SFMono-Regular,Menlo,monospace';

for(var i=0;i<drops.length;i++){
var ch=chars[Math.floor(Math.random()*chars.length)];
var x=i*fontSize,y=drops[i]*fontSize;
ctx.fillStyle=Math.random()>0.96?'#b5ffcf':'#20e878';
ctx.globalAlpha=Math.random()*0.65+0.2;
ctx.fillText(ch,x,y);

if(y>w.innerHeight&&Math.random()>0.975){
drops[i]=Math.random()*-30;
}else{
drops[i]+=Math.random()*0.45+0.35;
}
}
ctx.globalAlpha=1;
w.acRainF=requestAnimationFrame(rainLoop);
}
w.acRainF=requestAnimationFrame(rainLoop);

/* メインUI */
var p=d.createElement('div');
p.style.cssText=
'position:fixed;left:12px;bottom:16px;z-index:2147483647;width:max-content;display:flex;flex-direction:column;gap:6px;background:rgba(3,10,6,0.96);color:#20e878;padding:8px;border-radius:0;border:1px solid #20e878;font:12px ui-monospace,SFMono-Regular,Menlo,monospace;box-shadow:0 0 12px rgba(32,232,120,0.22);box-sizing:border-box;';

var r1=d.createElement('div');
r1.style.cssText='display:flex;flex-wrap:nowrap;align-items:center;gap:4px;width:100%;';

var mkB=function(t,c){
var b=d.createElement('button');
b.textContent=t;
b.style.cssText=
'background:'+c+';color:#20e878;border:1px solid #16894b;border-radius:0;padding:4px 6px;font-weight:bold;cursor:pointer;font-size:10.5px;white-space:nowrap;line-height:1.2;flex:1 1 auto;text-align:center;box-sizing:border-box;font-family:inherit;';
return b;
};

var b1=mkB('AutoClikc: OFF','#07190e');
var b2=mkB('AutoEgg: OFF','#07190e');
var b3=mkB('UPD: OFF','#07190e');
var b4=mkB('✕','#32100e');
b4.style.flex='0 0 auto';
b4.style.padding='4px 7px';
b4.style.color='#ff6868';
b4.style.borderColor='#a52b2b';
r1.append(b1,b2,b3,b4);

var r2=d.createElement('div');
r2.style.cssText=
'display:flex;align-items:center;justify-content:space-between;gap:5px;font-size:11px;color:#20e878;white-space:nowrap;width:100%;';

var inp=d.createElement('input');
inp.type='number';
inp.value='100';
inp.min='1';
inp.style.cssText=
'width:52px;background:#06130b;color:#20e878;border:1px solid #16894b;border-radius:0;padding:3px 5px;font-size:12px;text-align:right;box-sizing:border-box;font-family:inherit;';

var fpsEl=d.createElement('span');
fpsEl.textContent='FPS:--';
fpsEl.style.cssText=
'font-weight:bold;font-family:inherit;color:#20e878;border:1px solid #16894b;padding:2px 5px;border-radius:0;background:#06130b;';

var eggEl=d.createElement('span');
eggEl.textContent='Egg: 0';
eggEl.style.cssText=
'font-weight:bold;font-family:inherit;background:#102515;color:#20e878;border:1px solid #16894b;padding:2px 6px;border-radius:0;';

r2.append('CPS:',inp,'C/s',fpsEl,eggEl);
p.append(r1,r2);
d.body.appendChild(p);
w.acP=p;

/* FPS計測 */
var fCnt=0,fLast=performance.now();
var fLoop=function(now){
fCnt++;
if(now-fLast>=500){
var fps=Math.round(fCnt*1000/(now-fLast));
fpsEl.textContent='FPS:'+fps;
fpsEl.style.color=fps>=55?'#20e878':fps>=25?'#ffb52e':'#ff5555';
fCnt=0;
fLast=now;
}
w.acF=requestAnimationFrame(fLoop);
};
w.acF=requestAnimationFrame(fLoop);

/* 連打・卵監視 */
var run=0,eRun=0,uRun=0,cSet=new WeakSet(),eCnt=0;

var getO=function(){
return d.querySelector('#gold-rush-ore-canvas')||
d.querySelector('[aria-label*="ゴールド鉱石"]');
};

var getU=function(){
var u=d.querySelector('#gold-rush-upgrades > button')||
d.querySelector('#gold-rush-upgrades button');
if(!u||u.offsetWidth<=0||u.offsetHeight<=0||u.disabled||
u.getAttribute('aria-disabled')==='true')return null;
var cs=getComputedStyle(u);
if(cs.pointerEvents==='none'||parseFloat(cs.opacity)<0.9)return null;
return u;
};

var syncLoop=function(){
if(w.acT){clearInterval(w.acT);w.acT=null;}
if(!run&&!uRun)return;

var c=parseFloat(inp.value)||100;
var b=Math.max(1,Math.ceil(c/100));
var iv=Math.max(10,Math.round(1000/(c/b)));

w.acT=setInterval(function(){
var u=uRun?getU():null;
var t=u||(run?getO():null);
if(!t)return;

var r=t.getBoundingClientRect();
var x=r.left+r.width*0.5;
var y=r.top+r.height*0.5;

for(var i=0;i<b;i++){
['pointerdown','mousedown','pointerup','mouseup','click'].forEach(function(e){
t.dispatchEvent(new MouseEvent(e,{
bubbles:true,cancelable:true,view:w,
clientX:x,clientY:y,button:0
}));
});
if(u&&t.click)t.click();
}
},iv);
};

b1.onclick=function(e){
e.stopPropagation();
run=!run;
b1.textContent=run?'AutoClikc: ON':'AutoClikc: OFF';
b1.style.background=run?'#104d2a':'#07190e';
syncLoop();
};

b3.onclick=function(e){
e.stopPropagation();
uRun=!uRun;
b3.textContent=uRun?'UPD: ON':'UPD: OFF';
b3.style.background=uRun?'#104d2a':'#07190e';
syncLoop();
};

inp.oninput=function(){
if(run||uRun)syncLoop();
};

b2.onclick=function(e){
e.stopPropagation();
eRun=!eRun;

if(eRun){
b2.textContent='AutoEgg: ON';
b2.style.background='#104d2a';

w.egT=setInterval(function(){
d.querySelectorAll(
'#gold-rush-egg-layer button.golden-egg,button.golden-egg,[aria-label*="黄金の卵"]'
).forEach(function(eg){
if(!cSet.has(eg)){
cSet.add(eg);
setTimeout(function(){
if(!d.body.contains(eg))return;

var r=eg.getBoundingClientRect();
var x=r.left+r.width/2;
var y=r.top+r.height/2;

['pointerdown','mousedown','pointerup','mouseup','click'].forEach(function(ev){
eg.dispatchEvent(new MouseEvent(ev,{
bubbles:true,cancelable:true,view:w,
clientX:x,clientY:y,button:0
}));
});
if(eg.click)eg.click();
eCnt++;
eggEl.textContent='Egg: '+eCnt;
},500);
}
});
},100);

}else{
clearInterval(w.egT);
w.egT=null;
b2.textContent='AutoEgg: OFF';
b2.style.background='#07190e';
}
};

/* 全機能停止・完全解除 */
b4.onclick=function(e){
e.stopPropagation();

['acT','egT','stT'].forEach(function(k){
if(w[k])clearInterval(w[k]);
w[k]=null;
});

run=0;
eRun=0;
uRun=0;

if(w.acF)cancelAnimationFrame(w.acF);
if(w.acRainF)cancelAnimationFrame(w.acRainF);

if(w.acResize){
w.removeEventListener('resize',w.acResize);
w.acResize=null;
}

if(w.acRain){w.acRain.remove();w.acRain=null;}
if(w.acZoom){w.acZoom.remove();w.acZoom=null;}
if(w.acO){w.acO.disconnect();w.acO=null;}

p.remove();
w.acP=null;
};
})();
