// The menu, and the water of the pictures: it moves, answers the cursor, and the two otters float and blink.
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)]
const calm = matchMedia('(prefers-reduced-motion:reduce)')

const top_ = $('.top'), open = $('.open')
function menu(on) { top_.classList.toggle('on', on); open.setAttribute('aria-expanded', on); document.body.style.overflow = on ? 'hidden' : '' }
open.addEventListener('click', () => menu(!top_.classList.contains('on')))
addEventListener('keydown', e => { if (e.key === 'Escape' && top_.classList.contains('on')) { menu(false); open.focus() } })
matchMedia('(min-width:861px)').addEventListener('change', () => menu(false))

const VERTEX = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0,1);}'
// The mask is 1 on the otters and fades to 0 in the water, so the water bends around them and they move as one piece.
const PIXEL = `precision highp float;varying vec2 v;uniform sampler2D pic,mask;uniform vec2 fit,shift;uniform float t,ratio,sway;uniform vec4 drops[8];uniform vec3 eyes[4];uniform vec2 lids;
vec2 wave(vec2 q){return vec2(sin(q.y*19.+t*.9)+sin(q.x*11.-t*.7+q.y*7.),cos(q.x*17.-t*.8)+sin(q.y*13.+t*.6-q.x*5.))*.0021;}
void main(){
  vec2 u=v*fit+shift,q=vec2(u.x*ratio,u.y);
  float body=smoothstep(.12,.85,texture2D(mask,u).r);
  vec2 d=wave(q);float light=0.;
  for(int i=0;i<8;i++){vec2 r=q-drops[i].xy;float l=length(r),age=drops[i].z,ring=l-age*.17;float a=drops[i].w*exp(-ring*ring*420.)*exp(-age*1.7)*sin(ring*150.);d+=r/max(l,.001)*a*.0042*smoothstep(.0,.06,l);light+=a*.045*smoothstep(.0,.06,l);}
  vec2 c=vec2(.69,.5),f=vec2(sin(t*.7)*.0022,cos(t*.9)*.0038)*sway;float turn=sin(t*.5)*.007*sway;vec2 o=u-c;f+=vec2(-o.y/ratio,o.x*ratio)*turn;
  vec2 s=u+mix(d,f,body);
  for(int i=0;i<4;i++){vec2 e=(s-eyes[i].xy)*vec2(ratio,1.);float h=eyes[i].z,shut=i<2?lids.x:lids.y;if(h>0.&&abs(e.x)<h*.55&&abs(e.y)<h)s.y=eyes[i].y+e.y*mix(1.,1.+6.*(1.-abs(e.y)/h),shut);}
  gl_FragColor=vec4(texture2D(pic,s).rgb+light*(1.-body),1.);
}`

function water(box) {
  const img = box.querySelector('img'), canvas = document.createElement('canvas'), gl = canvas.getContext('webgl', { antialias: false })
  if (!gl) return
  const shader = (type, text) => { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); return s }
  let at, seen = false, ready = false, queued = false, drops = [], last = [0, 0], next = 0, shape = [1, 1, 0, 0], ratio = 1, eyes = []
  function build() {
    const program = gl.createProgram()
    gl.attachShader(program, shader(gl.VERTEX_SHADER, VERTEX)); gl.attachShader(program, shader(gl.FRAGMENT_SHADER, PIXEL)); gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false
    gl.useProgram(program); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(program, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0)
    at = name => gl.getUniformLocation(program, name); gl.uniform1i(at('pic'), 0); gl.uniform1i(at('mask'), 1)
    return true
  }
  const texture = (unit, source) => {
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source)
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
  }
  function size() { // the same crop as object-fit: cover with the object-position of the picture
    const w = box.clientWidth, h = box.clientHeight, r = Math.min(devicePixelRatio, 2); canvas.width = w * r; canvas.height = h * r; gl.viewport(0, 0, canvas.width, canvas.height)
    const k = Math.max(w / img.naturalWidth, h / img.naturalHeight), x = w / (img.naturalWidth * k), y = h / (img.naturalHeight * k), [px, py] = getComputedStyle(img).objectPosition.split(' ').map(n => parseFloat(n) / 100)
    shape = [x, y, (1 - x) * px, (1 - y) * py]; ratio = img.naturalWidth / img.naturalHeight; wake()
  }
  async function load() {
    ready = false
    try {
      await img.decode(); const mask = new Image(); mask.src = img.currentSrc.replace('.webp', '-mask.webp'); await mask.decode()
      if (!at && !build()) return
      texture(0, img); texture(1, mask); eyes = (img.currentSrc.includes('phone') ? box.dataset.eyesPhone : box.dataset.eyes || '').split(' ').map(Number)
      if (!canvas.isConnected) box.append(canvas)
      ready = true; size()
    } catch { canvas.remove() } // the plain picture stays
  }
  const drop = (x, y, power) => { const b = box.getBoundingClientRect(); drops.push({ x: ((x - b.left) / b.width * shape[0] + shape[2]) * ratio, y: (y - b.top) / b.height * shape[1] + shape[3], power, born: performance.now() }); drops = drops.slice(-8) }
  const lid = (s, offset) => { const k = (s + offset) % 5.4; return k < .2 ? 1 - Math.abs(k - .1) / .1 : 0 }
  function frame(now) {
    queued = false; if (!ready || !seen || document.hidden || gl.isContextLost()) return
    const s = calm.matches ? 0 : now / 1000
    if (!calm.matches && now > next) { const b = box.getBoundingClientRect(); drop(b.left + b.width * Math.random(), b.top + b.height * Math.random(), .5); next = now + 2600 }
    gl.uniform2f(at('fit'), shape[0], shape[1]); gl.uniform2f(at('shift'), shape[2], shape[3]); gl.uniform1f(at('t'), s); gl.uniform1f(at('ratio'), ratio); gl.uniform1f(at('sway'), calm.matches || !eyes[2] ? 0 : 1)
    const list = new Float32Array(32); if (!calm.matches) drops.forEach((d, i) => list.set([d.x, d.y, (now - d.born) / 1000, d.power], i * 4)); gl.uniform4fv(at('drops'), list)
    const e = new Float32Array(12); e.set(eyes.slice(0, 12).map(n => n || 0)); gl.uniform3fv(at('eyes'), e); gl.uniform2f(at('lids'), calm.matches ? 0 : lid(s, 0), calm.matches ? 0 : lid(s, 2.3))
    gl.drawArrays(gl.TRIANGLES, 0, 3); if (!calm.matches) wake()
  }
  function wake() { if (!queued) { queued = true; requestAnimationFrame(frame) } }
  box.parentElement.addEventListener('pointermove', e => { if (Math.hypot(e.clientX - last[0], e.clientY - last[1]) > 46) { last = [e.clientX, e.clientY]; drop(...last, .8) } })
  box.parentElement.addEventListener('pointerdown', e => drop(e.clientX, e.clientY, 1.6))
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake() }).observe(box)
  new ResizeObserver(() => { if (ready) size() }).observe(box)
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); canvas.remove(); ready = false }); canvas.addEventListener('webglcontextrestored', () => { at = null; load() })
  document.addEventListener('visibilitychange', wake); calm.addEventListener('change', wake); img.addEventListener('load', load); if (img.complete) load()
}
$$('.water').forEach(water)
