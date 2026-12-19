// Orthographic view of the three-period set, projected directly from its vertices.
(() => {
  'use strict';
  const plot = document.querySelector('#region');
  const field = document.querySelector('#flow');
  const ctx = plot.getContext('2d');
  const bg = field.getContext('2d');
  const shift = document.querySelector('#shift');
  const maxShape=window.buildFlexibility(Number(shift.max));
  const radius=Math.max(...maxShape.vertices.map(p=>Math.hypot(...p)));
  const motion = document.querySelector('#motion');
  const slice = document.querySelector('#slice');
  const sectionLevel = document.querySelector('#slice-level');
  const sectionValue = document.querySelector('output[for="slice-level"]');
  const sectionControls = document.querySelector('.slice-controls');
  const autoSlice = document.querySelector('#auto-slice');
  let manualLevel = null;
  const expand = document.querySelector('#expand-figure');
  const visual = plot.closest('.visual');
  const deck = document.querySelector('.intro-inner');
  const output = document.querySelector('output[for=shift]');
  const modal = document.querySelector('#model');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const tau = Math.PI * 2;
  const {cos, sin, min, max, abs} = Math;
  const dot = (a,b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
  const between = (a,b,k) => a.map((v,i) => v + (b[i]-v)*k);
  const clamp = (v,a,b) => max(a,min(b,v));
  let shape, mesh, width, height, bw, bh;
  let az = .39, el = .37, time = 0, last = 0, frame = 0;
  let running = !reduced.matches, visible = true, drag = null, dirty = true;
  const stars = [];
  let seed = 314;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for(let i=0; i<185; i++) stars.push([random(),random(),random()]);
  // Interior samples are feasible schedules, using the same seven segments.
  const schedules = Array.from({length: 640}, () => {
    const signed = () => random()*2-1;
    const common = .32*signed();
    const base = [0,1,2].map(()=>common+.56*signed());
    const ab=signed(),ac=signed(),bc=signed();
    return {base, shifts:[ab+ac,bc-ab,-ac-bc]};
  });
  let points;

  // Intersect each face with equally spaced planes to obtain surface grid lines.
  function surfaceGrid(face) {
    const vertices = face.map(i => shape.vertices[i]);
    const edges = [];
    for(let dim=0;dim<3;dim++) {
      const coords = vertices.map(v => v[dim]);
      const hi = max(...coords), lo = min(...coords);
      for(let k=Math.ceil((lo+.001)/.14)*.14; k<hi-.001; k+=.14) {
        const cut = [];
        for(let i=0;i<face.length;i++) {
          const a=vertices[i], b=vertices[(i+1)%face.length];
          if ((a[dim] < k) !== (b[dim] < k)) cut.push(between(a,b,(k-a[dim])/(b[dim]-a[dim])));
        }
        if(cut.length===2) edges.push(cut);
      }
    }
    return edges;
  }
  function updateModel() {
    const s=Number(shift.value);
    shape=window.buildFlexibility(s);
    const limit=.88+2*s;
    sectionLevel.min=(-limit).toFixed(2);
    sectionLevel.max=limit.toFixed(2);
    if(manualLevel!==null) manualLevel=clamp(manualLevel,-limit,limit);
    points=schedules.map(({base,shifts})=>base.map((b,i)=>b+s*shifts[i]));
    mesh=shape.faces.map(surfaceGrid);
    output.textContent='s = ' + s.toFixed(2);
    shift.style.setProperty('--position', (s-shift.min)/(shift.max-shift.min)*100+'%');
    requestDraw();
  }
  function prepare(canvas,context) {
    const dpr = min(devicePixelRatio||1,2);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = Math.round(w*dpr);
    canvas.height = Math.round(h*dpr);
    context.setTransform(dpr,0,0,dpr,0,0);
    return [w,h];
  }
  function resize() {
    [width,height] = prepare(plot,ctx);
    [bw,bh] = prepare(field,bg);
    dirty = true;
    requestDraw();
  }
  function line(context,x1,y1,x2,y2) {
    context.moveTo(x1,y1); context.lineTo(x2,y2);
  }
  function spot(context,x,y,r,color) {
    context.fillStyle=color;
    context.beginPath();
    context.arc(x,y,r,0,tau);
    context.fill();
  }
  // Cache the filament field. Only the particles on the live 3-D plot animate.
  function drawBackground() {
    bg.clearRect(0,0,bw,bh);
    const mobile = bw<=800;
    const amp=mobile ? bh*.48 : bh;
    seed=506;
    for(let i=0;i<620;i++){
      const x=random(),y=random(),v=random();
      if(mobile ? y<.4 : (x<.5 && y<.76))continue;
      spot(bg,bw*x,bh*y,.2+v*.98,'rgba(100,174,255,'+(.12+v*.52)+')');
    }
    // Ribbons share the blue spectrum but differ in phase, width and depth.
    bg.globalCompositeOperation='lighter';
    for(let layer=0;layer<3;layer++) {
      const ramp=bg.createLinearGradient(0,0,bw,0);
      const colors=[
        ['#103083','#185aed','#1239af','#237cff','#162fab'],
        ['#1869ed','#1e429a','#36c6ff','#2137e2','#309fff'],
        ['#4e38df','#2228ca','#2270fe','#5140ff','#5c32e3']
      ];
      colors[layer].forEach((color,i)=>ramp.addColorStop(i/4,color));
      const lines=layer===0?58:34;
      for(let row=0;row<lines;row++){
        const k=row/(lines-1);
        const curve=new Path2D();
        for(let x=0;x<=bw+4;x+=3){
          const t=x/bw;
          const swell=.22*t*t+.60*Math.pow(t,7);
          const low=.077+.047*cos(12*t+2.1*k)+.039*sin(18*t+.5);
          let d;
          if(layer===0) d=low+.065*sin(13*t+3*k)-.106*k+swell*(.69+.44*cos(6*t+2*k));
          if(layer===1) d=low-.065+.085*k*sin(18*t+3.2*k)+swell*(.49+.58*sin(14*t-2*k));
          if(layer===2) d=low-.093+.13*sin(15*t-1.9*k)+swell*.5-.048*k;
          const y=bh-amp*d;
          if(!x)curve.moveTo(x,y);else curve.lineTo(x,y);
          if(random()<.06){
            bg.globalAlpha=.16+random()*.59;
            bg.fillStyle=layer===2?'#796fff':'#469aff';
            const radius=.4+random()*1.1;
            bg.fillRect(x,y+random()*6,radius,radius);
          }
        }
        bg.strokeStyle=ramp;
        bg.globalAlpha=layer===0 ? .29 : .23;
        bg.lineWidth=.55;bg.stroke(curve);
        if(row===2 || row===lines-2){
          bg.globalAlpha=.05;bg.lineWidth=11;bg.stroke(curve);
          bg.globalAlpha=.13;bg.lineWidth=3;bg.stroke(curve);
          bg.globalAlpha=.58;bg.lineWidth=1;bg.stroke(curve);
        }
      }
    }
    bg.globalAlpha=1;
    bg.globalCompositeOperation='source-over';
    dirty=false;
  }

  function glow(x,y,r,color) {
    const gradient=ctx.createRadialGradient(x,y,0,x,y,r);
    gradient.addColorStop(0,color);
    gradient.addColorStop(1,'rgba(0,30,235,0)');
    ctx.fillStyle=gradient;
    ctx.fillRect(x-r,y-r,2*r,2*r);
  }

  // Independent of the plot data: a faint instrument dial and an illuminated base.
  function backdrop(ox,oy,size) {
    const r=size*.44;
    ctx.save();
    ctx.translate(ox,oy);
    ctx.globalCompositeOperation='lighter';
    glow(0,0,r*1.12,'#125fec88');
    glow(-r*.31,-r*.32,r*.78,'#0d4cde61');
    glow(r*.38,r*.35,r*.76,'#3b17db55');
    for(let i=0;i<140;i++){
      const [a,b,c]=stars[i];
      const theta=a*tau+time*.17*(b+.45);
      const orbit=r*(.92+c*.53);
      const x=cos(theta)*orbit,y=sin(theta)*orbit*.78;
      const k=.42+.25*sin(time*6+i);
      spot(ctx,x,y,.3+b,'rgba(97,182,255,'+k+')');
    }
    for(let i=0;i<2;i++){
      ctx.beginPath();
      ctx.arc(0,0,r*(1.01+i*.085),0,tau);
      ctx.strokeStyle=i?'#4193ff36':'#4193ff61';ctx.lineWidth=.75;ctx.stroke();
    }
    ctx.save();
    ctx.rotate(.06*time);
    for(let i=0;i<120;i++){
      const angle=i*tau/120;
      const sine=sin(angle),cosine=cos(angle);
      const a=r*1.04, b=a+(i%10===0?7:2.5);
      ctx.beginPath();line(ctx,sine*a,cosine*a,sine*b,cosine*b);
      ctx.lineWidth=i%10===0?1.35:.8;ctx.strokeStyle=i%10===0?'#65baff99':'#478bff65';ctx.stroke();
    }
    ctx.restore();
    const deck=r*.80;
    ctx.translate(0,deck);
    ctx.scale(1,.175);
    glow(0,0,r*1.32,'#2175ffb0');
    for(let j=0;j<5;j++){
      const a=r*(.63+j*.127);
      ctx.beginPath();ctx.arc(0,0,a,0,tau);
      ctx.strokeStyle=['#5099ff60','#69dfffaa','#4a8dffbb','#3673ff82','#428dff55'][j];
      ctx.lineWidth=j===2?2:1;
      ctx.stroke();
      const phase=time*(j%2?1:-1)+j*1.8;
      ctx.beginPath();ctx.arc(0,0,a,phase,phase+.65);
      ctx.lineWidth=3;ctx.strokeStyle='#66caffc9';ctx.stroke();
    }
    ctx.restore();
  }

  // A section of the actual convex body at a constant P3. All non-empty
  // intersections are sorted within the P1/P2 plane before projection.
  function drawSlice(project,heightAt) {
    const hits=[];
    // The end sections coincide with entire facets. Approach from inside
    // so the edge test includes both extremes and skips coplanar edges.
    heightAt=clamp(heightAt,Number(sectionLevel.min)+1e-8,Number(sectionLevel.max)-1e-8);
    for(const [a,b] of shape.edges){
      const u=shape.vertices[a], v=shape.vertices[b];
      if((u[2]<heightAt)===(v[2]<heightAt))continue;
      hits.push(between(u,v,(heightAt-u[2])/(v[2]-u[2])));
    }
    if(hits.length<3)return;
    const x=hits.reduce((sum,p)=>sum+p[0],0)/hits.length;
    const y=hits.reduce((sum,p)=>sum+p[1],0)/hits.length;
    hits.sort((a,b)=>Math.atan2(a[1]-y,a[0]-x)-Math.atan2(b[1]-y,b[0]-x));
    const cut=hits.map(project), contour=new Path2D();
    cut.forEach(([x,y],i)=>{if(!i)contour.moveTo(x,y);else contour.lineTo(x,y);});
    contour.closePath();
    ctx.save();
    ctx.fillStyle='#25c3ff45';ctx.fill(contour);
    ctx.globalCompositeOperation='lighter';
    for(const [weight,tone] of [[10,'#1568ff28'],[4,'#1aa3ee88'],[1.45,'#97efff']]){
      ctx.strokeStyle=tone;ctx.lineWidth=weight;ctx.stroke(contour);
    }
    for(const [x,y] of cut){glow(x,y,10,'#29e0ffdf');spot(ctx,x,y,2.2,'white');}
    ctx.restore();
    if(width>450 && !visual.classList.contains('expanded')) {
      const corner=cut.reduce((a,b)=>a[0]<b[0]?b:a);
      const tx=Math.min(corner[0]+44,width-86),ty=corner[1]-27;
      if(tx-corner[0]>14) {
        ctx.beginPath();ctx.moveTo(corner[0],corner[1]);ctx.lineTo(tx-12,ty);ctx.lineTo(tx+6,ty);
        ctx.lineWidth=1;ctx.strokeStyle='#88e8ffb5';ctx.stroke();
        ctx.font='12px Consolas, monospace';ctx.textAlign='left';ctx.textBaseline='middle';
        ctx.fillStyle='#b5f3ff';ctx.fillText('P₃ = '+heightAt.toFixed(2),tx+10,ty);
      }
    }
  }
  const axisNames=['P₁','P₂','P₃'];
  function draw() {
    if (!shape || !width || !height) return;
    if (dirty) drawBackground();
    ctx.clearRect(0,0,width,height);
    const angle=clamp(el,.15,1.38);
    const ca=cos(az), sa=sin(az), ce=cos(angle), se=sin(angle);
    const u=[ca,-sa,0], v=[se*sa,se*ca,-ce], depth=[ce*sa,ce*ca,se];
    const size=min(width*.90,height);
    // Reserve space around the full silhouette, including the axis labels.
    const scale=min(height*.5-31,width*.5-36)/radius;
    const ox=width*.5, oy=height*.5;
    backdrop(ox,oy,size);
    const project = p => [ox+scale*dot(p,u),oy+scale*dot(p,v),dot(p,depth)];
    const nodes=shape.vertices.map(project);
    const surfaces=shape.faces.map((f,i) => {
      const ps=f.map(id=>nodes[id]);
      let area=0;
      ps.forEach(([x,y],j)=>{
        const b=ps[(j+1)%ps.length]; area+=x*b[1]-y*b[0];
      });
      const center=[0,1,2].map(axis=>ps.reduce((sum,p)=>sum+p[axis],0)/ps.length);
      return {f,ps,center,front:area>0,grid:mesh[i]};
    }).sort((a,b)=>a.center[2]-b.center[2]);

    // Axis lines and tick marks are part of the same 3-D camera transform.
    const extend=max(2.7,radius);
    const labels=[];
    ctx.lineWidth=.9;
    for(let i=0;i<3;i++) {
      const dx=u[i]*scale, dy=v[i]*scale;
      const length=Math.hypot(dx,dy);
      if(length<.12*scale)continue;
      const nx=dx/length,ny=dy/length;
      const distance=min((extend+.27)*scale, (width*.5-26)/abs(nx), (height*.5-25)/abs(ny));
      const x=ox+nx*distance,y=oy+ny*distance;
      ctx.beginPath();
      ctx.setLineDash([3,5]);
      line(ctx,ox-nx*distance*.94,oy-ny*distance*.94,ox,oy);
      ctx.strokeStyle='rgba(154,202,255,.42)';ctx.stroke();
      ctx.beginPath();ctx.setLineDash([]);
      line(ctx,ox,oy,x,y);
      for(let j=1;j*length*.25<distance-4;j++){
        const k=j*.25;
        const tick=j%4===0 ? 4:2;
        line(ctx,ox+dx*k-ny*tick,oy+dy*k+nx*tick,ox+dx*k+ny*tick,oy+dy*k-nx*tick);
      }
      line(ctx,x-6*nx-2.5*ny,y-6*ny+2.5*nx,x,y);
      line(ctx,x-6*nx+2.5*ny,y-6*ny-2.5*nx,x,y);
      ctx.strokeStyle='rgba(170,217,255,.73)';ctx.stroke();
      labels.push([axisNames[i],x+nx*14,y+ny*14]);
    }

    const bright=new Set();
    const rim=new Set();
    let samplesDrawn=false;
    for (const {ps,front,center,grid,f} of surfaces) {
      if(front && !samplesDrawn){
        for(let k=0;k<points.length;k++){
          const [x,y,z]=project(points[k]);
          const r=k%12===0?1.25:.78;
          ctx.fillStyle='rgba(155,237,255,'+clamp(.5+.17*z,.15,.94)+')';
          ctx.fillRect(x-r/2,y-r/2,r,r);
        }
        samplesDrawn=true;
      }
      const [cx,cy]=center;
      ctx.beginPath();ctx.moveTo(ps[0][0],ps[0][1]);
      for(let i=1;i<ps.length;i++)ctx.lineTo(ps[i][0],ps[i][1]);
      ctx.closePath();
      if(front){
        const light=clamp(.52-(cy-oy)/size*1.28-(cx-ox)/size*.72,.05,1);
        const tint=ctx.createLinearGradient(cx-size*.13,cy-size*.22,cx+size*.18,cy+size*.18);
        const blue=Math.round(42+light*168);
        tint.addColorStop(0,'rgba(38,'+blue+',255,'+(.34+.42*light)+')');
        tint.addColorStop(.60,'rgba(16,'+Math.round(25+light*80)+',240,.46)');
        tint.addColorStop(1,'rgba(42,12,168,.58)');
        ctx.fillStyle=tint;
        f.forEach((a,i)=>{
          const b=f[(i+1)%f.length];
          bright.add(min(a,b)*100+max(a,b));rim.add(a);
        });
      } else ctx.fillStyle='rgba(16,81,254,.13)';
      ctx.fill();
      ctx.beginPath();
      for(const [a,b] of grid) {
        const x=project(a),y=project(b);
        line(ctx,x[0],x[1],y[0],y[1]);
      }
      ctx.strokeStyle=front ? 'rgba(135,212,255,.29)' : 'rgba(71,129,243,.15)';
      ctx.lineWidth=.58;ctx.stroke();
    }

    ctx.lineJoin='round';
    if(slice.getAttribute('aria-pressed')==='true') {
      const z=manualLevel ?? (.88+2*Number(shift.value))*.62*sin(time*1.6-.49);
      if(!sectionControls.hidden){
        const current=z.toFixed(2);
        if(sectionValue.textContent!==current) {
          sectionLevel.value=current;
          sectionValue.textContent=current;
        }
      }
      drawSlice(project,z);
    }
    for(const isFront of [false,true]){
      ctx.beginPath();
      for(const [a,b] of shape.edges) {
        if(bright.has(min(a,b)*100+max(a,b))!==isFront)continue;
        line(ctx,nodes[a][0],nodes[a][1],nodes[b][0],nodes[b][1]);
      }
      ctx.strokeStyle=isFront?'#318cff75':'#2778ea40';ctx.lineWidth=isFront?4.5:1.25;ctx.stroke();
      ctx.strokeStyle=isFront?'#a2e3ff':'#64a5ff8f';ctx.lineWidth=isFront?1.35:.75;ctx.stroke();
    }
    ctx.globalCompositeOperation='lighter';
    for(let j=0;j<shape.edges.length;j+=5) {
      const [a,b]=shape.edges[j];
      const t=(time*1.08+j*.217)%1;
      if(!bright.has(min(a,b)*100+max(a,b))) continue;
      const [x,y]=between(nodes[a],nodes[b],t);
      glow(x,y,11,'#5ca4ffab');spot(ctx,x,y,1.7,'#ffffff');
    }
    for(let i=0;i<nodes.length;i++){
      const [x,y]=nodes[i];
      if(!rim.has(i)) {spot(ctx,x,y,1.55,'#639cfaad');continue;}
      const radius=clamp(size*.006,1.4,2.7);
      const g=ctx.createRadialGradient(x,y,0,x,y,radius*5);
      g.addColorStop(0,'#3cc3ffcc');g.addColorStop(.36,'#318fff65');g.addColorStop(1,'#1564ff00');
      spot(ctx,x,y,radius*5,g);spot(ctx,x,y,radius,'#eeffff');
    }
    ctx.globalCompositeOperation='source-over';
    ctx.font='italic '+(width<420?14:17)+'px Georgia,serif';
    ctx.textAlign='center'; ctx.textBaseline='middle';ctx.fillStyle='#cbe8ff';
    for(const [l,x,y] of labels)ctx.fillText(l,x,y);
  }

  function requestDraw() {
    if (!frame && visible && !document.hidden) frame=requestAnimationFrame(tick);
  }
  function tick(now) {
    frame=0;
    if (!visible || document.hidden) { last=0; return; }
    const active=running && !drag && !modal.open;
    if (active && last && now-last<31 && !dirty) { requestDraw(); return; }
    if(active) {
      const dt=last ? min((now-last)/1000,.055):0;
      // A limited arc keeps all three axes legible during automatic rotation.
      const step=.38*dt;
      az+=.44*(sin(time+step-.73)-sin(time-.73));
      el+=.14*(sin(1.45*(time+step))-sin(1.45*time));
      time+=step;
    }
    draw();
    last=active ? now:0;
    if(active)requestDraw();
  }
  function labels() {
    const zh=document.documentElement.lang==='zh-CN';
    const caption=running?(zh?'暂停旋转':'Pause animation'):(zh?'自动旋转':'Start animation');
    const cross=slice.getAttribute('aria-pressed')==='true';
    const large=visual.classList.contains('expanded');
    sectionControls.hidden=!(large && cross);
    autoSlice.setAttribute('aria-pressed',String(manualLevel===null));
    autoSlice.title=zh?'自动扫描截面':'Scan the section automatically';
    slice.title=cross?(zh?'隐藏截面':'Hide cross section'):(zh?'显示截面':'Show cross section');
    slice.setAttribute('aria-label',zh?'显示功率截面':'Power cross section');
    expand.title=large?(zh?'退出大图':'Exit enlarged view'):(zh?'放大图形':'Enlarge figure');
    expand.setAttribute('aria-label',expand.title);
    expand.setAttribute('aria-pressed',String(large));
    expand.querySelector('use').setAttribute('href',large?'#restore':'#expand');
    motion.setAttribute('aria-label',caption);
    motion.title=caption;
    motion.querySelector('use').setAttribute('href',running?'#pause':'#play');
    plot.title=zh?'拖动旋转':'Drag to rotate';
    plot.setAttribute('aria-label',zh?'三时段聚合可行域示意图':'Three-period aggregate feasible region');
    modal.querySelector('button').setAttribute('aria-label',zh?'关闭':'Close');
  }
  function animate(on) { running=on; last=0;labels();requestDraw(); }
  function enlarge(large) {
    if(!large)manualLevel=null;
    visual.classList.toggle('expanded',large);
    document.body.classList.toggle('exploring',large);
    // Keep page flow and keyboard focus stable when the plot fills the window.
    deck.style.minHeight=large?field.clientHeight+'px':'';
    for(const block of document.querySelectorAll('.masthead,.identity,.content,footer'))block.inert=large;
    labels();
    expand.focus({preventScroll:true});
    resize();
  }
  expand.addEventListener('click',()=>enlarge(!visual.classList.contains('expanded')));
  sectionLevel.addEventListener('input',()=>{
    manualLevel=Number(sectionLevel.value);
    labels();requestDraw();
  });
  autoSlice.addEventListener('click',()=>{
    if(manualLevel===null)manualLevel=Number(sectionLevel.value);
    else {
      manualLevel=null;
      if(!running)animate(true);
    }
    labels();requestDraw();
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape' && !modal.open && visual.classList.contains('expanded'))enlarge(false);
  });
  slice.addEventListener('click',()=>{
    slice.setAttribute('aria-pressed',String(slice.getAttribute('aria-pressed')!=='true'));
    labels();requestDraw();
  });
  motion.addEventListener('click',()=>animate(!running));
  reduced.addEventListener('change',event=>animate(!event.matches));
  new MutationObserver(labels).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  document.querySelector('#model-info').addEventListener('click',()=>modal.showModal());
  modal.addEventListener('close',()=>{last=0;requestDraw();});
  shift.addEventListener('input',updateModel);
  plot.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0)return;
    drag={x:e.clientX,y:e.clientY,az,el,id:e.pointerId};
    plot.setPointerCapture(e.pointerId);
  });
  plot.addEventListener('pointermove',e=>{
    if(!drag || e.pointerId!==drag.id)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(Math.hypot(dx,dy)<2)return;
    if(running)animate(false);
    az=drag.az+dx*.008;el=clamp(drag.el+dy*.007,.15,1.38);
    requestDraw();
  });
  plot.addEventListener('lostpointercapture',()=>{drag=null;requestDraw();});
  plot.addEventListener('keydown',e=>{
    if(e.key===' '){ e.preventDefault();animate(!running);return; }
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;
    e.preventDefault();
    if(e.key==='Home'){az=.39;el=.37;time=0;}
    if(e.key==='ArrowLeft')az-=.11;
    if(e.key==='ArrowRight')az+=.11;
    if(e.key==='ArrowUp')el-=.09;
    if(e.key==='ArrowDown')el+=.09;
    el=clamp(el,.15,1.38);
    animate(false);
  });
  document.addEventListener('visibilitychange',()=>{last=0;requestDraw();});
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(visible) { last=0;requestDraw(); }
  }).observe(plot);
  const observer = new ResizeObserver(resize);
  observer.observe(plot);observer.observe(field);
  labels(); updateModel(); resize();
})();
