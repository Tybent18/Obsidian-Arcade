// The same index drives the cover positions, jump controls and launch links.
// Each path returns [x, y, scale, roll, yaw, opacity] at fractional game steps.
'use strict';
globalThis.ArcadeTraversal = (() => {
  const mod = (x,n) => ((x % n) + n) % n;
  const paths = {
    retro: ['Cabinet carousel', (d,x,y) => {
      const arc = Math.atan(d * .96);
      return [x*1.52*Math.sin(arc), y*.18*Math.abs(d), 1/(1+.21*Math.abs(d)), 0, -arc*42, 1-.18*Math.abs(d)];
    }],
    cyber: ['Neon switchback', (d,x,y) =>
      [d*x*.91, -y*.6*Math.sin(d*1.65), 1/(1+.27*Math.abs(d)), -6*Math.sin(d*1.65), 0, 1-.24*Math.abs(d)]],
    steam: ['Clockwork dial', (d,x,y,n) => {
      const a=d*2*Math.PI/n;
      return [1.26*x*Math.sin(a), y*(Math.cos(a)-.65), .65+.28*Math.cos(a), -18*Math.sin(a), 0, .74+.26*Math.cos(a)];
    }],
    future: ['Orbital dock', (d,x,y,n) => {
      const a=d*2*Math.PI/n;
      return [1.3*x*Math.sin(a),y*(.6*Math.cos(a)+.48*Math.sin(a)-.45),.73+.27*Math.cos(a),0,33*Math.sin(a),.69+.31*Math.cos(a)];
    }],
    aether: ['Enchanted hand', (d,x,y) =>
      [x*.88*Math.sin(.75*d)*1.5,y*(.39*d*d-.24),1-.18*Math.abs(d),16*d,0,1-.13*Math.abs(d)]],
    cosmic: ['Gravity spiral', (d,x,y) => {
      const a=Math.abs(d), r=Math.min(a,1.75);
      return [Math.sign(d)*x*r*Math.cos(.94*(a-1)),y*r*Math.sin(1.52*(a-1))-.16*y,1/(1+.48*a),-17*d,0,1-.2*a];
    }],
    obsidian: ['Diamond stack', (d,x,y) =>
      [x*.66*d,-y*.44*d,1/(1+.19*Math.abs(d)),0,21*Math.tanh(d),1-.26*Math.abs(d)]],
    monolith: ['Gallery slide', (d,x) => [x*1.26*d,0,1,0,0,1-.55*Math.min(1,Math.abs(d))]]
  };

  function create({screenshot,gameHref,detailHref,initial,remember}){
    const get = id => document.getElementById(id);
    const root=get('navigator'), stage=get('routeStage'), cards=get('routeCards'), dots=get('routeDots');
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    let items=[], theme='', selected=initial, target=0, position=0, frame=0, gesture=null;
    let width=0, height=0, suppress=false;

    function draw(){
      const n=items.length;
      if(!n || !width)return;
      const step=Math.min(width*.31,370), rise=height*.235;
      Array.from(cards.children).forEach((card,i)=>{
        const d=mod(i-position+n/2,n)-n/2;
        const [x,y,scale,roll,yaw,opacity]=n===2
          ? [step*(i?1:-1)*1.15*Math.abs(d),rise*.36*Math.abs(d),1-.2*Math.abs(d),0,0,1-.3*Math.abs(d)]
          : paths[theme][1](d,step,rise,n);
        // Fade the wrap seam. With two entries keep the other choice visible.
        const seam=n>2?Math.min(1,(n/2-Math.abs(d))*3):1;
        const alpha=Math.max(0,seam);
        card.style.transform='translate(-50%,-50%) translate3d('+x+'px,'+y+'px,0) rotateY('+yaw+'deg) rotateZ('+roll+'deg) scale('+scale+')';
        card.style.opacity=alpha;
        card.style.filter='brightness('+Math.max(.35,opacity)+')';
        card.style.zIndex=String(100-Math.round(Math.abs(d)*25));
        card.style.pointerEvents=alpha<.12?'none':'auto';
      });
      stage.style.setProperty('--spin',(-position*360/n)+'deg');
      stage.style.setProperty('--offset',(-position*56)+'px');
    }
    function resize(){
      width=stage.clientWidth;
      height=stage.clientHeight;
      draw();
    }
    function settle(){
      cancelAnimationFrame(frame);
      const start=performance.now(), from=position;
      const tick=now=>{
        const t=reduce.matches?1:Math.max(0,Math.min(1,(now-start)/420));
        position=from+(target-from)*(1-Math.pow(1-t,3));
        draw();
        if(t<1)frame=requestAnimationFrame(tick);
      };
      if(target===position)draw();
      else tick(start);
    }
    function select(value,save=true){
      if(!items.length)return;
      target=value;
      const index=mod(target,items.length), game=items[index];
      if(save && selected!==game.slug)remember(game.slug);
      if(save || !selected)selected=game.slug;
      root.dataset.game=game.slug;
      get('routeTitle').textContent=game.title;
      get('routeHook').textContent=game.hook||game.genre;
      get('routePlay').href=gameHref(game);
      get('routePlay').setAttribute('aria-label','Play '+game.title);
      get('routeDetails').href=detailHref(game);
      Array.from(cards.children).forEach((b,i)=>{
        b.classList.toggle('chosen',i===index);
        b.setAttribute('aria-label',(i===index?'Play ':'Select ')+items[i].title);
        dots.children[i].setAttribute('aria-pressed',String(i===index));
      });
      settle();
    }
    function jump(i){
      const n=items.length;
      select(target+mod(i-target+n/2,n)-n/2);
    }
    function update(list,id){
      const changed=items.length!==list.length||list.some((g,i)=>items[i]!==g);
      theme=Object.hasOwn(paths,id)?id:'retro';
      root.dataset.route=theme;
      get('routeName').textContent=paths[theme][0];
      root.hidden=!list.length;
      cancelAnimationFrame(frame);
      gesture=null;
      items=list;
      if(!list.length){cards.replaceChildren();dots.replaceChildren();return;}
      if(changed){
        cards.replaceChildren();dots.replaceChildren();
        items.forEach((game,i)=>{
          const b=document.createElement('button'), image=new Image(), name=document.createElement('span');
          b.type='button';b.className='route-card';b.tabIndex=-1;
          image.alt='';image.draggable=false;
          image.addEventListener('error',()=>image.src=game.cover,{once:true});
          image.src=screenshot(game);
          name.textContent=game.title;
          b.append(image,name);
          b.onclick=()=>i===mod(target,items.length)?get('routePlay').click():jump(i);
          cards.append(b);
          const dot=document.createElement('button');
          dot.type='button';dot.title=game.title;
          dot.setAttribute('aria-label','Browse '+game.title);
          dot.onclick=()=>jump(i);
          dots.append(dot);
        });
      }
      root.classList.toggle('single',items.length===1);
      position=Math.max(0,items.findIndex(g=>g.slug===selected));
      resize();select(position,false);
    }
    get('routePrev').onclick=()=>select(target-1);
    get('routeNext').onclick=()=>select(target+1);
    root.addEventListener('keydown',e=>{
      const moves={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1};
      if(e.altKey||e.metaKey||e.ctrlKey)return;
      if(Object.hasOwn(moves,e.key)){
        e.preventDefault();select(target+moves[e.key]);
      }else if(e.target===stage && e.key==='Enter')get('routePlay').click();
    });
    stage.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return;
      suppress=false;
      if(items.length<2)return;
      (e.target.closest("button")||stage).setPointerCapture(e.pointerId);
      gesture={id:e.pointerId,x:e.clientX,y:e.clientY,drag:false};
    });
    stage.addEventListener('pointermove',e=>{
      if(!gesture||e.pointerId!==gesture.id)return;
      const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
      if(!gesture.drag){
        if(Math.abs(dx)<9)return;
        if(Math.abs(dx)<Math.abs(dy)){gesture=null;return;}
        cancelAnimationFrame(frame);
        gesture.start=position;gesture.drag=true;suppress=true;

      }
      position=gesture.start-dx/Math.min(280,width*.52);
      draw();
    });
    function end(e){
      if(gesture?.id!==e.pointerId)return;
      const drag=gesture.drag,dx=gesture.x-e.clientX;
      gesture=null;
      if(!drag)return;
      let dest=Math.round(position);
      if(e.type!=='pointerup')dest=target;
      else if(dest===target && Math.abs(dx)>32)dest+=Math.sign(dx);
      select(dest);
    }
    for(const type of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(type,end);
    stage.addEventListener('click',e=>{
      if(suppress && e.detail){e.preventDefault();e.stopPropagation();}
      suppress=false;
    },true);
    new ResizeObserver(resize).observe(stage);
    return {update};
  }
  return Object.freeze({create});
})();
