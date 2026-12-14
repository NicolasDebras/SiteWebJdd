// ─── RECHARGEMENT : RETOUR EN HAUT ────────────────────────
// Au rechargement, le navigateur remettait la page là où on était, ou sur
// la section #services si l'adresse l'avait gardée (bouton « Voir les
// prestations ») : on repart du haut, sur la photo d'ouverture.
// Le bouton retour et les liens vers une section ne changent pas.
(() => {
  const nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  if (!nav || nav.type !== 'reload') return;
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
    window.addEventListener('pagehide', () => { history.scrollRestoration = 'auto'; });
  }
  if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
  const enHaut = () => window.scrollTo({ top: 0, behavior: 'instant' });
  enHaut();
  window.addEventListener('load', enHaut, { once: true });
})();

// ─── NAVIGATION ───────────────────────────────────────────
const navbar    = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');
const navOverlay = document.getElementById('navOverlay');

function updateNav() {
  if (window.scrollY > 40) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
}
updateNav();
window.addEventListener('scroll', updateNav, { passive: true });

function openMenu() {
  hamburger.classList.add('open');
  navLinks.classList.add('open');
  navOverlay.classList.add('active');
  hamburger.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
}
function closeMenu() {
  hamburger.classList.remove('open');
  navLinks.classList.remove('open');
  navOverlay.classList.remove('active');
  hamburger.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}

hamburger.addEventListener('click', () => {
  navLinks.classList.contains('open') ? closeMenu() : openMenu();
});
navOverlay.addEventListener('click', closeMenu);
navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));

// ─── COPYRIGHT YEAR ───────────────────────────────────────
const copyrightYear = document.getElementById('copyrightYear');
if (copyrightYear) copyrightYear.textContent = new Date().getFullYear();

// ─── SCROLL FADE-IN ───────────────────────────────────────
const fadeEls = document.querySelectorAll('.fade-in');
if (fadeEls.length) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  // Seuil à 0 : un long article (pages prestations sur téléphone) ne montre
  // jamais 12 % de sa hauteur sur le premier écran et restait invisible.
  }, { threshold: 0, rootMargin: '0px 0px -40px 0px' });
  fadeEls.forEach(el => io.observe(el));
}

// ─── SERVICE CARD MODAL ────────────────────────────────────
const serviceModal = document.getElementById('serviceModal');
if (serviceModal) {
  const modalIcon  = document.getElementById('modalIcon');
  // L'image de la fenêtre n'existe pas dans le HTML (pas de <img> sans src) :
  // elle est créée à la première ouverture.
  let modalImage = null;
  function getModalImage() {
    if (!modalImage) {
      modalImage = document.createElement('img');
      modalImage.className = 'modal-image';
      modalImage.width = 440;
      modalImage.height = 603;
      modalIcon.parentNode.insertBefore(modalImage, modalIcon);
    }
    return modalImage;
  }
  const modalTitle = document.getElementById('modalTitle');
  const modalTag   = document.getElementById('modalTag');
  const modalDuration = document.getElementById('modalDuration');
  const modalPrice = document.getElementById('modalPrice');
  const modalPriceRow = document.getElementById('modalPriceRow');
  const modalBody  = document.getElementById('modalBody');
  const modalClose = document.getElementById('modalClose');
  const modalLink  = document.getElementById('modalLink');
  let lastFocused = null;

  function openModal(card) {
    const icon     = card.querySelector('.service-icon svg');
    const title    = card.querySelector('h3');
    const tag      = card.querySelector('.service-tag');
    const duration = card.querySelector('.service-duration');
    const detail   = card.querySelector('.service-detail p');
    const image    = card.dataset.image;
    const price    = card.dataset.price;

    modalDuration.textContent = duration ? duration.textContent : '';
    modalDuration.style.display = duration ? '' : 'none';

    modalPrice.textContent = price || '';
    modalPriceRow.style.display = price ? '' : 'none';

    if (image) {
      const img = getModalImage();
      img.src = image;
      img.alt = '';
      img.classList.add('show');
      modalIcon.style.display = 'none';
    } else {
      if (modalImage) {
        modalImage.classList.remove('show');
        modalImage.removeAttribute('src');
      }
      modalIcon.style.display = '';
    }

    modalIcon.innerHTML = icon ? icon.outerHTML : '';
    modalTitle.textContent = title ? title.textContent : '';
    modalTag.textContent = tag ? tag.textContent : '';
    modalTag.style.display = tag ? '' : 'none';
    modalBody.textContent = detail ? detail.textContent : '';

    const pageLink = card.querySelector('a.service-toggle');
    if (modalLink) {
      modalLink.style.display = pageLink ? '' : 'none';
      if (pageLink) modalLink.href = pageLink.getAttribute('href');
    }

    lastFocused = document.activeElement;
    serviceModal.classList.add('open');
    serviceModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    modalClose.focus();
  }

  function closeModal() {
    serviceModal.classList.remove('open');
    serviceModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (lastFocused) lastFocused.focus();
  }

  // Clic sur la carte : aperçu dans la fenêtre. Le lien « Voir le détail » mène
  // directement à la page de la prestation (et reste accessible au clavier).
  document.querySelectorAll('.service-card[data-expandable]').forEach(card => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      openModal(card);
    });
  });

  modalClose.addEventListener('click', closeModal);
  serviceModal.addEventListener('click', (e) => {
    if (e.target === serviceModal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && serviceModal.classList.contains('open')) closeModal();
  });
}

// ─── ZONE MAP ─────────────────────────────────────────────
// Leaflet (CSS + JS) n'est chargé qu'à l'approche de la carte, pour ne pas
// bloquer l'affichage de la page.
const zoneMapEl = document.getElementById('zoneMap');
const LEAFLET = {
  css: 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
  cssSri: 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=',
  js: 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',
  jsSri: 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=',
};

function loadLeaflet() {
  return new Promise((resolve, reject) => {
    if (window.L) return resolve();
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = LEAFLET.css;
    link.integrity = LEAFLET.cssSri;
    link.crossOrigin = '';
    document.head.appendChild(link);
    const script = document.createElement('script');
    script.src = LEAFLET.js;
    script.integrity = LEAFLET.jsSri;
    script.crossOrigin = '';
    script.onload = () => resolve();
    script.onerror = reject;
    document.body.appendChild(script);
  });
}

if (zoneMapEl) {
  const startMap = () => loadLeaflet().then(initZoneMap).catch(() => {});
  if ('IntersectionObserver' in window) {
    const mapObserver = new IntersectionObserver((entries) => {
      if (entries.some(e => e.isIntersecting)) {
        mapObserver.disconnect();
        startMap();
      }
    }, { rootMargin: '300px 0px' });
    mapObserver.observe(zoneMapEl);
  } else {
    startMap();
  }
}

function initZoneMap() {
  const isSmallScreen = window.matchMedia('(max-width: 768px)').matches;
  const zoneCenter = [46.1897, -1.0742];
  const zoneMap = L.map(zoneMapEl, {
    scrollWheelZoom: false,
    zoomControl: true,
    dragging: !isSmallScreen,
    touchZoom: !isSmallScreen,
  }).setView(zoneCenter, 9);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 18,
  }).addTo(zoneMap);

  const zoneCircle = L.circle(zoneCenter, {
    radius: 15000,
    color: '#e5342b',
    weight: 2,
    fillColor: '#256f9a',
    fillOpacity: 0.12,
  }).addTo(zoneMap);

  L.marker(zoneCenter).addTo(zoneMap).bindPopup('Latitude Canine — Dompierre-sur-Mer');

  zoneMap.fitBounds(zoneCircle.getBounds(), { padding: [10, 10] });
}

// ─── CONTACT FORM ─────────────────────────────────────────
const form = document.getElementById('contactForm');
if (form) {
  const formWrap    = document.getElementById('formWrap');
  const formSuccess = document.getElementById('formSuccess');

  // Sujet prérempli quand on arrive depuis une prestation (contact.html?sujet=chiot)
  const sujetDemande = new URLSearchParams(location.search).get('sujet');
  const sujetSelect  = document.getElementById('sujet');
  if (sujetDemande && sujetSelect && sujetSelect.querySelector(`option[value="${CSS.escape(sujetDemande)}"]`)) {
    sujetSelect.value = sujetDemande;
  }

  function validateField(field) {
    const errEl = document.getElementById(field.id + '-error');
    let msg = '';

    if (field.required && !field.value.trim()) {
      msg = 'Ce champ est obligatoire.';
    } else if (field.type === 'email' && field.value.trim()) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim())) {
        msg = 'Adresse email invalide.';
      }
    } else if (field.type === 'tel' && field.value.trim()) {
      if (!/^[\d\s\+\-\(\)\.]{6,20}$/.test(field.value.trim())) {
        msg = 'Numéro de téléphone invalide.';
      }
    }

    if (msg) {
      field.classList.add('is-error');
      if (errEl) { errEl.textContent = msg; errEl.classList.add('show'); }
      return false;
    } else {
      field.classList.remove('is-error');
      if (errEl) errEl.classList.remove('show');
      return true;
    }
  }

  // Live validation on blur
  form.querySelectorAll('.form-control').forEach(field => {
    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('input', () => {
      if (field.classList.contains('is-error')) validateField(field);
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    let valid = true;
    form.querySelectorAll('.form-control').forEach(field => {
      if (!validateField(field)) valid = false;
    });
    if (!valid) return;

    const submitBtn = form.querySelector('.btn-submit');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Envoi en cours…';
    submitBtn.disabled = true;

    try {
      const res = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { 'Accept': 'application/json' },
      });

      const data = await res.json().catch(() => null);
      const failed = !res.ok || (data && (data.success === false || data.success === 'false'));

      if (failed) throw new Error(data && data.message ? data.message : 'Submission failed');

      formWrap.style.display = 'none';
      formSuccess.hidden = false;
      formSuccess.classList.add('show');
    } catch {
      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
      alert('Une erreur est survenue. Veuillez réessayer ou nous contacter directement par téléphone.');
    }
  });
}

// ─── PHOTOS (tirages) ─────────────────────────────────────
// Rien ne bouge si l'utilisateur a demandé à réduire les animations.
const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// 1. Chaque tirage est « posé » sur la table quand il entre dans l'écran.
//    Une fois posé, on retire les classes d'animation pour que le survol
//    réagisse sans le délai d'arrivée.
const tirages = document.querySelectorAll('.tirage.a-poser');
if (tirages.length && !calme && 'IntersectionObserver' in window) {
  const poseObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const t = e.target;
      poseObserver.unobserve(t);
      t.classList.add('pose');
      t.addEventListener('transitionend', function fin(ev) {
        if (ev.propertyName !== 'transform') return;
        t.removeEventListener('transitionend', fin);
        t.classList.remove('a-poser', 'pose');
      });
    });
  }, { threshold: 0.2 });
  tirages.forEach(t => poseObserver.observe(t));
} else {
  tirages.forEach(t => t.classList.remove('a-poser'));
}

// 2. Flipbook : photos prises à la suite, jouées comme une petite animation
//    (le chiot tourne la tête vers l'éducateur), seulement quand c'est visible.
document.querySelectorAll('.flip').forEach(flip => {
  const images = flip.querySelectorAll('img');
  if (calme || images.length < 2) return;
  // Ordre et durée de chaque image (ms), dans data-sequence : "2:1400,1:300,0:2400,1:300"
  const sequence = (flip.dataset.sequence || '')
    .split(',').filter(Boolean)
    .map(s => s.split(':').map(Number));
  if (!sequence.length) return;
  let pas = 0, minuteur = null;
  const montrer = (i) => images.forEach((img, k) => img.classList.toggle('on', k === i));
  const suivant = () => {
    const [i, duree] = sequence[pas];
    montrer(i);
    pas = (pas + 1) % sequence.length;
    minuteur = setTimeout(suivant, duree);
  };
  const flipObserver = new IntersectionObserver((entries) => {
    const visible = entries[entries.length - 1].isIntersecting;
    if (visible && !minuteur) suivant();
    if (!visible && minuteur) { clearTimeout(minuteur); minuteur = null; }
  }, { threshold: 0.4 });
  flipObserver.observe(flip);
});

// 3. Vidéos : lecture seulement à l'écran (et chargement à ce moment-là).
document.querySelectorAll('video[data-auto]').forEach(video => {
  if (calme) return;
  const videoObserver = new IntersectionObserver((entries) => {
    const visible = entries[entries.length - 1].isIntersecting;
    if (visible) video.play().catch(() => {});
    else video.pause();
  }, { threshold: 0.35 });
  videoObserver.observe(video);
});

// 4. Parallaxe légère : sur la table de l'accueil, les tirages glissent
//    à des vitesses un peu différentes (--v) pendant le défilement.
const table = document.querySelector('.terrain-table');
if (table && !calme) {
  const grandEcran = window.matchMedia('(min-width: 761px)');
  let prevu = false;
  const parallaxe = () => {
    prevu = false;
    if (!grandEcran.matches) return;
    const r = table.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) return;
    // 0 quand la table est au centre de l'écran, ±1 aux bords
    const p = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
    table.style.setProperty('--px', (p * 60).toFixed(1));
  };
  window.addEventListener('scroll', () => {
    if (!prevu) { prevu = true; requestAnimationFrame(parallaxe); }
  }, { passive: true });
  parallaxe();
}

// 5. Visionneuse : un clic sur un tirage de l'accueil l'ouvre en grand,
//    avec un lien vers la prestation. Sans JavaScript, le lien mène
//    directement à la prestation.
const visionneuse = document.getElementById('visionneuse');
if (visionneuse && typeof visionneuse.showModal === 'function') {
  const vImg   = visionneuse.querySelector('img');
  const vVideo = visionneuse.querySelector('video');
  const vLien  = visionneuse.querySelector('.visionneuse-lien');
  const vFermer = visionneuse.querySelector('.visionneuse-fermer');

  const montrerImage = (src, alt) => {
    vVideo.hidden = true;
    vVideo.pause();
    vVideo.removeAttribute('src');
    vImg.hidden = false;
    vImg.src = src;
    vImg.alt = alt;
  };
  const ouvrir = (lien) => {
    // Sans lien vers une prestation (pages intérieures), le bouton est masqué
    if (vLien) vLien.hidden = !lien;
    if (lien) { vLien.href = lien.href; vLien.textContent = lien.texte; }
    visionneuse.showModal();
    vFermer.focus();
  };

  // Accueil : photos de « Sur le terrain », avec un lien vers la prestation
  document.querySelectorAll('.terrain-item .tirage').forEach(t => {
    t.addEventListener('click', (e) => {
      e.preventDefault();
      const video = t.querySelector('video');
      if (video) {
        vImg.hidden = true;
        vImg.removeAttribute('src');
        vVideo.hidden = false;
        vVideo.poster = video.poster;
        vVideo.src = video.currentSrc || video.querySelector('source').src;
        vVideo.play().catch(() => {});
      } else {
        const img = t.querySelector('img.on') || t.querySelector('img');
        montrerImage(t.dataset.grand || img.currentSrc || img.src, img.alt);
      }
      ouvrir({ href: t.getAttribute('href'), texte: t.dataset.prestation || 'Voir la prestation' });
    });
  });

  // Pages intérieures : un clic sur une photo l'agrandit
  document.querySelectorAll('.tirage .zoom').forEach(a => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      montrerImage(a.href, a.querySelector('img').alt);
      ouvrir(null);
    });
  });

  const fermer = () => visionneuse.close();
  vFermer.addEventListener('click', fermer);
  visionneuse.addEventListener('click', (e) => { if (e.target === visionneuse) fermer(); });
  visionneuse.addEventListener('close', () => { vVideo.pause(); });
}

// ─── TRANSITION ENTRE LES PAGES ───────────────────────────
// La photo d'une prestation (accueil) et celle de sa page portent le même
// data-vt. Le nom de transition n'est posé qu'au moment de changer de page,
// et seulement si la photo est à l'écran : sinon elle traverserait l'écran.
const nomFichier = (url) => (url ? new URL(url).pathname.split('/').pop() || 'index.html' : '');
const aLEcran = (el) => {
  const r = el.getBoundingClientRect();
  return r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth;
};
// Photo de cette page qui correspond à l'autre page de la navigation
function photoLiee(autrePage) {
  if (nomFichier(location.href) === 'index.html') {
    return autrePage ? document.querySelector(`.terrain-item .tirage[href="${autrePage}"]`) : null;
  }
  // Page prestation : la photo n'est liée qu'à l'accueil
  return autrePage === 'index.html' ? document.querySelector('.tirage-flottant[data-vt]') : null;
}
const nommer = (el, vt) => { if (el) el.style.viewTransitionName = el.dataset.vt; vt.finished.finally(() => { if (el) el.style.viewTransitionName = ''; }); };

// Départ : on nomme la photo si elle est visible
window.addEventListener('pageswap', (e) => {
  if (!e.viewTransition || !e.activation) return;
  const el = photoLiee(nomFichier(e.activation.entry.url));
  nommer(el && aLEcran(el) ? el : null, e.viewTransition);
});

// Arrivée : on nomme la photo d'arrivée et on affiche tout de suite
// ce qui est à l'écran (sans attendre les animations d'apparition)
window.addEventListener('pagereveal', (e) => {
  if (!e.viewTransition) return;
  const depuis = window.navigation && navigation.activation && navigation.activation.from;
  const el = photoLiee(depuis ? nomFichier(depuis.url) : '');
  const root = document.documentElement;
  root.classList.add('vt-arrivee');
  document.querySelectorAll('.fade-in, .tirage.a-poser').forEach(x => {
    if (!aLEcran(x)) return;
    x.classList.add('visible');
    x.classList.remove('a-poser');
  });
  // La photo arrive de l'accueil déjà développée : on ne rejoue pas l'effet
  if (el) el.classList.remove('a-poser'), el.classList.add('developpee');
  nommer(el, e.viewTransition);
  e.viewTransition.finished.finally(() => root.classList.remove('vt-arrivee'));
});

// Depuis la visionneuse : on la ferme avant de partir, pour que la photo
// s'envole depuis la table
const lienVisionneuse = document.querySelector('.visionneuse-lien');
if (lienVisionneuse) {
  lienVisionneuse.addEventListener('click', () => {
    const v = document.getElementById('visionneuse');
    if (v && v.open) v.close();
  });
}

// ─── CARTES DES PRESTATIONS : ICÔNES ANIMÉES ──────────────
// L'icône joue son animation une fois quand la carte arrive à l'écran.
const cartes = document.querySelectorAll('.services-grid .service-card');
if (cartes.length && !calme && 'IntersectionObserver' in window) {
  const carteObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const carte = e.target;
      carteObserver.unobserve(carte);
      // petit décalage pour ne pas tout lancer au même instant
      setTimeout(() => {
        carte.classList.add('joue');
        setTimeout(() => carte.classList.remove('joue'), 3500);
      }, 250 + Math.random() * 400);
    });
  }, { threshold: 0.5 });
  cartes.forEach(c => carteObserver.observe(c));
}

// Le chien dessiné de la carte sort du coin au survol (ordinateur seulement).
// L'image n'est ajoutée qu'au premier survol.
if (!calme && window.matchMedia('(hover: hover) and (min-width: 769px)').matches) {
  cartes.forEach(carte => {
    if (!carte.dataset.image) return;
    carte.addEventListener('mouseenter', () => {
      if (carte.querySelector('.carte-chien')) return;
      const chien = document.createElement('img');
      chien.className = 'carte-chien';
      chien.src = carte.dataset.image;
      chien.alt = '';
      chien.width = 104;
      chien.height = 143;
      carte.appendChild(chien);
      // on attend l'image, puis une image d'écran, pour que le chien glisse
      const pret = () => requestAnimationFrame(() => requestAnimationFrame(() => chien.classList.add('prete')));
      (chien.decode ? chien.decode() : Promise.resolve()).then(pret, pret);
    }, { once: true });
  });
}
