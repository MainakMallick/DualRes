'use strict';
const get = id => document.getElementById(id);
const svgNode = (parent, tag, attrs) => {
  const el = document.createElementNS('http://www.w3.org/2000/svg',tag);
  for (const [key,value] of Object.entries(attrs)) el.setAttribute(key,value);
  parent.appendChild(el);
  return el;
};
for (let i = 0; i < 64; ++i) {
  const r = svgNode(get('stripes'),'rect',{x:59+i*6.62,y:260,width:5.54,height:26,rx:1.2,fill:i<32?'#ac4618':'#105e9a'});
  r.style.setProperty('--delay',(-.125*i-.9*Math.sin(i*1.2))+'s');
}
for(let i=0;i<8;++i){
  const g=svgNode(get('states'),'g',{transform:'translate('+(235+39*i)+' 347.5)'});
  svgNode(g,'circle',{r:16,stroke:'#7596b2','stroke-width':1.3,fill:'white'});
  const face=svgNode(g,'g',{transform:'rotate('+(i*67+24)+')'});
  const arm=svgNode(face,'g',{class:'arm'});
  arm.style.setProperty('--duration',(6.5-i*.65)+'s');
  svgNode(arm,'path',{d:'M0 0V-9',stroke:'#105e9a','stroke-width':2.4});
  svgNode(arm,'path',{d:'M0-13L3.5-6H-3.5Z',fill:'#105e9a'});
  svgNode(g,'circle',{r:2.1,fill:'#112e49'});
}
const toggle = document.querySelector('.motion');
function setMotion(run) {
  get('model').classList.toggle('still',!run);
  toggle.title = (run?'Pause':'Play')+' animation';
  toggle.setAttribute('aria-label',toggle.title);
  toggle.firstElementChild.textContent=run?'Ⅱ':'▶';
}
setMotion(!matchMedia('(prefers-reduced-motion: reduce)').matches);
toggle.addEventListener('click',()=>setMotion(get('model').classList.contains('still')));

const film=get('film'), video=film.querySelector('video');
document.querySelectorAll('[data-watch]').forEach(link => link.addEventListener('click',e=>{
  if (!film.showModal || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  film.showModal();
  video.currentTime=Math.max(0,Number(link.dataset.watch)-.31);
  video.play().catch(()=>{});
}));
film.querySelector('.close').onclick=()=>film.close();
film.addEventListener('click',e=>{
  const r=film.getBoundingClientRect();
  if(e.target===film && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)) film.close();
});
film.addEventListener('close',()=>video.pause());

// Table 2. Columns correspond to 2.048, 4.096, 6.144, 8.192 and 12.288 s/class.
const methods=[
  {name:'DualRes',color:'#105e9a',f:[22.58,34.02,47.75,47.63,52.41],sd:[2.16,2.87,7.61,7.14,4.68]},
  {name:'MSCResNet',color:'#ac4618',f:[15.13,28.84,35.69,38.36,40.87],sd:[4.52,5.06,3.83,4.72,5.16]},
  {name:'MiniRocket',color:'#00746b',f:[22.76,28.31,28.22,33.48,38.36],sd:[.23,.11,.18,.64,.42]}
];
const buttons=Array.from(document.querySelectorAll('.duration button'));
const rows=methods.map(m=>{
  const el=document.createElement('div');
  el.className='barline';
  el.style.setProperty('--series',m.color);
  el.innerHTML='<span>'+m.name+'</span><div class="track" aria-hidden="true"><div class="amt"></div><div class="dev"></div></div><strong></strong>';
  get('bars').appendChild(el);
  return el;
});
function updateResults(k){
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(k===i)));
  rows.forEach((row,i)=>{
    const m=methods[i], value=m.f[k], sd=m.sd[k];
    row.querySelector('.amt').style.width=value/60*100+'%';
    const dev=row.querySelector('.dev');
    dev.style.left=(value-sd)/60*100+'%';
    dev.style.width=2*sd/60*100+'%';
    row.querySelector('strong').textContent=value.toFixed(2)+'%';
    row.title=m.name+'  '+value.toFixed(2)+' ± '+sd.toFixed(2)+'%';
    row.setAttribute('aria-label',m.name+' mean '+value.toFixed(2)+' percent, standard deviation '+sd.toFixed(2)+' points');
    row.setAttribute('role','group');
  });
  const [a,b]=methods.slice().sort((a,b)=>b.f[k]-a.f[k]);
  get('lead').textContent='+'+(a.f[k]-b.f[k]).toFixed(2);
  get('lead').style.color=a.color;
  const rec=[1,2,3,4,6][k];
  get('explain').textContent=a.name+' led '+b.name+' at '+buttons[k].textContent+' seconds per class. Each class contributed '+rec+(rec===1?' recording.':' recordings.');
}
buttons.forEach((b,k)=>b.addEventListener('click',()=>updateResults(k)));
updateResults(2);

// Table 12. The primary comparison contains all twelve models.
const scores=[
 ['DualRes','47.75 ± 7.61','50.67 ± 4.88'],
 ['MSCResNet','35.69 ± 3.83','46.17 ± 3.45'],
 ['MiniRocket','28.22 ± 0.18','30.42 ± 0.00'],
 ['TFN-STTF','26.40 ± 4.55','29.33 ± 3.43'],
 ['MambaSL','25.65 ± 2.82','30.42 ± 2.84'],
 ['Spectral–SVM','25.42','30.00'],
 ['Medformer','14.63 ± 3.15','19.25 ± 4.19'],
 ['iTransformer','10.79 ± 1.70','14.67 ± 1.04'],
 ['TSCMamba','10.27 ± 3.04','14.33 ± 1.09'],
 ['PatchTST','9.31 ± 0.83','15.33 ± 1.00'],
 ['Crossformer','8.12 ± 3.29','15.17 ± 2.33'],
 ['ModernTCN','6.48 ± 1.17','14.50 ± 1.30']
];
for(const row of scores){
  const tr=get('all').insertRow();
  const th=document.createElement('th');
  th.scope='row';th.textContent=row[0];tr.appendChild(th);
  tr.insertCell().textContent=row[1];tr.insertCell().textContent=row[2];
}
