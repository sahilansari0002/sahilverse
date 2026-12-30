{
const $ = id => document.getElementById(id);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const toggle = $('cursorSwitch');
let enabled = !still;
function reflect(){
  toggle.setAttribute('aria-pressed', String(enabled));
  toggle.title = enabled ? 'Hide animated cursors' : 'Show animated cursors';
  document.body.classList.toggle('quiet', !enabled);
}
reflect();
const small = innerWidth < 900;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => 1 - (1 - t) ** 3;
const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
const std = (a, m = mean(a)) => Math.sqrt(mean(a.map(v => (v - m) ** 2)));
const text = (el, t) => { if (el.textContent !== t) el.textContent = t; };
const prep = c => { // sharp canvas on any screen
  const r = Math.min(devicePixelRatio || 1, c.id==="crew" ? 1.25 : 2), w = c.clientWidth, h = c.clientHeight;
  if (c.width !== Math.round(w * r) || c.height !== Math.round(h * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); }
  const g = c.getContext('2d');
  g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); g.lineJoin = 'round';
  return [g, w, h];
};

const disc = $('team'), hand = { x: innerWidth / 2, y: 0 };
if (matchMedia('(hover:hover)').matches) Object.assign($('gmail'), { target: '_blank', rel: 'noopener', href: 'https://mail.google.com/mail/?view=cm&fs=1&to=Sahilali57254@gmail.com&su=Hello%20Sahil' }); // laptops open Gmail, phones open their mail app

/* The big name at the bottom: a soft red light runs along the edges of the letters */
document.fonts.load('80px Anton').finally(() => {
  const box = document.querySelector('footer strong'), name = box.textContent;
  box.innerHTML = `<svg viewBox="0 0 1000 120"><text>${name}</text><text class="run">${name}</text><text class="run two">${name}</text></svg>`;
  const svg = box.firstChild, b = svg.querySelector('text').getBBox();
  svg.setAttribute('viewBox', `${b.x - 6} ${b.y + b.height * .1} ${b.width + 12} ${b.height * .84}`);
});

/* ---------- A. The crew: cursors that draw the page, box by box ---------- */
const COLOURS = ['#5b93ff', '#ffd02e', '#ff4f93', '#b06bff', '#ff8126', '#3fdcd6', '#56e36f', '#d8f23a', '#ff4a4a'];
const NAMES = "Java Spring React Git Tester Debugger SQL Deploy Android Cloud API Supabase Maven".split(" ");
const DOING = { Title: 'lettering', Photo: 'materializing', Name: 'typing', Heading: 'typing', Card: 'filling in', Buttons: 'placing', Text: 'adding content', Demo: 'wiring up' };
const pick = a => a[Math.floor(Math.random() * a.length)];
const sprites = COLOURS.map(c => { // arrow with a soft glow, drawn once and reused
  const s = document.createElement('canvas'); s.width = s.height = 128;
  const g = s.getContext('2d'); g.translate(64, 64); g.scale(2.2, 2.2);
  const p = new Path2D('M0 0l6 15 2.4-6.4L15 6z');
  g.shadowColor = c; g.shadowBlur = 26; g.fillStyle = c; g.fill(p); g.shadowBlur = 0; g.strokeStyle = '#ffffffb0'; g.lineWidth = .9; g.stroke(p);
  return s;
});
const arrow = (g, x, y, c, size = 1, turn = 0, alpha = 1) => { // turn 0 = the usual up-left pointer
  g.save(); g.globalAlpha *= alpha; g.translate(x, y); g.rotate(turn); g.scale(size / 2.2, size / 2.2); g.drawImage(sprites[c], -64, -64); g.restore();
};
const heading = (dx, dy) => Math.atan2(dy, dx) + 2.3;

const title = document.querySelector('.title'), person = document.querySelector('.person'), home = $('home');
title.innerHTML = [...title.textContent].map((c, i) => `<span class="in" style="--i:${i}">${c}</span>`).join('');
const story = $('story'), words = [], frag = document.createDocumentFragment();
const split = (from, to) => from.childNodes.forEach(n => {
  if (n.nodeType === 1) { const e = n.cloneNode(false); split(n, e); to.append(e); return; }
  for (const part of n.textContent.split(/(\s+)/)) { if (!part.trim()) { to.append(part); continue; } const s = document.createElement('span'); s.textContent = part; words.push(s); to.append(s); }
});
split(story, frag); story.replaceChildren(frag);
for (const list of document.querySelectorAll('.marquee ul')) for (let i = 0; i < 3; i++) { const c = list.cloneNode(true); c.setAttribute('aria-hidden', 'true'); list.parentNode.append(c); }
const links = [...document.querySelectorAll('nav a')], parts = links.map(a => document.querySelector(a.hash));
const onScroll = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  $('progress').style.transform = `scaleY(${clamp(scrollY / max * 2)})`;
  $('progress2').style.transform = `scaleY(${clamp(scrollY / max * 2 - 1)})`;
  let on = 0; parts.forEach((p, i) => { if (p.getBoundingClientRect().top < innerHeight * .45) on = i; });
  if (scrollY > max - 4) on = links.length - 1;
  links.forEach((a, i) => a.classList.toggle('on', i === on));
  if (still) return;
  const r = story.getBoundingClientRect(), lit = clamp((innerHeight * .85 - r.top) / (r.height + innerHeight * .2)) * words.length;
  words.forEach((w, i) => { w.style.opacity = i < lit ? 1 : .38; });
};
let scrollFrame=0;
function schedule(){
 if(!scrollFrame)scrollFrame=requestAnimationFrame(()=>{scrollFrame=0;onScroll()});
}
addEventListener('scroll',schedule,{passive:true});
addEventListener('resize',schedule);
onScroll();
function visibleLoop(el,draw,fps,interactive=false){
 let raf=0,last=-100,active=false;
 const tick=t=>{
   if(!active)return;
   if(t-last>=1000/fps-1){last=t;draw(t)}
   if(!still||interactive)raf=requestAnimationFrame(tick);
 };
 new IntersectionObserver(([e])=>{
   active=e.isIntersecting;cancelAnimationFrame(raf);
   if(active){last=-100;raf=requestAnimationFrame(tick)}
 }).observe(el);
}
addEventListener('pointermove',e=>{hand.x=e.clientX;hand.y=e.clientY},{passive:true});
const layer=$('crew'),splash=$('intro'),replay=$('replay');
const root=document.documentElement;
let playing=false,timer;
const active=new Set();
function play(el,frames,ms,delay=0){
 const a=el.animate(frames,{duration:ms,delay,easing:'cubic-bezier(.2,.7,.28,1)',fill:'backwards'});
 active.add(a);a.onfinish=()=>active.delete(a);return a;
}
function node(cls,color){
 const n=document.createElement('div');n.className=cls;n.style.setProperty('--c',color);layer.append(n);return n;
}
function tip(i,label){
 const n=node('builder',COLOURS[i%9]);
 n.innerHTML='<svg width="22" height="25" viewBox="0 0 22 25"><path d="M1 1L21 14L12 15L8 24Z" fill="currentColor" stroke="white" stroke-width="1.3"/></svg>';
 if(label){const b=document.createElement('b');b.textContent=label;n.append(b)}
 return n;
}
const xy=(x,y)=>'translate3d('+Math.round(x)+'px,'+Math.round(y)+'px,0)';
function assemble(el,r,i,delay,origin){
 const x=Math.max(3,r.left),y=Math.max(3,r.top),w=Math.min(innerWidth-5,r.right)-x,h=Math.min(innerHeight-5,r.bottom)-y;
 if(w<10||h<10)return;
 const box=node('draft',COLOURS[i%9]);
 Object.assign(box.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
 box.textContent=el.dataset.build;
 const p=tip(i,NAMES[i%NAMES.length]);
 const start=origin||xy(x+35,y+60);
 const right=Math.min(x+w,innerWidth-85),bottom=Math.min(y+h,innerHeight-40);
 play(p,[{transform:start,opacity:0},{transform:xy(x,y),opacity:1,offset:.23},{transform:xy(right,bottom),opacity:1,offset:.74},{transform:xy(right+8,bottom-8),opacity:0}],1100,delay).onfinish=function(){active.delete(this);p.remove()};
 play(box,[{opacity:0,transform:'scale(.02)'},{opacity:1,transform:'scale(1)',offset:.65},{opacity:0,transform:'scale(1)'}],830,delay+170).onfinish=function(){active.delete(this);box.remove()};
 play(el,[{opacity:0},{opacity:1}],490,delay+425);
}
function finish(){
 clearTimeout(timer);playing=false;document.body.classList.remove("assembling");root.classList.remove('intro');
 for(const a of active)a.cancel();active.clear();layer.replaceChildren();
 replay.querySelector('span').textContent='Replay';replay.setAttribute('aria-label','Replay cursor intro');replay.title='Replay cursor intro';
}
function intro(manual=false){
 finish();
 if(!manual && location.hash && location.hash!=='#home')return;
 if(manual){window.scrollTo({top:0,behavior:'instant'});history.replaceState(null,'',location.pathname+location.search)}
 playing=true;document.body.classList.add("assembling");root.classList.add('intro');
 replay.querySelector('span').textContent='Skip';replay.setAttribute('aria-label','Skip intro');replay.title='Skip intro';
 const cx=innerWidth/2,cy=innerHeight/2,rad=Math.min(186,cx*.73,cy*.56);
 const calm=still&&!manual;
 for(let i=0;i<24;i++){
   const p=tip(i),a=i*Math.PI/12,k=rad*(i%2?.74:1);
   const ringPos=angle=>xy(cx+Math.cos(angle)*k,cy+Math.sin(angle)*k)+' rotate('+(angle+Math.PI*1.24)+'rad)';
   p.style.transform=ringPos(a);
   if(!calm)play(p,[{opacity:.65,transform:xy(cx+Math.cos(a)*k*1.35,cy+Math.sin(a)*k*1.35)},{opacity:1,transform:ringPos(a),offset:.33},{opacity:1,transform:ringPos(a+.8),offset:.8},{opacity:0,transform:ringPos(a+1)}],1520,i*6);
   setTimeout(()=>p.remove(),calm?850:1520+i*6);
 }
 if(!calm){
   const elements=[...document.querySelectorAll('nav,#home [data-build]')];
   const rects=elements.map(el=>el.getBoundingClientRect());
   elements.forEach((el,i)=>assemble(el,rects[i],i,1170+125*i,xy(cx+rad*Math.cos(i*2),cy+rad*Math.sin(i*2))));
   play(splash,[{opacity:1},{opacity:0}],320,1100);
   for(const [i,t] of [...title.children].entries())play(t,[{opacity:0,transform:'translateY(25px)'},{opacity:1,transform:'none'}],340,1640+i*54);
 }
 timer=setTimeout(()=>{root.classList.remove('intro');timer=setTimeout(finish,calm?0:2500)},calm?850:1420);
}
replay.onclick=()=>{if(playing)return finish();enabled=true;reflect();intro(true)};
toggle.onclick=()=>{enabled=!enabled;reflect();finish();if(enabled && scrollY<10)intro(true)};
function interrupt(e){if(playing&&(e.key==='Escape'||e.type==='touchmove'||e.type==='wheel'&&Math.abs(e.deltaY)>4))finish()}
for(const event of ['wheel','touchmove','keydown'])addEventListener(event,interrupt,{passive:true});
addEventListener('scroll',()=>{if(playing&&scrollY>15)finish()},{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)finish()});
if(document.hidden)document.addEventListener('visibilitychange',()=>intro(),{once:true});else intro();
const observer=new IntersectionObserver(entries=>{
 let n=0;
 for(const e of entries){
   if(!e.isIntersecting)continue;
   observer.unobserve(e.target);
   if(enabled&&!playing&&n<4){assemble(e.target,e.boundingClientRect,n,n*95);n++}
 }
},{rootMargin:'0px 0px -8% 0px'});
document.querySelectorAll('main section:not(#home) [data-build]').forEach(el=>observer.observe(el));
const drawTeam = now => {
  const box = disc.getBoundingClientRect();
  if (box.bottom > 0 && box.top < innerHeight) {
    const [g, w] = prep(disc);
    for (let i = 0; i < 90; i++) {
      const k = Math.sqrt((i + .5) / 90), a = i * 2.39996 + now / 8000, r = w * .46 * k + Math.sin(now / 800 + i) * 5;
      const x = w / 2 + Math.cos(a) * r, y = w / 2 + Math.sin(a) * r;
      arrow(g, x, y, i % 9, .45 + (i * 7 % 6) * .16, heading(hand.x - box.left - x, hand.y - box.top - y));
    }
  }

};
visibleLoop(disc,drawTeam,30);
const time = () => text($('clock'), 'Akola, ' + new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata' }) + ' IST');
time(); setInterval(time, 1000);
document.querySelectorAll('.open').forEach(b => {
  b.onclick = () => { const d = $(b.getAttribute('aria-controls')); d.hidden = !d.hidden; b.setAttribute('aria-expanded', !d.hidden); b.textContent = d.hidden ? 'Try the demo' : 'Close demo'; if (!d.hidden) d.scrollIntoView({ block: 'center' }); };
});

$('copy').onclick = () => navigator.clipboard.writeText('Sahilali57254@gmail.com')
  .then(() => text($('copy'), 'Copied'), () => text($('copy'), 'Select the address above'));

/* ---------- 4. Projects in a circle: turns without stopping, slower when one is in front ---------- */
const ring = $('ring'), pcs = [...ring.querySelectorAll('.pc')], many = pcs.length;
let spin = 0, push = 0, ringAt = 0;
const layRing = () => {
  const w = ring.clientWidth, h = ring.clientHeight, cw = pcs[0].offsetWidth, ch = pcs[0].offsetHeight, rx = Math.min(w * .5 - cw * .28, 520), ry = h * .27;
  pcs.forEach((c, i) => {
    const a = (i - spin) * 6.28319 / many, z = (Math.cos(a) + 1) / 2, s = .42 + .58 * z ** 1.4;
    c.style.transform = `translate(-50%,0) translate(${Math.sin(a) * rx}px,${h - ch - 46 - (1 - z) * ry * 2}px) scale(${s})`;
    c.style.zIndex = Math.round(z * 100); c.style.opacity = z > .97 ? 1 : .42 + z*.56;
    c.classList.toggle('front', z > .97);
  });
  const o = $('orbit'); if (o.dataset.size === w + 'x' + h) return;
  o.dataset.size = w + 'x' + h;
  const [g] = prep(o), cy = h - 46 - ry; // the track the projects travel on
  for (const [k, al] of [[1, .55], [1.12, .22], [.86, .22]]) { g.strokeStyle = `rgba(255,74,64,${al})`; g.lineWidth = 2; g.beginPath(); g.ellipse(w / 2, cy, rx * k, ry * k, 0, 0, 6.29); g.stroke(); }
};
let paused=still;
const pauseButton=$('pause');
function setPaused(v){paused=v;pauseButton.textContent=v?'Play rotation':'Pause rotation'}
setPaused(paused);
pauseButton.onclick=()=>setPaused(!paused);
for(const [id,dir] of [['prev',-1],['nextProject',1]]) $(id).onclick=()=>{
  setPaused(true); push=Math.round(spin+push)+dir-spin;
};
const turnRing = now => {
  const dt = Math.min(.05, (now - ringAt) / 1000), r = ring.getBoundingClientRect(); ringAt = now;
  if (r.bottom > 0 && r.top < innerHeight) {
    if(Math.abs(push)<.001 && ringAt>0 && (paused || ring.matches(':hover,:focus-within')) && $('orbit').dataset.size===ring.clientWidth+'x'+ring.clientHeight)return;
    const jump = still ? push : push * Math.min(1, dt * 8); push -= jump;
    spin += jump + (paused || ring.matches(":hover,:focus-within") ? 0 : dt) * (.2 + .2 * Math.sin(Math.PI * spin) ** 2); layRing();
  }

};
let grab = null, dragged = false;
pcs.forEach((c, i) => { c.onclick = () => { if (dragged) return; setPaused(true); const d = (((i - spin) % many) + many) % many; push = d > many / 2 ? d - many : d; }; }); // click a project to bring it forward
ring.addEventListener('pointerdown', e => { grab = e.clientX; dragged = false; });
addEventListener('pointerup', e => { if (grab !== null && Math.abs(e.clientX - grab) > 45) { dragged = true; push = e.clientX < grab ? 1 : -1; } grab = null; });
visibleLoop(ring,turnRing,60,true);

/* The project tiles fly in from the right, blurred and tilted, one after another */
const flyIn = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting && e.boundingClientRect.bottom > 0) return;
  flyIn.unobserve(e.target); e.target.classList.replace('off', 'fly');
}), { rootMargin: '0px 0px -10% 0px' });
document.querySelectorAll('.tile').forEach(t => { t.classList.add('off'); flyIn.observe(t); });

/* ---------- 4b. Journey: the road is drawn as you scroll, with a cursor leading it ---------- */
const dots = [...document.querySelectorAll('.road i')], trace = $('path');
let gone = 0;
const drawRoad = () => {
  const box = trace.getBoundingClientRect();
  if (box.bottom > 0 && box.top < innerHeight) {
    const [g, w, h] = prep(trace), P = dots.map(d => { const r = d.getBoundingClientRect(); return [r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top]; });
    const wide = innerWidth > 900, all = wide ? [[0, P[0][1] + 60], ...P, [w, P[many2 - 1][1] - 70]] : [[P[0][0], 0], ...P, [P[many2 - 1][0], h]], pts = [];
    for (let i = 0; i < all.length - 1; i++) for (let k = 0; k < 40; k++) {
      const [a, b] = [all[i], all[i + 1]], u = k / 40, e = u * u * (3 - 2 * u);
      pts.push(wide ? [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * e] : [a[0] + Math.sin((i + u) * Math.PI) * 9, a[1] + (b[1] - a[1]) * u]);
    }
    const goal = still ? 1 : clamp((innerHeight * .82 - box.top) / (wide ? box.height * .95 : box.height)); gone += (goal - gone) * (still ? 1 : .05);
    const n = Math.max(1, Math.floor(gone * (pts.length - 1)));
    const line = (m, c, lw, dash) => { g.strokeStyle = c; g.lineWidth = lw; g.setLineDash(dash); g.beginPath(); pts.slice(0, m + 1).forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); };
    line(pts.length, '#7a5553', 3, [3, 12]); g.lineCap = 'round'; line(n, 'rgba(255,42,35,.28)', 16, []); line(n, '#ff2a23', 5, []);
    dots.forEach((d, i) => d.classList.toggle('lit', n >= (i + 1) * 40 - 1));
    const t = pts[n], q = pts[Math.max(0, n - 3)]; if (gone < .985) arrow(g, t[0], t[1], 1, 1.7, heading(t[0] - q[0], t[1] - q[1]));
  }

};
const many2 = dots.length;
visibleLoop(trace,drawRoad,30);

const form=$('hi'),submit=form.querySelector('button'),status=$('hi-done');
const configured=Boolean(form.elements.access_key.value.trim());
if(!configured)submit.textContent='Open email draft';
form.onsubmit=async e=>{
 e.preventDefault();
 if(submit.disabled)return;
 const data=new FormData(form);
 if(data.has('botcheck'))return;
 for(const key of ['name','email','message']){
   if(!data.get(key).trim()){form.elements[key].focus();status.textContent='Please complete the required fields.';return}
 }
 if(!configured){
   const body=['name','email','company','message'].map(k=>data.get(k)).filter(Boolean).join('\n');
   status.textContent='Send the draft in your email app, or email me directly at Sahilali57254@gmail.com.';
   location.href='mailto:Sahilali57254@gmail.com?subject=Portfolio%20message&body='+encodeURIComponent(body);
   return;
 }
 submit.disabled=true;submit.textContent='Sending…';status.textContent='';
 const ctl=new AbortController(),timeout=setTimeout(()=>ctl.abort(),18000);
 try{
   const response=await fetch(form.action,{method:'POST',headers:{Accept:'application/json'},body:data,signal:ctl.signal});
   const result=await response.json();
   if(!response.ok||!result.success)throw Error();
   form.reset();status.textContent='Thanks! Your message has been sent.';
 }catch{
   status.textContent='Delivery could not be confirmed. Please email Sahilali57254@gmail.com.';
 }finally{clearTimeout(timeout);submit.disabled=false;submit.textContent='Send message'}
};
/* ---------- 8. Resume: the file is not on this site. A visitor asks, the owner decides. ---------- */
const ask = $('ask');
$('cv').onclick = () => { text($('ask-done'), ''); ask.showModal(); };
$('ask-close').onclick = () => ask.close();
ask.addEventListener('click', e => { if (e.target === ask) ask.close(); });

$('ask-form').onsubmit = e => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target)), done = t => text($('ask-done'), t), b = e.submitter;
  const subject = `Resume request from ${f.name}`, body = `Hello Sahil,\n\nMay I see your resume?\n\nName: ${f.name}\nEmail: ${f.email}\nCompany and reason: ${f.why}`;
  const q = `su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  if (b && b.value === 'gmail') window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=Sahilali57254@gmail.com&${q}`, '_blank', 'noopener');
  else location.href = `mailto:Sahilali57254@gmail.com?${q.replace('su=', 'subject=')}`;
  done('Your request is written. Press send in your email, then wait for my approval.');
};

/* ---------- 9. Certificates open large ---------- */
const paper = $('paper');
document.querySelectorAll('.see').forEach(b => { b.onclick = () => {
  const big = paper.querySelector('img'), small = b.querySelector('img');
  big.src = small.src; big.alt = small.alt; paper.setAttribute('aria-label', b.dataset.title); paper.showModal();
}; });
$('paper-close').onclick = () => paper.close();
paper.onclick = e => { if (e.target === paper) paper.close(); };

const photo=document.querySelector('.person');
function contour(){
 const c=document.createElement('canvas'), n=c.width=c.height=640,ctx=c.getContext('2d');ctx.drawImage(photo,0,0,n,n);
 const p=ctx.getImageData(0,0,n,n).data,L=[],R=[];
 for(let y=0;y<n;y+=2){
 let a=0,b=n-1,white=x=>p[(y*n+x)*4+1]>167;
 while(a<b&&white(a))a++;while(b>a&&white(b))b--;
 if(b-a<12)continue;
 L.push((a+1)/6.4+'% '+y/6.4+'%');R.unshift((b-1)/6.4+'% '+y/6.4+'%')
 }
 photo.style.clipPath='polygon('+L.concat(R).join(',')+')'
}
if(photo.complete)contour();else photo.onload=contour;
}

{
let step=0;
const el=id=>document.getElementById(id);
function update(){
el('status').textContent='Java Developer · '+['Applied','Shortlisted','Interview scheduled','Offer received'][step];
el('next').textContent=['Shortlist candidate','Schedule interview','Send sample offer','Start again'][step]
}
el('next').onclick=()=>{step=(step+1)%4;update()};
el('reset').onclick=()=>{step=0;update()};
el('cats').onclick=()=>el('pets').textContent='Milo · 8 months · Playful   /   Luna · 3 years · Quiet';
el('dogs').onclick=()=>el('pets').textContent='Bruno · 2 years · Active   /   Coco · 5 years · Gentle';
el('cost').oninput=e=>el('balance').textContent='₹'+e.target.value+' spent · ₹'+(1000-e.target.value)+' left';
document.querySelectorAll('.pc').forEach(c=>c.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();c.click()}});
}
