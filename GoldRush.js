/*
 * GoldRush.js
 * Version: 2.0.4
 * Updated: 2026-12-20
 *
 * v2.0.4
 * - Changed green theme color to #00FF00 (rgba(0,255,0,...))
 * - Slowed digital-rain drop speed by 50%
 * - Renamed AutoClick toggle to ACK, AutoEgg toggle to AEG, egg counter to Egg
 * - Changed CPS label unit to "CPS ... C/s"
 * - Tightened panel padding, gaps, and control sizing
 * - No changes to AutoClick / AutoEgg / UPD behavior
 */

(function(){
var d=document,w=window;

/* 既存UI・処理の終了 */
if(w.acP){w.acP.remove();w.acP=null;}
if(w.acS){w.acS.remove();w.acS=null;}

['acT','egT','stT'].forEach(function(k){
    if(w[k]){
        clearInterval(w[k]);
        w[k]=null;
    }
});

if(w.acO){
    w.acO.disconnect();
    w.acO=null;
}

if(w.acF)cancelAnimationFrame(w.acF);
if(w.acRainF)cancelAnimationFrame(w.acRainF);
if(w.acZoom){
    w.acZoom.remove();
    w.acZoom=null;
}

/* ズーム抑制 */
var zoom=d.createElement('style');
zoom.id='acZoomControl';
zoom.textContent='html,body{touch-action:pan-x pan-y!important}';
(d.head||d.documentElement).appendChild(zoom);
w.acZoom=zoom;

/* メインUI */
var p=d.createElement('div');

p.style.cssText=
'position:fixed;left:12px;bottom:16px;z-index:2147483647;width:max-content;display:flex;flex-direction:column;gap:4px;background:rgba(3,9,6,0.94);color:#00FF00;padding:5px 6px;border-radius:11px;border:1px solid rgba(0,255,0,0.8);font:11px ui-monospace,SFMono-Regular,Menlo,monospace;box-shadow:0 0 12px rgba(0,255,0,0.22),0 4px 14px rgba(0,0,0,0.45);box-sizing:border-box;overflow:hidden;isolation:isolate;';

/* 背景アニメーション専用Canvas */
var rain=d.createElement('canvas');

rain.style.cssText=
'position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;border-radius:inherit;';

p.appendChild(rain);
w.acRain=rain;

var ctx=rain.getContext('2d');
var chars='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz{}[]<>/\\|#$%&@';
var drops=[],fontSize=11,cols=0,rainWidth=0,rainHeight=0;

function resizeRain(){
    var rect=p.getBoundingClientRect();
    var ratio=Math.min(w.devicePixelRatio||1,2);

    rainWidth=rect.width;
    rainHeight=rect.height;

    rain.width=Math.max(1,Math.floor(rainWidth*ratio));
    rain.height=Math.max(1,Math.floor(rainHeight*ratio));

    ctx.setTransform(ratio,0,0,ratio,0,0);

    cols=Math.ceil(rainWidth/fontSize);

    drops=Array.from({length:cols},function(){
        return Math.random()*-20;
    });
}

var resizeObserver=typeof ResizeObserver!=='undefined'
    ?new ResizeObserver(resizeRain)
    :null;

if(resizeObserver){
    resizeObserver.observe(p);
    w.acO=resizeObserver;
}

function rainLoop(){
    ctx.fillStyle='rgba(3,9,6,0.16)';
    ctx.fillRect(0,0,rainWidth,rainHeight);

    ctx.font=fontSize+'px ui-monospace,SFMono-Regular,Menlo,monospace';

    for(var i=0;i<drops.length;i++){
        var ch=chars[Math.floor(Math.random()*chars.length)];
        var x=i*fontSize;
        var y=drops[i]*fontSize;

        ctx.fillStyle=Math.random()>.96?'#b5ffcf':'#00FF00';
        ctx.globalAlpha=Math.random()*.35+.12;
        ctx.fillText(ch,x,y);

        if(y>rainHeight&&Math.random()>.975){
            drops[i]=Math.random()*-15;
        }else{
            drops[i]+=.175+Math.random()*.2;
        }
    }

    ctx.globalAlpha=1;
    w.acRainF=requestAnimationFrame(rainLoop);
}

resizeRain();
w.acRainF=requestAnimationFrame(rainLoop);

/* 1段目 */
var r1=d.createElement('div');

r1.style.cssText=
'display:flex;flex-wrap:nowrap;align-items:center;gap:3px;width:100%;position:relative;z-index:1;';

var mkB=function(t,c){
    var b=d.createElement('button');

    b.textContent=t;

    b.style.cssText=
    'background:'+c+';color:#00FF00;border:1px solid rgba(0,255,0,0.55);border-radius:6px;padding:3px 5px;font-weight:bold;cursor:pointer;font-size:10px;white-space:nowrap;line-height:1.15;flex:1 1 auto;text-align:center;box-sizing:border-box;font-family:inherit;';

    return b;
};

var b1=mkB('ACK: OFF','rgba(7,25,14,0.96)');
var b2=mkB('AEG: OFF','rgba(7,25,14,0.96)');
var b3=mkB('UPD: OFF','rgba(7,25,14,0.96)');
var b4=mkB('✕','rgba(55,12,12,0.96)');

b4.style.flex='0 0 auto';
b4.style.padding='3px 6px';
b4.style.color='#ff6868';
b4.style.borderColor='rgba(255,80,80,0.7)';

r1.append(b1,b2,b3,b4);

/* 2段目 */
var r2=d.createElement('div');

r2.style.cssText=
'display:flex;align-items:center;justify-content:flex-start;gap:3px;font-size:10.5px;color:#00FF00;white-space:nowrap;width:100%;position:relative;z-index:1;';

var inp=d.createElement('input');

inp.type='number';
inp.value='100';
inp.min='1';

inp.style.cssText=
'width:46px;background:rgba(6,19,11,0.96);color:#00FF00;border:1px solid rgba(0,255,0,0.6);border-radius:5px;padding:2px 4px;font-size:11px;text-align:right;box-sizing:border-box;font-family:inherit;';

var fpsEl=d.createElement('span');

fpsEl.textContent='FPS:--';

fpsEl.style.cssText=
'font-weight:bold;font-family:inherit;font-size:10px;color:#00FF00;border:1px solid rgba(0,255,0,0.45);padding:1px 4px;border-radius:5px;background:rgba(0,0,0,0.42);margin-left:2px;';

var eggEl=d.createElement('span');

eggEl.textContent='Egg:0';

eggEl.style.cssText=
'font-weight:bold;font-family:inherit;font-size:10px;background:rgba(16,37,21,0.9);color:#b5ffcf;border:1px solid rgba(0,255,0,0.5);padding:1px 5px;border-radius:5px;';

r2.append('CPS',inp,'C/s',fpsEl,eggEl);

p.append(r1,r2);
d.body.appendChild(p);

resizeRain();

w.acP=p;

/* FPS計測 */
var fCnt=0,fLast=performance.now();

var fLoop=function(now){
    fCnt++;

    if(now-fLast>=500){
        var fps=Math.round(fCnt*1000/(now-fLast));

        fpsEl.textContent='FPS:'+fps;
        fpsEl.style.color=fps>=55?'#00FF00':fps>=25?'#ffb52e':'#ff5555';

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

    if(cs.pointerEvents==='none'||parseFloat(cs.opacity)<.9)return null;

    return u;
};

var syncLoop=function(){
    if(w.acT){
        clearInterval(w.acT);
        w.acT=null;
    }

    if(!run&&!uRun)return;

    var c=parseFloat(inp.value)||100;
    var b=Math.max(1,Math.ceil(c/100));
    var iv=Math.max(10,Math.round(1000/(c/b)));

    w.acT=setInterval(function(){
        var u=uRun?getU():null;
        var t=u||(run?getO():null);

        if(!t)return;

        var r=t.getBoundingClientRect();
        var x=r.left+r.width*.5;
        var y=r.top+r.height*.5;

        for(var i=0;i<b;i++){
            ['pointerdown','mousedown','pointerup','mouseup','click'].forEach(function(e){
                t.dispatchEvent(new MouseEvent(e,{
                    bubbles:true,
                    cancelable:true,
                    view:w,
                    clientX:x,
                    clientY:y,
                    button:0
                }));
            });

            if(u&&t.click)t.click();
        }
    },iv);
};

/* 連打 */
b1.onclick=function(e){
    e.stopPropagation();

    run=!run;

    b1.textContent=run?'ACK: ON':'ACK: OFF';
    b1.style.background=run?'rgba(16,77,42,0.98)':'rgba(7,25,14,0.96)';

    syncLoop();
};

/* UPD */
b3.onclick=function(e){
    e.stopPropagation();

    uRun=!uRun;

    b3.textContent=uRun?'UPD: ON':'UPD: OFF';
    b3.style.background=uRun?'rgba(16,77,42,0.98)':'rgba(7,25,14,0.96)';

    syncLoop();
};

/* CPS入力 */
inp.oninput=function(){
    if(run||uRun)syncLoop();
};

/* 卵監視 */
b2.onclick=function(e){
    e.stopPropagation();

    eRun=!eRun;

    if(eRun){
        b2.textContent='AEG: ON';
        b2.style.background='rgba(16,77,42,0.98)';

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
                                bubbles:true,
                                cancelable:true,
                                view:w,
                                clientX:x,
                                clientY:y,
                                button:0
                            }));
                        });

                        if(eg.click)eg.click();

                        eCnt++;
                        eggEl.textContent='Egg:'+eCnt;

                    },500);
                }
            });
        },100);

    }else{
        clearInterval(w.egT);
        w.egT=null;

        b2.textContent='AEG: OFF';
        b2.style.background='rgba(7,25,14,0.96)';
    }
};

/* 全機能停止・解除 */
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

    if(w.acO){
        w.acO.disconnect();
        w.acO=null;
    }

    if(w.acZoom){
        w.acZoom.remove();
        w.acZoom=null;
    }

    if(w.acRain){
        w.acRain.remove();
        w.acRain=null;
    }

    if(w.acP){
        w.acP.remove();
        w.acP=null;
    }

    rain.remove();
};

})();