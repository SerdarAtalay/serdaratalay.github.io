// Işık: bir kelimeyi taş duvarda kabartma yapar, ışığın yerine göre gerçek gölgesini düşürür.
// Harflerin yerini sayfadaki yazıdan okur; WebGL yoksa düz yazı olduğu gibi kalır.
const HAM = 'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}';
const SIVA = `#version 300 es
precision highp float; uniform float U; out vec4 c; ${HAM}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float doku(vec2 p){return n(p*3.)*.5+n(p*9.+7.)*.3+n(p*31.)*.14+n(p*90.)*.06;}
void main(){vec2 p=gl_FragCoord.xy/U*2.2; float y=doku(p),e=.009; c=vec4(vec2(doku(p+vec2(e,0))-y,doku(p+vec2(0,e))-y)/e*.09+.5,y,1.);}`;
const GOLGE = `#version 300 es
precision highp float; uniform sampler2D M, S; uniform vec2 R; uniform vec3 L; uniform float U, P, B, A; out vec4 c;
${HAM}
float m(vec2 p,float l){return textureLod(M,p*U/R,l).r;}
void main(){
  vec2 p=gl_FragCoord.xy/U; float boy=.30, tm=boy/L.z, us=m(p,0.), px=float(textureSize(M,0).x)*U/R.x;
  float j=h(gl_FragCoord.xy)-.5, g=0.; vec2 jj=vec2(h(gl_FragCoord.xy+9.),h(gl_FragCoord.yx+5.))-.5;
  for(int i=0;i<34;i++){ float k=(float(i)+.6+j)/34.; vec2 q=p+(L.xy-p)*k*tm; float d=length(q-p); g=max(g,m(q+jj*d*.045,log2(1.+d*px*.075))*(1.-smoothstep(.8,1.,k))); }
  float e=1.6/px; vec2 dm=vec2(m(p+vec2(e,0),1.2)-m(p-vec2(e,0),1.2),m(p+vec2(0,e),1.2)-m(p-vec2(0,e),1.2));
  vec3 sv=texelFetch(S,ivec2(gl_FragCoord.xy),0).rgb; float y=sv.z; vec2 dy=(sv.xy-.5)/.09*mix(1.,.3,us);
  vec3 N=normalize(vec3(-dm*1.5-dy*.028,1.)), D=vec3(L.xy-p,L.z-boy*us); float u=length(D);
  float isik=max(dot(N,D/u),0.)*(1.+.35*pow(max(dot(N,D/u),0.),24.))/(1.+u*u*A);
  isik*=1.-g*(1.-us)*.97; isik*=1.-.4*m(p,5.)*(1.-us);
  float v=P*isik*(.9+.2*y)+.035+.045*us; v*=mix(1.,smoothstep(-.05,1.,gl_FragCoord.y/(R.y*B)),.86); v=1.-exp(-v*1.75);
  vec3 k=mix(vec3(.035,.055,.066),vec3(.33,.355,.36),smoothstep(0.,.42,v)); k=mix(k,vec3(.955,.93,.875),smoothstep(.22,.98,v));
  c=vec4(k+(h(gl_FragCoord.yx+3.)-.5)/160.,1.);
}`;
function isikKur(kutu, yazi, sec = {}) {
  const el = kutu.querySelector('canvas'), az = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gl = el.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) return null;
  const VER = '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}';
  const kur = (s, ad) => { const p = gl.createProgram(); for (const [t, k] of [[gl.VERTEX_SHADER, VER], [gl.FRAGMENT_SHADER, s]]) { const q = gl.createShader(t); gl.shaderSource(q, k); gl.compileShader(q); gl.attachShader(p, q); } gl.linkProgram(p); return gl.getProgramParameter(p, gl.LINK_STATUS) && { p, ...Object.fromEntries(ad.map((k) => [k, gl.getUniformLocation(p, k)])) }; };
  const siva = kur(SIVA, ['U']), u = kur(GOLGE, ['M', 'S', 'R', 'L', 'U', 'P', 'B', 'A']); if (!siva || !u) return null;
  const doku = (n, kucuk) => { const d = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, d); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, kucuk); for (const k of ['S', 'T']) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_WRAP_' + k], gl.CLAMP_TO_EDGE); return d; };
  const dS = doku(1, gl.NEAREST), fb = gl.createFramebuffer(); doku(0, gl.LINEAR_MIPMAP_LINEAR);
  let W, H, F, oran = Math.min(devicePixelRatio || 1, 1.5), bas = 0, son = 0, el_ = -9, acik = false, bekleyen = 0, yavas = 0, kare = 0;
  const yer = { x: 0.8, y: 0.25 }, hedef = { x: 0.62, y: 0.3 };
  function harfler() { // sayfadaki her harfin yeri
    const t = document.createElement('canvas'), o = Math.min(2, 2048 / Math.max(W, H)), k = kutu.getBoundingClientRect(), x = t.getContext('2d'); t.width = W * o; t.height = H * o; x.scale(o, o); x.fillRect(0, 0, W, H); x.fillStyle = '#fff';
    F = parseFloat(getComputedStyle(yazi).fontSize); x.font = `${F}px "Archivo Genis"`; x.textBaseline = 'alphabetic'; const ust = x.measureText('A').fontBoundingBoxAscent, gez = document.createTreeWalker(yazi, NodeFilter.SHOW_TEXT), r = document.createRange();
    for (let d; (d = gez.nextNode());) for (let i = 0; i < d.length; i++) { r.setStart(d, i); r.setEnd(d, i + 1); const q = r.getClientRects()[0]; if (q && d.data[i].trim()) x.fillText(d.data[i], q.left - k.left, q.top - k.top + ust); }
    gl.activeTexture(gl.TEXTURE0); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, t); gl.generateMipmap(gl.TEXTURE_2D);
  }
  function sivala() { // duvarın pürüzü bir kere hesaplanır, her karede yalnız ışık değişir
    el.width = W * oran; el.height = H * oran; gl.viewport(0, 0, el.width, el.height); gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, el.width, el.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, dS, 0); gl.useProgram(siva.p); gl.uniform1f(siva.U, F * oran); gl.bindTexture(gl.TEXTURE_2D, null); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindTexture(gl.TEXTURE_2D, dS); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.useProgram(u.p); gl.uniform1i(u.M, 0); gl.uniform1i(u.S, 1);
  }
  function boy() { W = kutu.clientWidth; H = kutu.clientHeight; harfler(); sivala(); cizdir(); }
  function ciz(t) {
    bekleyen = 0; const dt = Math.min(0.1, (t - son) / 1000 || 0.016); son = t; if (!bas) bas = t; const s = (t - bas) / 1000, bos = s - el_ > 2.2;
    if (bos && !az) { const q = sec.gez(s, W > H); hedef.x = q[0]; hedef.y = q[1]; }
    const y = 1 - Math.exp(-dt * (bos ? 1.1 : 9)); yer.x += (hedef.x - yer.x) * (az ? 1 : y); yer.y += (hedef.y - yer.y) * (az ? 1 : y);
    const k = F * oran, g = az ? 1 : 1 - Math.pow(1 - Math.min(1, s / 1.8), 3), n = sec.nefes && !az ? sec.nefes(s) : 0.7;
    gl.uniform2f(u.R, el.width, el.height); gl.uniform1f(u.U, k); gl.uniform3f(u.L, yer.x * el.width / k, (1 - yer.y) * el.height / k, sec.nefes ? 0.5 + n * 0.55 : 0.78);
    gl.uniform1f(u.P, g * (sec.nefes ? 0.75 + n * 0.95 : 1.9)); gl.uniform1f(u.B, sec.alt || 0.3); gl.uniform1f(u.A, 0.9 * (F * F) / (W * H) * (sec.nefes ? 6 : 5.5)); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (az) return; if (dt > 0.03) yavas++; if (++kare === 40) { if (yavas > 22 && oran > 0.6) { oran *= 0.75; sivala(); } kare = yavas = 0; } // yavaş telefonda çözünürlük iner
    if (acik) cizdir();
  }
  function cizdir() { bekleyen ||= requestAnimationFrame(ciz); }
  const tasi = (x, y) => { const k = kutu.getBoundingClientRect(); hedef.x = (x - k.left) / k.width; hedef.y = (y - k.top) / k.height; el_ = (performance.now() - bas) / 1000; if (az) cizdir(); };
  kutu.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') tasi(e.clientX, e.clientY); }); for (const o of ['touchstart', 'touchmove']) kutu.addEventListener(o, (e) => tasi(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
  boy(); new ResizeObserver(() => { if (kutu.clientWidth !== W || kutu.clientHeight !== H) boy(); }).observe(kutu); kutu.classList.add('isikli');
  return (a) => { if (a === acik) return; acik = a; if (a) { son = performance.now(); kare = yavas = 0; cizdir(); } };
}
