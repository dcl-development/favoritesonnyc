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
  gl_Position = vec4(x/1.36,y*aspect/1.36,depth*.93-.5,depth);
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
    vec3 ember=vec3(1.,.46,.11)*emission*fireFlicker;
    lit=base*room*dim*.32+ember+shine*.25;
  }else lit=base*(room*dim+emission)+shine*mix(1.,.42,night);
  if(night>.5){
    float d=min(length(point-vec3(0.,1.08,.53)),length(point-vec3(0.,1.48,.53)));
    lit+=vec3(1.,.44,.10)*exp(-3.6*d*d)*fireFlicker*.30;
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
  const gl=canvas.getContext("webgl",{alpha:false,antialias:true});
  if(!gl){ image.close(); return; }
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
  const flour=[.90,.87,.79],wood=[.58,.45,.30],white=[.93,.91,.86];
  const sauce=[.78,.31,.24],mozz=[.92,.90,.84],basil=[.34,.54,.30];
  const plastic=[.72,.77,.80],amber=[.98,.76,.42];
  box([0,2.85,-1.25],[5,6.2,.08],tile,1);
  for(const side of [-1,1]) box([side*1.54,2.8,.05],[.14,5.6,2.65],tile,1);
  const lx=-1.33, rx=1.34;
  // Left prep line — steel counter, inset pans, flour, bottles, proofing tub.
  box([lx,.86,-.08],[.58,.78,.86],steel,2);
  box([lx,1.01,-.08],[.62,.09,.90],steel,2);
  box([lx+.02,1.052,-.34],[.52,.028,.16],steel,2);
  for(const [dx,color] of [[-.18,sauce],[-.06,mozz],[.06,basil],[.18,[.52,.46,.40]]]){
    box([lx+dx,1.038,-.31],[.11,.055,.11],steel,2);
    box([lx+dx,1.065,-.31],[.088,.014,.088],color);
  }
  box([lx-.14,1.028,-.05],[.16,.009,.22],flour);
  box([lx+.08,1.027,-.02],[.14,.008,.14],flour);
  box([lx-.02,1.029,.02],[.11,.007,.11],[.93,.89,.82]);
  box([lx-.22,1.09,-.12],[.036,.17,.036],[.92,.92,.90]);
  box([lx-.19,1.17,-.12],[.028,.028,.028],[.18,.18,.2]);
  box([lx-.08,1.08,-.10],[.032,.14,.032],[.88,.85,.78]);
  box([lx+.02,1.075,-.08],[.22,.11,.18],plastic);
  box([lx-.28,1.02,-.20],[.08,.04,.06],[.55,.54,.52]);
  // Right — peel rack, lowboy, open shelf with uneven pizza boxes.
  box([rx,.84,-.10],[.52,.74,.88],steel,2);
  box([1.17,.88,-.24],[.05,.56,.06],steel,2);
  box([1.32,.88,-.24],[.05,.56,.06],steel,2);
  box([1.17,.98,-.24],[.20,.04,.05],steel,2);
  for(const [px,py,pz,sx,sy,sz,col] of [
    [1.23,1.12,-.20,.028,.48,.18,wood],[1.26,1.08,-.17,.022,.44,.16,steel],
    [1.29,1.05,-.14,.024,.42,.17,wood],[1.21,1.02,-.21,.018,.08,.26,steel],
  ]) box([px,py,pz],[sx,sy,sz],col,sz[0]<.025?2:0);
  box([rx,1.02,-.14],[.06,.11,.04],[.55,.52,.48]);
  for(const [ox,oy,oz,wd,ht,dp,col] of [
    [-.06,1.52,-.17,.46,.038,.34,white],[.03,1.56,-.15,.42,.032,.36,kraft],
    [-.02,1.59,-.16,.44,.028,.32,white],[.05,1.62,-.14,.40,.035,.35,kraft],
    [-.04,1.65,-.18,.43,.03,.33,white],[.08,1.68,-.12,.38,.026,.30,kraft],
  ]) box([rx+ox,oy,oz],[wd,ht,dp],col);
  box([rx+.18,1.48,-.22],[.14,.04,.08],steel,2);
  box([rx+.18,1.48,-.22],[.12,.025,.06],steel,2);
  for(const wx of [-1.02,.88]){
    box([wx,1.92,-.08],[.07,.11,.08],[.32,.26,.20]);
    draws.push({offset:[wx,1.90,-.06],scale:[.05,.06,.05],color:amber,pos:boxPos,normal:boxNormals,count:36,surface:0,glow:1,emission:.38});
    box([wx,1.84,-.08],[.1,.03,.1],[.28,.22,.17]);
  }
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
  const defaultX=.07;
  let eye=[defaultX,0], target=[defaultX,0], scrollEyeY=0;
  let pointerX=defaultX, pointerY=0;
  let onScreen=false, scrollQueued=false;
  const eyeLimits={x:[-.42,.52],y:[-.28,.28]};
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  const syncTarget=()=>{
    target[0]=clamp(pointerX,eyeLimits.x[0],eyeLimits.x[1]);
    target[1]=clamp(pointerY+scrollEyeY,eyeLimits.y[0],eyeLimits.y[1]);
  };

  function scrollEyeFromRect(){
    const rect=host.getBoundingClientRect();
    const mid=(rect.top+rect.bottom)*.5;
    scrollEyeY=((mid-window.innerHeight*.5)/window.innerHeight)*.36;
    syncTarget();
  }

  function paint(){
    frame=0;
    if(!onScreen && !motion.matches){
      const dx=eye[0]-target[0], dy=eye[1]-target[1];
      if(Math.hypot(dx,dy)<.001) return;
    }
    if(scrollQueued){ scrollQueued=false; scrollEyeFromRect(); }
    eye[0]+=(target[0]-eye[0])*.16;
    eye[1]+=(target[1]-eye[1])*.16;
    const ratio=Math.min(devicePixelRatio,1.75);
    const w=Math.max(1,Math.round(canvas.clientWidth*ratio)),h=Math.max(1,Math.round(canvas.clientHeight*ratio));
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    gl.viewport(0,0,w,h);gl.clearColor(.34,.29,.22,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(u.aspect,w/h);
    const still=motion.matches?[defaultX,0]:eye;
    gl.uniform2fv(u.eye,still);
    const night=document.documentElement.dataset.lights==="off"?1:0;
    let fireFlicker=1;
    if(night && !motion.matches){
      const t=performance.now()*.001;
      fireFlicker=.92+.08*Math.sin(t*9.4)+.05*Math.sin(t*21.7+1.2);
    }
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
      else if(d.fire) em=night?Math.max(em,.95):em;
      gl.uniform1f(u.emission,em);
      gl.uniform1f(u.fire,d.fire||0);
      if(d.index){gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,d.index);gl.drawElements(gl.TRIANGLES,d.count,d.type,0);}
      else gl.drawArrays(gl.TRIANGLES,0,d.count);
    }
    host.dataset.ready="";
    if(onScreen && (night&&!motion.matches||Math.hypot(eye[0]-target[0],eye[1]-target[1])>.001||!motion.matches)) schedule();
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(paint);}
  const opts={signal,passive:true};
  host.addEventListener("pointermove",e=>{
    if(motion.matches) return;
    if(e.pointerType!=="mouse" && !e.buttons) return;
    const rect=host.getBoundingClientRect();
    pointerX=((e.clientX-rect.left)/rect.width-.5)*.62;
    pointerY=((e.clientY-rect.top)/rect.height-.5)*.38;
    syncTarget(); schedule();
  },opts);
  for(const event of ["pointerleave","pointerup","pointercancel"]) host.addEventListener(event,()=>{
    pointerX=defaultX; pointerY=0; syncTarget(); schedule();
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
  canvas.addEventListener("webglcontextlost",()=>{delete host.dataset.ready;},opts);
  signal.addEventListener("abort",()=>{visibility.disconnect();resize.disconnect();lights.disconnect();},{once:true});
  onScreen=true;
  scrollQueued=true;
  schedule();
}