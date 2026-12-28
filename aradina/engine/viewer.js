// WebGL 2 runtime. The page owns branding, layout, accessible controls and gestures.
window.saql = function(canvas, scene=window.SAQL_SCENE) {
  const gl=canvas.getContext("webgl2",{alpha:true,antialias:true});
  if(!gl||!scene?.parts?.length) throw Error("SAQL needs WebGL 2 and a built scene");
  const program=gl.createProgram();
  function shader(type,body) {
    const s=gl.createShader(type);
    gl.shaderSource(s,"#version 300 es\nprecision highp float;\n"+body);
    gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(program,s);gl.deleteShader(s);
  }
  shader(gl.VERTEX_SHADER,[
    "layout(location=0) in vec3 position; layout(location=1) in vec3 normal;",
    "uniform vec3 pivot,travel,axis; uniform float angle,t,yaw,pitch,distanceZ,aspect;",
    "out vec3 obj;out vec3 N; out vec3 V;",
    "vec3 rot(vec3 v,vec3 a,float r){return v*cos(r)+cross(a,v)*sin(r)+a*dot(a,v)*(1.-cos(r));}",
    "vec3 orbit(vec3 v){return rot(rot(v,vec3(0,1,0),yaw),vec3(1,0,0),pitch);}",
    "void main(){",
    " obj=position;vec3 p=orbit(rot(position-pivot,axis,angle*t)+pivot+travel*t);",
    " N=orbit(rot(normal,axis,angle*t)); V=vec3(0,0,distanceZ)-p;",
    " gl_Position=vec4(2.6*p.x/aspect,2.6*p.y,1.002*V.z-.2002,V.z);",
    "}"
  ].join("\n"));
  shader(gl.FRAGMENT_SHADER,[
    "in vec3 obj;in vec3 N; in vec3 V; out vec4 frag;",
    "uniform vec3 base; uniform float rough,metal,lightX,lightY,lift;",
    "float buds(vec3 p){",
    " vec3 cell=floor(p), f=fract(p); float d=2.;",
    " for(int i=0;i<8;++i){",
    "  vec3 c=vec3(i&1,(i>>1)&1,i>>2);",
    "  vec3 h=fract((cell+c)*vec3(.1031,.11369,.13787));",
    "  h+=dot(h,h.yzx+19.19);",
    "  vec3 delta=f-c-.72*(fract((h.xxy+h.yxx)*h.zyx)-.5);",
    "  d=min(d,dot(delta,delta));",
    " } return exp(-5.8*d);",
    "}",
    "void main(){",
    " vec3 n=normalize(gl_FrontFacing?N:-N), v=normalize(V), r=reflect(-v,n);",
    " vec3 albedo=pow(base,vec3(2.2));",
    " if(rough>.88){float b=buds(obj*40.);albedo*=vec3(.38,.46,.47)+b*vec3(1.96,1.71,1.28);}",
    " float height=dot(obj,vec3(.3523,.9359,0.));",
    " if(rough<.38){",
    "   float grain=cos(177.*obj.x+138.*obj.z+7.*sin(obj.y*35.))*sin(194.*obj.y-28.*obj.x);",
    "   float shade=(1.-lift)*smoothstep(.56,.81,height);",
    "   albedo*=vec3(1.035,.70,.67)*(1.+.037*grain-.32*shade);",
    " }",
    " if(rough>.68 && rough<.7)albedo*=.66+.53*smoothstep(.09,.66,length(obj-height*vec3(.3523,.9359,0.)));",
    " float key=max(0.,dot(n,normalize(vec3(-.7+.2*lightX,1.-.16*lightY,.6))));",
    " float fill=.45+.14*n.y+.075*n.x;",
    " float band=pow(max(0.,dot(r,normalize(vec3(-.7+.2*lightX,.85-.16*lightY,.45)))),mix(95.,3.,rough));",
    " float rim=pow(max(0.,dot(r,normalize(vec3(.86,.3,-.4)))),mix(44.,2.,rough));",
    " vec3 f0=mix(vec3(.042),albedo,metal);",
    " vec3 F=f0+(1.-f0)*pow(1.-clamp(dot(n,v),0.,1.),5.);",
    " vec3 c=albedo*(1.-metal)*(fill+1.1*key)+F*(.25+.18*r.y+(5.*band+2.*rim)*(1.-.78*rough));",
    " if(rough>.88)c=mix(c,albedo*(fill+1.32*key)*(.90+.24*n.y),.89);",
    " if(rough>.71 && rough<.79 && obj.y<.4)c*=1.-.38*smoothstep(-.52,.19,obj.y)*(1.-lift*.62);",
    " frag=vec4(pow(max(c,vec3(0.))/(1.+.32*max(c,vec3(0.))),vec3(1./2.2)),1.);",
    "}"
  ].join("\n"));
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  const u={};
  for(const k of "pivot travel axis angle t yaw pitch distanceZ aspect base rough metal lightX lightY lift".split(" "))
    u[k]=gl.getUniformLocation(program,k);
  const meshes=scene.parts.map(p=>{
    const vao=gl.createVertexArray();gl.bindVertexArray(vao);
    function upload(target,data) {
      const buffer=gl.createBuffer();gl.bindBuffer(target,buffer);
      gl.bufferData(target,data,gl.STATIC_DRAW);return buffer;
    }
    const vb=upload(gl.ARRAY_BUFFER,new Float32Array(p.vertices));
    const ib=upload(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(p.indices));
    for(let i=0;i<2;i++){
      gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12);
    }
    return {p,vao,vb,ib};
  });
  let draws=0;
  function draw({yaw=0,pitch=0,distance=4,progress=0,moving=false,lightX=0,lightY=0,parts={},colors={}}={}){
    const fullDpr=Math.min(2,window.devicePixelRatio||1);
    // Bound the transient pixel cost. Always settle on full device detail.
    const dpr=moving ? Math.min(fullDpr,410/Math.max(1,canvas.clientWidth)) : fullDpr;
    const w=Math.max(1,Math.round(canvas.clientWidth*dpr)),h=Math.max(1,Math.round(canvas.clientHeight*dpr));
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    gl.viewport(0,0,w,h);gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
    gl.cullFace(gl.BACK);
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(u.aspect,w/h);gl.uniform1f(u.distanceZ,distance);
    gl.uniform1f(u.yaw,yaw);gl.uniform1f(u.pitch,pitch);
    gl.uniform1f(u.lightX,lightX);gl.uniform1f(u.lightY,lightY);gl.uniform1f(u.lift,progress);
    for(const {p,vao} of meshes){
      // Closed outward-wound patches never need their far side shaded.
      if(p.id==='berry'||p.id.startsWith('floret_')||p.id.startsWith('seed_'))gl.enable(gl.CULL_FACE);
      else gl.disable(gl.CULL_FACE);
      gl.bindVertexArray(vao);
      for(const k of ["axis","pivot","travel"]) gl.uniform3fv(u[k],p[k]);
      for(const k of ["angle","rough","metal"]) gl.uniform1f(u[k],p[k]);
      const c=colors[p.id]??p.color;
      gl.uniform3f(u.base,((c>>16)&255)/255,((c>>8)&255)/255,(c&255)/255);
      gl.uniform1f(u.t,parts[p.id]??progress);
      gl.drawElements(gl.TRIANGLES,p.indices.length,gl.UNSIGNED_INT,0);
    }
    if(!draws && gl.getError()!==gl.NO_ERROR)throw Error("SAQL draw failed");
    canvas.dataset.saqlBuild=scene.build; canvas.dataset.saqlFrames=String(++draws);
  }
  function dispose(){
    for(const m of meshes){gl.deleteBuffer(m.vb);gl.deleteBuffer(m.ib);gl.deleteVertexArray(m.vao);}
    gl.deleteProgram(program);
  }
  return {draw,dispose};
};
