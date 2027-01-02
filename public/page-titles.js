/*
 * Page titles for every route, set the moment the address changes.
 *
 * Loaded as a plain blocking script in index.html, before Google Tag Manager,
 * so Google Analytics always reads the new page's title (its page views fire
 * on browser-history changes, before React has rendered the new page).
 */
(function () {
  var SITE = 'UPSCAtlas'

  var EXACT = {
    '/': 'UPSCAtlas · Free UPSC Prelims preparation',
    '/prelims': 'Prelims',
    '/prelims/syllabus': 'Prelims Syllabus',
    '/prelims/planner': 'Syllabus Tracker',
    '/prelims/tricks': 'Prelims Tricks',
    '/prelims/analysis': 'Prelims PYQ Analysis 2011–2026',
    '/prelims/csat': 'CSAT Guide: Trends and Methods',
    '/prelims/csat/check': 'CSAT Check: How Good Are You at Maths, Reasoning and Comprehension',
    '/prelims/csat/facts': 'CSAT Facts and Formulas to Know by Heart',
    '/prelims/pyq': 'Prelims PYQs',
    '/prelims/pyq/questions': 'Prelims PYQs · Questions',
    '/prelims/pyq/test': 'Prelims PYQ Test',
    '/account': 'Account & Progress',
    '/groups': 'Study Groups',
    '/about': 'About',
    '/privacy': 'Privacy',
    '/support': 'Support UPSCAtlas',
    '/mains': 'Mains PYQs 2011–2026',
    '/essentials': 'Essentials',
    '/prelims/daily': 'Daily 10: Ten UPSC Prelims Questions a Day',
    '/prelims/revise': 'Revise Today: Your Mistakes Come Back Until You Know Them',
    '/prelims/practice': 'Practice',
    '/prelims/open-mocks': 'Open Mocks for UPSC Prelims Across India',
    '/prelims/practice/polity': 'Polity Recall',
    '/prelims/practice/which-box': 'Which box? Economy Game',
    '/essentials/maps': 'Atlas',
    '/essentials/maps/learn': 'Learn the Map for UPSC, Part by Part',
    '/essentials/maps/india/3d': '3D Terrain Map of India for UPSC',
    '/essentials/timeline': 'History Timeline · Ancient & Medieval',
    '/essentials/environment': 'Environment & Climate Conventions',
    '/essentials/modern-history': 'Modern India Timeline',
    '/essentials/defence': 'Defence Technology for UPSC Prelims',
    '/essentials/economy': 'Economy Cause and Effect for UPSC Prelims',
    '/essentials/museum': 'Art & Culture Museum in 3D for UPSC',
    '/essentials/polity': 'Polity: How It Works, for UPSC Prelims',
    '/geography': 'Geography in 3D for UPSC Prelims',
    '/geography/earth-and-sun': 'Earth, Sun and Seasons in 3D for UPSC',
    '/geography/inside-the-earth': 'Interior of the Earth in 3D for UPSC',
    '/geography/minerals': 'Minerals, Crystals and Ores in 3D for UPSC',
    '/geography/igneous': 'Igneous Rocks in 3D for UPSC',
    '/geography/sedimentary': 'Sedimentary Rocks in 3D for UPSC',
    '/geography/metamorphic': 'Metamorphic Rocks in 3D for UPSC',
    '/geography/rock-cycle': 'The Rock Cycle in 3D for UPSC',
    '/geography/plates': 'Plate Tectonics and Mountains in 3D for UPSC',
    '/geography/volcano': 'How a Volcano Works, in 3D, for UPSC',
    '/geography/volcano-types': 'Types of Volcanoes in 3D for UPSC',
    '/geography/magma-bodies': 'Batholith, Dyke, Sill, Laccolith in 3D for UPSC',
    '/geography/latitude-longitude': 'Latitude, Longitude and Time in 3D for UPSC',
    '/essentials/species': 'Species Atlas for UPSC: Photos, IUCN, WPA, CITES',
    '/essentials/look-alikes': 'Look-alikes: Confusing Terms for UPSC Prelims',
  }

  function words(slug) {
    return decodeURIComponent(slug).replace(/[-_]+/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase() })
  }

  function titleFor(path) {
    var p = path.replace(/\/+$/, '') || '/'
    if (EXACT[p]) return p === '/' ? EXACT[p] : EXACT[p] + ' · ' + SITE
    var m
    // one GS question / one year's GS paper (src/pyqLinks.js has the same wording)
    if ((m = p.match(/^\/prelims\/pyq\/csat\/(\d{4})\/q(\d{1,3})$/))) return 'UPSC Prelims ' + m[1] + ' CSAT Q' + Number(m[2]) + ' · ' + SITE
    if ((m = p.match(/^\/prelims\/pyq\/csat\/(\d{4})$/))) return 'UPSC Prelims ' + m[1] + ' CSAT Question Paper (GS Paper II) with Answers · ' + SITE
    if ((m = p.match(/^\/prelims\/pyq\/(\d{4})\/q(\d{1,3})$/))) return 'UPSC Prelims ' + m[1] + ' Q' + Number(m[2]) + ' · ' + SITE
    if ((m = p.match(/^\/prelims\/pyq\/(\d{4})\/id-[0-9a-f]{16}$/))) return 'UPSC Prelims ' + m[1] + ' General Studies question · ' + SITE
    if ((m = p.match(/^\/prelims\/pyq\/(\d{4})$/))) return 'UPSC Prelims ' + m[1] + (Number(m[1]) < 2011 ? ' General Studies Question Paper' : ' Question Paper (GS Paper I)') + ' with Answers · ' + SITE
    if ((m = p.match(/^\/prelims\/csat\/learn\/([^/]+)$/))) return 'CSAT Lesson · ' + words(m[1]) + ' · ' + SITE
    if ((m = p.match(/^\/essentials\/maps\/([^/]+)\/practice$/))) return words(m[1]) + ' Map Practice · ' + SITE
    if ((m = p.match(/^\/essentials\/maps\/([^/]+)$/))) return words(m[1]) + ' Atlas · ' + SITE
    if ((m = p.match(/^\/prelims\/active-recall(?:\/([^/]+))?/))) return 'Active Recall' + (m[1] ? ' · ' + words(m[1]) : '') + ' · ' + SITE
    if (/^\/notes(\/|$)/.test(p)) return 'Notes · ' + SITE
    if (/^\/groups\/join\//.test(p)) return 'Study Group Invite · ' + SITE
    if (/^\/groups\//.test(p)) return 'Study Group · ' + SITE
    return SITE
  }

  function apply(url) {
    try {
      var path = new URL(url == null ? location.href : url, location.href).pathname
      var t = titleFor(path)
      // a question page's own HTML carries a fuller title ("UPSC Prelims 2024 Q49: Polity, Bills · UPSCAtlas"): keep it
      var qm = path.match(/^\/prelims\/pyq\/(csat\/)?(\d{4})\/q(\d{1,3})\/?$/)
      if (qm && document.title.indexOf('UPSC Prelims ' + qm[2] + (qm[1] ? ' CSAT' : '') + ' Q' + Number(qm[3]) + ':') === 0) { seo(path); return }
      var im = path.match(/^\/prelims\/pyq\/(\d{4})\/id-[0-9a-f]{16}\/?$/)
      if (im && document.title.indexOf('UPSC Prelims ' + im[1] + ':') === 0) { seo(path); return }
      // keep a running test timer's "⏱ 12:34 · " prefix
      var timer = (document.title.match(/^⏱ \S+ · /) || [''])[0]
      document.title = timer + t
      seo(path)
    } catch (e) {}
  }

  // Canonical link (one per page) and noindex for personal pages.
  function seo(path) {
    var p = path.replace(/\/+$/, '') || '/'
    var head = document.head
    if (!head || !head.querySelector) return
    var priv = /^\/(account|notes|groups)(\/|$)/.test(p)
    var link = head.querySelector('link[rel="canonical"]')
    if (priv) { if (link) link.remove() }
    else {
      if (!link) { link = document.createElement('link'); link.rel = 'canonical'; head.appendChild(link) }
      link.href = 'https://upscatlas.in' + p
    }
    var robots = head.querySelector('meta[name="robots"]')
    if (priv && !robots) { robots = document.createElement('meta'); robots.name = 'robots'; robots.content = 'noindex'; head.appendChild(robots) }
    if (!priv && robots) robots.remove()
  }

  ;['pushState', 'replaceState'].forEach(function (name) {
    var orig = history[name]
    history[name] = function (state, unused, url) {
      if (url != null) apply(url)
      return orig.apply(this, arguments)
    }
  })
  window.addEventListener('popstate', function () { apply() })
  window.__pageTitleFor = titleFor
  apply()
})()
