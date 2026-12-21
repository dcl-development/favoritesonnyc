// Projection scale matches the original pass framing; eye offsets add subtle
// depth-weighted parallax without changing the apparent zoom.
const vertex = `
attribute vec3 pos, normal;
attribute vec2 uv;
uniform vec3 scale, offset;
uniform vec2 eye;
uniform float aspect;
varying vec3 point, n;
varying vec2 tex;
void main(){
  point = pos * scale + offset;
  n = normalize(normal / scale);
  tex = uv;
  float depth = 4.8 - point.z;
  float windowZ = 1.32;
  float focal = 4.8 - windowZ;
  float parallax = windowZ - point.z;
  float x = point.x * focal + eye.x * parallax;
  float y = (point.y - 1.39) * focal + eye.y * parallax + .10 * parallax;
  gl_Position = vec4(x/1.283,y*aspect/1.283,depth*.93-.5,depth);
}`;
const fragment = `
precision highp float;
varying vec3 point,n;
varying vec2 tex;
uniform vec3 color;
uniform sampler2D atlas;
uniform float surface, printed, emission, night, fire, fireFlicker;
float grain(vec2 p){return fract(sin(dot(p,vec2(27.17,61.41)))*4375.1);}
void main(){
  vec3 base=color;
  if(printed>.5) base *= pow(texture2D(atlas,tex).rgb,vec3(2.2));
  vec3 norm=normalize(n);
  float room=.57+.39*max(0.,dot(norm,normalize(vec3(-.45,.8,1.)))), shine=0.;
  if(surface>0.5 && surface<1.5){
    vec2 tile=vec2(abs(norm.x)>.5?point.z:point.x,point.y)*vec2(2.45,2.55);
    vec2 seam=min(fract(tile),1.-fract(tile));
    base*=.76+.24*smoothstep(.002,.016,min(seam.x,seam.y));
    base*=.97+.055*grain(floor(tile));
    float behindOven=exp(-2.4*pow(abs(point.x),4.)-2.*pow(abs(point.y-1.36),4.));
    room*=1.-.38*behindOven;
  }
  if(surface>1.5 && surface<2.5){
    shine=.10+.12*sin(point.x*3.+point.y*4.+point.z)*.5;
    base*=.92+.12*grain(floor(point.xy*vec2(90.,650.)));
  }
  float dim=mix(1.,.44,night);
  vec3 lit;
  if(fire>.5 && night>.5){
    vec3 ember=vec3(1.,.50,.06)*emission*fireFlicker;
    lit=base*room*dim*.12+ember*1.55+shine*.12;
    lit=max(lit,ember*.9);
  }else if(fire>.5){
    float fl=fireFlicker;
    float em=emission*mix(.40,1.12,fl);
    vec3 ember=vec3(1.,.46,.09)*em*.48;
    lit=base*(room*dim+em)+ember*fl+shine;
    lit=max(lit,ember*.55);
  }else lit=base*(room*dim+emission)+shine*mix(1.,.42,night);
  if(night>.5){
    float d=min(length(point-vec3(0.,1.08,.53)),length(point-vec3(0.,1.48,.53)));
    lit+=vec3(1.,.46,.08)*exp(-3.2*d*d)*fireFlicker*.62;
    float face=length(point-vec3(0.,.82,.78));
    lit+=vec3(1.,.38,.06)*exp(-2.4*face*face)*fireFlicker*.34;
  }else if(fire<.5){
    float d=min(length(point-vec3(0.,1.08,.53)),length(point-vec3(0.,1.48,.53)));
    lit+=vec3(1.,.40,.08)*exp(-3.6*d*d)*(fireFlicker-.86)*.78;
    float face=length(point-vec3(0.,.82,.78));
    lit+=vec3(1.,.36,.07)*exp(-2.8*face*face)*(fireFlicker-.9)*.42;
  }
  lit*=1.-.10*smoothstep(.55,1.55,abs(point.x));
  gl_FragColor=vec4(pow(max(lit,vec3(0.)),vec3(1./2.2)),1.);
}`;

function cube() {
  const positions=[], normals=[];
  for (let axis=0;axis<3;axis++) for(const side of [-1,1]){
    for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){
      const p=[0,0,0], n=[0,0,0]; p[axis]=side; n[axis]=side;
      p[(axis+1)%3]=u; p[(axis+2)%3]=v;
      positions.push(...p); normals.push(...n);
    }
  }
  return {positions:new Float32Array(positions),normals:new Float32Array(normals)};
}

export async function mountKitchen(host, signal) {
  const response=await fetch("/kitchen/oven.glb",{signal});
  if(!response.ok) throw new Error("Kitchen model unavailable");
  const file=await response.arrayBuffer(), data=new DataView(file);
  const jsonLength=data.getUint32(12,true);
  const model=JSON.parse(new TextDecoder().decode(new Uint8Array(file,20,jsonLength)));
  const binary=28+jsonLength;
  const viewBytes=i=>{
    const v=model.bufferViews[i];
    return new Uint8Array(file,binary+(v.byteOffset||0),v.byteLength);
  };
  const image=await createImageBitmap(new Blob([viewBytes(model.images[0].bufferView)],{type:"image/png"}));
  if(signal.aborted){ image.close(); return; }
  const canvas=host.querySelector("canvas");
  const gl=canvas.getContext("webgl",{alpha:false,antialias:true,failIfMajorPerformanceCaveat:true});
  if(!gl){ image.close(); return; }
  const slot=host.closest(".kitchen-slot");
  const setReady=ready=>{ for(const el of [host,slot]) el.toggleAttribute("data-ready",ready); };
  const program=gl.createProgram();
  const buffers=[];
  let frame=0;
  const texture=gl.createTexture();
  signal.addEventListener("abort",()=>{
    cancelAnimationFrame(frame); buffers.forEach(b=>gl.deleteBuffer(b));
    gl.deleteTexture(texture); gl.deleteProgram(program);
  },{once:true});
  for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source); gl.compileShader(shader);
    gl.attachShader(program,shader); gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){image.close(); return;}
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  gl.cullFace(gl.BACK);
  const a=Object.fromEntries(["pos","normal","uv"].map(k=>[k,gl.getAttribLocation(program,k)]));
  const u=Object.fromEntries(["scale","offset","eye","aspect","color","printed","surface","emission","night","fire","fireFlicker"].map(k=>[k,gl.getUniformLocation(program,k)]));
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image); image.close();
  for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  function buffer(bytes,type=gl.ARRAY_BUFFER){
    const b=gl.createBuffer();buffers.push(b);
    gl.bindBuffer(type,b);gl.bufferData(type,bytes,gl.STATIC_DRAW);return b;
  }
  const draws=[], shape=cube(), boxPos=buffer(shape.positions), boxNormals=buffer(shape.normals);
  function box(offset,size,color,surface=0){
    draws.push({offset,scale:size.map(v=>v/2),color,surface,pos:boxPos,normal:boxNormals,count:36});
  }
  const tile=[.40,.32,.22],steel=[.39,.34,.26],kraft=[.56,.42,.26];
  const flour=[.90,.87,.79],wood=[.58,.45,.30];
  const sauce=[.92,.18,.12],mozz=[.98,.97,.94],basil=[.14,.72,.22];
  const plastic=[.72,.77,.80];
  box([0,2.85,-1.25],[5,6.2,.08],tile,1);
  for(const side of [-1,1]) box([side*1.54,2.8,.05],[.14,5.6,2.65],tile,1);
  const lx=-1.28, rx=1.28, bz=-.13;
  // Left — side-table-height prep counter (same footprint as the original table).
  box([lx,1.00,bz],[.60,.085,.82],steel,2);
  for(const dx of [-.22,.22]) box([lx+dx,.52,.14],[.035,.97,.04],steel,2);
  for(const [dx,color] of [[-.13,sauce],[-.01,mozz],[.11,basil]]){
    box([lx+dx,1.066,-.11],[.10,.038,.10],steel,2);
    box([lx+dx,1.072,-.07],[.114,.022,.114],color);
    box([lx+dx,1.086,-.06],[.108,.068,.108],color);
  }
  box([lx+.04,1.044,-.05],[.12,.005,.11],flour);
  box([lx-.03,1.045,-.08],[.07,.006,.07],[.93,.88,.80]);
  box([lx-.17,1.115,-.01],[.038,.15,.038],[.94,.94,.92]);
  box([lx-.17,1.195,-.01],[.028,.028,.028],[.2,.2,.22]);
  box([lx-.06,1.12,.03],[.038,.14,.038],[.92,.78,.16]);
  box([lx+.12,1.10,-.04],[.18,.13,.15],plastic);
  // Right — steel side table (mirror of left) with a thick kraft box stack; peels lean on the wall.
  box([rx,1.00,bz],[.60,.085,.82],steel,2);
  for(const dx of [-.22,.22]) box([rx+dx,.52,.14],[.035,.97,.04],steel,2);
  const boxStack=[[0,0,.46,.066,.36],[.034,.018,.44,.064,.34],[-.022,.012,.42,.068,.35],[.028,-.014,.40,.062,.33],[.01,.026,.38,.060,.32]];
  let stackY=1.043;
  for(const [ox,oz,wd,ht,dp] of boxStack){
    box([rx+ox,stackY+ht*.5,bz+oz],[wd,ht,dp],kraft);
    stackY+=ht*.94;
  }
  const peelLean=(px,pz)=>{
    for(let i=0;i<8;i++){
      const t=i/7;
      box([px-t*.035,.12+t*.82,pz+t*.05],[.046,.12,.052],wood);
    }
    const tipZ=pz+.42, tipY=.98, tipX=px-.22;
    box([tipX,tipY,tipZ],[.19,.038,.20],wood);
    box([tipX,tipY-.01,tipZ],[.14,.012,.14],[.46,.40,.32]);
  };
  peelLean(1.13,-.33);
  peelLean(1.25,-.35);
  // The asset uses untransformed mesh nodes and tightly packed accessors.
  const accBuffer=(i,target)=>buffer(viewBytes(model.accessors[i].bufferView),target);
  for(const m of model.meshes) for(const p of m.primitives){
    const material=model.materials[p.material], pbr=material.pbrMetallicRoughness;
    const indices=model.accessors[p.indices];
    draws.push({offset:[0,0,0],scale:[1,1,1],pos:accBuffer(p.attributes.POSITION),normal:accBuffer(p.attributes.NORMAL),
      uv:p.attributes.TEXCOORD_0===undefined?null:accBuffer(p.attributes.TEXCOORD_0),
      index:accBuffer(p.indices,gl.ELEMENT_ARRAY_BUFFER),count:indices.count,type:indices.componentType,
      color:pbr.baseColorFactor.slice(0,3),
      emission:material.name==="hearth lining"?.50:material.name==="lit amber"?0:0,
      fire:material.name==="hearth lining"||material.name==="lit amber"?1:0});
  }
  // Steel return inside the opening occludes the trolley and catches the light.
  box([0,.735,.94],[3,.10,.82],steel,2);
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  const coarse=matchMedia("(pointer: coarse)");
  const defaultX=.07;
  let eye=[defaultX,0], target=[defaultX,0];
  let scrollEye=[0,0], scrollTarget=[0,0];
  let pointerX=defaultX, pointerY=0;
  let onScreen=false, scrollQueued=false;
  const eyeLimits={x:[-.42,.51],y:[-.31,.31]};
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  const driftAt=t=>{
    if(motion.matches) return [0,0];
    return [
      Math.sin(t*Math.PI*2/8.7)*.012+Math.sin(t*Math.PI*2/10.9+1.1)*.008,
      Math.sin(t*Math.PI*2/7.3+.4)*.010+Math.sin(t*Math.PI*2/11.2+2)*.007,
    ];
  };
  const syncTarget=t=>{
    const [dx,dy]=driftAt(t);
    const scrollX=scrollEye[0], scrollY=scrollEye[1];
    target[0]=clamp(pointerX+scrollX+dx,eyeLimits.x[0],eyeLimits.x[1]);
    target[1]=clamp(pointerY+scrollY+dy,eyeLimits.y[0],eyeLimits.y[1]);
  };

  function scrollEyeFromRect(){
    const rect=host.getBoundingClientRect();
    const mid=(rect.top+rect.bottom)*.5;
    const norm=(mid-window.innerHeight*.5)/window.innerHeight;
    const yGain=motion.matches?.1:.72;
    const xGain=motion.matches?0:coarse.matches?.17:.08;
    scrollTarget[0]=norm*xGain;
    scrollTarget[1]=norm*yGain;
  }

  function paint(){
    frame=0;
    if(gl.isContextLost()) return;
    const t=performance.now()*.001;
    if(scrollQueued){ scrollQueued=false; scrollEyeFromRect(); }
    const scrollLerp=motion.matches?.22:.38;
    scrollEye[0]+=(scrollTarget[0]-scrollEye[0])*scrollLerp;
    scrollEye[1]+=(scrollTarget[1]-scrollEye[1])*scrollLerp;
    syncTarget(t);
    const eyeLerp=motion.matches?1:.24;
    eye[0]+=(target[0]-eye[0])*eyeLerp;
    eye[1]+=(target[1]-eye[1])*eyeLerp;
    if(!onScreen && host.hasAttribute("data-ready")){
      const dx=eye[0]-target[0], dy=eye[1]-target[1];
      if(Math.hypot(dx,dy)<.001 && motion.matches) return;
      if(!motion.matches && Math.hypot(dx,dy)<.001 && Math.hypot(scrollEye[0]-scrollTarget[0],scrollEye[1]-scrollTarget[1])<.001) return;
    }
    const ratio=Math.min(devicePixelRatio,1.75);
    const w=Math.max(1,Math.round(canvas.clientWidth*ratio)),h=Math.max(1,Math.round(canvas.clientHeight*ratio));
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    gl.viewport(0,0,w,h);gl.clearColor(.34,.29,.22,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(u.aspect,w/h);
    const still=motion.matches?[defaultX,0]:eye;
    gl.uniform2fv(u.eye,still);
    const night=document.documentElement.dataset.lights==="off"?1:0;
    let fireFlicker=1;
    if(!motion.matches){
      const pulse=.08*Math.sin(t*9.4)+.05*Math.sin(t*21.7+1.2);
      fireFlicker=night?.92+pulse:.94+pulse*.85;
    }
    host.style.setProperty("--fire-flicker",fireFlicker.toFixed(4));
    gl.uniform1f(u.night,night);
    gl.uniform1f(u.fireFlicker,fireFlicker);
    for(const d of draws){
      for(const [key,loc,size] of [["pos",a.pos,3],["normal",a.normal,3],["uv",a.uv,2]]){
        if(!d[key]){gl.disableVertexAttribArray(loc);continue;}
        gl.bindBuffer(gl.ARRAY_BUFFER,d[key]);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,0,0);
      }
      gl.uniform3fv(u.offset,d.offset);gl.uniform3fv(u.scale,d.scale);gl.uniform3fv(u.color,d.color);
      gl.uniform1f(u.printed,d.uv?1:0);gl.uniform1f(u.surface,d.surface||0);
      let em=d.emission||0;
      if(d.glow) em=(d.emission??.32)*(1.-night);
      else if(d.fire) em=night?Math.max(em,.95):Math.max(em,.58);
      gl.uniform1f(u.emission,em);
      gl.uniform1f(u.fire,d.fire||0);
      if(d.index){gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,d.index);gl.drawElements(gl.TRIANGLES,d.count,d.type,0);}
      else gl.drawArrays(gl.TRIANGLES,0,d.count);
    }
    setReady(true);
    const moving=Math.hypot(eye[0]-target[0],eye[1]-target[1])>.0008
      ||Math.hypot(scrollEye[0]-scrollTarget[0],scrollEye[1]-scrollTarget[1])>.0005;
    if(onScreen && (!motion.matches || moving || night)) schedule();
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(paint);}
  const opts={signal,passive:true};
  host.addEventListener("pointermove",e=>{
    if(motion.matches) return;
    if(e.pointerType!=="mouse" && !e.buttons) return;
    const rect=host.getBoundingClientRect();
    pointerX=((e.clientX-rect.left)/rect.width-.5)*.62;
    pointerY=((e.clientY-rect.top)/rect.height-.5)*.38;
    syncTarget(performance.now()*.001); schedule();
  },opts);
  for(const event of ["pointerleave","pointerup","pointercancel"]) host.addEventListener(event,()=>{
    pointerX=defaultX; pointerY=0; syncTarget(performance.now()*.001); schedule();
  },opts);
  window.addEventListener("scroll",()=>{
    if(motion.matches || !onScreen) return;
    scrollQueued=true; schedule();
  },opts);
  const visibility=new IntersectionObserver(([entry])=>{
    onScreen=entry.isIntersecting;
    if(onScreen && !motion.matches){ scrollQueued=true; schedule(); }
  },{rootMargin:"80px"});
  visibility.observe(host);
  const resize=new ResizeObserver(()=>{ if(onScreen) schedule(); });
  resize.observe(host);
  const lights=new MutationObserver(()=>{ if(onScreen) schedule(); });
  lights.observe(document.documentElement,{attributes:true,attributeFilter:["data-lights"]});
  canvas.addEventListener("webglcontextlost",()=>setReady(false),opts);
  signal.addEventListener("abort",()=>{visibility.disconnect();resize.disconnect();lights.disconnect();},{once:true});
  onScreen=true;
  scrollQueued=true;
  schedule();
}