const $=s=>document.querySelector(s);
const canvas=$('canvas'),ctx=canvas.getContext('2d');
const tau=Math.PI*2;let seed=1;
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function disk(c,x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
}
function star(c,x,y,size){
  c.save();c.translate(x,y);c.scale(size,size);c.fillStyle='#fff';
  c.beginPath();c.moveTo(0,-1);
  for(let i=0;i<4;i++){c.quadraticCurveTo(0,0,.78,0);c.rotate(tau/4)}
  c.fill();c.restore();
}

let time=0,last=0,frame,visible=true;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let playing=!reduce.matches;
let cursorX=0,cursorY=0,tiltX=0,tiltY=0;
canvas.addEventListener('pointermove', e=>{
  cursorX=e.offsetX/canvas.clientWidth-.5;
  cursorY=e.offsetY/canvas.clientHeight-.5;
});
canvas.addEventListener('pointerleave',()=>{cursorX=cursorY=0});
// Cache the lensed disk. Coordinates are measured in shadow radii.
const sky=document.createElement('canvas');
const light=sky.getContext('2d');
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{const v=clamp(x);return v*v*(3-2*v)};
function scene(){
  const width=Math.min(1320,Math.round(canvas.clientWidth*Math.min(devicePixelRatio,1.65)));
  if(!width||width===sky.width&&sky.dataset.ready)return;
  const height=Math.round(width/1.15);
  canvas.width=sky.width=width;
  canvas.height=sky.height=height;
  const image=light.createImageData(width,height);
  const pixels=image.data;
  const radius=width*.172;
  const {sin,cos,sqrt,abs,exp}=Math;
  let noise=4321;
  function filament(v){
    return 1+.19*sin(118*v+sin(24*v)*2)+.12*sin(253*v)+.07*cos(601*v);
  }
  for(let j=0,p=0;j<height;j++){
    const y=(j-height/2)/radius;
    for(let i=0;i<width;i++,p+=4){
      const x=(i-width/2)/radius,r=sqrt(x*x+y*y);
      const side=clamp(.5+x*.36);
      const edge=smooth((2.88-abs(x))/.86)*smooth((2.44-abs(y))/.64);
      const ring=r-1;
      const outside=smooth((ring+.008)*130);
      // The far side of the disk wraps above and below the shadow.
      const warp=sqrt(x*x+y*y*(y<0?.79:.93));
      const d=warp-1.08;
      const arc=exp(-abs(d)*12)*filament(warp+.012*x)*(y<0?1.22:.58);
      const photon=1.9*exp(-abs(ring)*110)+.35*exp(-abs(ring)*18);
      const halo=exp(-abs(ring)*3.2)*.35;
      // A foreshortened near edge crosses in front of the dark center.
      const heightAbove=y-.16*exp(-x*x*.68);
      const v=heightAbove/(.105+.028*abs(x));
      const dust=filament(v*.08+.034*x+.003*sin(7*x));
      const band=(2.4*exp(-abs(v)*4)+.59*exp(-abs(v)*.98))*dust;
      const diskLight=band*(1.28-.34*abs(x))*(1.12-.52*side);
      noise=(Math.imul(noise,1664525)+1013904223)>>>0;
      const grain=.84+.32*(noise/4294967296);
      const energy=Math.max(0,((photon+arc+halo)*outside+diskLight)*grain);
      const alpha=edge*Math.max(1-outside,clamp(energy*5));
      if(!alpha)continue;
      const e=energy/Math.max(.001,alpha)*edge;
      pixels[p]=255*(1-exp(-e*(.58+.48*side)));
      pixels[p+1]=255*(1-exp(-e*(.91-.47*side)));
      pixels[p+2]=255*(1-exp(-e*2.7));
      pixels[p+3]=255*alpha;
    }
  }
  light.putImageData(image,0,0);
  sky.dataset.ready='true';
  draw();
}
let passage=0;
function draw(){
  if(playing){
    tiltX+=(cursorX-tiltX)*.08;
    tiltY+=(cursorY-tiltY)*.08;
  }
  const w=canvas.width,h=canvas.height;
  ctx.resetTransform();ctx.clearRect(0,0,w,h);
  ctx.save();
  ctx.translate(w/2,h/2);
  ctx.rotate(-.24+tiltX*.16+.018*Math.sin(time*.36));
  ctx.scale(1,1+tiltY*.065);
  ctx.drawImage(sky,-w/2,-h/2);
  ctx.scale(w*.172,w*.172);
  ctx.globalCompositeOperation='lighter';
  for(let i=0;i<440;i++){
    const orbit=1.12+(i*37%173)/121;
    const a=i*2.4+time*.62/Math.pow(orbit,1.5);
    const x=orbit*Math.cos(a);
    const y=orbit*.095*Math.sin(a)+.09*Math.exp(-x*x);
    if(Math.sin(a)<0&&Math.abs(x)<1)continue;
    ctx.globalAlpha=.18+.25*(1+Math.sin(a+i));
    disk(ctx,x,y,.002+i%7*.0009,'#bcdcff');
  }
  for(let i=0;i<100;i++){
    const angle=i*2.4+time*.027;
    const r=1.29+(i*17%99)*.009;
    const x=Math.cos(angle)*r,y=Math.sin(angle)*r;
    ctx.globalAlpha=.44+.27*Math.sin(i+time);
    ctx.beginPath();ctx.moveTo(x,y);
    ctx.lineTo(x*(1.005+passage*.21),y*(1.005+passage*.21));
    ctx.strokeStyle='#bddbff';ctx.lineWidth=.006;ctx.stroke();
  }
  ctx.restore();
}
// Travel toward the shadow as the introduction leaves the viewport.
function travel(box){
  const p=playing&&!reduce.matches?clamp((80-box.top)/box.height):0;
  passage=smooth((p-.05)/.79);
  canvas.style.pointerEvents=passage?'none':'';
  chapters[0].style.setProperty('--shade',String(smooth(p/.34)));
  if(p>=.85){canvas.style.transform='';canvas.style.opacity='0';return}
  if(!passage){canvas.style.transform='';canvas.style.opacity='';return}
  const frame=canvas.parentElement.getBoundingClientRect();
  const dx=innerWidth/2-frame.left-frame.width/2;
  const dy=innerHeight*.46-frame.top-frame.height/2;
  const zoom=1+passage*passage*6.8;
  canvas.style.transform='translate('+dx*passage+'px,'+dy*passage+'px) scale('+zoom+')';
  canvas.style.opacity=String(1-smooth((p-.3)/.55));
}
let skill=0;
const chapters=[...document.querySelectorAll('section')];

let current=-1;
const views=chapters.map((section,n)=>{
  section.tabIndex=-1;
  section.setAttribute('aria-label',['Introduction','Projects','Skills','About','Résumé','Contact'][n]);
  $('#track').append(document.createElement('i'));
  if(!n)return;
  const surface=document.createElement('canvas');
  surface.className='land';
  surface.setAttribute('aria-hidden','true');
  section.prepend(surface);
  const c=surface.getContext('2d');
  const ink=getComputedStyle(section).getPropertyValue('--accent').trim();
  let w,h,x,y,r,near=false;
  const paint=()=>{
    if(!near||!w)return;
    seed=n*123;
    const t=time;
    c.clearRect(0,0,w,h);
    const haze=c.createRadialGradient(x,y,0,x,y,r*2.1);
    haze.addColorStop(0,ink+'55');haze.addColorStop(1,ink+'00');
    c.fillStyle=haze;c.fillRect(0,0,w,h);
    for(let i=0;i<260;i++){
      const sx=rand()*w,sy=rand()*h;
      disk(c,sx,sy,rand()*1.15,ink+'88');
      if(i%35===0)star(c,sx,sy,3+Math.sin(i+t)*1.5);
    }
    c.save();c.translate(x,y);c.scale(r/220,r/220);
    function line(points,color,width=1){
      c.strokeStyle=color;c.lineWidth=width;c.beginPath();
      for(const [a,b] of points)c.lineTo(a,b);
      c.stroke();
    }
    if(n===1){
      // Towers with lit windows and passing trains of light.
      for(let k=0;k<3;k++){
        for(let j=-800;j<800;j+=32){
          const top=170+k*44-rand()*220;
          c.fillStyle=['#14405d','#102642','#08162b'][k];
          c.fillRect(j,top,31,470);
          line([[j,top+52],[j,top],[j+29,top]],ink+'aa');
          if(rand()<.3)line([[j+14,top],[j+14,top-23]],ink);
          for(let i=0;i<9;i++){
            c.fillStyle=rand()>.65?ink+'99':'#33628577';
            c.fillRect(j+4,top+i*9+7,rand()*21+2,2);
          }
        }
      }
      for(let j=0;j<4;j++){
        const a=(t*105+j*336)%1550-840;
        line([[a,j*34],[a+92,j*34]],ink,2);
        disk(c,a+92,j*34,3,'white');
      }
    }else if(n===2){
      // A rotating dual pyramid projected through a perspective camera.
      const sides=[6,4,8,5][skill];const nodes=[[0,-184,0],[0,184,0]];
      for(let i=0;i<sides;i++){
        const a=i*tau/sides+t*.32;
        nodes.push([175*Math.cos(a),0,175*Math.sin(a)]);
      }
      const points=nodes.map(([x,y,z])=>{
        const depth=z*.94+y*.34, k=700/(700-depth);
        return [k*x,k*(y*.94-z*.34),depth];
      });
      const faces=[];
      for(let i=0;i<sides;i++)for(const pole of [0,1]){
        const tri=[points[pole],points[i+2],points[(i+1)%sides+2]];
        faces.push({tri,z:tri.reduce((v,p)=>v+p[2],0)/3});
      }
      c.rotate(-.24);
      for(const {tri,z} of faces.sort((a,b)=>a.z-b.z)){
        line([...tri,tri[0]],ink+'aa',1.25);
        c.fillStyle='rgba(82,232,202,'+(.13+z*.0008)+')';c.fill();
      }
      for(const [x,y] of points)disk(c,x,y,4,'#ecffff');
      star(c,0,0,22+4*Math.sin(t));
    }else if(n===3){
      const sun=c.createLinearGradient(0,-160,0,100);
      sun.addColorStop(0,'#fff5bd');sun.addColorStop(1,'#ff522a');
      disk(c,0,-24,138,sun);
      for(let k=0;k<6;k++){
        const ridge=[];
        for(let a=-1800;a<=1800;a+=6){
          const b=45+k*39+Math.sin(a*.016+3*k)*57+Math.cos(a*.059+k)*11+rand()*10;
          ridge.push([a,b]);
        }
        line(ridge,ink+'77');
        c.lineTo(1800,550);c.lineTo(-1800,550);c.fillStyle=['#a54a38','#763444','#52233b','#32182f','#160e20','#090917'][k];c.fill();
      }
      for(let j=0;j<65;j++)disk(c,rand()*600-300,240-(rand()*520+t*13)%520,rand()*2,ink);
    }else if(n===4){
      // Draw each orbit behind the moon, then its near arc in front.
      c.rotate(-.33);
      function rings(front){
        for(let j=0;j<3;j++){
          const a=172+j*32,b=44+j*16,angle=(t*(.32-j*.065)+j*2.1+.5)%tau;
          c.strokeStyle=ink+(j===1?'b0':'66');
          c.beginPath();c.ellipse(0,0,a,b,0,front?0:Math.PI,front?Math.PI:tau);c.stroke();
          if((angle<Math.PI)===front){
            c.save();c.translate(a*Math.cos(angle),b*Math.sin(angle));
            c.shadowColor=ink;c.shadowBlur=15;
            disk(c,0,0,5+j,ink);disk(c,-2,-2,3,'white');c.restore();
          }
        }
      }
      rings(false);
      const moon=c.createRadialGradient(40,18,10,0,0,121);
      for(const [offset,color] of [[0,'#070c21'],[.57,'#10234b'],[.82,'#416db1'],[.96,'#a3dfff'],[1,'#f4ffff']])moon.addColorStop(offset,color);
      c.save();c.shadowColor='#69aeff';c.shadowBlur=32;
      disk(c,0,0,120,moon);c.restore();
      c.save();c.beginPath();c.arc(0,0,119,0,tau);c.clip();c.rotate(t*.025);
      for(let j=0;j<140;j++){
        const a=rand()*tau,d=119*Math.sqrt(rand()),size=1+rand()**4*12;
        const u=d*Math.cos(a),v=d*Math.sin(a);
        disk(c,u,v+1,size,'#d9eeff24');disk(c,u,v,size,'#02092445');
      }
      c.restore();
      rings(true);
      for(let j=0;j<4;j++)star(c,Math.cos(j*1.65+.6)*186,Math.sin(j*1.65+.6)*165,9+4*Math.sin(t*1.5+j));
    }else{
      for(let j=0;j<5;j++){
        c.strokeStyle=ink+'80';c.beginPath();c.arc(0,-40,20+(j*40+t*20)%200,0,tau);c.stroke();
      }
      star(c,0,-40,32);
      for(let j=0;j<85;j++){
        const a=(rand()-.5)*(170+j*5);
        line([[a,65+j*2],[a+rand()*52,65+j*2]],ink+'88');
      }
      for(let j=0;j<20;j++){
        const wave=[];
        for(let a=-800;a<800;a+=8)wave.push([a,70+j*9+Math.sin(a*.022+t+j*.34)*6]);
        line(wave,ink+'66');
      }
    }
    c.restore();
  };
  new ResizeObserver(()=>{
    w=surface.clientWidth;h=surface.clientHeight;
    const scale=Math.min(1.4,devicePixelRatio,1800/Math.max(w,h));
    surface.width=w*scale;surface.height=h*scale;c.scale(scale,scale);
    const small=matchMedia('(max-width:900px)').matches;
    x=small?w/2:w*(n===3?.24:n===4?.71:.75);
    y=n===1?(small?125:195):small?h-Math.min(165,w*.36):n===3?h*.68:h*.5;
    r=small?Math.min(w*.31,128):Math.min(w*.188,258);
    paint();
  }).observe(surface);
  new IntersectionObserver(([entry])=>{near=entry.isIntersecting;paint()}).observe(section);
  return paint;
});
const links=[...document.querySelectorAll('nav a')];
const progress=$('.progress');
function update(){
  progress.style.transform='scaleX('+scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+')';
  // Move only scenery through depth. Text stays fixed to the document.
  for(const chapter of chapters){
    const box=chapter.getBoundingClientRect();
    if(chapter===chapters[0]){travel(box);continue}
    if(box.bottom<0||box.top>innerHeight)continue;
    const offset=playing?Math.min(1,Math.max(-1,(box.top-80)/innerHeight)):0;
    const art=chapter.querySelector('canvas');
    if(chapter!==chapters[0])art.style.opacity=String((chapter.id==='work'?.58:1)*(1-Math.abs(offset)*.47));
    art.style.transform=(chapter===chapters[0]?'':'translateX(-50%) ')+
      'perspective(1100px) translateZ('+(-offset*138)+'px) rotateX('+(offset*8)+'deg)';
  }
  let active=0;
  chapters.forEach((s,i)=>{if(s.getBoundingClientRect().top<=innerHeight*.38)active=i});
  if(scrollY+innerHeight>=document.documentElement.scrollHeight-1)active=chapters.length-1;
  if(active===current)return;
  current=active;
  links.forEach((link,i)=>i+1===active?link.setAttribute('aria-current','location'):link.removeAttribute('aria-current'));
  $('#world').textContent='0'+(active+1)+' / '+['Home','Projects','Skills','Experience','Résumé','Contact'][active];
  $('.deck').style.setProperty('--accent',getComputedStyle(chapters[active]).getPropertyValue('--accent'));
  [...$('#track').children].forEach((v,i)=>v.classList.toggle('lit',i<=active));
  $('#prev').disabled=active===0;$('#next').disabled=active===chapters.length-1;
}
function go(delta){
  const dest=chapters[current+delta];
  if(!dest)return;
  if(delta<0&&current===1)window.scrollTo(0,0);
  else dest.scrollIntoView({block:'start'});
  dest.focus({preventScroll:true});
}
$('#prev').onclick=()=>go(-1);
$('#next').onclick=()=>go(1);
window.addEventListener('scroll',update,{passive:true});
window.addEventListener('resize',update);
function tick(now){
  if(now-last>=(innerWidth<700?50:40)){
    time+=Math.min(80,now-last)/1000;last=now;
    if(visible&&passage<1)draw();
    views.forEach(paint=>paint?.());
  }
  frame=requestAnimationFrame(tick);
}
function sync(){
  update();
  cancelAnimationFrame(frame);
  document.documentElement.classList.toggle('still',!playing);
  $('#motion').classList.toggle('play',!playing);
  $('#motion').setAttribute('aria-label',playing?'Pause animation':'Play animation');
  if(playing&&!document.hidden&&!document.querySelector("dialog").open)frame=requestAnimationFrame(tick);
}
$('.deck').hidden=false;
$('#motion').onclick=()=>{playing=!playing;sync()};
reduce.onchange=()=>{playing=!reduce.matches;sync()};
new ResizeObserver(scene).observe(canvas);
new IntersectionObserver(([e])=>{visible=e.isIntersecting}).observe(canvas);
scene();sync();update();


document.addEventListener('visibilitychange',sync);
const menu=$('.menu');
function toggleMenu(open){
  menu.setAttribute('aria-expanded',String(open));
  menu.textContent=open?'Close':'Menu';
}
menu.onclick=()=>toggleMenu(menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)});
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))toggleMenu(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){
    toggleMenu(false);menu.focus();
  }
});
const collapse=$('#collapse');
collapse.onclick=()=>{
  const compact=$('.deck').classList.toggle('compact');
  collapse.setAttribute('aria-expanded',String(!compact));
  collapse.setAttribute('aria-label',compact?'Expand story controls':'Collapse story controls');
  collapse.textContent=compact?'+':'−';
};
const dialog=$('dialog');
document.querySelectorAll('article').forEach(card=>{
  const image=card.querySelector('img');
  const options=card.querySelectorAll('.gallery button');
  for(const option of options){
    option.onclick=()=>{
      for(const btn of options)btn.setAttribute('aria-pressed',String(btn===option));
      image.src=option.dataset.src;
      image.alt=option.dataset.alt;
    };
  }
  card.querySelector('.zoom').onclick=()=>{
    const full=dialog.querySelector('img');
    full.src=image.src;full.alt=image.alt;
    dialog.showModal();sync();
  };
});
dialog.querySelector('button').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
dialog.onclose=sync;
const examples=[
  ['I built React dashboards for exams and student performance.','examedge','ExamEdge'],
  ['I built over 20 REST endpoints for movie rentals and returns.','vidly','Vidly'],
  ['I used MongoDB transactions to keep rental records and stock counts in sync.','vidly','Vidly'],
  ['I integrated Cloudinary for media uploads in the admin CMS.','about','Udaan Scholars']
];
const skills=[...document.querySelectorAll('.skill-list button')];
function selectSkill(i){
  skill=i;
  $('#skills .land').style.filter='hue-rotate('+[0,32,-42,90][i]+'deg)';
  skills.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
  const [text,id,title]=examples[i];
  const link=document.createElement('a');
  link.href='#'+id;link.textContent=title+' ↗';
  $('#example').replaceChildren(text+' ',link);
  views[2]();
}
skills.forEach((b,i)=>b.onclick=()=>selectSkill(i));
selectSkill(0);
