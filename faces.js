// Every face on the site has the proportions of the logo: 407 wide, two bars 133 by 418, one curve.
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)]
const calm = matchMedia('(prefers-reduced-motion:reduce)')
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x) }

const side = $('.side'), open = $('.open')
function menu(on) { side.classList.toggle('on', on); open.setAttribute('aria-expanded', on); document.body.style.overflow = on ? 'hidden' : '' }
open.addEventListener('click', () => menu(!side.classList.contains('on')))
addEventListener('keydown', e => { if (e.key === 'Escape' && side.classList.contains('on')) { menu(false); open.focus() } })
matchMedia('(min-width:861px)').addEventListener('change', () => menu(false))

function people(svg, count) {
  svg.innerHTML = '<g><rect class="eye" width="133" height="418"/><rect class="eye" x="274" width="133" height="418"/><path fill="none" stroke-width="115" stroke-linecap="round"/></g>'.repeat(count)
  return [...svg.children].map((g, i) => { g.querySelectorAll('rect').forEach(eye => eye.style.animationDelay = `${-2.1 * i}s`); return { g, mouth: g.querySelector('path') } })
}
// x: centre, foot: lowest point, gaze: -1 to 1, smile: 0 flat to 1, warm: 0 ink to 1 coral.
function draw({ g, mouth }, x, foot, size, gaze, smile, warm, lift = 0) {
  g.setAttribute('transform', `translate(${x} ${foot}) scale(${size}) translate(${gaze * 60 - 203} ${lift * 40 - 756})`)
  const end = mix(690, 610, smile), low = mix(690, 733, smile)
  mouth.setAttribute('d', `M17 ${end}C${mix(80, 118, smile)} ${low} ${mix(326, 288, smile)} ${low} 390 ${end}`)
  mouth.setAttribute('stroke', `rgb(${mix(42, 255, warm)},${mix(15, 90, warm)},${mix(10, 54, warm)})`)
}
const chat = (now, k) => calm.matches ? 0 : .8 * Math.max(0, Math.sin(now / 160 + k)) * (Math.sin(now / 1100) * (k ? -1 : 1) > 0 ? 1 : 0)

const looks = $$('.look'), story = $('.story'), scene = $('.scene')
const pair = story && people(story.querySelector('svg'), 2), steps = $$('.step')
const kind = scene?.dataset.kind, cast = scene && people(scene.querySelector('svg'), kind === 'meet' ? 1 : 2)
let p = 0, px = 0, py = 0, ex = 0, ey = 0, queued = false

// Home: far apart, then face to face, then side by side at the same height.
function tell(now) {
  const box = story.getBoundingClientRect(), w = box.width, h = innerHeight
  const to = clamp(-box.top / (box.height - h)); p += (to - p) * (calm.matches ? 1 : .14)
  const near = smooth(.08, .42, p), grown = smooth(.62, .92, p), talk = smooth(.3, .42, p) * (1 - smooth(.62, .74, p))
  const full = Math.min(w * .28 / 407, h * .38 / 756), big = full * mix(.9, 1, grown), small = full * mix(.5, 1, grown)
  const apart = mix(w / 2 - full * 300, full * mix(330, 290, grown), near), foot = h * (w < 700 ? .54 : .57)
  const turn = mix(-.8, 1, smooth(.04, .2, p)) * (1 - grown)
  draw(pair[0], w / 2 - apart, foot, big, turn, near - talk * chat(now, 0), near)
  draw(pair[1], w / 2 + apart, foot, small, -turn, near - talk * chat(now, 1), near)
  steps.forEach((step, i) => {
    const o = i === 0 ? 1 - smooth(.24, .31, p) : i === 1 ? smooth(.31, .38, p) * (1 - smooth(.58, .65, p)) : smooth(.65, .72, p)
    step.style.opacity = o; step.style.transform = `translateY(${(1 - o) * 24}px)`
  })
}
function act(now) {
  const { width: w, height: h } = scene.getBoundingClientRect(), s = Math.min(w * (kind === 'meet' ? .5 : .32) / 407, h / 800), foot = h / 2 + s * 378
  if (kind === 'meet') draw(cast[0], w / 2, foot, s, ex, 1, 1, ey)
  if (kind === 'talk') for (const k of [0, 1]) draw(cast[k], w / 2 + (k ? 1 : -1) * s * 330, foot, s, k ? -.9 : .9, 1 - chat(now, k), 1)
  if (kind === 'grow') {
    const g = calm.matches ? 1 : .5 - .5 * Math.cos(clamp((now % 9000) / 3200) * Math.PI), out = calm.matches ? 0 : smooth(7600, 8800, now % 9000)
    draw(cast[0], w / 2 - s * 290, foot, s, 0, 1, 1); draw(cast[1], w / 2 + s * mix(230, 290, g - out), foot, s * mix(.42, 1, g - out), 0, 1, 1)
  }
}
function frame(now) {
  queued = false
  ex += (px - ex) * .1; ey += (py - ey) * .1
  for (const look of looks) look.setAttribute('transform', `translate(${ex * 26} ${ey * 14})`)
  if (story) tell(now)
  if (scene) act(now)
  if (!calm.matches && !document.hidden) wake()
}
function wake() { if (!queued) { queued = true; requestAnimationFrame(frame) } }
addEventListener('pointermove', e => { if (e.pointerType !== 'touch' && !calm.matches) { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1 } })
for (const type of ['scroll', 'resize', 'visibilitychange']) (type === 'visibilitychange' ? document : window).addEventListener(type, wake, { passive: true })
calm.addEventListener('change', wake); wake()
