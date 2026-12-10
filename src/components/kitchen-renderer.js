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
uniform float surface, printed, emission, night;
float grain(vec2 p){return fract(sin(dot(p,vec2(27.17,61.41)))*4375.1);}
void main(){
  vec3 base=color;
  if(printed>.5) base *= pow(texture2D(atlas,tex).rgb,vec3(2.2));
  vec3 norm=normalize(n);
  float light=.57+.39*max(0.,dot(norm,normalize(vec3(-.45,.8,1.)))), shine=0.;
  if(surface>0.5 && surface<1.5){
    vec2 tile=vec2(abs(norm.x)>.5?point.z:point.x,point.y)*vec2(2.45,2.55);
    vec2 seam=min(fract(tile),1.-fract(tile));
    base*=.76+.24*smoothstep(.002,.016,min(seam.x,seam.y));
    base*=.97+.055*grain(floor(tile));
    float behindOven=exp(-2.4*pow(abs(point.x),4.)-2.*pow(abs(point.y-1.36),4.));
    light*=1.-.38*behindOven;
  }
  if(surface>1.5 && surface<2.5){
    shine=.10+.12*sin(point.x*3.+point.y*4.+point.z)*.5;
    base*=.92+.12*grain(floor(point.xy*vec2(90.,650.)));
  }
  vec3 lit=base*(light*mix(1.,.44,night)+emission)+shine*mix(1.,.42,night);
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
  const u=Object.fromEntries(["scale","offset","eye","aspect","color","printed","surface","emission","night"].map(k=>[k,gl.getUniformLocation(program,k)]));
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
  const tile=[.40,.32,.22],steel=[.39,.34,.26], kraft=[.56,.42,.26];
  box([0,1.5,-1.25],[5,3.5,.08],tile,1);
  for(const side of [-1,1]) box([side*1.54,1.45,.05],[.12,2.8,2.65],tile,1);
  box([0,2.4,.15],[3.4,.12,2.65],[.28,.22,.15]);
  for(const x of [-1.28,1.31]){
    box([x,1.00,-.13],[.61,.085,.84],steel,2);
    for(const dx of [-.25,.25]) box([x+dx,.52,.18],[.035,.97,.04],steel,2);
  }
  for(let i=0;i<5;i++){
    const x=1.37+.018*Math.sin(i*2);
    box([x,1.10+i*.102,-.18],[.59,.095,.58],kraft);
    box([x,1.13+i*.102,-.18],[.604,.025,.59],[.63,.49,.32]);
  }
  box([-1.36,1.18,-.12],[.24,.27,.23],steel,2);
  box([-1.36,1.38,-.13],[.014,.3,.014],steel,2);
  // The asset uses untransformed mesh nodes and tightly packed accessors.
  const accBuffer=(i,target)=>buffer(viewBytes(model.accessors[i].bufferView),target);
  for(const m of model.meshes) for(const p of m.primitives){
    const material=model.materials[p.material], pbr=material.pbrMetallicRoughness;
    const indices=model.accessors[p.indices];
    draws.push({offset:[0,0,0],scale:[1,1,1],pos:accBuffer(p.attributes.POSITION),normal:accBuffer(p.attributes.NORMAL),
      uv:p.attributes.TEXCOORD_0===undefined?null:accBuffer(p.attributes.TEXCOORD_0),
      index:accBuffer(p.indices,gl.ELEMENT_ARRAY_BUFFER),count:indices.count,type:indices.componentType,
      color:pbr.baseColorFactor.slice(0,3),emission:material.name==="hearth lining"?.50:0});
  }
  // Steel return inside the opening occludes the trolley and catches the light.
  box([0,.735,.94],[3,.10,.82],steel,2);
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  const defaultX=.07;
  let eye=[defaultX,0], target=[defaultX,0], scrollEyeY=0;
  let pointerX=defaultX, pointerY=0;
  let onScreen=false, scrollQueued=false;
  const eyeLimits={x:[-.42,.52],y:[-.14,.14]};
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  const syncTarget=()=>{
    target[0]=clamp(pointerX,eyeLimits.x[0],eyeLimits.x[1]);
    target[1]=clamp(pointerY+scrollEyeY,eyeLimits.y[0],eyeLimits.y[1]);
  };

  function scrollEyeFromRect(){
    const rect=host.getBoundingClientRect();
    const mid=(rect.top+rect.bottom)*.5;
    scrollEyeY=((mid-window.innerHeight*.5)/window.innerHeight)*.12;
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
    gl.uniform1f(u.night,document.documentElement.dataset.lights==="off"?1:0);
    for(const d of draws){
      for(const [key,loc,size] of [["pos",a.pos,3],["normal",a.normal,3],["uv",a.uv,2]]){
        if(!d[key]){gl.disableVertexAttribArray(loc);continue;}
        gl.bindBuffer(gl.ARRAY_BUFFER,d[key]);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,0,0);
      }
      gl.uniform3fv(u.offset,d.offset);gl.uniform3fv(u.scale,d.scale);gl.uniform3fv(u.color,d.color);
      gl.uniform1f(u.printed,d.uv?1:0);gl.uniform1f(u.surface,d.surface||0);gl.uniform1f(u.emission,d.emission||0);
      if(d.index){gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,d.index);gl.drawElements(gl.TRIANGLES,d.count,d.type,0);}
      else gl.drawArrays(gl.TRIANGLES,0,d.count);
    }
    host.dataset.ready="";
    if(onScreen && (Math.hypot(eye[0]-target[0],eye[1]-target[1])>.001||!motion.matches)) schedule();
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