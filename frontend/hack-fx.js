/* hack-fx.js v2: animation + UX layer for the Hackathons section (ticket cards, calendar, recurring).
   Uses your existing colors (--tc, --tb, --pri, --line, --s1, --s2) and fonts. Safe to remove. */
(function(){
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches,FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
var css='\
#hh::after{content:"";display:block;height:3px;width:30%;margin-top:8px;border-radius:3px;background:var(--pri);transform-origin:left;animation:fxDraw .9s cubic-bezier(.2,.8,.2,1) both}\
@keyframes fxDraw{from{transform:scaleX(0)}}\
.hseg button,.chip{transition:background .25s,color .25s,transform .15s,box-shadow .25s}\
.hseg button:active,.chip:active{transform:scale(.94)}\
.chip:hover{transform:translateY(-2px);box-shadow:0 6px 14px rgba(23,80,74,.14)}\
.chip[aria-pressed=true],.hseg button[aria-pressed=true]{animation:fxPop .35s cubic-bezier(.3,1.6,.5,1)}\
@keyframes fxPop{0%{transform:scale(.9)}100%{transform:scale(1)}}\
#hv-list,#hv-cal,#hv-rec{animation:fxFade .35s ease-out}\
@keyframes fxFade{from{opacity:0;translate:0 8px}}\
.hk{position:relative;overflow:hidden;--mx:50%;--my:0%;--rx:0deg;--ry:0deg;transform:perspective(1000px) rotateX(var(--rx)) rotateY(var(--ry));transition:transform .25s ease-out,box-shadow .3s,border-color .3s}\
.hk::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .3s;background:radial-gradient(380px circle at var(--mx) var(--my),var(--tb),transparent 65%)}\
.hk:hover{border-color:var(--tc,var(--pri));box-shadow:0 18px 40px -18px rgba(22,24,26,.35)}\
.hk:hover::before{opacity:1}.hk>*{position:relative}\
.hk.fx{opacity:0;translate:0 26px;filter:blur(4px)}\
.hk.fx.in{opacity:1;translate:0 0;filter:none;transition:opacity .55s cubic-bezier(.2,.8,.2,1),translate .55s cubic-bezier(.2,.8,.2,1),filter .55s,transform .25s ease-out,box-shadow .3s,border-color .3s;transition-delay:calc(var(--i,0)*60ms),calc(var(--i,0)*60ms),calc(var(--i,0)*60ms),0s,0s,0s}\
.hk.fx.in.instant{transition-delay:0s}\
.hk .stub{transition:transform .35s cubic-bezier(.3,1.6,.5,1)}.hk:hover .stub{transform:rotate(-4deg) scale(1.06)}\
.hk.t-hot .cd::before,.hk.t-soon .cd::before{content:"";display:inline-block;width:7px;height:7px;border-radius:50%;background:currentColor;margin-right:7px;vertical-align:1px;animation:fxPulse 1.4s ease-out infinite}\
@keyframes fxPulse{0%{box-shadow:0 0 0 0 currentColor}70%{box-shadow:0 0 0 7px transparent}100%{box-shadow:0 0 0 0 transparent}}\
.fx-cd{display:grid;grid-template-columns:repeat(4,minmax(0,64px));gap:6px;margin-top:2px}\
.fx-cd div{background:var(--tb,var(--s2));border-radius:10px;padding:6px 2px;text-align:center}\
.fx-cd b{display:block;font-family:var(--disp,inherit);font-size:20px;line-height:24px;font-weight:700;letter-spacing:-.02em;color:var(--tc,var(--pri));font-variant-numeric:tabular-nums}\
.fx-cd i{display:block;font-style:normal;font-size:10px;line-height:12px;text-transform:uppercase;letter-spacing:.06em;color:var(--mut)}\
.fx-cd b.tick{animation:fxTick .35s ease-out}@keyframes fxTick{0%{transform:translateY(-6px);opacity:.3}100%{transform:none;opacity:1}}\
.fx-bar{height:5px;border-radius:5px;background:var(--line);overflow:hidden}\
.fx-bar span{display:block;height:100%;width:0;border-radius:5px;background:var(--tc,var(--pri));transition:width 1.1s cubic-bezier(.2,.8,.2,1) .2s;position:relative;overflow:hidden}\
.fx-bar span::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent);transform:translateX(-100%);animation:fxShine 2.6s ease-in-out infinite}\
@keyframes fxShine{to{transform:translateX(100%)}}\
.btn{position:relative;overflow:hidden;transition:transform .15s,box-shadow .25s,background .25s}\
.btn:hover{transform:translateY(-2px);box-shadow:0 8px 18px -8px rgba(23,80,74,.5)}.btn:active{transform:scale(.96)}\
.btn.on{animation:fxPop .4s cubic-bezier(.3,1.6,.5,1)}\
.fx-rip{position:absolute;border-radius:50%;background:rgba(255,255,255,.45);transform:scale(0);animation:fxRip .6s ease-out forwards;pointer-events:none}\
.btn.alt .fx-rip{background:rgba(23,80,74,.2)}@keyframes fxRip{to{transform:scale(1);opacity:0}}\
.cal-d.has{transition:transform .2s,box-shadow .2s}.cal-d.has:hover{transform:translateY(-3px) scale(1.03);box-shadow:0 10px 22px -12px rgba(22,24,26,.4)}\
.rrow{transition:transform .2s,background .2s}.rrow:hover{transform:translateX(4px)}\
details.closed[open]>.hlist{animation:fxFade .4s ease-out}\
@media (prefers-reduced-motion:reduce){#hv-list,#hv-cal,#hv-rec,.hk,.hk.fx,.hk.fx.in,.chip,.btn,.fx-bar span,#hh::after{transition:none!important;animation:none!important;opacity:1!important;translate:none!important;filter:none!important}.fx-bar span::after,.cd::before{animation:none!important}}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

var seen={},io=null,W=21*864e5;
if('IntersectionObserver'in window&&!RM)io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');var s=e.target.querySelector('.fx-bar span');if(s)s.style.width=s.dataset.w;io.unobserve(e.target)}})},{threshold:.1});
function enhance(root){
  var n=0;root.querySelectorAll('.hk:not([data-fx])').forEach(function(c){
    c.setAttribute('data-fx','1');
    var dl=+c.getAttribute('data-dl')||0,m=dl-Date.now(),key=dl+(c.querySelector('h3')||{}).textContent;
    if(dl&&m>0){
      var host=c.querySelector('.hk-when'),w=document.createElement('div');
      w.innerHTML='<div class="fx-cd" aria-hidden="true"><div><b data-u="d">0</b><i>days</i></div><div><b data-u="h">00</b><i>hrs</i></div><div><b data-u="m">00</b><i>min</i></div><div><b data-u="s">00</b><i>sec</i></div></div><div class="fx-bar" aria-hidden="true"><span></span></div>';
      if(host)while(w.firstChild)host.parentNode.insertBefore(w.firstChild,host.nextSibling?host.nextSibling:null);
      c.querySelector('.fx-bar span').dataset.w=Math.max(4,Math.min(100,m/W*100))+'%';
    }
    var again=seen[key];seen[key]=1;var bar=c.querySelector('.fx-bar span');
    if(RM||!io){c.classList.add('in');if(bar)bar.style.width=bar.dataset.w;return}
    c.classList.add('fx');
    if(again){c.classList.add('instant','in');if(bar){bar.style.transition='none';bar.style.width=bar.dataset.w}}
    else{c.style.setProperty('--i',Math.min(n++,8));io.observe(c)}
  });
}
function tick(){
  var now=Date.now();
  document.querySelectorAll('.hk[data-dl] .fx-cd').forEach(function(box){
    var m=+box.closest('.hk').getAttribute('data-dl')-now;if(m<0)m=0;
    var v={d:Math.floor(m/864e5),h:Math.floor(m%864e5/36e5),m:Math.floor(m%36e5/6e4),s:Math.floor(m%6e4/1e3)};
    box.querySelectorAll('b').forEach(function(b){var t=String(v[b.dataset.u]);if(b.dataset.u!=='d'&&t.length<2)t='0'+t;
      if(b.textContent!==t){b.textContent=t;if(!RM&&b.dataset.u==='s'){b.classList.remove('tick');void b.offsetWidth;b.classList.add('tick')}}});
  });
}
if(FINE&&!RM){
  document.addEventListener('pointermove',function(e){var c=e.target.closest&&e.target.closest('.hk');if(!c)return;
    var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
    c.style.setProperty('--mx',x*100+'%');c.style.setProperty('--my',y*100+'%');c.style.setProperty('--ry',(x-.5)*3+'deg');c.style.setProperty('--rx',(.5-y)*3+'deg')});
  document.addEventListener('pointerout',function(e){var c=e.target.closest&&e.target.closest('.hk');if(c&&!c.contains(e.relatedTarget)){c.style.setProperty('--rx','0deg');c.style.setProperty('--ry','0deg')}});
}
document.addEventListener('pointerdown',function(e){var b=e.target.closest&&e.target.closest('#hack .btn');if(!b||RM)return;
  var r=b.getBoundingClientRect(),d=Math.max(r.width,r.height)*2,s=document.createElement('span');
  s.className='fx-rip';s.style.cssText='width:'+d+'px;height:'+d+'px;left:'+(e.clientX-r.left-d/2)+'px;top:'+(e.clientY-r.top-d/2)+'px';
  b.appendChild(s);setTimeout(function(){s.remove()},650)});
function boot(){
  ['hv-list','hv-cal','hv-rec'].forEach(function(id){var t=document.getElementById(id);if(!t)return;
    enhance(t);new MutationObserver(function(){enhance(t);tick()}).observe(t,{childList:true})});
  tick();setInterval(tick,1000);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();