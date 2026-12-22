(function () {
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  var toggle = document.querySelector('.nav-toggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      document.body.classList.toggle('nav-open');
      var expanded = document.body.classList.contains('nav-open');
      toggle.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    });
  }

  var menuToggle = document.querySelector('.menu-toggle');
  if (menuToggle) {
    var header = menuToggle.closest('.site-header');
    var setMenu = function (open) {
      header.classList.toggle('menu-open', open);
      menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    header.classList.add('has-menu');
    menuToggle.addEventListener('click', function () { setMenu(!header.classList.contains('menu-open')); });
    document.addEventListener('click', function (e) {
      if (!menuToggle.contains(e.target)) setMenu(false); // also closes after picking a link
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  // On phones, the items in [data-collapse] lists show a heading and open on tap.
  if (window.matchMedia) {
    var phone = window.matchMedia('(max-width: 768px)');
    var headings = document.querySelectorAll('[data-collapse] h3');
    var setCollapsible = function () {
      headings.forEach(function (h) {
        var item = h.parentNode, btn = h.querySelector('button');
        if (phone.matches && !btn) {
          btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'collapse-toggle';
          btn.setAttribute('aria-expanded', 'false');
          while (h.firstChild) btn.appendChild(h.firstChild);
          h.appendChild(btn);
          item.classList.add('collapsible');
          btn.addEventListener('click', function () {
            var open = item.classList.toggle('is-open');
            btn.setAttribute('aria-expanded', open ? 'true' : 'false');
            window.dispatchEvent(new Event('resize')); // re-measure the step timeline
          });
        } else if (!phone.matches && btn) {
          while (btn.firstChild) h.appendChild(btn.firstChild);
          h.removeChild(btn);
          item.classList.remove('collapsible', 'is-open');
        }
      });
    };
    setCollapsible();
    if (phone.addEventListener) phone.addEventListener('change', setCollapsible);
  }

  document.querySelectorAll('[data-lang-dropdown]').forEach(function (dropdown) {
    var langToggle = dropdown.querySelector('[data-lang-toggle]');
    var menu = dropdown.querySelector('[data-lang-menu]');
    if (!langToggle || !menu) return;

    function closeMenu() {
      menu.hidden = true;
      langToggle.setAttribute('aria-expanded', 'false');
      dropdown.removeAttribute('data-open');
    }
    function openMenu() {
      menu.hidden = false;
      langToggle.setAttribute('aria-expanded', 'true');
      dropdown.setAttribute('data-open', 'true');
    }

    langToggle.addEventListener('click', function (e) {
      e.stopPropagation();
      if (menu.hidden) openMenu(); else closeMenu();
    });
    document.addEventListener('click', function (e) {
      if (!dropdown.contains(e.target)) closeMenu();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
  });

  document.querySelectorAll('.faq-item').forEach(function (item) {
    var btn = item.querySelector('.faq-question');
    var answer = item.querySelector('.faq-answer');
    if (!btn || !answer) return;
    btn.addEventListener('click', function () {
      var isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(function (other) {
        if (other !== item) {
          other.classList.remove('open');
          other.querySelector('.faq-answer').style.maxHeight = null;
          other.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
        }
      });
      if (isOpen) {
        item.classList.remove('open');
        answer.style.maxHeight = null;
        btn.setAttribute('aria-expanded', 'false');
      } else {
        item.classList.add('open');
        answer.style.maxHeight = answer.scrollHeight + 'px';
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  var stepList = document.querySelector('[data-step-scroll]');
  if (stepList) {
    var stepItems = Array.prototype.slice.call(stepList.querySelectorAll('li'));
    var stepTrack = document.createElement('div');
    stepTrack.className = 'step-track';
    var stepFill = document.createElement('div');
    stepFill.className = 'step-progress-fill';
    stepList.insertBefore(stepFill, stepList.firstChild);
    stepList.insertBefore(stepTrack, stepList.firstChild);

    var stepStart = 0, stepEnd = 0;

    var layoutSteps = function () {
      if (!stepItems.length) return;
      stepStart = stepItems[0].offsetTop + 20;
      stepEnd = stepItems[stepItems.length - 1].offsetTop + 20;
      stepTrack.style.top = stepStart + 'px';
      stepTrack.style.height = Math.max(0, stepEnd - stepStart) + 'px';
      stepFill.style.top = stepStart + 'px';
    };

    var updateSteps = function () {
      var triggerY = window.innerHeight * 0.55;
      var listTop = stepList.getBoundingClientRect().top;
      var totalTrack = stepEnd - stepStart;
      var progress = totalTrack > 0
        ? Math.max(0, Math.min(1, (triggerY - (listTop + stepStart)) / totalTrack))
        : 0;
      stepFill.style.height = (progress * totalTrack) + 'px';

      stepItems.forEach(function (li) {
        var circleY = listTop + li.offsetTop + 20;
        li.classList.toggle('is-active', circleY <= triggerY);
      });
    };

    var stepTicking = false;
    var onStepScroll = function () {
      if (!stepTicking) {
        window.requestAnimationFrame(function () { updateSteps(); stepTicking = false; });
        stepTicking = true;
      }
    };

    layoutSteps();
    updateSteps();
    window.addEventListener('scroll', onStepScroll, { passive: true });
    window.addEventListener('resize', function () { layoutSteps(); updateSteps(); });
  }

  document.querySelectorAll('[data-flip-card]').forEach(function (card) {
    function toggle() {
      var flipped = card.classList.toggle('flipped');
      card.setAttribute('aria-pressed', flipped ? 'true' : 'false');
    }
    card.addEventListener('click', toggle);
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
    });
  });

  document.querySelectorAll('[data-carousel]').forEach(function (carousel) {
    var track = carousel.querySelector('[data-track]');
    var dotsWrap = carousel.querySelector('[data-dots]');
    var prevBtn = carousel.querySelector('.carousel-prev');
    var nextBtn = carousel.querySelector('.carousel-next');
    if (!track) return;
    var slides = Array.prototype.slice.call(track.children);
    if (!slides.length) return;

    var dots = slides.map(function (slide, i) {
      var dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'carousel-dot';
      dot.setAttribute('aria-label', 'Go to slide ' + (i + 1));
      dot.addEventListener('click', function () {
        slide.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
      });
      if (dotsWrap) dotsWrap.appendChild(dot);
      return dot;
    });

    function activeIndex() {
      var pos = track.scrollLeft;
      var closest = 0, closestDist = Infinity;
      slides.forEach(function (slide, i) {
        var dist = Math.abs(slide.offsetLeft - pos);
        if (dist < closestDist) { closestDist = dist; closest = i; }
      });
      return closest;
    }

    function updateDots() {
      var idx = activeIndex();
      dots.forEach(function (dot, i) { dot.classList.toggle('active', i === idx); });
      if (prevBtn) prevBtn.disabled = idx === 0;
      if (nextBtn) nextBtn.disabled = idx === slides.length - 1;
    }

    track.addEventListener('scroll', function () {
      window.requestAnimationFrame(updateDots);
    }, { passive: true });

    if (prevBtn) prevBtn.addEventListener('click', function () {
      var idx = Math.max(0, activeIndex() - 1);
      slides[idx].scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
    });
    if (nextBtn) nextBtn.addEventListener('click', function () {
      var idx = Math.min(slides.length - 1, activeIndex() + 1);
      slides[idx].scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
    });

    updateDots();
  });

  var WHATSAPP_NUMBER = '919220660898';

  // Apps Script Web App URL from Deploy > New deployment > Web app (ends in /exec).
  var CALLBACK_ENDPOINT = 'https://script.google.com/macros/s/AKfycbwzt7HNHIlyP-0jrplvNWqvzKi1XDRfKaa-REyYufUMeM9-J51bTfaYDuewc1r7LpFs4g/exec';
  // Must match the FORM_SECRET script property in Apps Script. Not a real secret
  // (visible in this public file) — just a filter against casual/automated abuse.
  var CALLBACK_FORM_SECRET = '-PC8NWZCdBjVhV64VFvaE3TdR1k7-fj7';
  var CALLBACK_LANGUAGE_MAP = { en: 'English', hi: 'Hindi', mr: 'Marathi' };

  document.querySelectorAll('[data-callback-form]').forEach(function (form) {
    var errorEl = form.querySelector('.callback-form-error');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nameInput = form.querySelector('input[name="name"]');
      var phoneInput = form.querySelector('input[name="phone"]');
      var name = nameInput.value.trim();
      var phone = phoneInput.value.trim();
      var digits = phone.replace(/\D/g, '');

      if (!name || digits.length < 10) {
        if (errorEl) errorEl.classList.remove('hidden');
        return;
      }
      if (errorEl) errorEl.classList.add('hidden');
      trackContact('callback_form');

      // Best-effort: log the lead to the Sheet and trigger the automated WhatsApp
      // template message. Uses mode: 'no-cors' with a plain-text body so the
      // browser skips a CORS preflight; failures here never block the flow below.
      try {
        fetch(CALLBACK_ENDPOINT, {
          method: 'POST',
          mode: 'no-cors',
          body: JSON.stringify({
            name: name,
            phone: phone,
            language: CALLBACK_LANGUAGE_MAP[document.documentElement.lang] || 'English',
            secret: CALLBACK_FORM_SECRET
          })
        }).catch(function () {});
      } catch (err) {
        // ignore — the wa.me fallback below still works
      }

      var text = encodeURIComponent(
        'Hi OBO Health, my name is ' + name + ' and my phone number is ' + phone + '. Please call me back to schedule a consultation.'
      );
      window.open('https://wa.me/' + WHATSAPP_NUMBER + '?text=' + text, '_blank', 'noopener');
      form.reset();
    });
  });

  // Analytics: tell GTM and Meta when someone reaches out. Only the contact method is
  // sent — never the visitor's name, phone number or any health information.
  //
  // Meta standard events (the Meta Pixel itself is loaded by GTM):
  //   WhatsApp / phone click → Contact
  //   Callback form submit   → Lead
  //   Map / directions click → FindLocation
  // Each event gets an event_id (also pushed to the dataLayer) so a server-side
  // Conversions API tag can send the same event and Meta will de-duplicate it.
  var META_EVENT_FOR = {
    whatsapp: 'Contact',
    phone: 'Contact',
    callback_form: 'Lead',
    map: 'FindLocation'
  };

  function newEventId() {
    return Date.now().toString(36) + '.' + Math.random().toString(36).slice(2, 10);
  }

  function trackMeta(eventName, params, eventId) {
    // fbq may not be loaded yet (GTM loads it async) or may be blocked; never break the click.
    try {
      if (typeof window.fbq === 'function') {
        window.fbq('track', eventName, params, { eventID: eventId });
      }
    } catch (err) {}
  }

  function trackContact(method) {
    var eventId = newEventId();
    var metaEvent = META_EVENT_FOR[method];
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: 'contact_click',
      contact_method: method,
      meta_event_name: metaEvent,
      event_id: eventId
    });
    if (metaEvent) trackMeta(metaEvent, { contact_method: method }, eventId);
  }

  document.addEventListener('click', function (e) {
    var link = e.target.closest && e.target.closest('a[href]');
    if (!link) return;
    var href = link.getAttribute('href');
    if (href.indexOf('tel:') === 0) trackContact('phone');
    else if (href.indexOf('https://wa.me/') === 0) trackContact('whatsapp');
    else if (href.indexOf('https://www.google.com/maps') === 0) trackContact('map');
  });

  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.15 });
    document.querySelectorAll('.icon-grid-band .icon-grid').forEach(function (grid) {
      grid.classList.add('reveal');
      revealObserver.observe(grid);
    });
  }

  var menuLinks = document.querySelectorAll('.quick-menu a[href^="#"]');
  if (menuLinks.length) {
    var markSection = function () {
      var current = null;
      menuLinks.forEach(function (a) {
        var section = document.querySelector(a.getAttribute('href'));
        if (section && section.getBoundingClientRect().top <= 200) current = a;
      });
      menuLinks.forEach(function (a) { a.classList.toggle('active', a === current); });
    };
    window.addEventListener('scroll', markSection, { passive: true });
    markSection();
  }
})();
