// The menu, the moving water, and the film of the two otters on the home page.
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)]
const calm = matchMedia('(prefers-reduced-motion:reduce)')

const top_ = $('.top'), open = $('.open')
function menu(on) { top_.classList.toggle('on', on); open.setAttribute('aria-expanded', on); document.body.style.overflow = on ? 'hidden' : '' }
open.addEventListener('click', () => menu(!top_.classList.contains('on')))
addEventListener('keydown', e => { if (e.key === 'Escape' && top_.classList.contains('on')) { menu(false); open.focus() } })
matchMedia('(min-width:861px)').addEventListener('change', () => menu(false))

const VERTEX = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0,1);}'
// The mask is 1 on the otters and fades to 0 in the water, so only the water moves.
const PIXEL = `precision highp float;varying vec2 v;uniform sampler2D pic,mask;uniform vec2 fit,shift;uniform float t,ratio;uniform vec4 drops[8];
vec2 wave(vec2 q){return vec2(sin(q.y*19.+t*.9)+sin(q.x*11.-t*.7+q.y*7.),cos(q.x*17.-t*.8)+sin(q.y*13.+t*.6-q.x*5.))*.0021;}
void main(){
  vec2 u=v*fit+shift,q=vec2(u.x*ratio,u.y);
  float body=smoothstep(.12,.85,texture2D(mask,u).r);
  vec2 d=wave(q);float light=0.;
  for(int i=0;i<8;i++){vec2 r=q-drops[i].xy;float l=length(r),age=drops[i].z,ring=l-age*.17;float a=drops[i].w*exp(-ring*ring*420.)*exp(-age*1.7)*sin(ring*150.);d+=r/max(l,.001)*a*.0042*smoothstep(.0,.06,l);light+=a*.045*smoothstep(.0,.06,l);}
  vec2 s=u+d*(1.-body);
  gl_FragColor=vec4(texture2D(pic,s).rgb+light*(1.-body),1.);
}`

function water(box) {
  const img = box.querySelector('img'), canvas = document.createElement('canvas'), gl = canvas.getContext('webgl', { antialias: false })
  if (!gl) return
  const shader = (type, text) => { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); return s }
  let at, seen = false, ready = false, queued = false, drops = [], last = [0, 0], next = 0, shape = [1, 1, 0, 0], ratio = 1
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
      texture(0, img); texture(1, mask);
      if (!canvas.isConnected) box.append(canvas)
      ready = true; size()
    } catch { canvas.remove() } // the plain picture stays
  }
  const drop = (x, y, power) => { const b = box.getBoundingClientRect(); drops.push({ x: ((x - b.left) / b.width * shape[0] + shape[2]) * ratio, y: (y - b.top) / b.height * shape[1] + shape[3], power, born: performance.now() }); drops = drops.slice(-8) }
  function frame(now) {
    queued = false; if (!ready || !seen || document.hidden || gl.isContextLost()) return
    const s = calm.matches ? 0 : now / 1000
    if (!calm.matches && now > next) { const b = box.getBoundingClientRect(); drop(b.left + b.width * Math.random(), b.top + b.height * Math.random(), .5); next = now + 2600 }
    gl.uniform2f(at('fit'), shape[0], shape[1]); gl.uniform2f(at('shift'), shape[2], shape[3]); gl.uniform1f(at('t'), s); gl.uniform1f(at('ratio'), ratio)
    const list = new Float32Array(32); if (!calm.matches) drops.forEach((d, i) => list.set([d.x, d.y, (now - d.born) / 1000, d.power], i * 4)); gl.uniform4fv(at('drops'), list)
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

// Home: one film. At 0 they float together, at 1 they greet from afar, at 2 they talk, at 3 they sleep paw in paw, the same size.
// x, y: centre in parts of the screen. size: height in units. turn: degrees.
const FILM = {
  wide: { coral: [[.575, .52, .74, -6], [.5, .74, .36, -14], [.56, .61, .6, 3], [.535, .54, .56, -2]], cream: [[.84, .58, .57, 7], [.85, .3, .27, 12], [.84, .64, .48, -3], [.832, .54, .56, 2]], say: [[.47, .13], [.66, .2]] },
  tall: { coral: [[.32, .66, .8, -6], [.29, .82, .5, -14], [.29, .77, .7, 3], [.27, .7, .5, -2]], cream: [[.755, .72, .6, 7], [.76, .55, .36, 12], [.76, .81, .54, -3], [.735, .7, .5, 2]], say: [[.07, .45], [.3, .545]] },
}
const SEA = `precision highp float;varying vec2 v;uniform sampler2D pic;uniform vec2 box;uniform float t,down,zoom,dusk;uniform vec4 body[2];uniform vec4 drops[8];
void main(){
  vec2 p=v*box,d=vec2(sin(p.y*.021+t*.9)+sin(p.x*.012-t*.7+p.y*.008),cos(p.x*.019-t*.8)+sin(p.y*.014+t*.6-p.x*.006))*2.1;float light=0.,shade=0.;
  for(int i=0;i<2;i++){vec2 r=p-body[i].xy;vec2 q=r/body[i].zw;float e=length(q)-1.,px=e*body[i].z,near=exp(-max(px,0.)/(body[i].z*.34));float w=sin(px*.16-t*1.5+sin(atan(q.y,q.x)*3.+t*.4)*1.3);
    d+=normalize(r+.001)*w*near*6.;float gap=.5+.5*sin(atan(q.y,q.x)*5.+px*.03+float(i)*2.-t*.25);light+=near*gap*(smoothstep(.3,1.,w)*.075+w*.025);shade+=exp(-max(px,0.)/(body[i].z*.1))*.3;}
  for(int i=0;i<8;i++){vec2 r=p-drops[i].xy;float l=length(r),age=drops[i].z,ring=l-age*130.;float a=drops[i].w*exp(-ring*ring*.0006)*exp(-age*1.7)*sin(ring*.19)*smoothstep(0.,40.,l);d+=r/max(l,1.)*a*4.;light+=a*.05;}
  vec2 u=((p+d-box*.5)/zoom+box*.5+vec2(t*3.,down))/vec2(1180.,787.);u=1.-abs(mod(u,2.)-1.);
  vec3 c=texture2D(pic,u).rgb;c+=light*vec3(1.,1.,.95);c*=1.-min(shade,.42)*vec3(1.,.55,.5);
  float g=dot(c,vec3(.3,.6,.1));c=mix(c,mix(vec3(.97,.63,.54),vec3(1.,.95,.86),smoothstep(.66,1.,g)),dusk*(.72+.2*v.y))+dusk*(1.-dusk)*vec3(.62,.02,.2);
  gl_FragColor=vec4(c,1.);
}`
function film(root) {
  const sea = root.firstElementChild, otters = [...root.querySelectorAll('.otter')].map(el => ({ el, name: el.dataset.name, poses: [...el.children] })), bubbles = [...root.querySelectorAll('.bubble')], texts = [...root.querySelectorAll('.words')]
  const canvas = document.createElement('canvas'), gl = canvas.getContext('webgl', { antialias: false }), mix = (a, b, k) => a + (b - a) * k, step = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x) }
  let at, q = null, queued = false, drops = [], last = [0, 0], w, h
  function paint() {
    const shader = (type, text) => { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); return s }, program = gl.createProgram()
    gl.attachShader(program, shader(gl.VERTEX_SHADER, VERTEX)); gl.attachShader(program, shader(gl.FRAGMENT_SHADER, SEA)); gl.linkProgram(program); if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
    gl.useProgram(program); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const p = gl.getAttribLocation(program, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, picture)
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
    at = name => gl.getUniformLocation(program, name); sea.prepend(canvas); size()
  }
  function size() { w = sea.clientWidth; h = sea.clientHeight; if (at) { const r = Math.min(devicePixelRatio, 1.5); canvas.width = w * r; canvas.height = h * r; gl.viewport(0, 0, canvas.width, canvas.height) } wake() }
  function frame(now) {
    queued = false; const box = root.getBoundingClientRect(); if (document.hidden || box.bottom < 0 || box.top > innerHeight) return
    const goal = Math.min(1, Math.max(0, -box.top / (box.height - h))) * 3; q = calm.matches ? Math.round(goal) : q === null ? goal : q + (goal - q) * .13
    const t = calm.matches ? 0 : now / 1000, n = Math.min(2, Math.floor(q)), k = step(.14, .86, q - n), stage = n + k, tall = w < 861, plan = FILM[tall ? 'tall' : 'wide'], unit = tall ? Math.min(w, h * .6) : Math.min(h, w * .6), bodies = []
    otters.forEach((o, i) => {
      const a = plan[o.name][n], b = plan[o.name][n + 1], x = mix(a[0], b[0], k) * w, y = mix(a[1], b[1], k) * h + Math.sin(t * .9 + i * 1.7) * 5, s = mix(a[2], b[2], k) * unit, turn = mix(a[3], b[3], k) + Math.sin(t * .6 + i * 2.1) * 1.3
      o.el.style.transform = `translate(${x}px,${y}px) rotate(${turn}deg) scale(${s / 600})`
      const pose = Math.round(q - (i ? .04 : -.04)) // a pose changes at once, with a small squash, like stop motion; never two faces on top of each other
      if (pose !== o.pose) {
        o.poses.forEach((img, j) => img.style.opacity = j === pose ? 1 : 0)
        if (o.pose !== undefined && !calm.matches) o.poses[pose].animate([{ scale: '1.1 .86' }, { scale: '.95 1.06', offset: .45 }, { scale: '1' }], { duration: 420, easing: 'ease-out' })
        o.pose = pose
      }
      bodies.push(x, y, s * .4, s * .5)
    })
    texts.forEach((el, i) => { const o = 1 - step(.2, .42, Math.abs(q - i)); el.style.opacity = o; el.style.visibility = o ? 'visible' : 'hidden'; el.style.translate = `0 ${(1 - o) * (q > i ? -30 : 30)}px` })
    bubbles.forEach((el, i) => { const o = step(1.62 + i * .14, 1.82 + i * .14, q) * (1 - step(2.2, 2.36, q)); el.style.transform = `translate(${plan.say[i][0] * w}px,${plan.say[i][1] * h}px) scale(${o})`; el.style.scale = 1; el.style.visibility = o ? 'visible' : 'hidden' })
    if (at && !gl.isContextLost()) {
      gl.uniform2f(at('box'), w, h); gl.uniform1f(at('t'), t); gl.uniform1f(at('down'), stage * h * .55); gl.uniform1f(at('zoom'), (tall ? .8 : 1.1) * (1 - .32 * (1 - Math.min(1, Math.abs(stage - 1))))); gl.uniform1f(at('dusk'), step(2, 3, stage)); gl.uniform4fv(at('body'), bodies)
      const list = new Float32Array(32); if (!calm.matches) drops.forEach((d, i) => list.set([d.x, d.y, (now - d.born) / 1000, d.power], i * 4)); gl.uniform4fv(at('drops'), list); gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    if (!calm.matches) wake()
  }
  function wake() { if (!queued) { queued = true; requestAnimationFrame(frame) } }
  const drop = (e, power) => { const b = sea.getBoundingClientRect(); drops.push({ x: e.clientX - b.left, y: e.clientY - b.top, power, born: performance.now() }); drops = drops.slice(-8) }
  sea.addEventListener('pointermove', e => { if (Math.hypot(e.clientX - last[0], e.clientY - last[1]) > 46) { last = [e.clientX, e.clientY]; drop(e, .8) } }); sea.addEventListener('pointerdown', e => drop(e, 1.7))
  addEventListener('scroll', wake, { passive: true }); document.addEventListener('visibilitychange', wake); calm.addEventListener('change', wake); new ResizeObserver(size).observe(sea)
  const picture = new Image(); if (gl) { picture.src = sea.dataset.water; picture.decode().then(paint, () => {}) }
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); canvas.remove(); at = null }); canvas.addEventListener('webglcontextrestored', paint)
  size()
}
$$('.film').forEach(film)
