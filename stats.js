// GoatCounter: https://www.goatcounter.com
// This file is released under the ISC license: https://opensource.org/licenses/ISC
;(function() {
	'use strict';

	window.goatcounter = window.goatcounter || {}

	// Load settings from data-goatcounter-settings.
	var s = document.querySelector('script[data-goatcounter]')
	if (s && s.dataset.goatcounterSettings) {
		try         { var set = JSON.parse(s.dataset.goatcounterSettings) }
		catch (err) { console.error('invalid JSON in data-goatcounter-settings: ' + err) }
		for (var k in set)
			if (['no_onload', 'no_events', 'allow_local', 'allow_frame', 'path', 'title', 'referrer', 'event'].indexOf(k) > -1)
				window.goatcounter[k] = set[k]
	}

	var enc = encodeURIComponent

	// Get all data we're going to send off to the counter endpoint.
	window.goatcounter.get_data = function(vars) {
		vars = vars || {}
		var data = {
			p: (vars.path     === undefined ? goatcounter.path     : vars.path),
			r: (vars.referrer === undefined ? goatcounter.referrer : vars.referrer),
			t: (vars.title    === undefined ? goatcounter.title    : vars.title),
			e: !!(vars.event || goatcounter.event),
			s: window.screen.width,
			b: is_bot(),
			q: location.search,
		}

		var rcb, pcb, tcb  // Save callbacks to apply later.
		if (typeof(data.r) === 'function') rcb = data.r
		if (typeof(data.t) === 'function') tcb = data.t
		if (typeof(data.p) === 'function') pcb = data.p

		if (is_empty(data.r)) data.r = document.referrer
		if (is_empty(data.t)) data.t = document.title
		if (is_empty(data.p)) data.p = get_path()
		if (vars.no_session) data.ns = (typeof(vars.no_session) === 'function' ? vars.no_session(false) : vars.no_session)

		if (rcb) data.r = rcb(data.r)
		if (tcb) data.t = tcb(data.t)
		if (pcb) data.p = pcb(data.p)
		return data
	}

	// Check if a value is "empty" for the purpose of get_data().
	var is_empty = function(v) { return v === null || v === undefined || typeof(v) === 'function' }

	// See if this looks like a bot; there is some additional filtering on the
	// backend, but these properties can't be fetched from there.
	var is_bot = function() {
		// Headless browsers are probably a bot.
		var w = window, d = document
		if (w.callPhantom || w._phantom || w.phantom)
			return 150
		if (w.__nightmare)
			return 151
		if (d.__selenium_unwrapped || d.__webdriver_evaluate || d.__driver_evaluate)
			return 152
		if (navigator.webdriver)
			return 153
		return 0
	}

	// Object to urlencoded string, starting with a ?.
	var urlencode = function(obj) {
		var p = []
		for (var k in obj)
			if (obj[k] !== '' && obj[k] !== null && obj[k] !== undefined && obj[k] !== false)
				p.push(enc(k) + '=' + enc(obj[k]))
		return '?' + p.join('&')
	}

	// Show a warning in the console.
	var warn = function(msg) {
		if (console && 'warn' in console)
			console.warn('goatcounter: ' + msg)
	}

	// Get the endpoint to send requests to.
	var get_endpoint = function() {
		var s = document.querySelector('script[data-goatcounter]')
		return (s && s.dataset.goatcounter) ? s.dataset.goatcounter : goatcounter.endpoint
	}

	// Get current path.
	var get_path = function() {
		var loc = location,
			c = document.querySelector('link[rel="canonical"][href]')
		if (c) {  // May be relative or point to different domain.
			var a = document.createElement('a')
			a.href = c.href
			if (a.hostname.replace(/^www\./, '') === location.hostname.replace(/^www\./, ''))
				loc = a
		}
		return (loc.pathname + loc.search) || '/'
	}

	// Run function after DOM is loaded.
	var on_load = function(f) {
		if (document.body === null)
			document.addEventListener('DOMContentLoaded', function() { f() }, false)
		else
			f()
	}

	// Filter some requests that we (probably) don't want to count.
	window.goatcounter.filter = function() {
		if ('visibilityState' in document && document.visibilityState === 'prerender')
			return 'visibilityState'
		if (!goatcounter.allow_frame && location !== parent.location)
			return 'frame'
		if (!goatcounter.allow_local && location.hostname.match(/(localhost$|^127\.|^10\.|^172\.(1[6-9]|2[0-9]|3[0-1])\.|^192\.168\.|^0\.0\.0\.0$)/))
			return 'localhost'
		if (!goatcounter.allow_local && location.protocol === 'file:')
			return 'localfile'
		if (localStorage && localStorage.getItem('skipgc') === 't')
			return 'disabled with #toggle-goatcounter'
		return false
	}

	// Get URL to send to GoatCounter.
	window.goatcounter.url = function(vars) {
		var data = window.goatcounter.get_data(vars || {})
		if (data.p === null)  // null from user callback.
			return
		data.rnd = Math.random().toString(36).substr(2, 5)  // Browsers don't always listen to Cache-Control.

		var endpoint = get_endpoint()
		if (!endpoint)
			return warn('no endpoint found')

		return endpoint + urlencode(data)
	}

	// Count a hit.
	window.goatcounter.count = function(vars) {
		var f = goatcounter.filter()
		if (f)
			return warn('not counting because of: ' + f)
		var url = goatcounter.url(vars)
		if (!url)
			return warn('not counting because path callback returned null')

		if (!navigator || !navigator.sendBeacon || !navigator.sendBeacon(url)) {
			// This mostly fails due to being blocked by CSP; try again with an
			// image-based fallback.
			var img = document.createElement('img')
			img.src = url
			img.style.position = 'absolute'  // Affect layout less.
			img.style.bottom = '0px'
			img.style.width = '1px'
			img.style.height = '1px'
			img.loading = 'eager'
			img.setAttribute('alt', '')
			img.setAttribute('aria-hidden', 'true')

			var rm = function() { if (img && img.parentNode) img.parentNode.removeChild(img) }
			img.addEventListener('load', rm, false)
			document.body.appendChild(img)
		}
	}

	// Get a query parameter.
	window.goatcounter.get_query = function(name) {
		var s = location.search.substr(1).split('&')
		for (var i = 0; i < s.length; i++)
			if (s[i].toLowerCase().indexOf(name.toLowerCase() + '=') === 0)
				return s[i].substr(name.length + 1)
	}

	// Track click events.
	window.goatcounter.bind_events = function() {
		if (!document.querySelectorAll)  // Just in case someone uses an ancient browser.
			return

		var send = function(elem) {
			return function() {
				goatcounter.count({
					event:      true,
					path:       (elem.dataset.goatcounterClick || elem.name || elem.id || ''),
					title:      (elem.dataset.goatcounterTitle || elem.title || (elem.innerHTML || '').substr(0, 200) || ''),
					referrer:   (elem.dataset.goatcounterReferrer || elem.dataset.goatcounterReferral || ''),
					no_session: ['1', 't', 'true'].indexOf((elem.dataset.goatcounterNoSession || '').toLowerCase()) !== -1,
				})
			}
		}

		Array.prototype.slice.call(document.querySelectorAll("*[data-goatcounter-click]")).forEach(function(elem) {
			if (elem.dataset.goatcounterBound)
				return
			var f = send(elem)
			elem.addEventListener('click', f, false)
			elem.addEventListener('auxclick', f, false)  // Middle click.
			elem.dataset.goatcounterBound = 'true'
		})
	}

	// Add a "visitor counter" frame or image.
	window.goatcounter.visit_count = function(opt) {
		on_load(function() {
			opt        = opt        || {}
			opt.type   = opt.type   || 'html'
			opt.append = opt.append || 'body'
			opt.path   = opt.path   || get_path()
			opt.attr   = opt.attr   || {width: '200', height: (opt.no_branding ? '60' : '80')}

			opt.attr['src'] = get_endpoint() + 'er/' + enc(opt.path) + '.' + enc(opt.type) + '?'
			if (opt.no_branding) opt.attr['src'] += '&no_branding=1'
			if (opt.style)       opt.attr['src'] += '&style=' + enc(opt.style)
			if (opt.start)       opt.attr['src'] += '&start=' + enc(opt.start)
			if (opt.end)         opt.attr['src'] += '&end='   + enc(opt.end)

			var tag = {png: 'img', svg: 'img', html: 'iframe'}[opt.type]
			if (!tag)
				return warn('visit_count: unknown type: ' + opt.type)

			if (opt.type === 'html') {
				opt.attr['frameborder'] = '0'
				opt.attr['scrolling']   = 'no'
			}

			var d = document.createElement(tag)
			for (var k in opt.attr)
				d.setAttribute(k, opt.attr[k])

			var p = document.querySelector(opt.append)
			if (!p)
				return warn('visit_count: element to append to not found: ' + opt.append)
			p.appendChild(d)
		})
	}

	// Make it easy to skip your own views.
	if (location.hash === '#toggle-goatcounter') {
		if (localStorage.getItem('skipgc') === 't') {
			localStorage.removeItem('skipgc', 't')
			alert('GoatCounter tracking is now ENABLED in this browser.')
		}
		else {
			localStorage.setItem('skipgc', 't')
			alert('GoatCounter tracking is now DISABLED in this browser until ' + location + ' is loaded again.')
		}
	}

	if (!goatcounter.no_onload)
		on_load(function() {
			// 1. Page is visible, count request.
			// 2. Page is not yet visible; wait until it switches to 'visible' and count.
			// See #487
			if (!('visibilityState' in document) || document.visibilityState === 'visible')
				goatcounter.count()
			else {
				var f = function(e) {
					if (document.visibilityState !== 'visible')
						return
					document.removeEventListener('visibilitychange', f)
					goatcounter.count()
				}
				document.addEventListener('visibilitychange', f)
			}

			if (!goatcounter.no_events)
				goatcounter.bind_events()
		})
})();

/* What people do on amanpahwaofficial.in, each thing counted once per visit and never tied to a person.
   It only watches the page, so the site works the same if this file is blocked. */
;(function () {
  'use strict'
  var d = document, root = d.documentElement, told = {}, line = [], busy = 0
  var $ = function (s, e) { return (e || d).querySelector(s) }
  var slug = function (t) { return (t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') }
  if (!$('#nav [data-go]')) return // the "nothing in this groove" page: the visit itself is enough

  // GoatCounter takes at most four hits a second, so they leave one at a time
  var next = function () {
    busy = 0
    if (!line.length || !window.goatcounter || !goatcounter.count) return
    try { goatcounter.count(line.shift()) } catch (_) {}
    busy = setTimeout(next, 400)
  }
  var tell = function (name, title) {
    if (told[name]) return
    told[name] = 1
    if (window.clarity) try { clarity('event', name) } catch (_) {} // so recordings can be filtered by what happened
    line.push({ path: name, title: title, event: true })
    if (!busy) busy = setTimeout(next, 400)
  }
  addEventListener('pagehide', function () { while (line.length) try { goatcounter.count(line.shift()) } catch (_) { return } })

  // Microsoft Clarity: heatmaps and recordings, without cookies, after the page has finished loading.
  // Left out for anyone who opted out on the privacy page or whose browser asks not to be tracked.
  var CLARITY = 'zyokpqc6zz', off = false
  try { off = localStorage.getItem('skipgc') === 't' } catch (_) {}
  if (!off && !navigator.globalPrivacyControl && self === top && /(^|\.)amanpahwaofficial\.in$/.test(location.hostname)) {
    window.clarity = window.clarity || function () { (clarity.q = clarity.q || []).push(arguments) }
    clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' })
    var load = function () { setTimeout(function () { var c = d.createElement('script'); c.async = true; c.src = 'https://www.clarity.ms/tag/' + CLARITY; d.head.appendChild(c) }, 1200) }
    if (d.readyState === 'complete') load(); else addEventListener('load', load)
  }

  // sections: counted after two seconds there, so gliding past one does not count
  var at = '', since = 0
  setInterval(function () {
    var a = root.classList.contains('film') && !d.hidden ? $('#nav [data-go].here') : null, n = a ? a.dataset.go : ''
    if (n !== at) { at = n; since = Date.now() } else if (n && Date.now() - since > 2000) tell('reached-' + n, 'Reached ' + a.textContent)
  }, 500)

  // time: only while the page is in view and was touched in the last minute
  var active = 0, last = Date.now(), steps = [[10, '10-seconds', '10 seconds'], [30, '30-seconds', '30 seconds'], [60, '1-minute', '1 minute'], [180, '3-minutes', '3 minutes'], [300, '5-minutes', '5 minutes'], [600, '10-minutes', '10 minutes']]
  ;['scroll', 'pointermove', 'pointerdown', 'keydown', 'wheel', 'touchmove'].forEach(function (n) { addEventListener(n, function () { last = Date.now() }, { capture: true, passive: true }) })
  setInterval(function () {
    if (d.hidden || Date.now() - last > 60000) return
    active++
    steps.forEach(function (t) { if (active >= t[0]) tell('stayed-' + t[1], 'Stayed ' + t[2]) })
  }, 1000)

  // the plain version, read to the bottom
  addEventListener('scroll', function () {
    if (!root.classList.contains('film') && scrollY > 200 && scrollY + innerHeight > root.scrollHeight - 200) tell('plain-version-finished', 'Read the plain version to the end')
  }, { passive: true })

  // how fast the page appeared, and anything that broke
  addEventListener('load', function () {
    setTimeout(function () {
      var f = performance.getEntriesByName && performance.getEntriesByName('first-contentful-paint')[0]
      if (!f) return
      var t = f.startTime, k = t < 1000 ? ['under-1s', 'under 1 second'] : t < 2500 ? ['1-to-2.5s', '1 to 2.5 seconds'] : t < 4000 ? ['2.5-to-4s', '2.5 to 4 seconds'] : ['over-4s', 'over 4 seconds']
      tell('speed-' + k[0], 'Page appeared in ' + k[1])
    }, 1500)
  })
  addEventListener('error', function (e) { if (e.message && (e.filename || '').indexOf(location.origin) === 0) tell('error-' + slug(e.message).slice(0, 60), 'Page error: ' + e.message.slice(0, 120)) })

  // cases read to the end
  var project = function (e) { var t = e.closest('.trk'); return t ? $('h2', t).textContent : '' }
  d.addEventListener('scroll', function (e) {
    var c = e.target
    if (c.classList && c.classList.contains('case') && c.closest('.trk.open') && c.scrollTop > 40 && c.scrollTop + c.clientHeight > c.scrollHeight - 60)
      tell('finished-' + slug(project(c)), 'Read ' + project(c) + ' to the end')
  }, { capture: true, passive: true })

  // the five things to play with
  var things = [['used-mic', 'Held the mic'], ['used-cable', 'Plugged in the cable'], ['used-light-switch', 'Flipped the light switch'], ['used-table', 'Folded the table'], ['used-key', 'Turned the key']]
  Array.prototype.forEach.call(d.querySelectorAll('.board'), function (b, k) {
    if (things[k] && window.MutationObserver) new MutationObserver(function () { if (b.classList.contains('done')) tell(things[k][0], things[k][1]) }).observe(b, { attributes: true, attributeFilter: ['class'] })
  })

  // everything that is pressed
  d.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('a,button')
    if (!b) return
    var h = b.href || '', r = $('#now h3'), t = r ? r.textContent : '', words = b.textContent.trim()
    if (b.dataset.open) tell('opened-' + slug(project(b)), 'Opened ' + project(b))
    else if (b.classList.contains('switch')) tell(things[2][0], things[2][1])
    else if (b.id === 'skip') tell('plain-version', 'Chose the plain version')
    else if (b.id === 'copy') tell('contact-copied-email', 'Copied the email address')
    else if (b.id === 'hear') tell('listened-' + slug(t), 'Went to hear ' + t)
    else if (b.id === 'play') setTimeout(function () { if (t && words === 'Take it out' && b.textContent.trim() !== words) tell('record-' + slug(t), 'Took out ' + t) }, 60)
    else if (b.id === 'snd' || b.id === 'pwr') setTimeout(function () { if (/on$/.test($('#snd').getAttribute('aria-label'))) tell('sound-on', 'Turned the sound on') }, 60)
    else if (b.id === 'rew') tell('rewound', 'Rewound the tape')
    else if (b.id === 'prev' || b.id === 'next') tell('flipped-records', 'Flipped through the crate')
    else if (/^mailto:/.test(h)) tell('contact-email', 'Clicked the email address')
    else if (/^https?:/.test(h) && b.hostname !== location.hostname) {
      if (project(b)) tell('more-' + slug(project(b)) + '-' + slug(words), words + ': ' + project(b))
      else tell('contact-' + slug(words), 'Went to ' + words)
    }
  }, true)
})()
