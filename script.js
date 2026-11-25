const SITE_PHONE_URI = '+16395979351';

function getPageKey() {
  const normalizedPath = window.location.pathname.replace(/\/+$/, '') || '/';
  if (normalizedPath === '/' || normalizedPath === '/index.html') {
    return 'home';
  }

  const pathSegments = normalizedPath.split('/').filter(Boolean);
  const lastSegment = pathSegments[pathSegments.length - 1];
  const base = lastSegment?.toLowerCase() === 'index.html'
    ? pathSegments[pathSegments.length - 2]
    : lastSegment;
  return (base || 'home').toLowerCase().replace(/\.html$/, '');
}

function getPrimaryCtaHref() {
  if (document.getElementById('quote')) return '#quote';
  return getPageKey() === 'home' ? '#services' : '/#services';
}

function emitAnalyticsEvent(eventName, params = {}) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: eventName, ...params });

  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, params);
  }

  // Every successful form submission also fires GA4's recommended lead event,
  // so one key event can be marked in GA4 and imported into Google Ads.
  if (/_submit$/.test(eventName)) {
    const leadParams = { form_name: eventName, ...params };
    window.dataLayer.push({ event: 'generate_lead', ...leadParams });
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'generate_lead', leadParams);
    }
  }
}

function setFooterYear() {
  const yearSpan = document.getElementById('year');
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }
}

function setupSmoothScrolling() {
  const anchorLinks = document.querySelectorAll('a[href^="#"]');
  anchorLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      const targetId = link.getAttribute('href')?.replace('#', '');
      if (!targetId) return;

      const targetElement = document.getElementById(targetId);
      if (targetElement) {
        event.preventDefault();
        targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

function setupRevealOnScroll() {
  const revealElements = document.querySelectorAll(
    [
      '.site-header',
      '.hero-eyebrow',
      '.hero h1',
      '.hero h2',
      '.hero p',
      '.hero-bullets li',
      '.hero-service-tags span',
      '.hero-actions',
      '.hero-media',
      '.hero-media-shell',
      '.hero-floating-card',
      '.hero-stat-card',
      '.section-heading-row',
      '.section h2',
      '.section-lead',
      '.section-mini-link',
      '.card',
      '.service-card',
      '.service-intro-card',
      '.feature',
      '.package-card',
      '.assessment-step',
      '.quote-block',
      '.quote-form',
      '.quote-reassurance-item',
      '.service-area-card',
      '.faq-item',
      '.reviews-shell',
      '.featured-resource-card',
      '.resource-group',
      '.resource-tab',
      '.learning-choice-card',
      '.learning-showcase-card',
      '.gallery-hint',
      '.gallery-grid img',
      '.split-grid > *',
      '.related-service-card',
      '.thank-you-service-links .card'
    ].join(', ')
  );
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!('IntersectionObserver' in window)) {
    revealElements.forEach((element) => element.classList.add('is-visible'));
    return;
  }

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -6% 0px' }
  );

  revealElements.forEach((element, index) => {
    element.classList.add('will-reveal');

    if (element.matches('.hero-media, .hero-media-shell, .hero-floating-card, .split-grid > *:nth-child(even)')) {
      element.classList.add('reveal-right');
    } else if (element.matches('.hero h1, .hero h2, .hero p, .quote-block, .split-grid > *:nth-child(odd)')) {
      element.classList.add('reveal-left');
    } else if (element.matches('.hero-service-tags span, .hero-bullets li, .resource-tab, .section-mini-link')) {
      element.classList.add('reveal-soft');
    }

    if (!reducedMotion) {
      element.style.setProperty('--reveal-delay', `${Math.min(index % 8, 7) * 45}ms`);
    }

    revealObserver.observe(element);
  });
}

function setupBackToTop() {
  const backToTop = document.querySelector('.back-to-top');
  if (!backToTop) return;

  const toggleBackToTop = () => {
    const show = window.scrollY > 380;
    backToTop.classList.toggle('is-active', show);
  };

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    emitAnalyticsEvent('back_to_top_click', { page: getPageKey() });
  });

  document.addEventListener('scroll', toggleBackToTop, { passive: true });
  toggleBackToTop();
}

function setupHideHeaderOnScroll() {
  const siteHeader = document.querySelector('.site-header');
  if (!siteHeader) return;

  let lastScrollY = window.scrollY;
  let lastHideY = window.scrollY;
  let ticking = false;

  const updateHeaderVisibility = () => {
    const currentY = window.scrollY;
    const delta = currentY - lastScrollY;
    const isNearTop = currentY < 80;
    const headerIsHidden = siteHeader.classList.contains('is-hidden');
    const navIsOpen = siteHeader.classList.contains('nav-open');

    if (navIsOpen) {
      siteHeader.classList.remove('is-hidden');
      lastScrollY = currentY;
      lastHideY = currentY;
      ticking = false;
      return;
    }

    if (isNearTop) {
      siteHeader.classList.remove('is-hidden');
    } else if (!headerIsHidden && delta > 6 && currentY > 120) {
      siteHeader.classList.add('is-hidden');
      lastHideY = currentY;
    } else if (headerIsHidden && (delta < -18 || lastHideY - currentY > 28)) {
      siteHeader.classList.remove('is-hidden');
    }

    lastScrollY = currentY;
    ticking = false;
  };

  document.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        window.requestAnimationFrame(updateHeaderVisibility);
        ticking = true;
      }
    },
    { passive: true }
  );
}

function setupMobileNav() {
  const siteHeader = document.querySelector('.site-header');
  const headerContent = document.querySelector('.header-content');
  const nav = document.querySelector('.main-nav');
  if (!siteHeader || !headerContent || !nav || headerContent.querySelector('.nav-toggle')) return;

  nav.id = nav.id || 'primary-nav';

  const toggleButton = document.createElement('button');
  toggleButton.type = 'button';
  toggleButton.className = 'nav-toggle';
  toggleButton.setAttribute('aria-expanded', 'false');
  toggleButton.setAttribute('aria-controls', nav.id);
  toggleButton.setAttribute('aria-label', 'Toggle navigation menu');
  toggleButton.innerHTML = '<span></span><span></span><span></span>';

  headerContent.insertBefore(toggleButton, nav);

  const closeNav = () => {
    nav.classList.remove('is-open');
    siteHeader.classList.remove('nav-open');
    toggleButton.setAttribute('aria-expanded', 'false');
  };

  toggleButton.addEventListener('click', () => {
    const willOpen = !nav.classList.contains('is-open');
    nav.classList.toggle('is-open', willOpen);
    siteHeader.classList.toggle('nav-open', willOpen);
    toggleButton.setAttribute('aria-expanded', String(willOpen));
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeNav);
  });

  document.addEventListener('click', (event) => {
    if (!siteHeader.classList.contains('nav-open')) return;
    if (!siteHeader.contains(event.target)) {
      closeNav();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 960) {
      closeNav();
    }
  });
}

function setupPageLandmarks() {
  const header = document.querySelector('.site-header');
  const footer = document.querySelector('.footer');
  if (!header || !footer) return;

  let main = document.querySelector('main');
  if (!main) {
    main = document.createElement('main');
    main.id = 'main-content';
    footer.parentNode.insertBefore(main, footer);

    let current = header.nextSibling;
    while (current && current !== main) {
      const next = current.nextSibling;
      main.appendChild(current);
      current = next;
    }
  } else if (!main.id) {
    main.id = 'main-content';
  }

  if (!document.querySelector('.skip-link')) {
    const skipLink = document.createElement('a');
    skipLink.className = 'skip-link';
    skipLink.href = '#main-content';
    skipLink.textContent = 'Skip to main content';
    document.body.insertBefore(skipLink, document.body.firstChild);
  }
}

function setupConsistentNavigation() {
  const nav = document.querySelector('.main-nav');
  if (!nav) return;

  const links = [
    ['Services', '/#services'],
    ['Lawn', '/lawn-care'],
    ['Snow', '/snow'],
    ['Landscaping', '/landscaping'],
    ['Gallery', '/gallery'],
    ['Contact', '/about-us#contact-page']
  ];
  const currentPath = window.location.pathname.replace(/\/+$/, '') || '/';

  nav.replaceChildren(...links.map(([label, href]) => {
    const link = document.createElement('a');
    link.href = href;
    link.textContent = label;
    const linkPath = href.startsWith('/') ? href.split('#')[0].replace(/\/+$/, '') || '/' : '';
    if (linkPath && linkPath !== '/' && linkPath === currentPath) {
      link.setAttribute('aria-current', 'page');
    }
    return link;
  }));
}

function setupBreadcrumbs() {
  const main = document.getElementById('main-content');
  const canonical = document.querySelector('link[rel="canonical"]')?.href;
  const heading = document.querySelector('h1')?.textContent?.trim();
  const isHome = getPageKey() === 'home';
  const isNoIndex = document.querySelector('meta[name="robots"][content*="noindex"]');
  if (!main || !canonical || !heading || isHome || isNoIndex) return;

  if (!document.querySelector('.breadcrumbs')) {
    const breadcrumbNav = document.createElement('nav');
    breadcrumbNav.className = 'breadcrumbs';
    breadcrumbNav.setAttribute('aria-label', 'Breadcrumb');
    breadcrumbNav.innerHTML = `
      <div class="container">
        <ol>
          <li><a href="/">Home</a></li>
          <li aria-current="page">${heading}</li>
        </ol>
      </div>
    `;
    main.insertBefore(breadcrumbNav, main.firstChild);
  }

  const hasBreadcrumbSchema = Array.from(document.querySelectorAll('script[type="application/ld+json"]'))
    .some((script) => script.textContent.includes('BreadcrumbList'));
  if (!hasBreadcrumbSchema) {
    const schema = document.createElement('script');
    schema.type = 'application/ld+json';
    schema.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://greenwolf.work/' },
        { '@type': 'ListItem', position: 2, name: heading, item: canonical }
      ]
    });
    document.head.appendChild(schema);
  }
}

function setupMobileCtaBar() {
  if (document.querySelector('.mobile-cta-bar')) return;

  const hasQuoteSection = Boolean(document.getElementById('quote'));
  const primaryHref = getPrimaryCtaHref();
  const primaryLabel = hasQuoteSection ? 'Get Quote' : 'Services';
  const primaryTrack = hasQuoteSection ? 'quote_click' : 'services_click';

  const bar = document.createElement('div');
  bar.className = 'mobile-cta-bar';
  bar.setAttribute('role', 'navigation');
  bar.setAttribute('aria-label', 'Quick actions');
  bar.innerHTML = `
    <a class="mobile-cta-btn" href="tel:${SITE_PHONE_URI}" data-track="call_click"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>Call</a>
    <a class="mobile-cta-btn" href="sms:${SITE_PHONE_URI}" data-track="text_click"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>Text</a>
    <a class="mobile-cta-btn mobile-cta-btn--primary" href="${primaryHref}" data-track="${primaryTrack}">${primaryLabel}</a>
  `;

  document.body.appendChild(bar);
  document.body.classList.add('has-mobile-cta');
}

function setupTracking() {
  document.addEventListener('click', (event) => {
    const target = event.target.closest('a, button');
    if (!target) return;

    const href = target.getAttribute('href') || '';
    const label = (target.textContent || '').trim().slice(0, 80);

    if (target.dataset.track) {
      emitAnalyticsEvent(target.dataset.track, { page: getPageKey(), label });
      return;
    }

    if (href.startsWith('tel:')) {
      emitAnalyticsEvent('call_click', { page: getPageKey(), label });
    } else if (href.startsWith('sms:')) {
      emitAnalyticsEvent('text_click', { page: getPageKey(), label });
    } else if (href.includes('#quote')) {
      emitAnalyticsEvent('quote_click', { page: getPageKey(), label });
    } else if (href.includes('#services')) {
      emitAnalyticsEvent('services_click', { page: getPageKey(), label });
    }
  });

  const quoteSection = document.getElementById('quote');
  if (quoteSection) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            emitAnalyticsEvent('quote_section_view', { page: getPageKey() });
            observer.disconnect();
          }
        });
      },
      { threshold: 0.4 }
    );

    observer.observe(quoteSection);
  }
}

function parseQuoteResultMessage(data) {
  if (!data) return null;

  let payload = data;
  if (typeof payload === 'string') {
    try {
      payload = JSON.parse(payload);
    } catch (error) {
      return null;
    }
  }

  if (!payload || payload.type !== 'greenwolf_quote_result') {
    return null;
  }

  return payload;
}

function isTrustedQuoteOrigin(origin) {
  try {
    const hostname = new URL(origin).hostname;
    return hostname === 'script.google.com' || hostname === 'script.googleusercontent.com';
  } catch (error) {
    return false;
  }
}

// Classic form POST into the form's hidden iframe. Used when fetch() is blocked
// (some in-app browsers, privacy extensions and strict networks block it).
function submitViaIframe(form, endpoint) {
  return new Promise((resolve, reject) => {
    const frame = form.parentElement?.querySelector('iframe.form-submit-frame[name]')
      || document.querySelector('iframe.form-submit-frame[name]');
    if (!frame) {
      reject(new Error('No submit frame'));
      return;
    }

    const timer = window.setTimeout(() => reject(new Error('Iframe submit timed out')), 30000);
    frame.addEventListener('load', () => {
      window.clearTimeout(timer);
      resolve();
    }, { once: true });

    form.action = endpoint;
    form.method = 'post';
    form.target = frame.name;
    HTMLFormElement.prototype.submit.call(form);
  });
}

async function submitFormRequest(form, endpoint) {
  const body = new URLSearchParams(new FormData(form));
  try {
    await window.fetch(endpoint, {
      method: 'POST',
      mode: 'no-cors',
      body
    });
  } catch (error) {
    await submitViaIframe(form, endpoint);
  }
}

function getContactRequirementFields(form) {
  return (form?.dataset.contactRequired || '')
    .split(',')
    .map((name) => name.trim())
    .filter(Boolean);
}

function hasRequiredContactMethod(form, fieldNames) {
  if (!fieldNames.length) return true;

  return fieldNames.some((fieldName) => {
    const field = form.querySelector(`[name="${fieldName}"]`);
    return typeof field?.value === 'string' && field.value.trim() !== '';
  });
}

function splitFullName(fullName) {
  const normalized = fullName.trim().replace(/\s+/g, ' ');
  if (!normalized) return { firstName: '', lastName: '' };

  const parts = normalized.split(' ');
  return {
    firstName: parts[0] || '',
    lastName: parts.slice(1).join(' ')
  };
}

function setupHomeAssessmentForm() {
  const form = document.getElementById('home-assessment-form');
  if (!form) return;

  const status = form.querySelector('[data-form-status]');
  const submitButton = form.querySelector('button[type="submit"]');
  const endpoint = form.dataset.formEndpoint || '';
  const formKey = form.dataset.formKey || 'home-assessment';
  const iframeTarget = 'home-assessment-submit-frame';
  const serviceInterestInput = form.querySelector('[name="serviceInterest"]');
  let awaitingResult = false;
  let resultTimer = null;

  const setStatus = (message, state = '') => {
    if (!status) return;
    status.textContent = message;
    status.className = `form-status${state ? ` is-${state}` : ''}`;
  };

  const resetSubmissionState = () => {
    awaitingResult = false;
    if (resultTimer) {
      window.clearTimeout(resultTimer);
      resultTimer = null;
    }
    form.classList.remove('is-submitting');
    submitButton.disabled = false;
  };

  const handleResultMessage = (success, message) => {
    resetSubmissionState();

    if (success) {
      setStatus(message || 'Your quote request was sent. Green Wolf will follow up shortly.', 'success');
      emitAnalyticsEvent('home_assessment_submit', {
        page: getPageKey(),
        form_key: form.dataset.formKey || 'unknown',
        service_interest: form.querySelector('[name="serviceInterest"]')?.value || 'unknown'
      });
      window.setTimeout(() => {
        window.location.href = '/thank-you';
      }, 250);
      return;
    }

    setStatus(message || 'The form could not be confirmed. Please try again or call/text us.', 'error');
  };

  const collectExtraMessageLines = () =>
    Array.from(form.querySelectorAll('[data-message-label]'))
      .map((field) => {
        const label = field.dataset.messageLabel || '';
        const value = typeof field.value === 'string' ? field.value.trim() : '';
        if (!label || !value) return '';
        return `${label}: ${value}`;
      })
      .filter(Boolean);

  const contactRequirementFields = getContactRequirementFields(form);

  window.addEventListener('message', (event) => {
    if (!awaitingResult || !isTrustedQuoteOrigin(event.origin)) return;

    const payload = parseQuoteResultMessage(event.data);
    if (!payload || payload.formKey !== formKey) return;

    handleResultMessage(Boolean(payload.success), payload.message || payload.error);
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    if (!form.reportValidity()) {
      setStatus('Please fill out all required fields before sending.', 'error');
      return;
    }

    if (contactRequirementFields.length) {
      if (!hasRequiredContactMethod(form, contactRequirementFields)) {
        const contactMessage = contactRequirementFields.length > 1
          ? 'Please provide at least a phone number or an email address so Green Wolf can follow up.'
          : 'Please provide a phone number so Green Wolf can follow up.';
        setStatus(contactMessage, 'error');
        const firstContactField = form.querySelector(`[name="${contactRequirementFields[0]}"]`);
        firstContactField?.focus();
        return;
      }
    }

    const payload = new URLSearchParams(new FormData(form));
    const honeypot = payload.get('company');
    if (honeypot) return;

    if (!endpoint || endpoint.includes('REPLACE_WITH_YOUR_DEPLOYMENT_ID')) {
      setStatus('This homepage form is not connected yet. Add your Google Apps Script web app URL first.', 'error');
      return;
    }

    const nameInput = form.querySelector('[name="name"]');
    const phoneInput = form.querySelector('[name="phone"]');
    const emailInput = form.querySelector('[name="email"]');
    const addressInput = form.querySelector('[name="address"]');
    const notesInput = form.querySelector('[name="notes"]');
    const serviceInput = form.querySelector('[name="service"]');
    const messageInput = form.querySelector('[name="message"]');
    const aliasFullName = form.querySelector('[name="fullName"]');
    const aliasFirstName = form.querySelector('[name="firstName"]');
    const aliasLastName = form.querySelector('[name="lastName"]');
    const aliasPhone = form.querySelector('[name="phoneNumber"]');
    const aliasEmail = form.querySelector('[name="emailAddress"]');
    const aliasAddress = form.querySelector('[name="streetAddress"]');
    const pageInput = form.querySelector('[name="page"]');
    const nameParts = splitFullName(nameInput?.value || '');
    const selectedService = serviceInterestInput?.value || '';
    const extraMessageLines = collectExtraMessageLines();
    const requestType = form.dataset.requestType || 'Website quote';
    const compiledMessageParts = [
      `Request type: ${requestType}`,
      selectedService ? `Service interest: ${selectedService}` : '',
      addressInput?.value ? `Property address: ${addressInput.value.trim()}` : '',
      ...extraMessageLines,
      notesInput?.value ? `Customer notes: ${notesInput.value.trim()}` : ''
    ].filter(Boolean);

    if (serviceInput) serviceInput.value = selectedService || 'Website Quote';
    if (messageInput) messageInput.value = compiledMessageParts.join(' | ');
    if (aliasFullName) aliasFullName.value = nameInput?.value || '';
    if (aliasFirstName) aliasFirstName.value = nameParts.firstName;
    if (aliasLastName) aliasLastName.value = nameParts.lastName;
    if (aliasPhone) aliasPhone.value = phoneInput?.value || '';
    if (aliasEmail) aliasEmail.value = emailInput?.value || '';
    if (aliasAddress) aliasAddress.value = addressInput?.value || '';
    if (pageInput) pageInput.value = window.location.href;

    awaitingResult = true;
    form.classList.add('is-submitting');
    submitButton.disabled = true;
    setStatus(form.dataset.pendingMessage || 'Sending your request...', 'pending');
    resultTimer = window.setTimeout(() => {
      if (!awaitingResult) return;
      setStatus('Still sending... this can take a few more seconds. Please keep this page open.', 'pending');
    }, 12000);

    window.setTimeout(async () => {
      try {
        await submitFormRequest(form, endpoint);
        handleResultMessage(true, form.dataset.successMessage || 'Your request was sent successfully.');
      } catch (error) {
        handleResultMessage(false, 'The request could not be sent. Please try again or call/text us.');
      }
    }, 50);
  });
}

// Instant snow price calculator on /snow. Prices mirror the plan options in the quote form below it.
function setupSnowCalculator() {
  const calc = document.querySelector('[data-snow-calc]');
  if (!calc) return;

  const BASE = {
    none: { m: 129, s: 490, label: 'No driveway (townhouse / small home)', option: 'Townhouse or small home — no driveway ($129/month)', inc: ['City sidewalk', 'Front walk and steps'] },
    single: { m: 199, s: 755, label: 'Single-car driveway', option: 'Single-car driveway ($199/month)', inc: ['Single driveway and approach', 'City sidewalk', 'Front walk and steps'] },
    double: { m: 239, s: 910, label: 'Double-car driveway', option: 'Double-car driveway ($239/month)', inc: ['Double driveway and approach', 'City sidewalk', 'Front walk and steps'] }
  };
  const SEASON_MONTHS = 4;
  const SEASON_DISCOUNT = 0.95;

  const priceEl = calc.querySelector('[data-calc-price]');
  const labelEl = calc.querySelector('[data-calc-label]');
  const subEl = calc.querySelector('[data-calc-sub]');
  const incEl = calc.querySelector('[data-calc-inc]');
  const lockBtn = calc.querySelector('[data-calc-lock]');
  const smsLink = calc.querySelector('[data-calc-sms]');

  const read = () => {
    const size = calc.querySelector('input[name="calcSize"]:checked')?.value || 'none';
    const term = calc.querySelector('input[name="calcTerm"]:checked')?.value || 'monthly';
    const checked = Array.from(calc.querySelectorAll('input[name="calcExtra"]:checked'));
    const priced = checked.filter((i) => i.dataset.price).map((i) => ({ name: i.value, m: Number(i.dataset.price) }));
    const perVisit = checked.filter((i) => i.dataset.pervisit).map((i) => ({ name: i.value, v: Number(i.dataset.pervisit) }));
    const addM = priced.reduce((a, p) => a + p.m, 0);
    const addS = Math.round(addM * SEASON_MONTHS * SEASON_DISCOUNT);
    return { size, term, priced, perVisit, addM, addS };
  };

  const fmt = (n) => `$${n.toLocaleString('en-CA')}`;

  const render = () => {
    calc.querySelectorAll('.snow-calc-opt').forEach((l) => l.classList.toggle('is-on', l.querySelector('input').checked));
    const { size, term, priced, perVisit, addM, addS } = read();
    const b = BASE[size];
    if (term === 'monthly') {
      priceEl.innerHTML = `${fmt(b.m + addM)} <small>/ month</small>`;
      labelEl.textContent = 'Your monthly price';
      subEl.textContent = 'Unlimited visits · 1⁠–⁠2 cm trigger · cleared within 24 hours of the snow stopping';
    } else {
      priceEl.innerHTML = `${fmt(b.s + addS)} <small>/ rest of season</small>`;
      labelEl.textContent = 'Your rest-of-season price (Dec 1 – Mar 31)';
      subEl.textContent = `Same as ${fmt(Math.round((b.s + addS) / SEASON_MONTHS))}/month · unlimited visits, 1⁠–⁠2 cm trigger, cleared within 24 hours of the snow stopping`;
    }
    incEl.innerHTML = b.inc.map((i) => `<li>${i}</li>`)
      .concat(priced.map((p) => `<li>${p.name} (+$${p.m}/mo)</li>`))
      .concat(perVisit.map((p) => `<li class="is-q">${p.name}: $${p.v} per application, only when you request it</li>`))
      .join('');
    if (smsLink) {
      const { text } = summary();
      smsLink.href = `sms:+16395979351?&body=${encodeURIComponent(text)}`;
    }
  };

  const summary = () => {
    const { size, term, priced, perVisit, addM, addS } = read();
    const b = BASE[size];
    const price = term === 'monthly' ? `${fmt(b.m + addM)}/month` : `${fmt(b.s + addS)} for Dec 1 – Mar 31`;
    const extras = priced.map((p) => `${p.name} (+$${p.m}/mo)`).concat(perVisit.map((p) => `${p.name} ($${p.v}/application, on request)`));
    const text = `Hi Green Wolf, snow removal please.\nPlan: ${b.label}, ${term === 'monthly' ? 'monthly' : 'rest of season'} — ${price}\nExtras: ${extras.length ? extras.join(', ') : 'none'}\nAddress: \nName: `;
    return { b, term, price, extras, text };
  };

  calc.addEventListener('change', (event) => {
    if (event.target.matches('input[name="calcSize"], input[name="calcTerm"], input[name="calcExtra"]')) render();
  });

  lockBtn?.addEventListener('click', () => {
    const { b, term, price, extras } = summary();
    const form = document.getElementById('snow-quote-form');
    if (!form) return;
    const radio = form.querySelector(`input[name="snowPlan"][value="${term === 'monthly' ? 'Monthly' : 'Full Season'}"]`);
    if (radio) { radio.checked = true; radio.dispatchEvent(new Event('change', { bubbles: true })); }
    const layout = form.querySelector('[name="propertyLayout"]');
    if (layout) {
      const opt = Array.from(layout.options).find((o) => o.value === b.option);
      if (opt) { layout.value = opt.value; layout.dispatchEvent(new Event('change', { bubbles: true })); }
    }
    const notes = form.querySelector('[name="notes"]');
    if (notes) {
      const line = `Calculator: ${b.label}, ${term === 'monthly' ? 'monthly' : 'rest of season'} — ${price}. Extras: ${extras.length ? extras.join(', ') : 'none'}.`;
      notes.value = notes.value && !notes.value.startsWith('Calculator:') ? `${line}\n${notes.value}` : line;
    }
    emitAnalyticsEvent('snow_calc_lock', { page: getPageKey(), plan: b.label, term, price, extras: extras.join('|') });
    const target = document.getElementById('quote');
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => form.querySelector('[name="name"]')?.focus({ preventScroll: true }), 600);
  });

  render();
}


function setupSnowQuoteForm() {
  const form = document.getElementById('snow-quote-form');
  if (!form) return;

  const packageCards = Array.from(document.querySelectorAll('[data-snow-package-card]'));
  const packageButtons = Array.from(document.querySelectorAll('[data-select-snow-package]'));
  const planChoice = form.querySelector('[data-snow-plan-choice]');
  const planRadios = Array.from(form.querySelectorAll('input[name="snowPlan"]'));
  const propertyLayoutInput = form.querySelector('[name="propertyLayout"]');
  const pricePreview = form.querySelector('[data-snow-price-preview]');
  const pricePreviewAmount = form.querySelector('[data-snow-price-preview-amount]');
  const pricePreviewDetail = form.querySelector('[data-snow-price-preview-detail]');
  const status = form.querySelector('[data-form-status]');
  const submitButton = form.querySelector('button[type="submit"]');
  const endpoint = form.dataset.formEndpoint || '';
  const formKey = form.dataset.formKey || 'snow';
  const contactRequirementFields = getContactRequirementFields(form);
  const iframeTarget = 'snow-quote-submit-frame';
  let selectedPackage = null;
  let awaitingResult = false;
  let resultTimer = null;

  const setStatus = (message, state = '') => {
    if (!status) return;
    status.textContent = message;
    status.className = `form-status${state ? ` is-${state}` : ''}`;
  };

  const resetSubmissionState = () => {
    awaitingResult = false;
    if (resultTimer) {
      window.clearTimeout(resultTimer);
      resultTimer = null;
    }
    form.classList.remove('is-submitting');
    submitButton.disabled = false;
  };

  const updatePricePreview = () => {
    const selectedOption = propertyLayoutInput?.options[propertyLayoutInput.selectedIndex];
    const monthlyPrice = selectedOption?.dataset.monthlyPrice;
    const seasonPrice = selectedOption?.dataset.seasonPrice;

    if (!pricePreview || !pricePreviewAmount || !pricePreviewDetail || !monthlyPrice || !seasonPrice || !selectedPackage) {
      if (pricePreview) pricePreview.hidden = true;
      return;
    }

    const fullSeason = selectedPackage.name === 'Full Season';
    pricePreviewAmount.textContent = fullSeason ? `${seasonPrice} rest of season` : `${monthlyPrice}`;
    pricePreviewDetail.textContent = fullSeason
      ? 'December 1 to March 31 · unlimited visits, 1\u2060\u2013\u20602\u00a0cm trigger, cleared within 24 hours after the snow stops'
      : 'Unlimited visits, 1\u2060\u2013\u20602\u00a0cm trigger, cleared within 24 hours after the snow stops';
    pricePreview.hidden = false;
  };

  const handleResultMessage = (success, message) => {
    resetSubmissionState();

    if (success) {
      setStatus(message || 'Your request was sent. Green Wolf will follow up shortly.', 'success');
      emitAnalyticsEvent('snow_quote_submit', {
        page: getPageKey(),
        package_name: selectedPackage?.name || 'unknown'
      });
      window.setTimeout(() => {
        window.location.href = '/thank-you';
      }, 250);
      return;
    }

    setStatus(message || 'The form could not be confirmed. Please try again or call/text us.', 'error');
  };

  // The plan lives in the form as a radio pair; the plan cards above just pre-select one.
  const syncSelectedPlan = () => {
    const checked = planRadios.find((radio) => radio.checked);
    selectedPackage = checked
      ? { name: checked.value, frequency: checked.dataset.planFrequency || checked.value.toUpperCase() }
      : null;
    packageCards.forEach((card) => {
      card.classList.toggle('is-selected', Boolean(selectedPackage) && card.dataset.packageName === selectedPackage.name);
    });
    if (selectedPackage) planChoice?.classList.remove('needs-selection');
    updatePricePreview();
  };

  planRadios.forEach((radio) => {
    radio.addEventListener('change', () => {
      syncSelectedPlan();
      if (!selectedPackage) return;
      emitAnalyticsEvent('snow_package_select', {
        page: getPageKey(),
        package_name: selectedPackage.name,
        package_frequency: selectedPackage.frequency
      });
    });
  });

  propertyLayoutInput?.addEventListener('change', updatePricePreview);

  packageButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const card = button.closest('[data-snow-package-card]');
      const radio = planRadios.find((input) => input.value === card?.dataset.packageName);
      if (radio && !radio.checked) {
        radio.checked = true;
        radio.dispatchEvent(new Event('change', { bubbles: true }));
      }
      const top = form.getBoundingClientRect().top + window.scrollY - 110;
      window.scrollTo({ top, behavior: 'smooth' });
      window.setTimeout(() => form.querySelector('[name="name"]')?.focus({ preventScroll: true }), 450);
    });
  });

  syncSelectedPlan();

  window.addEventListener('message', (event) => {
    if (!awaitingResult || !isTrustedQuoteOrigin(event.origin)) return;

    const payload = parseQuoteResultMessage(event.data);
    if (!payload || payload.formKey !== formKey) return;

    handleResultMessage(Boolean(payload.success), payload.message || payload.error);
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!form.reportValidity()) {
      setStatus('Please fill out all required fields before sending.', 'error');
      return;
    }

    if (!hasRequiredContactMethod(form, contactRequirementFields)) {
      setStatus('Please provide at least a phone number or an email address before sending.', 'error');
      const firstContactField = form.querySelector(`[name="${contactRequirementFields[0]}"]`);
      firstContactField?.focus();
      return;
    }

    syncSelectedPlan();
    if (!selectedPackage) {
      setStatus('Please choose Rest of Season or Monthly first.', 'error');
      planChoice?.classList.add('needs-selection');
      planRadios[0]?.focus();
      return;
    }

    const payload = new URLSearchParams(new FormData(form));
    const honeypot = payload.get('company');
    if (honeypot) return;

    if (!endpoint || endpoint.includes('REPLACE_WITH_YOUR_DEPLOYMENT_ID')) {
      setStatus('This snow form is not connected yet. Add your Google Apps Script web app URL first.', 'error');
      return;
    }

    const nameInput = form.querySelector('[name="name"]');
    const phoneInput = form.querySelector('[name="phone"]');
    const emailInput = form.querySelector('[name="email"]');
    const addressInput = form.querySelector('[name="address"]');
    const preferredReplyInput = form.querySelector('[name="preferredReply"]');
    const neighborhoodInput = form.querySelector('[name="neighborhood"]');
    const clearingAreasInput = form.querySelector('[name="clearingAreas"]');
    const propertyTypeInput = form.querySelector('[name="propertyType"]');
    const notesInput = form.querySelector('[name="notes"]');
    const messageInput = form.querySelector('[name="message"]');
    const frequencyInput = form.querySelector('[name="frequency"]');
    const packageNameInput = form.querySelector('[name="packageName"]');
    const addOnsInput = form.querySelector('[name="addOns"]');
    const aliasFullName = form.querySelector('[name="fullName"]');
    const aliasFirstName = form.querySelector('[name="firstName"]');
    const aliasLastName = form.querySelector('[name="lastName"]');
    const aliasPhone = form.querySelector('[name="phoneNumber"]');
    const aliasEmail = form.querySelector('[name="emailAddress"]');
    const aliasAddress = form.querySelector('[name="streetAddress"]');
    const sourceInput = form.querySelector('[name="source"]');
    const pageInput = form.querySelector('[name="page"]');

    const nameParts = splitFullName(nameInput?.value || '');
    const selectedAddOns = Array.from(form.querySelectorAll('input[name="snowAddOn"]:checked'))
      .map((input) => input.value)
      .filter(Boolean);
    const compiledMessageParts = [
      `Selected plan: ${selectedPackage.name}`,
      `Plan type: ${selectedPackage.frequency}`,
      propertyTypeInput?.value ? `Property type: ${propertyTypeInput.value}` : '',
      neighborhoodInput?.value ? `Neighborhood: ${neighborhoodInput.value}` : '',
      clearingAreasInput?.value.trim() ? `Areas to clear: ${clearingAreasInput.value.trim()}` : '',
      propertyLayoutInput?.value ? `Property layout: ${propertyLayoutInput.value}` : '',
      selectedAddOns.length ? `Add-ons: ${selectedAddOns.join(', ')}` : '',
      preferredReplyInput?.value ? `Preferred reply: ${preferredReplyInput.value}` : '',
      notesInput?.value ? `Customer notes: ${notesInput.value.trim()}` : ''
    ].filter(Boolean);

    if (aliasFullName) aliasFullName.value = nameInput?.value || '';
    if (aliasFirstName) aliasFirstName.value = nameParts.firstName;
    if (aliasLastName) aliasLastName.value = nameParts.lastName;
    if (aliasPhone) aliasPhone.value = phoneInput?.value || '';
    if (aliasEmail) aliasEmail.value = emailInput?.value || '';
    if (aliasAddress) aliasAddress.value = addressInput?.value || '';
    if (frequencyInput) frequencyInput.value = selectedPackage.frequency;
    if (packageNameInput) packageNameInput.value = selectedPackage.name;
    if (addOnsInput) addOnsInput.value = selectedAddOns.join(', ');
    if (messageInput) messageInput.value = compiledMessageParts.join(' | ');
    if (sourceInput && !sourceInput.value) sourceInput.value = 'Snow Service Website Form';
    if (pageInput) pageInput.value = window.location.href;

    awaitingResult = true;
    form.classList.add('is-submitting');
    submitButton.disabled = true;
    setStatus('Sending your quote request...', 'pending');
    resultTimer = window.setTimeout(() => {
      if (!awaitingResult) return;
      setStatus('Still sending... this can take a few more seconds. Please keep this page open.', 'pending');
    }, 12000);

    window.setTimeout(async () => {
      try {
        await submitFormRequest(form, endpoint);
        handleResultMessage(true, 'Your snow quote request was sent successfully.');
      } catch (error) {
        handleResultMessage(false, 'The snow quote request could not be sent. Please try again or call/text us.');
      }
    }, 50);
  });
}

function setupLawnQuoteForm() {
  const form = document.getElementById('lawn-quote-form');
  if (!form) return;

  const packageCards = Array.from(document.querySelectorAll('[data-lawn-package-card]'));
  const packageButtons = Array.from(document.querySelectorAll('[data-select-lawn-package]'));
  const addonPanel = form.querySelector('[data-lawn-addon-panel]');
  const selectionSummary = form.querySelector('[data-lawn-selection-summary]');
  const selectionText = form.querySelector('[data-selected-lawn-package-text]');
  const selectionState = form.querySelector('[data-selected-lawn-package-state]');
  const selectionNote = form.querySelector('[data-selected-lawn-package-note]');
  const status = form.querySelector('[data-form-status]');
  const submitButton = form.querySelector('button[type="submit"]');
  const endpoint = form.dataset.formEndpoint || '';
  const formKey = form.dataset.formKey || 'lawn';
  const contactRequirementFields = getContactRequirementFields(form);
  const iframeTarget = 'lawn-quote-submit-frame';
  let selectedPackage = null;
  let awaitingResult = false;
  let resultTimer = null;

  const setStatus = (message, state = '') => {
    if (!status) return;
    status.textContent = message;
    status.className = `form-status${state ? ` is-${state}` : ''}`;
  };

  const resetSubmissionState = () => {
    awaitingResult = false;
    if (resultTimer) {
      window.clearTimeout(resultTimer);
      resultTimer = null;
    }
    form.classList.remove('is-submitting');
    submitButton.disabled = false;
  };

  const handleResultMessage = (success, message) => {
    resetSubmissionState();

    if (success) {
      setStatus(message || 'Your request was sent. Green Wolf will follow up shortly.', 'success');
      emitAnalyticsEvent('lawn_quote_submit', {
        page: getPageKey(),
        package_name: selectedPackage?.name || 'unknown'
      });
      window.setTimeout(() => {
        window.location.href = '/thank-you';
      }, 250);
      return;
    }

    setStatus(message || 'The form could not be confirmed. Please try again or call/text us.', 'error');
  };

  const selectLawnPackage = (card) => {
    if (!card) return;

    selectedPackage = {
      name: card.dataset.packageName || '',
      frequency: card.dataset.packageFrequency || ''
    };

    packageCards.forEach((item) => item.classList.toggle('is-selected', item === card));
    packageButtons.forEach((button) => {
      const parentCard = button.closest('[data-lawn-package-card]');
      button.textContent = parentCard === card ? 'Selected' : 'Select this plan';
    });

    if (selectionText) {
      selectionText.textContent = `${selectedPackage.name} | ${selectedPackage.frequency}`;
    }

    if (selectionState) {
      selectionState.textContent = 'Locked in';
    }

    if (selectionNote) {
      selectionNote.textContent = 'This lawn package will be included in your quote unless you change it above.';
    }

    if (selectionSummary) {
      selectionSummary.classList.add('is-active');
    }

    if (addonPanel) {
      addonPanel.hidden = false;
    }

    const top = form.getBoundingClientRect().top + window.scrollY - 110;
    window.scrollTo({ top, behavior: 'smooth' });
    emitAnalyticsEvent('lawn_package_select', {
      page: getPageKey(),
      package_name: selectedPackage.name,
      package_frequency: selectedPackage.frequency
    });
  };

  packageButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const card = button.closest('[data-lawn-package-card]');
      selectLawnPackage(card);
    });
  });

  window.addEventListener('message', (event) => {
    if (!awaitingResult || !isTrustedQuoteOrigin(event.origin)) return;

    const payload = parseQuoteResultMessage(event.data);
    if (!payload || payload.formKey !== formKey) return;

    handleResultMessage(Boolean(payload.success), payload.message || payload.error);
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!form.reportValidity()) {
      setStatus('Please fill out all required fields before sending.', 'error');
      return;
    }

    if (!hasRequiredContactMethod(form, contactRequirementFields)) {
      setStatus('Please provide at least a phone number or an email address before sending.', 'error');
      const firstContactField = form.querySelector(`[name="${contactRequirementFields[0]}"]`);
      firstContactField?.focus();
      return;
    }

    if (!selectedPackage) {
      setStatus('Select a lawn package first so the quote includes the right plan.', 'error');
      const picker = form.querySelector('.snow-selection-summary');
      picker?.classList.add('needs-selection');
      const top = (picker || document.getElementById('details'))?.getBoundingClientRect().top + window.scrollY - 110;
      if (typeof top === 'number' && !Number.isNaN(top)) {
        window.scrollTo({ top, behavior: 'smooth' });
      }
      return;
    }

    const payload = new URLSearchParams(new FormData(form));
    const honeypot = payload.get('company');
    if (honeypot) return;

    if (!endpoint || endpoint.includes('REPLACE_WITH_YOUR_DEPLOYMENT_ID')) {
      setStatus('This lawn form is not connected yet. Add your Google Apps Script web app URL first.', 'error');
      return;
    }

    const nameInput = form.querySelector('[name="name"]');
    const phoneInput = form.querySelector('[name="phone"]');
    const emailInput = form.querySelector('[name="email"]');
    const addressInput = form.querySelector('[name="address"]');
    const lawnSizeInput = form.querySelector('[name="lawnSize"]');
    const notesInput = form.querySelector('[name="notes"]');
    const messageInput = form.querySelector('[name="message"]');
    const frequencyInput = form.querySelector('[name="frequency"]');
    const packageNameInput = form.querySelector('[name="packageName"]');
    const addOnsInput = form.querySelector('[name="addOns"]');
    const aliasFullName = form.querySelector('[name="fullName"]');
    const aliasFirstName = form.querySelector('[name="firstName"]');
    const aliasLastName = form.querySelector('[name="lastName"]');
    const aliasPhone = form.querySelector('[name="phoneNumber"]');
    const aliasEmail = form.querySelector('[name="emailAddress"]');
    const aliasAddress = form.querySelector('[name="streetAddress"]');
    const sourceInput = form.querySelector('[name="source"]');
    const pageInput = form.querySelector('[name="page"]');

    const nameParts = splitFullName(nameInput?.value || '');
    const selectedAddOns = Array.from(form.querySelectorAll('input[name="lawnAddOn"]:checked'))
      .map((input) => input.value)
      .filter(Boolean);
    const compiledMessageParts = [
      `Selected package: ${selectedPackage.name}`,
      `Plan frequency: ${selectedPackage.frequency}`,
      lawnSizeInput?.value ? `Approx lawn size: ${lawnSizeInput.value}` : '',
      selectedAddOns.length ? `Add-ons: ${selectedAddOns.join(', ')}` : '',
      notesInput?.value ? `Customer notes: ${notesInput.value.trim()}` : ''
    ].filter(Boolean);

    if (aliasFullName) aliasFullName.value = nameInput?.value || '';
    if (aliasFirstName) aliasFirstName.value = nameParts.firstName;
    if (aliasLastName) aliasLastName.value = nameParts.lastName;
    if (aliasPhone) aliasPhone.value = phoneInput?.value || '';
    if (aliasEmail) aliasEmail.value = emailInput?.value || '';
    if (aliasAddress) aliasAddress.value = addressInput?.value || '';
    if (frequencyInput) frequencyInput.value = selectedPackage.frequency;
    if (packageNameInput) packageNameInput.value = selectedPackage.name;
    if (addOnsInput) addOnsInput.value = selectedAddOns.join(', ');
    if (messageInput) messageInput.value = compiledMessageParts.join(' | ');
    if (sourceInput && !sourceInput.value) sourceInput.value = 'Lawn Service Website Form';
    if (pageInput) pageInput.value = window.location.href;

    awaitingResult = true;
    form.classList.add('is-submitting');
    submitButton.disabled = true;
    setStatus('Sending your quote request...', 'pending');
    resultTimer = window.setTimeout(() => {
      if (!awaitingResult) return;
      setStatus('Still sending... this can take a few more seconds. Please keep this page open.', 'pending');
    }, 12000);

    window.setTimeout(async () => {
      try {
        await submitFormRequest(form, endpoint);
        handleResultMessage(true, 'Your lawn quote request was sent successfully.');
      } catch (error) {
        handleResultMessage(false, 'The lawn quote request could not be sent. Please try again or call/text us.');
      }
    }, 50);
  });
}

function setupCleanupQuoteForm() {
  const form = document.getElementById('cleanup-quote-form');
  if (!form) return;

  const packageCards = Array.from(document.querySelectorAll('[data-cleanup-package-card]'));
  const packageButtons = Array.from(document.querySelectorAll('[data-select-cleanup-package]'));
  const addonPanel = form.querySelector('[data-cleanup-addon-panel]');
  const selectionSummary = form.querySelector('[data-cleanup-selection-summary]');
  const selectionText = form.querySelector('[data-selected-cleanup-package-text]');
  const selectionState = form.querySelector('[data-selected-cleanup-package-state]');
  const selectionNote = form.querySelector('[data-selected-cleanup-package-note]');
  const status = form.querySelector('[data-form-status]');
  const submitButton = form.querySelector('button[type="submit"]');
  const endpoint = form.dataset.formEndpoint || '';
  const formKey = form.dataset.formKey || 'cleanup';
  const contactRequirementFields = getContactRequirementFields(form);
  const iframeTarget = 'cleanup-quote-submit-frame';
  let selectedPackage = null;
  let awaitingResult = false;
  let resultTimer = null;

  const setStatus = (message, state = '') => {
    if (!status) return;
    status.textContent = message;
    status.className = `form-status${state ? ` is-${state}` : ''}`;
  };

  const resetSubmissionState = () => {
    awaitingResult = false;
    if (resultTimer) {
      window.clearTimeout(resultTimer);
      resultTimer = null;
    }
    form.classList.remove('is-submitting');
    submitButton.disabled = false;
  };

  const handleResultMessage = (success, message) => {
    resetSubmissionState();

    if (success) {
      setStatus(message || 'Your request was sent. Green Wolf will follow up shortly.', 'success');
      emitAnalyticsEvent('bin_cleaning_waitlist_submit', {
        page: getPageKey(),
        package_name: selectedPackage?.name || 'unknown'
      });
      window.setTimeout(() => {
        window.location.href = '/thank-you';
      }, 250);
      return;
    }

    setStatus(message || 'The form could not be confirmed. Please try again or call/text us.', 'error');
  };

  const selectCleanupPackage = (card) => {
    if (!card) return;

    selectedPackage = {
      name: card.dataset.packageName || '',
      frequency: card.dataset.packageFrequency || ''
    };

    packageCards.forEach((item) => item.classList.toggle('is-selected', item === card));
    packageButtons.forEach((button) => {
      const parentCard = button.closest('[data-cleanup-package-card]');
      button.textContent = parentCard === card ? 'Selected' : 'Select this plan';
    });

    if (selectionText) {
      selectionText.textContent = `${selectedPackage.name} | ${selectedPackage.frequency}`;
    }

    if (selectionState) {
      selectionState.textContent = 'Locked in';
    }

    if (selectionNote) {
      selectionNote.textContent = 'This bin cleaning package will be included in your quote unless you change it above.';
    }

    if (selectionSummary) {
      selectionSummary.classList.add('is-active');
    }

    if (addonPanel) {
      addonPanel.hidden = false;
    }

    const top = form.getBoundingClientRect().top + window.scrollY - 110;
    window.scrollTo({ top, behavior: 'smooth' });
    emitAnalyticsEvent('cleanup_package_select', {
      page: getPageKey(),
      package_name: selectedPackage.name,
      package_frequency: selectedPackage.frequency
    });
  };

  packageButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const card = button.closest('[data-cleanup-package-card]');
      selectCleanupPackage(card);
    });
  });

  window.addEventListener('message', (event) => {
    if (!awaitingResult || !isTrustedQuoteOrigin(event.origin)) return;

    const payload = parseQuoteResultMessage(event.data);
    if (!payload || payload.formKey !== formKey) return;

    handleResultMessage(Boolean(payload.success), payload.message || payload.error);
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!form.reportValidity()) {
      setStatus('Please fill out all required fields before sending.', 'error');
      return;
    }

    if (!hasRequiredContactMethod(form, contactRequirementFields)) {
      setStatus('Please provide at least a phone number or an email address before sending.', 'error');
      const firstContactField = form.querySelector(`[name="${contactRequirementFields[0]}"]`);
      firstContactField?.focus();
      return;
    }

    if (!selectedPackage) {
      setStatus('Select a bin cleaning package first so the quote includes the right plan.', 'error');
      const picker = form.querySelector('.snow-selection-summary');
      picker?.classList.add('needs-selection');
      const top = (picker || document.getElementById('details'))?.getBoundingClientRect().top + window.scrollY - 110;
      if (typeof top === 'number' && !Number.isNaN(top)) {
        window.scrollTo({ top, behavior: 'smooth' });
      }
      return;
    }

    const payload = new URLSearchParams(new FormData(form));
    const honeypot = payload.get('company');
    if (honeypot) return;

    if (!endpoint || endpoint.includes('REPLACE_WITH_YOUR_DEPLOYMENT_ID')) {
      setStatus('This bin cleaning form is not connected yet. Add your Google Apps Script web app URL first.', 'error');
      return;
    }

    const nameInput = form.querySelector('[name="name"]');
    const phoneInput = form.querySelector('[name="phone"]');
    const emailInput = form.querySelector('[name="email"]');
    const addressInput = form.querySelector('[name="address"]');
    const binCountInput = form.querySelector('[name="binCount"]');
    const sizeInput = form.querySelector('[name="size"]');
    const notesInput = form.querySelector('[name="notes"]');
    const messageInput = form.querySelector('[name="message"]');
    const frequencyInput = form.querySelector('[name="frequency"]');
    const packageNameInput = form.querySelector('[name="packageName"]');
    const addOnsInput = form.querySelector('[name="addOns"]');
    const aliasFullName = form.querySelector('[name="fullName"]');
    const aliasFirstName = form.querySelector('[name="firstName"]');
    const aliasLastName = form.querySelector('[name="lastName"]');
    const aliasPhone = form.querySelector('[name="phoneNumber"]');
    const aliasEmail = form.querySelector('[name="emailAddress"]');
    const aliasAddress = form.querySelector('[name="streetAddress"]');
    const sourceInput = form.querySelector('[name="source"]');
    const pageInput = form.querySelector('[name="page"]');

    const nameParts = splitFullName(nameInput?.value || '');
    const selectedAddOns = Array.from(form.querySelectorAll('input[name="cleanupAddOn"]:checked'))
      .map((input) => input.value)
      .filter(Boolean);
    const compiledMessageParts = [
      `Selected package: ${selectedPackage.name}`,
      `Plan frequency: ${selectedPackage.frequency}`,
      binCountInput?.value ? `Bin count: ${binCountInput.value}` : '',
      selectedAddOns.length ? `Add-ons: ${selectedAddOns.join(', ')}` : '',
      notesInput?.value ? `Customer notes: ${notesInput.value.trim()}` : ''
    ].filter(Boolean);

    if (aliasFullName) aliasFullName.value = nameInput?.value || '';
    if (aliasFirstName) aliasFirstName.value = nameParts.firstName;
    if (aliasLastName) aliasLastName.value = nameParts.lastName;
    if (aliasPhone) aliasPhone.value = phoneInput?.value || '';
    if (aliasEmail) aliasEmail.value = emailInput?.value || '';
    if (aliasAddress) aliasAddress.value = addressInput?.value || '';
    if (sizeInput) sizeInput.value = binCountInput?.value || '';
    if (frequencyInput) frequencyInput.value = selectedPackage.frequency;
    if (packageNameInput) packageNameInput.value = selectedPackage.name;
    if (addOnsInput) addOnsInput.value = selectedAddOns.join(', ');
    if (messageInput) messageInput.value = compiledMessageParts.join(' | ');
    if (sourceInput && !sourceInput.value) sourceInput.value = 'Bin Cleaning Website Form';
    if (pageInput) pageInput.value = window.location.href;

    awaitingResult = true;
    form.classList.add('is-submitting');
    submitButton.disabled = true;
    setStatus('Sending your quote request...', 'pending');
    resultTimer = window.setTimeout(() => {
      if (!awaitingResult) return;
      setStatus('Still sending... this can take a few more seconds. Please keep this page open.', 'pending');
    }, 12000);

    window.setTimeout(async () => {
      try {
        await submitFormRequest(form, endpoint);
        handleResultMessage(true, 'Your request was sent successfully.');
      } catch (error) {
        handleResultMessage(false, 'The request could not be sent. Please try again or call/text us.');
      }
    }, 50);
  });
}

function setupDetailsAccordion() {
  const accordionGroups = document.querySelectorAll('[data-accordion="true"]');
  accordionGroups.forEach((group) => {
    const items = Array.from(group.querySelectorAll('details'));
    items.forEach((item) => {
      item.addEventListener('toggle', () => {
        if (!item.open) return;
        items.forEach((other) => {
          if (other !== item) {
            other.open = false;
          }
        });
      });
    });
  });
}

// Canadian Thanksgiving is the second Monday of October. True from the Monday
// a week before through the end of the holiday itself.
function isThanksgivingWeek(now = new Date()) {
  const year = now.getFullYear();
  const firstMonday = 1 + ((8 - new Date(year, 9, 1).getDay()) % 7);
  const start = new Date(year, 9, firstMonday);
  const end = new Date(year, 9, firstMonday + 8);
  return now >= start && now < end;
}

function setupThanksgivingGreeting() {
  if (!isThanksgivingWeek()) return;

  const heroCopy = document.querySelector('.hero .hero-grid > :first-child');
  if (!heroCopy || heroCopy.querySelector('.holiday-greeting')) return;

  const greeting = document.createElement('p');
  greeting.className = 'holiday-greeting';
  greeting.innerHTML = '<span aria-hidden="true">🍁</span> Happy Thanksgiving, Saskatoon! Thank you for a great season.';
  heroCopy.insertBefore(greeting, heroCopy.firstChild);
}

// Seasonal snowfall in the hero on the homepage and snow page (Oct 1 – Apr 15).
function setupWinterHero() {
  const path = window.location.pathname.replace(/\/+$/, '').replace(/\.html$/, '');
  if (path !== '' && path !== '/index' && !path.startsWith('/snow')) return;

  const hero = document.querySelector('.hero');
  if (!hero) return;

  const now = new Date();
  const month = now.getMonth();
  const isWinter = month >= 9 || month <= 2 || (month === 3 && now.getDate() <= 15);
  if (!isWinter) return;

  hero.classList.add('hero--winter');
  document.body.classList.add('is-winter');

  const snowbank = document.createElement('div');
  snowbank.className = 'hero-snowbank';
  snowbank.setAttribute('aria-hidden', 'true');
  hero.appendChild(snowbank);

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const canvas = document.createElement('canvas');
  canvas.className = 'hero-snowfall';
  canvas.setAttribute('aria-hidden', 'true');
  hero.insertBefore(canvas, hero.firstChild);

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let flakes = [];
  let frameId = 0;
  let lastTime = 0;
  let inView = true;

  const showLeaves = isThanksgivingWeek();

  // Most flakes are small dots; some are large "close-up" dots and some are
  // six-armed crystal snowflakes that rotate slowly as they fall. During
  // Thanksgiving week a few maple leaves tumble down with the snow.
  const makeFlake = (startAnywhere) => {
    const roll = Math.random();
    const crystal = roll < 0.12;
    const leaf = showLeaves && !crystal && roll < 0.2;
    const big = !crystal && !leaf && roll < 0.32;
    if (leaf) {
      return {
        x: Math.random() * width,
        y: startAnywhere ? Math.random() * height : -24,
        leaf: true,
        r: 14 + Math.random() * 10,
        speed: 30 + Math.random() * 24,
        drift: Math.random() * Math.PI * 2,
        sway: 24 + Math.random() * 30,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 2.4,
        alpha: 0.85 + Math.random() * 0.15
      };
    }
    return {
      x: Math.random() * width,
      y: startAnywhere ? Math.random() * height : -16,
      crystal,
      r: crystal ? 6 + Math.random() * 6 : big ? 3.6 + Math.random() * 2.4 : 1.2 + Math.random() * 2.2,
      speed: crystal ? 26 + Math.random() * 22 : big ? 40 + Math.random() * 30 : 22 + Math.random() * 36,
      drift: Math.random() * Math.PI * 2,
      sway: 10 + Math.random() * 22,
      angle: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 1.2,
      alpha: crystal ? 0.7 + Math.random() * 0.25 : big ? 0.55 + Math.random() * 0.3 : 0.5 + Math.random() * 0.45
    };
  };

  const drawCrystal = (x, y, r, angle) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.lineWidth = Math.max(1, r / 6);
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let arm = 0; arm < 6; arm += 1) {
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -r);
      ctx.moveTo(0, -r * 0.55);
      ctx.lineTo(-r * 0.28, -r * 0.8);
      ctx.moveTo(0, -r * 0.55);
      ctx.lineTo(r * 0.28, -r * 0.8);
      ctx.rotate(Math.PI / 3);
    }
    ctx.stroke();
    ctx.restore();
  };

  const resize = () => {
    if (hero.clientWidth === width && hero.clientHeight === height) return;
    const widthChanged = hero.clientWidth !== width;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = hero.clientWidth;
    height = hero.clientHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (widthChanged) {
      const count = Math.round(Math.min(170, Math.max(60, width / 7.5)));
      flakes = Array.from({ length: count }, () => makeFlake(true));
    }
  };

  const draw = (time) => {
    const dt = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0;
    lastTime = time;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#ffffff';
    ctx.shadowColor = 'rgba(255, 255, 255, 0.8)';

    flakes.forEach((flake, index) => {
      flake.y += flake.speed * dt;
      flake.drift += dt * 0.8;
      const x = flake.x + Math.sin(flake.drift) * flake.sway;
      if (flake.y > height + 24) {
        flakes[index] = makeFlake(false);
        return;
      }
      ctx.globalAlpha = flake.alpha;
      if (flake.leaf) {
        flake.angle += flake.spin * dt;
        ctx.shadowBlur = 0;
        ctx.save();
        ctx.translate(x, flake.y);
        ctx.rotate(flake.angle);
        ctx.font = `${Math.round(flake.r)}px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🍁', 0, 0);
        ctx.restore();
        return;
      }
      ctx.shadowBlur = flake.r > 3.5 ? 6 : 0;
      if (flake.crystal) {
        flake.angle += flake.spin * dt;
        drawCrystal(x, flake.y, flake.r, flake.angle);
        return;
      }
      ctx.beginPath();
      ctx.arc(x, flake.y, flake.r, 0, Math.PI * 2);
      ctx.fill();
    });

    frameId = window.requestAnimationFrame(draw);
  };

  const start = () => {
    if (frameId || !inView || document.hidden) return;
    lastTime = 0;
    frameId = window.requestAnimationFrame(draw);
  };

  const stop = () => {
    window.cancelAnimationFrame(frameId);
    frameId = 0;
  };

  resize();
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      inView = entries[0].isIntersecting;
      inView ? start() : stop();
    }).observe(hero);
  }

  start();
}

function setupReviewCarousel() {
  document.querySelectorAll('[data-review-carousel]').forEach((track) => {
    const container = track.closest('.g-reviews');
    if (!container) return;
    const arrows = Array.from(container.querySelectorAll('[data-review-scroll]'));

    const updateArrows = () => {
      const maxScroll = track.scrollWidth - track.clientWidth - 2;
      arrows.forEach((arrow) => {
        const direction = Number(arrow.dataset.reviewScroll);
        arrow.disabled = direction < 0 ? track.scrollLeft <= 2 : track.scrollLeft >= maxScroll;
      });
    };

    arrows.forEach((arrow) => {
      arrow.addEventListener('click', () => {
        const card = track.querySelector('.g-review-card');
        const step = card ? card.offsetWidth + 16 : track.clientWidth;
        track.scrollBy({ left: step * Number(arrow.dataset.reviewScroll), behavior: 'smooth' });
      });
    });

    track.addEventListener('scroll', updateArrows, { passive: true });
    window.addEventListener('resize', updateArrows);
    updateArrows();
  });
}

function setupAddonSwipeHints() {
  const addonPanels = document.querySelectorAll('.snow-addon-panel');
  if (!addonPanels.length) return;

  const mobileQuery = window.matchMedia('(max-width: 700px)');

  addonPanels.forEach((panel) => {
    const grid = panel.querySelector('.snow-addon-grid');
    const hint = panel.querySelector('[data-addon-swipe-hint]');
    if (!grid || !hint) return;

    const updateHint = () => {
      const panelVisible = !panel.hidden && panel.offsetParent !== null;
      const hasSwiped = grid.scrollLeft > 20;
      hint.classList.toggle('is-hidden', !mobileQuery.matches || !panelVisible || hasSwiped);
    };

    grid.addEventListener('scroll', updateHint, { passive: true });
    window.addEventListener('resize', updateHint);

    const panelObserver = new MutationObserver(() => {
      window.requestAnimationFrame(updateHint);
    });

    panelObserver.observe(panel, {
      attributes: true,
      attributeFilter: ['hidden', 'class', 'style']
    });

    updateHint();
  });
}

function setupAvailabilityModal() {
  const page = getPageKey();
  const contentByPage = {
    home: {
      badge: 'Winter 2026–27 routes now booking',
      title: 'Secure your Saskatoon snow-clearing contract',
      message: 'Monthly and full-season snow removal is available for homes and businesses across Saskatoon. Request pricing before winter routes fill.',
      actionLabel: 'Get my snow quote',
      actionHref: '/snow#quote'
    },
    landscaping: {
      title: 'Fully booked for 2026',
      message: 'Green Wolf is now booking 2027 landscaping projects. Join the booking list and tell us what you are planning.',
      actionLabel: 'Join the 2027 booking list',
      actionHref: '#quote'
    },
    cleanup: {
      title: 'Spring and fall cleanup is fully booked for 2026',
      message: 'Join the 2027 booking list for spring or fall cleanup in Saskatoon.',
      actionLabel: 'Join the 2027 booking list',
      actionHref: '#quote'
    }
  };
  const content = contentByPage[page];
  // On phones the homepage popup is skipped: the hero already leads with the snow
  // quote and the sticky Call / Text / Get Quote bar is always visible.
  if (page === 'home' && window.matchMedia('(max-width: 960px)').matches) return;
  if (!content || document.querySelector('[data-availability-modal]')) return;

  const sessionKey = 'greenwolf-availability-2026-seen';
  try {
    if (window.sessionStorage.getItem(sessionKey) === 'true') return;
    window.sessionStorage.setItem(sessionKey, 'true');
  } catch (error) {
    // The notice can still work when storage is unavailable.
  }

  const popup = document.createElement('div');
  popup.className = 'coming-soon-popup';
  popup.hidden = true;
  popup.dataset.availabilityModal = '';
  popup.innerHTML = `
    <div class="coming-soon-popup-backdrop" data-close-availability></div>
    <section class="coming-soon-popup-dialog" role="dialog" aria-modal="true" aria-labelledby="availability-modal-title" aria-describedby="availability-modal-description">
      <button class="coming-soon-popup-close" type="button" aria-label="Close availability notice" data-close-availability>&times;</button>
      <span class="coming-soon-popup-badge">${content.badge || 'Important availability update'}</span>
      <h2 id="availability-modal-title">${content.title}</h2>
      <p id="availability-modal-description">${content.message}</p>
      <div class="coming-soon-popup-actions">
        <a class="btn btn-primary" href="${content.actionHref}" data-availability-action>${content.actionLabel}</a>
        <button class="btn btn-outline" type="button" data-close-availability>Continue browsing</button>
      </div>
    </section>
  `;

  document.body.appendChild(popup);
  const dialog = popup.querySelector('[role="dialog"]');
  const closeButton = popup.querySelector('.coming-soon-popup-close');
  const previousFocus = document.activeElement;
  const returnFocus = previousFocus instanceof HTMLElement && previousFocus !== document.body
    ? previousFocus
    : document.querySelector('.skip-link, .site-header a, main a');

  const closePopup = () => {
    popup.hidden = true;
    document.body.classList.remove('has-popup-open');
    if (returnFocus instanceof HTMLElement) returnFocus.focus();
  };

  popup.querySelectorAll('[data-close-availability]').forEach((control) => {
    control.addEventListener('click', closePopup);
  });

  popup.querySelector('[data-availability-action]')?.addEventListener('click', closePopup);

  popup.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      closePopup();
      return;
    }

    if (event.key !== 'Tab') return;
    const focusable = Array.from(dialog.querySelectorAll('a[href], button:not([disabled])'));
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  window.requestAnimationFrame(() => {
    popup.hidden = false;
    document.body.classList.add('has-popup-open');
    closeButton?.focus();
  });
}

function optimizeMedia() {
  document.querySelectorAll('img').forEach((img) => {
    if (!img.closest('.hero')) {
      img.loading = img.loading || 'lazy';
      img.decoding = img.decoding || 'async';
    }
  });

  const pagePosterMap = {
    home: '/images/snow-poster.jpg',
    'about-us': '/images/2008.jpeg',
    'specialty-lawn-treatments': '/images/S1.png',
    snow: '/images/snow-poster.jpg',
    lawn: '/images/9-720.jpg',
    landscaping: '/images/2001-720.jpg',
    'bin-cleaning': '/images/J3.png',
    gallery: '/images/snow-poster.jpg',
    learning: '/images/2006-720.jpg',
    'green-wolf-blogs': '/images/3008-720.jpg',
    library: '/images/2008.jpeg'
  };

  const poster = pagePosterMap[getPageKey()] || '/images/hero-poster.jpg';
  document.querySelectorAll('video').forEach((video) => {
    if (!video.getAttribute('preload') || video.getAttribute('preload') === 'auto') {
      video.setAttribute('preload', 'metadata');
    }

    if (!video.getAttribute('poster')) {
      video.setAttribute('poster', poster);
    }
  });
}

// Lets customers pick a plan right inside the quote form, so they never have to
// scroll back up to the package cards (a missing plan used to block sending).
function setupInFormPackagePickers() {
  const kinds = ['snow', 'lawn', 'cleanup'];
  kinds.forEach((kind) => {
    const summary = document.querySelector(`[data-${kind}-selection-summary]`);
    const cards = Array.from(document.querySelectorAll(`[data-${kind}-package-card]`));
    if (!summary || !cards.length || summary.querySelector('.package-quick-pick')) return;

    const wrap = document.createElement('div');
    wrap.className = 'package-quick-pick';
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', 'Choose a plan');

    const chips = cards.map((card) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'package-quick-pick__btn';
      chip.textContent = (card.dataset.packageName || 'Plan').split('|')[0].trim();
      chip.setAttribute('aria-pressed', 'false');
      chip.addEventListener('click', () => {
        card.querySelector(`[data-select-${kind}-package]`)?.click();
      });
      wrap.appendChild(chip);
      return chip;
    });

    const sync = () => {
      cards.forEach((card, index) => {
        const selected = card.classList.contains('is-selected');
        chips[index].classList.toggle('is-active', selected);
        chips[index].setAttribute('aria-pressed', String(selected));
        if (selected) summary.classList.remove('needs-selection');
      });
    };
    const observer = new MutationObserver(sync);
    cards.forEach((card) => observer.observe(card, { attributes: true, attributeFilter: ['class'] }));

    summary.appendChild(wrap);
    const text = summary.querySelector('strong');
    if (text && /above/i.test(text.textContent)) text.textContent = 'Choose a plan to continue.';
    const note = summary.querySelector('p');
    if (note && /after you pick/i.test(note.textContent)) note.textContent = 'Tap a plan here, or compare the full plans above. Not sure? Pick the closest one and mention it in your notes.';
  });
}

function init() {
  setFooterYear();
  setupPageLandmarks();
  setupConsistentNavigation();
  setupBreadcrumbs();
  setupSmoothScrolling();
  setupRevealOnScroll();
  setupBackToTop();
  setupHideHeaderOnScroll();
  setupMobileNav();
  setupMobileCtaBar();
  setupHomeAssessmentForm();
  setupSnowQuoteForm();
  setupSnowCalculator();
  setupLawnQuoteForm();
  setupCleanupQuoteForm();
  setupInFormPackagePickers();
  setupDetailsAccordion();
  setupAddonSwipeHints();
  setupReviewCarousel();
  setupThanksgivingGreeting();
  setupWinterHero();
  setupAvailabilityModal();
  optimizeMedia();
  setupTracking();
}

init();

