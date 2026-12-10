/* Three scroll chapters use native sticky positioning, including on touch screens. */
(() => {
  const root=document.documentElement, $=s=>document.querySelector(s);
  const intro=$('#home'), hero=$('#hero'), tree=$('.tree-world'), moons=$('#moon-stage');
  const treeView=$('#tree-drawing'), topLink=$('#back-to-top'), heroBottom=$('.hero-bottom');
  const moonSystem=$('.moon-system'), moonSticky=$('.moon-sticky'), mainMoon=$('#moon-large');
  const connector=$('.moon-connector'), connectorPath=connector.querySelector('path');
  const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
  const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
  const messages=JSON.parse($('#messages').textContent);
  const phases=['moonNew','moonWaxCrescent','moonFirstQuarter','moonWaxGibbous','moonFull','moonWanGibbous','moonLastQuarter','moonWanCrescent'];
  let introTop=0,introTravel=1,moonTop=0,moonTravel=1,dx=0,dy=0,frame=0,lastPhase=-1,layoutTimer;
  let active=false, lastIntro=-1, lastMoon=-1, drawLarge, drawSmall;
  let treeSize=640, closeupSize=640;
  // Procedural stone textures are generated once, then lit by a moving sun vector.
  function sphere(canvas,seed,tint){
    const ctx=canvas.getContext('2d'),size=canvas.width,data=ctx.createImageData(size,size),surface=[];
    let n=seed;const rand=()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296};
    const craters=Array.from({length:32},()=>({x:rand()*1.8-.9,y:rand()*1.8-.9,r:.025+rand()*.14}));
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const nx=(x+.5)/size*2-1,ny=(y+.5)/size*2-1,r=nx*nx+ny*ny;
      if(r>1){surface.push(null);continue;}
      let texture=.73+rand()*.15+Math.sin(nx*16+ny*9)*.035;
      for(const c of craters){const d=Math.hypot(nx-c.x,ny-c.y)/c.r;if(d<1.2)texture+=d<.8?-.11:(1.2-d)*.32;}
      surface.push({x:nx,y:ny,z:Math.sqrt(1-r),texture});
    }
    return phase=>{
      const angle=phase*Math.PI*2-Math.PI,sx=-Math.sin(angle),sz=Math.cos(angle);
      surface.forEach((p,i)=>{if(!p)return;const light=Math.max(0,p.x*sx+p.z*sz);const shade=.035+Math.pow(light,.65)*.965;const v=255*shade*p.texture;
        data.data[i*4]=v*tint[0];data.data[i*4+1]=v*tint[1];data.data[i*4+2]=v*tint[2];data.data[i*4+3]=255;
      });ctx.putImageData(data,0,0);
    };
  }
  function layout(){
    const reduced=root.classList.contains('reduce-motion');
    active=!reduced&&parseFloat(getComputedStyle(root).fontSize)<=18&&innerHeight>=500;
    root.classList.toggle('cinematic',active);
    tree.style.removeProperty('translate');
    const hr=hero.getBoundingClientRect(),tr=tree.getBoundingClientRect();
    treeSize=Math.min(tree.clientWidth,tree.clientHeight);
    closeupSize=Math.max(treeSize,Math.hypot(hr.width,hr.height));
    dx=hr.left+hr.width/2-(tr.left+tr.width/2);dy=hr.height/2-(tr.top-hr.top+tr.height/2);
    introTop=intro.getBoundingClientRect().top+scrollY;
    introTravel=Math.max(1,intro.offsetHeight-hero.offsetHeight);
    moonTop=moons.getBoundingClientRect().top+scrollY;
    moonTravel=Math.max(1,moons.offsetHeight-moonSticky.offsetHeight);
    const focusX=mainMoon.offsetLeft+mainMoon.offsetWidth/2;
    const focusY=mainMoon.offsetTop+mainMoon.offsetHeight/2;
    moonSystem.style.transformOrigin=`${focusX}px ${focusY}px`;
    lastIntro=lastMoon=-1;update();
  }
  function showIntro(p){
    if(p===lastIntro)return;
    lastIntro=p;
    intro.dataset.progress=p.toFixed(4);
    const centered=smooth(p/.32),zoom=smooth((p-.28)/.36);
    tree.style.translate=p===0?'':`${dx*centered}px ${dy*centered}px`;
    const opening=smooth((p-.29)/.22);
    const frameSize=treeSize+(closeupSize-treeSize)*opening;
    hero.style.setProperty('--tree-frame-size',zoom>0?`${frameSize}px`:'');
    const side=640*frameSize/Math.max(1,treeSize)/(1+zoom*17);
    treeView.setAttribute('viewBox',`${320-side/2} ${320-side/2} ${side} ${side}`);
    hero.classList.toggle('tree-closeup',zoom>.06);
    hero.classList.toggle('intro-ended',p>=1);
    hero.style.setProperty('--intro-copy',1-smooth(p/.2));
    $('.hero-copy').inert=p>=.2;$('.tree-links').inert=p>=.2;heroBottom.inert=p>=.2;
    hero.style.setProperty('--intro-dark',smooth((p-.58)/.13));
    const spark=smooth((p-.76)/.23);
    hero.style.setProperty('--spark-opacity',p>.73?1:0);
    hero.style.setProperty('--spark-scale',String(1+Math.pow(spark,3)*Math.max(innerWidth,innerHeight)/3));
    hero.style.setProperty('--spark-glow',String(1-smooth((p-.94)/.06)));
    hero.dataset.zoom=(1+zoom*17).toFixed(2);
  }
  function update(){
    frame=0;
    showIntro(active?clamp((scrollY-introTop)/introTravel):0);
    const shouldHideTop=scrollY<innerHeight*1.1;
    if(topLink.hidden!==shouldHideTop)topLink.hidden=shouldHideTop;
    const m=active?clamp((scrollY-moonTop)/moonTravel):.44;
    if(scrollY+innerHeight*2>=moonTop&&scrollY<moonTop+moons.offsetHeight+innerHeight){
      if(!drawLarge){drawLarge=sphere(mainMoon,1337,[1,.88,.64]);drawSmall=sphere($('#moon-small'),872,[.75,.88,1]);}
      if(m!==lastMoon){
        lastMoon=m;
        moons.dataset.progress=m.toFixed(4);
        const cycle=clamp(m/.78)*.9;
        const index=Math.min(7,Math.round(cycle*8));
        const quantized=Math.round(cycle*100);
        if(quantized!==lastPhase){drawLarge(cycle);drawSmall(cycle);lastPhase=quantized;}
        if(moons.dataset.phase!==phases[index]){
          $('#moon-phase-name').textContent=messages[phases[index]];
          [...$('.phase-dots').children].forEach((dot,i)=>dot.classList.toggle('current',i===index));
          moons.dataset.phase=phases[index];
        }
        moons.style.setProperty('--moon-zoom',1+smooth((m-.8)/.16)*22);
        moons.style.setProperty('--moon-dark',smooth((m-.9)/.09));
        moons.style.setProperty('--moon-copy',1-smooth((m-.78)/.08));
      }
      updateLunarThread(m);
    }
    // The line terminates at the great moon; its moving endpoint stirs the rain.
    const contact=$('#contact').getBoundingClientRect();
    $('#contact').style.setProperty('--contact-reveal',active?clamp((innerHeight-contact.top)/(innerHeight*.6)):1);
  }
  function updateLunarThread(progress){
    if(progress>=.85){
      connector.style.opacity=0;
      delete moons.dataset.tipX;delete moons.dataset.tipY;
      return;
    }
    const viewport=moonSticky.getBoundingClientRect();
    const moon=mainMoon.getBoundingClientRect();
    const endX=moon.left+moon.width/2-viewport.left;
    const endY=moon.top+moon.height/2-viewport.top;
    const bend=Math.max(0,Math.min(endY-20,$('.moon-heading').getBoundingClientRect().bottom-viewport.top+24));
    connector.setAttribute('viewBox',`0 0 ${viewport.width} ${viewport.height}`);
    connectorPath.setAttribute('d',`M 20 0 L 20 ${bend} C 20 ${endY}, ${endX} ${bend}, ${endX} ${endY}`);
    const length=connectorPath.getTotalLength();
    const targetY=innerHeight*.64-viewport.top;
    let start=0,end=length;
    for(let i=0;active&&i<13;i++){
      const mid=(start+end)/2;
      if(connectorPath.getPointAtLength(mid).y<targetY)start=mid;else end=mid;
    }
    const drawn=active?(start+end)/2:length;
    connectorPath.style.strokeDasharray=length;
    connectorPath.style.strokeDashoffset=length-drawn;
    connector.style.opacity=1-smooth((progress-.75)/.1);
    const tip=connectorPath.getPointAtLength(drawn);
    moons.dataset.tipX=tip.x+viewport.left;
    moons.dataset.tipY=tip.y+viewport.top;
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(update)}
  window.addEventListener('pageshow',schedule);
  // A sticky hero can resolve a fragment to its pinned position. Reset the scene explicitly.
  document.querySelectorAll('a[href="#home"]').forEach(link=>link.addEventListener('click',event=>{
    if(event.defaultPrevented||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    if(location.hash!=='#home')history.pushState(null,'','#home');
    window.scrollTo({top:0,behavior:'instant'});
    showIntro(0);
    hero.tabIndex=-1;
    hero.focus({preventScroll:true});
    schedule();
  }));
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',()=>{clearTimeout(layoutTimer);layoutTimer=setTimeout(layout,160)},{passive:true});
  window.addEventListener('preferenceschange',layout);
  window.addEventListener('load',layout);
  new ResizeObserver(()=>{clearTimeout(layoutTimer);layoutTimer=setTimeout(layout,160)}).observe($('#main'));
  layout();
})();
