/**
 * R & T Wedding Website
 * Easy customization: update WEDDING_CONFIG below to personalize names, date, and venue.
 */
const WEDDING_CONFIG = {
  coupleNames: 'Reshad & Tisha',
  weddingDateISO: '2027-01-08T16:00:00',
  weddingDateDisplay: 'Friday, January 8, 2027',
  weddingTimeDisplay: '4:00 PM Onwards',
  venueShort: 'Aziz Manzil',
  venueName: 'Aziz Manzil',
  venueAddress: '3/5 Topkhana Road, Segunbagicha, Dhaka-1000',
  mapsUrl: 'https://maps.app.goo.gl/1QzBComZytDyzfsFA',
  mapsQuery: 'Aziz Manzil, 3/5 Topkhana Road, Segunbagicha, Dhaka',
  // Google Apps Script Web App URL for RSVP submissions
  rsvpSheetUrl: 'https://script.google.com/macros/s/AKfycbxA6VZNlPz0hzIzJfL6Pkavwcp7Rf8lFEhAFl2tQ89tFCo7BUNbZU-Y4hMH_zR9QGBztA/exec'
};

document.addEventListener('DOMContentLoaded', () => {
  applyWeddingConfig();
  initEnvelopeAnimation();
  initCountdown();
  initMobileMenu();
  initScrollReveal();
  initRsvpForm();
});

/**
 * Populates elements annotated with [data-config] and updates map links.
 */
function applyWeddingConfig() {
  document.querySelectorAll('[data-config]').forEach((el) => {
    const key = el.getAttribute('data-config');
    if (WEDDING_CONFIG[key]) {
      el.textContent = WEDDING_CONFIG[key];
    }
  });

  const encodedQuery = encodeURIComponent(WEDDING_CONFIG.mapsQuery);
  const mapsLink = document.getElementById('googleMapsLink');
  const mapsEmbed = document.getElementById('googleMapsEmbed');

  if (mapsLink) {
    mapsLink.href = WEDDING_CONFIG.mapsUrl || `https://maps.google.com/?q=${encodedQuery}`;
  }
  if (mapsEmbed) {
    mapsEmbed.src = `https://www.google.com/maps?q=${encodedQuery}&output=embed`;
  }
}

/**
 * Orchestrates the envelope click/tap animation:
 * 1. Zoom in onto the envelope
 * 2. Crack & lift the #420303 wax seal
 * 3. Swing open the #faebd7 flap in 3D
 * 4. Slide out the invitation card
 * 5. Reveal the full scrollable wedding website
 */
function initEnvelopeAnimation() {
  const trigger = document.getElementById('envelopeTrigger');
  const stage = document.getElementById('envelopeStage');
  const cardPreview = document.getElementById('invitationCardPreview');
  const weddingContent = document.getElementById('weddingContent');
  const replayBtn = document.getElementById('replayEnvelopeBtn');

  if (!trigger || !stage || !weddingContent) return;

  let timers = [];
  let isOpening = false;

  const clearTimers = () => {
    timers.forEach((id) => clearTimeout(id));
    timers = [];
  };

  const openEnvelope = () => {
    if (isOpening || document.body.classList.contains('is-revealed')) return;
    isOpening = true;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    document.body.classList.remove('is-sealed');
    document.body.classList.add('is-animating');

    if (prefersReducedMotion) {
      document.body.classList.add('is-zooming', 'is-cracking', 'is-flap-open', 'is-card-out');
      timers.push(
        setTimeout(() => {
          finishReveal();
        }, 250)
      );
      return;
    }

    // Step 1: Zoom in on the envelope & wax seal
    requestAnimationFrame(() => {
      document.body.classList.add('is-zooming');
    });

    // Step 2: Wax seal cracks & lifts
    timers.push(
      setTimeout(() => {
        document.body.classList.add('is-cracking');
      }, 480)
    );

    // Step 3: Seal releases & envelope flap opens in 3D
    timers.push(
      setTimeout(() => {
        document.body.classList.add('is-flap-open');
      }, 980)
    );

    // Step 4: Invitation card slides up out of the envelope pocket
    timers.push(
      setTimeout(() => {
        document.body.classList.add('is-card-out');
        if (cardPreview) {
          cardPreview.setAttribute('aria-hidden', 'false');
        }
      }, 1520)
    );

    // Step 5: Transition smoothly to the full wedding website
    timers.push(
      setTimeout(() => {
        finishReveal();
      }, 2650)
    );
  };

  const instantScrollTop = () => {
    const html = document.documentElement;
    const prevBehavior = html.style.scrollBehavior;
    html.style.scrollBehavior = 'auto';
    window.scrollTo(0, 0);
    html.scrollTop = 0;
    document.body.scrollTop = 0;
    requestAnimationFrame(() => {
      html.style.scrollBehavior = prevBehavior;
    });
  };

  const finishReveal = () => {
    document.body.classList.remove('is-animating');
    document.body.classList.add('is-revealed');
    stage.setAttribute('aria-hidden', 'true');
    weddingContent.setAttribute('aria-hidden', 'false');
    instantScrollTop();

    // Ensure top hero card & any elements already in viewport appear immediately on reveal
    document.querySelectorAll('.hero-invitation .reveal-up').forEach((el) => {
      el.classList.add('is-visible');
    });
    isOpening = false;
  };

  const resetEnvelope = () => {
    clearTimers();
    isOpening = false;
    instantScrollTop();
    document.body.classList.remove(
      'is-revealed',
      'is-animating',
      'is-zooming',
      'is-cracking',
      'is-flap-open',
      'is-card-out'
    );
    document.body.classList.add('is-sealed');
    stage.setAttribute('aria-hidden', 'false');
    weddingContent.setAttribute('aria-hidden', 'true');
    if (cardPreview) {
      cardPreview.setAttribute('aria-hidden', 'true');
    }
    trigger.focus({ preventScroll: true });
  };

  trigger.addEventListener('click', openEnvelope);
  trigger.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openEnvelope();
    }
  });

  if (replayBtn) {
    replayBtn.addEventListener('click', resetEnvelope);
  }
}

/**
 * Live countdown timer to WEDDING_CONFIG.weddingDateISO.
 */
function initCountdown() {
  const daysEl = document.getElementById('cdDays');
  const hoursEl = document.getElementById('cdHours');
  const minutesEl = document.getElementById('cdMinutes');
  const secondsEl = document.getElementById('cdSeconds');
  const statusEl = document.getElementById('countdownStatus');

  if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

  const targetTime = new Date(WEDDING_CONFIG.weddingDateISO).getTime();

  const pad = (value) => String(value).padStart(2, '0');

  const update = () => {
    const now = Date.now();
    const diff = targetTime - now;

    if (Number.isNaN(targetTime)) {
      if (statusEl) statusEl.textContent = 'Date to be announced soon.';
      return;
    }

    if (diff <= 0) {
      daysEl.textContent = '00';
      hoursEl.textContent = '00';
      minutesEl.textContent = '00';
      secondsEl.textContent = '00';
      if (statusEl) {
        statusEl.textContent = 'Today is the day! We cannot wait to celebrate with you.';
      }
      return;
    }

    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    daysEl.textContent = pad(days);
    hoursEl.textContent = pad(hours);
    minutesEl.textContent = pad(minutes);
    secondsEl.textContent = pad(seconds);

    if (statusEl) {
      statusEl.textContent = `${WEDDING_CONFIG.weddingDateDisplay} · ${WEDDING_CONFIG.venueShort}`;
    }
  };

  update();
  setInterval(update, 1000);
}

/**
 * Mobile navigation drawer toggle.
 */
function initMobileMenu() {
  const menuBtn = document.getElementById('navMenuBtn');
  const drawer = document.getElementById('mobileDrawer');
  const nav = document.getElementById('siteNav');
  if (!menuBtn || !drawer) return;

  const closeDrawer = () => {
    drawer.classList.remove('open');
    menuBtn.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    menuBtn.setAttribute('aria-expanded', 'false');
  };

  menuBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    const isOpen = drawer.classList.toggle('open');
    menuBtn.classList.toggle('is-open', isOpen);
    drawer.setAttribute('aria-hidden', String(!isOpen));
    menuBtn.setAttribute('aria-expanded', String(isOpen));
  });

  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeDrawer);
  });

  document.addEventListener('click', (event) => {
    if (!drawer.classList.contains('open')) return;
    if (!drawer.contains(event.target) && (!nav || !nav.contains(event.target))) {
      closeDrawer();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && drawer.classList.contains('open')) {
      closeDrawer();
      menuBtn.focus();
    }
  });
}

/**
 * Reveals content cards smoothly as the user scrolls down.
 */
function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal-up');
  if (!elements.length) return;

  if (!('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: '0px 0px -30px 0px' }
  );

  elements.forEach((el) => observer.observe(el));
}

/**
 * Interactive RSVP form with validation, attendance toggling, and localStorage persistence.
 */
function initRsvpForm() {
  const STORAGE_KEY = 'rt_wedding_rsvp_v1';
  const form = document.getElementById('rsvpForm');
  const attendingDetails = document.getElementById('attendingDetails');
  const confirmation = document.getElementById('rsvpConfirmation');
  const confirmationHeading = document.getElementById('confirmationHeading');
  const confirmationSummary = document.getElementById('confirmationSummary');
  const editBtn = document.getElementById('editRsvpBtn');

  const nameInput = document.getElementById('guestName');
  const phoneInput = document.getElementById('guestPhone');
  const nameError = document.getElementById('guestNameError');
  const phoneError = document.getElementById('guestPhoneError');
  const countSelect = document.getElementById('guestCount');
  const submitBtn = document.getElementById('rsvpSubmitBtn');
  const submitError = document.getElementById('rsvpSubmitError');

  if (!form || !confirmation) return;

  const getAttendance = () => {
    const checked = form.querySelector('input[name="attendance"]:checked');
    return checked ? checked.value : 'accept';
  };

  const syncAttendanceVisibility = () => {
    const isAccepting = getAttendance() === 'accept';
    if (attendingDetails) {
      attendingDetails.classList.toggle('is-hidden', !isAccepting);
    }
  };

  form.querySelectorAll('input[name="attendance"]').forEach((radio) => {
    radio.addEventListener('change', syncAttendanceVisibility);
  });

  const showConfirmation = (data) => {
    form.hidden = true;
    confirmation.hidden = false;

    if (data.attendance === 'accept') {
      const contact = data.phone || data.email || '';
      confirmationHeading.textContent = `We Can’t Wait to Celebrate With You, ${data.name}!`;
      confirmationSummary.textContent =
        `Confirmed for ${data.guestCount} ${Number(data.guestCount) === 1 ? 'guest' : 'guests'}. ` +
        (contact ? `Your RSVP has been recorded for ${contact}.` : 'Your RSVP has been recorded.');
    } else {
      confirmationHeading.textContent = `Thank You for Letting Us Know, ${data.name}`;
      confirmationSummary.textContent =
        `We will miss having you there in person, and we truly appreciate your warm wishes.`;
    }
  };

  const populateForm = (data) => {
    if (nameInput && data.name) nameInput.value = data.name;
    if (phoneInput && data.phone) phoneInput.value = data.phone;
    if (countSelect && data.guestCount) countSelect.value = data.guestCount;
    if (data.attendance) {
      const radio = form.querySelector(`input[name="attendance"][value="${data.attendance}"]`);
      if (radio) radio.checked = true;
    }
    syncAttendanceVisibility();
  };

  // Restore saved RSVP if present
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      populateForm(parsed);
      showConfirmation(parsed);
    }
  } catch {
    // Ignore storage access errors in restricted browsing contexts
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const name = nameInput.value.trim();
    const phone = phoneInput.value.trim();
    let valid = true;

    nameError.textContent = '';
    phoneError.textContent = '';
    if (submitError) submitError.textContent = '';

    if (!name) {
      nameError.textContent = 'Please enter your full name.';
      valid = false;
    }

    const phoneDigits = phone.replace(/\D/g, '');
    const phoneCharsValid = /^[+\d\s().-]+$/.test(phone);
    if (!phone || !phoneCharsValid || phoneDigits.length < 7 || phoneDigits.length > 15) {
      phoneError.textContent = 'Please enter a valid phone number.';
      valid = false;
    }

    if (!valid) return;

    const attendance = getAttendance();
    const payload = {
      name,
      phone,
      attendance,
      guestCount: attendance === 'accept' ? countSelect.value : '0',
      submittedAt: new Date().toISOString()
    };

    const sheetUrl = (WEDDING_CONFIG.rsvpSheetUrl || '').trim();
    if (sheetUrl) {
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending RSVP...';
      }

      try {
        await fetch(sheetUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(payload)
        });
      } catch {
        if (submitError) {
          submitError.textContent = 'Could not send your RSVP right now. Please check your internet connection and try again.';
        }
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Send RSVP';
        }
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Send RSVP';
      }
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota / privacy errors
    }

    showConfirmation(payload);
  });

  if (editBtn) {
    editBtn.addEventListener('click', () => {
      confirmation.hidden = true;
      form.hidden = false;
      syncAttendanceVisibility();
    });
  }

  syncAttendanceVisibility();
}
