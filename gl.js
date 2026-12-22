// the few WebGL2 helpers everything else uses
const VS=`#version 300 es
in vec2 a;out vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0,1);}`;
function GL(canvas){
  const g=canvas.getContext('webgl2',{antialias:false,alpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
  g.getExtension('EXT_color_buffer_float');g.getExtension('EXT_color_buffer_half_float');g.getExtension('OES_texture_float_linear');g.getExtension('EXT_float_blend');
  const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o)+'\n'+s.split('\n').map((l,i)=>i+1+' '+l).slice(0,400).join('\n').slice(0,200));return o};
  g.prog=(fs,vs=VS,attr=['a'])=>{const p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,vs));g.attachShader(p,sh(g.FRAGMENT_SHADER,fs.startsWith('#version')?fs:'#version 300 es\nprecision highp float;precision highp sampler2D;precision highp sampler2DShadow;in vec2 v;out vec4 o;\n'+fs));attr.forEach((n,i)=>g.bindAttribLocation(p,i,n));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));
    const u={},n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=g.getActiveUniform(p,i);u[a.name.replace('[0]','')]=[g.getUniformLocation(p,a.name),a.type,a.size]}
    const f=o=>{g.useProgram(p);let t=0;for(const k in u){const[l,ty]=u[k],x=o[k];if(ty===g.SAMPLER_2D||ty===g.SAMPLER_2D_SHADOW){g.activeTexture(g.TEXTURE0+t);g.bindTexture(g.TEXTURE_2D,x&&(x.t||x));g.uniform1i(l,t++);continue}if(x===undefined)continue;
      if(ty===g.FLOAT)x.length?g.uniform1fv(l,x):g.uniform1f(l,x);else if(ty===g.FLOAT_VEC2)g.uniform2fv(l,x);else if(ty===g.FLOAT_VEC3)g.uniform3fv(l,x);else if(ty===g.FLOAT_VEC4)g.uniform4fv(l,x);else if(ty===g.FLOAT_MAT4)g.uniformMatrix4fv(l,false,x);else if(ty===g.FLOAT_MAT3)g.uniformMatrix3fv(l,false,x);else g.uniform1i(l,x)}};f.p=p;return f};
  g.tex=(w,h,fmt='RGBA16F',filt=g.LINEAR,wrap=g.CLAMP_TO_EDGE)=>{const[i,f,t]={RGBA16F:[g.RGBA16F,g.RGBA,g.HALF_FLOAT],RG16F:[g.RG16F,g.RG,g.HALF_FLOAT],R16F:[g.R16F,g.RED,g.HALF_FLOAT],RGBA32F:[g.RGBA32F,g.RGBA,g.FLOAT],RGBA8:[g.RGBA8,g.RGBA,g.UNSIGNED_BYTE],D24:[g.DEPTH_COMPONENT24,g.DEPTH_COMPONENT,g.UNSIGNED_INT]}[fmt];const x=g.createTexture();g.bindTexture(g.TEXTURE_2D,x);g.texImage2D(g.TEXTURE_2D,0,i,w,h,0,f,t,null);
    for(const[k,q]of[[g.TEXTURE_MIN_FILTER,filt],[g.TEXTURE_MAG_FILTER,filt===g.LINEAR_MIPMAP_LINEAR?g.LINEAR:filt],[g.TEXTURE_WRAP_S,wrap],[g.TEXTURE_WRAP_T,wrap]])g.texParameteri(g.TEXTURE_2D,k,q);return{t:x,w,h,i,f,ty:t}};
  g.fbo=(w,h,fmt,depth,filt)=>{const c=g.tex(w,h,fmt,filt),f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,c.t,0);if(depth){const d=g.createRenderbuffer();g.bindRenderbuffer(g.RENDERBUFFER,d);g.renderbufferStorage(g.RENDERBUFFER,g.DEPTH_COMPONENT24,w,h);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,d)}if(g.checkFramebufferStatus(g.FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE)throw Error('framebuffer '+fmt);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);return{fb:f,...c}};
  g.pair=(...a)=>{const p={a:g.fbo(...a),b:g.fbo(...a),swap(){[p.a,p.b]=[p.b,p.a]}};return p};
  const q=g.createVertexArray(),b=g.createBuffer();g.bindVertexArray(q);g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);g.bindVertexArray(null);
  g.to=t=>{g.bindFramebuffer(g.FRAMEBUFFER,t?t.fb:null);g.viewport(0,0,t?t.w:canvas.width,t?t.h:canvas.height)};
  g.full=()=>{g.bindVertexArray(q);g.drawArrays(g.TRIANGLES,0,3);g.bindVertexArray(null)};
  g.pass=(p,t,u)=>{g.to(t);p(u);g.full()};
  return g;
}
