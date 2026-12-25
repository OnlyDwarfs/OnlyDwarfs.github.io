/* OnlyDwarfs client site behaviour. Plain JavaScript, no build step.
   Everything that talks to the CRM keeps the same address, actions and keys as before. */
(function () {
  'use strict';
  var API = 'https://script.google.com/macros/s/AKfycbwEo1SmfVmXy8WCopvrbmgh3Rmea-2jVTE4VRxfLoj58PuwW3nsaVEroIZuCNJzmC0Jdw/exec';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var slug = function (s) { return String(s || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); };
  var post = function (body) {
    // no-cors: the response can't be read, so a finished request counts as sent (same as the old form)
    return fetch(API, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(function () {});
  };

  /* ----- phone menu ----- */
  var hdr = $('.hdr'), burger = $('.burger');
  if (hdr && burger) {
    var setMenu = function (open) {
      hdr.classList.toggle('menu-open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    burger.addEventListener('click', function () { setMenu(!hdr.classList.contains('menu-open')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    $$('.mobile-menu a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  }

  /* ----- live roster (Talent sheet feed). Performers are never typed into the pages. ----- */
  var photoOf = function (name) { return window.odTalentPhoto ? window.odTalentPhoto(name) : null; };
  var loadTalent = function () {
    return fetch(API + '?action=getTalent').then(function (r) { return r.json(); }).then(function (d) {
      return (d && d.talent && d.talent.length) ? d.talent : null;
    }).catch(function () { return null; });
  };
  var gigsOf = function (t) { return t.gigs ? String(t.gigs).split(',').map(function (g) { return g.trim(); }).filter(Boolean) : []; };
  var card = function (t, lazy) {
    var photo = photoOf(t.name);
    var gigs = gigsOf(t).slice(0, 3).join(', ');
    return '<a class="pcard" href="intake.html#performer-' + slug(t.name) + '" data-gigs="' + esc(gigsOf(t).join('|')) + '">' +
      (photo ? '<div class="ph"><img src="' + esc(photo) + '" alt="' + esc(t.name) + '" width="600" height="750"' + (lazy ? ' loading="lazy" decoding="async"' : '') + '></div>'
             : '<div class="ph none" aria-hidden="true">' + esc(String(t.name || '?').charAt(0)) + '</div>') +
      '<div class="nm">' + esc(t.name) + '</div>' +
      (gigs ? '<div class="meta">' + esc(gigs) + '</div>' : '') +
      '<div class="req">Request this performer</div></a>';
  };

  // Homepage: hero deck and featured row start from the photo list already in the repo,
  // then switch to whoever is active in the Talent sheet once the feed answers.
  var deck = $('[data-deck]'), featured = $('[data-featured]');
  if (deck || featured) {
    loadTalent().then(function (list) {
      if (!list) return;
      var withPhoto = list.filter(function (t) { return photoOf(t.name); });
      if (deck && withPhoto.length >= 5) {
        deck.innerHTML = withPhoto.slice(0, 5).map(function (t) {
          return '<a href="intake.html#performer-' + slug(t.name) + '"><img src="' + esc(photoOf(t.name)) + '" alt="' + esc(t.name) + '" width="600" height="750"></a>';
        }).join('');
      }
      if (featured && withPhoto.length >= 4) {
        featured.innerHTML = withPhoto.slice(5, 13).concat(withPhoto.slice(0, 5)).slice(0, 8).map(function (t) { return card(t, true); }).join('');
      }
    });
  }

  // Roster page: everyone active, with filters built from their gig types.
  var roster = $('[data-roster]');
  if (roster) {
    var filters = $('[data-filters]'), count = $('[data-count]');
    var wire = function () {
      var tags = {};
      $$('.pcard', roster).forEach(function (c) { (c.getAttribute('data-gigs') || '').split('|').filter(Boolean).forEach(function (g) { tags[g] = 1; }); });
      var names = Object.keys(tags).sort();
      if (!filters || !names.length) return;
      filters.innerHTML = ['All'].concat(names).map(function (g, i) {
        return '<button type="button" class="chip" aria-pressed="' + (i === 0 ? 'true' : 'false') + '" data-g="' + esc(g) + '">' + esc(g) + '</button>';
      }).join('');
      filters.addEventListener('click', function (e) {
        var b = e.target.closest('.chip'); if (!b) return;
        $$('.chip', filters).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        var g = b.getAttribute('data-g');
        $$('.pcard', roster).forEach(function (c) {
          c.hidden = !(g === 'All' || (c.getAttribute('data-gigs') || '').split('|').indexOf(g) > -1);
        });
      });
    };
    loadTalent().then(function (list) {
      if (list) {
        // The public roster shows performers who have a photo card; the Talent sheet's other columns are free text.
        list = list.filter(function (t) { return photoOf(t.name); });
        if (!list.length) { wire(); return; }
        roster.innerHTML = list.map(function (t) { return card(t, true); }).join('');
        if (count) count.textContent = list.length + ' performers on the roster right now.';
      }
      wire();
    });
  }

  /* ----- booking form ----- */
  var bf = $('#booking-form');
  if (bf) {
    var steps = $$('.fstep', bf), bars = $$('.progress i', bf), countEl = $('.stepcount', bf), cur = 0;
    var val = function (n) { var el = bf.elements[n]; return el ? String(el.value || '').trim() : ''; };
    var show = function (i) {
      cur = i;
      steps.forEach(function (s, k) { s.hidden = k !== i; });
      bars.forEach(function (b, k) { b.classList.toggle('on', k <= i); });
      if (countEl) countEl.textContent = 'Step ' + (i + 1) + ' of ' + steps.length;
      var h = $('h2', steps[i]); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
      var top = bf.getBoundingClientRect().top + window.scrollY - 84;
      if (window.scrollY > top) window.scrollTo(0, top);
    };
    var check = function (step) {
      var ok = true, first = null;
      $$('[data-req]', step).forEach(function (f) {
        var name = f.getAttribute('data-req');
        var good = !!val(name);
        if (good && name === 'email') good = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val('email'));
        f.classList.toggle('bad', !good);
        if (!good) { ok = false; first = first || f; }
      });
      if (first) { var inp = $('input,select,textarea', first); if (inp) inp.focus(); }
      return ok;
    };
    bf.addEventListener('click', function (e) {
      var b = e.target.closest('[data-go]'); if (!b) return;
      if (b.getAttribute('data-go') === 'next') { if (check(steps[cur])) show(cur + 1); }
      else show(cur - 1);
    });
    bf.addEventListener('input', function (e) { var f = e.target.closest('.field.bad'); if (f) f.classList.remove('bad'); });

    // Links from the act tiles and performer cards arrive as intake.html#act-... or #performer-...
    var hash = decodeURIComponent((location.hash || '').slice(1));
    var performer = '';
    if (hash.indexOf('act-') === 0) {
      var want = hash.slice(4), hit = $$('input[name="act"]', bf).filter(function (r) { return slug(r.value) === want; })[0];
      if (hit) hit.checked = true;
      else if (bf.elements.actOther) bf.elements.actOther.value = want.replace(/-/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
      var map = { 'bachelor-party': 'Bachelor / Bachelorette', 'nightlife-or-club-appearance': 'Bar / Club Night', 'corporate-event': 'Corporate' };
      if (map[want]) { var ev = $$('input[name="eventType"]', bf).filter(function (r) { return r.value === map[want]; })[0]; if (ev) ev.checked = true; }
    } else if (hash.indexOf('performer-') === 0) {
      performer = hash.slice(10).replace(/-/g, ' ');
      var pf = bf.elements.performer; if (pf) pf.value = performer.replace(/\b\w/g, function (c) { return c.toUpperCase(); });
    }

    bf.addEventListener('submit', function (e) {
      e.preventDefault();
      // Enter (or Go on a phone keyboard) submits the form from any step: before the last step it means "next", never "send".
      if (cur < steps.length - 1) { if (check(steps[cur])) show(cur + 1); return; }
      // Nothing is sent until every step is complete, contact details included.
      for (var i = 0; i < steps.length; i++) { if (!check(steps[i])) { if (i !== cur) { show(i); check(steps[i]); } return; } }
      var btn = $('[type="submit"]', bf); btn.disabled = true; btn.textContent = 'Sending';
      // The new answers ride along inside "details" as labelled lines, so the CRM needs no change.
      var lines = [
        ['Act', val('act') || val('actOther')],
        ['Requested performer', val('performer')],
        ['Start', (function (t) { var m = /^(\d{1,2}):(\d{2})$/.exec(t); if (!m) return t; var h = +m[1]; return ((h % 12) || 12) + ':' + m[2] + (h < 12 ? ' AM' : ' PM'); })(val('startTime'))],
        ['Hours', val('hours')],
        ['Performers', val('performers')],
        ['Venue', val('venue')],
        ['Budget', val('budget')]
      ].filter(function (l) { return l[1]; }).map(function (l) { return l[0] + ': ' + l[1]; });
      var details = [val('details'), lines.join('\n')].filter(Boolean).join('\n\n');
      var body = {
        action: 'newLead',
        name: val('name'), email: val('email'), phone: val('phone'),
        eventType: val('eventType'), eventDate: val('eventDate'),
        location: val('location'), headcount: val('headcount'),
        details: details, source: 'website',
        smsConsent: bf.elements.smsConsent.checked ? 'Yes' : 'No'
      };
      post(body).then(function () {
        var done = $('#booking-done');
        $('[data-out="email"]', done).textContent = body.email;
        $('[data-out="event"]', done).textContent = [body.eventType, body.location].filter(Boolean).join(', ');
        $('[data-out="date"]', done).textContent = body.eventDate;
        bf.hidden = true; done.hidden = false;
        done.scrollIntoView({ block: 'start' });
        var h = $('h2', done); h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true });
      });
    });
    show(0);
    if (document.activeElement) document.activeElement.blur();
    window.scrollTo(0, 0);
  }

  /* ----- simple one-page forms: roster application and client portal ----- */
  var simple = function (form, build, doneSel, fill) {
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = null;
      $$('[data-req]', form).forEach(function (f) {
        var el = form.elements[f.getAttribute('data-req')], v = el ? String(el.value || '').trim() : '';
        var good = !!v && (el.type !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v));
        f.classList.toggle('bad', !good); if (!good) bad = bad || f;
      });
      if (bad) { var i = $('input,select,textarea', bad); if (i) i.focus(); return; }
      var btn = $('[type="submit"]', form); btn.disabled = true; btn.textContent = 'Sending';
      var body = build(form);
      post(body).then(function () {
        var done = $(doneSel); if (fill) fill(done, body);
        form.hidden = true; done.hidden = false; done.scrollIntoView({ block: 'start' });
      });
    });
    form.addEventListener('input', function (e) { var f = e.target.closest('.field.bad'); if (f) f.classList.remove('bad'); });
  };
  var v = function (f, n) { return String((f.elements[n] && f.elements[n].value) || '').trim(); };
  var checked = function (f, n) { return $$('input[name="' + n + '"]:checked', f).map(function (x) { return x.value; }).join(', '); };

  simple($('#talent-form'), function (f) {
    return { action: 'newTalent', name: v(f, 'name'), phone: v(f, 'phone'), email: v(f, 'email'), location: v(f, 'location'),
      performerType: v(f, 'performerType'), rate: v(f, 'rate'), gigs: checked(f, 'gigs'), social: v(f, 'social'), bio: v(f, 'bio') };
  }, '#talent-done', function (d, b) { $('[data-out="name"]', d).textContent = b.name; $('[data-out="email"]', d).textContent = b.email; $('[data-out="type"]', d).textContent = b.performerType; });

  simple($('#client-form'), function (f) {
    return { action: 'newClient', name: v(f, 'name'), email: v(f, 'email'), phone: v(f, 'phone'), company: v(f, 'company'),
      eventTypes: checked(f, 'eventTypes'), hearAbout: v(f, 'hearAbout'), notes: v(f, 'notes') };
  }, '#client-done', function (d, b) { $('[data-out="name"]', d).textContent = b.name; $('[data-out="email"]', d).textContent = b.email; });

  simple($('#lookup-form'), function (f) { return { action: 'lookupClient', email: v(f, 'email') }; },
    '#lookup-done', function (d, b) { $('[data-out="email"]', d).textContent = b.email; });

  // Client portal tabs
  var tabs = $$('[data-tab]');
  if (tabs.length) {
    var pick = function (name) {
      tabs.forEach(function (t) { t.setAttribute('aria-pressed', t.getAttribute('data-tab') === name ? 'true' : 'false'); });
      $$('[data-pane]').forEach(function (p) { p.hidden = p.getAttribute('data-pane') !== name; });
    };
    tabs.forEach(function (t) { t.addEventListener('click', function () { pick(t.getAttribute('data-tab')); }); });
    pick(location.hash === '#bookings' ? 'lookup' : 'create');
  }

  // Work clips: play the YouTube video in place
  Array.prototype.forEach.call(document.querySelectorAll('a[data-yt]'), function (a) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + a.getAttribute('data-yt') + '?autoplay=1&rel=0';
      f.title = (a.querySelector('img') || {}).alt || 'Video';
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      var box = document.createElement('div');
      box.className = 'clip-media';
      box.appendChild(f);
      a.parentNode.replaceChild(box, a);
    });
  });

  // Motion: entrance on load, reveal on scroll. Skipped when the visitor asks for reduced motion.
  (function () {
    var root = document.documentElement, hdr = $('.hdr');
    var onScroll = function () { if (hdr) hdr.classList.toggle('scrolled', window.scrollY > 12); };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
    if (!('IntersectionObserver' in window) || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    root.classList.add('mo');
    $$('.facts li').forEach(function (li, i) { li.style.setProperty('--i', i); });

    var dk = $('.deck');
    if (dk) {
      dk.classList.add('pre');
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        dk.classList.add('fanning'); dk.classList.remove('pre');
        setTimeout(function () { dk.classList.remove('fanning'); }, 1500);
      }); });
      var tick = false;
      window.addEventListener('scroll', function () {
        if (tick) return; tick = true;
        requestAnimationFrame(function () { tick = false; if (window.scrollY < 900) dk.style.setProperty('--py', (window.scrollY * -0.06).toFixed(1) + 'px'); });
      }, { passive: true });
    }

    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target; io.unobserve(el);
        el.classList.add('in');
        var wait = (parseFloat(el.style.getPropertyValue('--d')) || 0) + 1000;
        setTimeout(function () { el.classList.remove('rv', 'rv-h', 'rv-z', 'in'); el.style.removeProperty('--d'); }, wait);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    var vh = window.innerHeight;
    var arm = function (el, i, cls) {
      if (!el || el.classList.contains('rv')) return;
      if (el.getBoundingClientRect().top < vh * 0.92) return; // already on screen: leave it alone
      el.classList.add('rv'); if (cls) el.classList.add(cls);
      el.style.setProperty('--d', Math.min(i, 7) * 70 + 'ms');
      io.observe(el);
    };
    var kids = function (box, fn) { Array.prototype.forEach.call(box.children, fn); };
    var groups = ['.tiles', '.work', '.steps', '.pk-grid', '.quotes', '.rows', '.faq', '.ticks', '.acts-list', '.contacts'];
    $$('main section:not(.hero):not(.phero):not(.trust)').forEach(function (sec) {
      $$('.sec-head', sec).forEach(function (h) { kids(h, function (c, i) { arm(c, i, c.tagName === 'H2' ? 'rv-h' : ''); }); });
      groups.forEach(function (g) { $$(g, sec).forEach(function (box) { kids(box, function (c, i) { arm(c, i % 4, ''); }); }); });
      $$('.cards, .filters, .note, .prose', sec).forEach(function (c) { arm(c, 0, ''); });
      $$('.two-col, .divas-grid', sec).forEach(function (box) { kids(box, function (c, i) { if (!c.querySelector('.rv')) arm(c, i * 2, ''); }); });
      if (sec.classList.contains('cta-band')) { var w = $('.wrap', sec); if (w) kids(w, function (c, i) { if (!c.querySelector('.rv')) arm(c, i, c.tagName === 'H2' ? 'rv-z' : ''); }); }
    });
  })();
})();
