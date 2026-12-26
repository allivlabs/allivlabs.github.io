(function () {
  // Another site must not run this page inside its own.
  if (window.top !== window.self) return
  var network = /^\/connect\/([a-z_]+)\/$/.exec(location.pathname)
  var query = new URLSearchParams(location.search)
  if (!network || !query.get('state') || !(query.get('code') || query.get('error'))) return
  // The destination is fixed: only the program on this computer ever receives the result.
  var target = 'http://127.0.0.1:8765/oauth/' + network[1] + '/' + location.search
  var full = location.href
  var copy = document.getElementById('copy')
  document.getElementById('idle').hidden = true
  document.getElementById('help').hidden = false
  document.getElementById('go').href = target
  copy.onclick = function () {
    navigator.clipboard.writeText(full).then(function () { copy.textContent = '복사했습니다' })
  }
  location.assign(target)
})()
