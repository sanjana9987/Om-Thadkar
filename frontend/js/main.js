// ====================================================================
// OM THADKAR ARTIST PORTFOLIO - MAIN FRONTEND SCRIPT
// Dynamically fetches and reflects all settings, live art & exhibitions,
// with instant real-time auto-synchronization across all devices & tabs
// ====================================================================

let siteSettings = {};

function initArtworkModals() {
  // Artwork modal event delegation active
}

document.addEventListener('DOMContentLoaded', async () => {
  await loadWebsiteSettings();
  initNavbarScroll();
  initContactForms();
  initArtworkModals();
  await loadHomeFeaturedExhibitions();
  await loadHomeFeaturedArtworks();
  initLiveSync();
});

// Load live website settings from API
async function loadWebsiteSettings(isLiveUpdate = false) {
  try {
    const url = `/api/settings/public?t=${Date.now()}`;
    const res = await fetch(url);
    const data = await res.json();
    if (data.success && data.settings) {
      siteSettings = data.settings;
      applyWebsiteSettings(siteSettings, isLiveUpdate);
    }
  } catch (err) {
    console.warn('[Settings] Failed to fetch live settings from API:', err);
  }
}

function formatOmThadkarHeading(text) {
  if (!text) return '';
  if (/^om\s+thadkar$/i.test(text.trim())) {
    return 'O<span class="name-sub">M</span> T<span class="name-sub">HADKAR</span>';
  }
  return text;
}

// Apply settings to DOM elements with matching data attributes
function applyWebsiteSettings(s, isLiveUpdate = false) {
  const cacheBust = `?v=${Date.now()}`;

  // Update Artist Name
  document.querySelectorAll('[data-setting="artist_name"]').forEach(el => {
    if (s.artist_name) {
      el.innerHTML = formatOmThadkarHeading(s.artist_name);
      el.classList.add('font-om-thadkar');
    }
  });

  // Update Hero Heading
  document.querySelectorAll('[data-setting="hero_heading"]').forEach(el => {
    if (s.hero_heading) {
      el.innerHTML = formatOmThadkarHeading(s.hero_heading);
      el.classList.add('font-om-thadkar');
    }
  });

  // Update Hero Subheading
  document.querySelectorAll('[data-setting="hero_subheading"]').forEach(el => {
    if (s.hero_subheading) el.textContent = s.hero_subheading;
  });

  // Update Hero Intro
  document.querySelectorAll('[data-setting="artist_short_intro"]').forEach(el => {
    if (s.artist_short_intro && !s.artist_short_intro.includes('captivating visual harmony')) {
      el.textContent = s.artist_short_intro;
    } else {
      el.textContent = 'Translating the archaic beauty of charcoal and graphite into breathtaking hyper-realistic masterpieces that delight the soul.';
    }
  });

  // Update Hero Image with cache busting on live updates
  if (s.hero_image) {
    document.querySelectorAll('[data-setting="hero_image"]').forEach(img => {
      const srcBase = s.hero_image.split('?')[0];
      img.src = srcBase + cacheBust;
    });
  }

  // Update Logo with cache busting on live updates
  if (s.website_logo) {
    document.querySelectorAll('[data-setting="website_logo"]').forEach(img => {
      const srcBase = s.website_logo.split('?')[0];
      img.src = srcBase + cacheBust;
    });
  }

  // Update Portrait with cache busting on live updates
  if (s.artist_portrait) {
    document.querySelectorAll('[data-setting="artist_portrait"]').forEach(img => {
      const srcBase = s.artist_portrait.split('?')[0];
      img.src = srcBase + cacheBust;
    });
  }

  // Update Biography
  if (s.artist_biography) {
    document.querySelectorAll('[data-setting="artist_biography"]').forEach(el => {
      const bioText = s.artist_biography.trim();
      const splitPhrase = 'mainstream career.';
      if (bioText.includes(splitPhrase)) {
        const parts = bioText.split(splitPhrase);
        const p1 = (parts[0] + splitPhrase).trim();
        const p2 = parts.slice(1).join(splitPhrase).trim();
        el.innerHTML = `<p class="lead-art mb-3">${p1}</p>${p2 ? `<p class="bio-body-text mb-4">${p2}</p>` : ''}`;
      } else {
        el.innerHTML = `<p class="lead-art mb-3">${bioText}</p>`;
      }
    });
  }

  // Update Contact Info
  if (s.contact_number) {
    document.querySelectorAll('[data-setting="contact_number"]').forEach(el => {
      el.textContent = s.contact_number;
      if (el.tagName === 'A') el.href = `tel:${s.contact_number.replace(/\s+/g, '')}`;
    });
  }

  if (s.contact_email) {
    document.querySelectorAll('[data-setting="contact_email"]').forEach(el => {
      if (el.classList.contains('footer-social-icon') || el.classList.contains('social-email') || el.querySelector('i')) {
        if (el.tagName === 'A') el.href = `mailto:${s.contact_email}`;
      } else {
        el.textContent = s.contact_email;
        if (el.tagName === 'A') el.href = `mailto:${s.contact_email}`;
      }
    });
  }

  if (s.whatsapp_url) {
    document.querySelectorAll('[data-setting="whatsapp_url"]').forEach(el => {
      if (el.tagName === 'A') el.href = s.whatsapp_url;
    });
  }

  if (s.whatsapp_number) {
    document.querySelectorAll('[data-setting="whatsapp_number"]').forEach(el => {
      el.textContent = s.whatsapp_number;
      if (el.tagName === 'A') el.href = s.whatsapp_url || `https://wa.me/${s.whatsapp_number.replace(/\D/g, '')}`;
    });
  }

  if (s.contact_location) {
    let loc = s.contact_location.trim();
    if (loc === 'Mumbai, Maharashtra' || loc === 'Mumbai & Latur, Maharashtra' || loc === 'Mumbai & Latur, Maharashtra, India') {
      loc = 'Mumbai, Maharashtra, India';
    }
    document.querySelectorAll('[data-setting="contact_location"]').forEach(el => {
      el.textContent = loc;
    });
  }

  if (s.instagram_handle) {
    document.querySelectorAll('[data-setting="instagram_handle"]').forEach(el => {
      el.textContent = s.instagram_handle;
    });
  }

  if (s.instagram_url) {
    document.querySelectorAll('[data-setting="instagram_url"]').forEach(el => {
      if (el.tagName === 'A') el.href = s.instagram_url;
    });
  }

  if (s.facebook_url) {
    document.querySelectorAll('[data-setting="facebook_url"]').forEach(el => {
      if (el.tagName === 'A') el.href = s.facebook_url;
    });
  }

  if (s.x_url || s.twitter_url) {
    const xUrl = s.x_url || s.twitter_url;
    document.querySelectorAll('[data-setting="x_url"], [data-setting="twitter_url"]').forEach(el => {
      if (el.tagName === 'A') el.href = xUrl;
    });
  }

  if (s.linkedin_url) {
    document.querySelectorAll('[data-setting="linkedin_url"]').forEach(el => {
      if (el.tagName === 'A') el.href = s.linkedin_url;
    });
  }

  if (s.footer_copyright) {
    document.querySelectorAll('[data-setting="footer_copyright"]').forEach(el => {
      // Only update if database value includes TechLeaper, otherwise preserve the HTML link
      if (s.footer_copyright.includes('TechLeaper')) {
        el.innerHTML = s.footer_copyright;
      }
    });
  }

  if (s.footer_about) {
    document.querySelectorAll('[data-setting="footer_about"]').forEach(el => {
      el.textContent = s.footer_about;
    });
  }
}

// Navbar scroll listener
function initNavbarScroll() {
  const nav = document.querySelector('.navbar-artist');
  if (!nav) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  });
}

// Contact form AJAX handler
function initContactForms() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = form.querySelector('button[type="submit"]');
    const alertBox = document.getElementById('contactFormAlert');
    const originalText = submitBtn ? submitBtn.innerHTML : 'Send Message';

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Sending...';
    }

    const payload = {
      name: form.querySelector('[name="name"]').value,
      email: form.querySelector('[name="email"]').value,
      phone: form.querySelector('[name="phone"]') ? form.querySelector('[name="phone"]').value : '',
      subject: form.querySelector('[name="subject"]') ? form.querySelector('[name="subject"]').value : 'General Enquiry',
      message: form.querySelector('[name="message"]').value,
      artwork_id: form.querySelector('[name="artwork_id"]') ? form.querySelector('[name="artwork_id"]').value : null
    };

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (alertBox) {
        alertBox.className = data.success ? 'alert alert-dark mt-3' : 'alert alert-danger mt-3';
        alertBox.innerHTML = `<strong>${data.success ? 'Success!' : 'Error:'}</strong> ${data.message}`;
        alertBox.classList.remove('d-none');
      }

      if (data.success) {
        form.reset();
      }
    } catch (err) {
      if (alertBox) {
        alertBox.className = 'alert alert-danger mt-3';
        alertBox.innerHTML = '<strong>Error:</strong> Network error. Please try again or call the studio directly.';
        alertBox.classList.remove('d-none');
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
      }
    }
  });
}

// Artwork Lightbox Modal

// ====================================================================
// RESILIENT OFFLINE & ONLINE ARTWORK LIGHTBOX MODAL ENGINE
// Guaranteed to open instantly (0ms) from embedded catalogue
// Enriched asynchronously via API when available
// ====================================================================
var FALLBACK_ARTWORKS = window.FALLBACK_ARTWORKS || [
  {
    "id": 1,
    "title": "The Devotion",
    "slug": "the-devotion-2020",
    "dimensions": "36\" x 48\"",
    "medium": "Charcoal Pencils on White Paper",
    "year": 2020,
    "category_id": 1,
    "category_name": "Spiritual & Divine",
    "category_slug": "spiritual-divine",
    "image_url": "/uploads/artworks/the-devotion-2020.jpg",
    "description": "A magnificent devotional composition capturing saintly piety and deep emotional reverence with delicate charcoal light play.",
    "is_featured": 1,
    "display_order": 1
  },
  {
    "id": 2,
    "title": "Naad",
    "slug": "naad-2017",
    "dimensions": "45\" x 40\"",
    "medium": "Charcoal Pencils on White Paper",
    "year": 2017,
    "category_id": 3,
    "category_name": "Music & Expression",
    "category_slug": "music-expression",
    "image_url": "/uploads/artworks/naad-2017.jpg",
    "description": "The primordial resonance of rhythm and devotion rendered through delicate strokes of charcoal and graphite.",
    "is_featured": 0,
    "display_order": 2
  },
  {
    "id": 3,
    "title": "Naaz",
    "slug": "naaz-2019",
    "dimensions": "36\" x 48\"",
    "medium": "Charcoal Pencils on White Paper",
    "year": 2019,
    "category_id": 3,
    "category_name": "Music & Expression",
    "category_slug": "music-expression",
    "image_url": "/uploads/artworks/naaz-2019.jpg",
    "description": "Graceful aesthetic poise capturing the pride and melodious poise of classical classical performing art.",
    "is_featured": 1,
    "display_order": 3
  },
  {
    "id": 4,
    "title": "Grace",
    "slug": "grace-2022",
    "dimensions": "44\" x 34\"",
    "medium": "Charcoal Pencils on White Paper",
    "year": 2022,
    "category_id": 2,
    "category_name": "Wild Spirit & Equine",
    "category_slug": "wild-spirit-equine",
    "image_url": "/uploads/artworks/grace-2022.jpg",
    "description": "Subtle elegance combined with equine strength, exhibiting refined shading, anatomy, and gentle paper illumination.",
    "is_featured": 1,
    "display_order": 4
  },
  {
    "id": 5,
    "title": "Mighty Rush",
    "slug": "mighty-rush-2025",
    "dimensions": "36\" x 48\"",
    "medium": "Charcoal Pencils on Linen Canvas",
    "year": 2025,
    "category_id": 2,
    "category_name": "Wild Spirit & Equine",
    "category_slug": "wild-spirit-equine",
    "image_url": "/uploads/artworks/mighty-rush-2025.png",
    "description": "Breathtaking dynamism on linen canvas, showcasing charging stallions emerging from atmospheric charcoal smoke.",
    "is_featured": 1,
    "display_order": 5
  },
  {
    "id": 6,
    "title": "Euphonic",
    "slug": "euphonic-2022",
    "dimensions": "36\" x 48\"",
    "medium": "Charcoal Pencils on White Paper",
    "year": 2022,
    "category_id": 3,
    "category_name": "Music & Expression",
    "category_slug": "music-expression",
    "image_url": "/uploads/artworks/euphonic-2022.jpg",
    "description": "Visual harmony translating the sweetness of sound and instrumental resonance onto crisp white archival paper.",
    "is_featured": 0,
    "display_order": 6
  },
  {
    "id": 7,
    "title": "Mauli",
    "slug": "mauli-2018",
    "dimensions": "33\" x 27\"",
    "medium": "Charcoal Pencils on White Paper",
    "year": 2018,
    "category_id": 1,
    "category_name": "Spiritual & Divine",
    "category_slug": "spiritual-divine",
    "image_url": "/uploads/artworks/mauli-2018.jpg",
    "description": "Vithoba devotee icon depicting the profound Warkari pilgrimage spirit and boundless spiritual surrender.",
    "is_featured": 1,
    "display_order": 7
  },
  {
    "id": 8,
    "title": "The Stallion",
    "slug": "the-stallion-2023",
    "dimensions": "36\" x 48\"",
    "medium": "Charcoal Pencils on White Paper",
    "year": 2023,
    "category_id": 2,
    "category_name": "Wild Spirit & Equine",
    "category_slug": "wild-spirit-equine",
    "image_url": "/uploads/artworks/the-stallion-2023.png",
    "description": "Regal and powerful equine portrait capturing intense eyes, flaring nostrils, and flowing mane in hyper-realism.",
    "is_featured": 1,
    "display_order": 8
  },
  {
    "id": 9,
    "title": "The Temptation",
    "slug": "the-temptation-2024",
    "dimensions": "18\" x 18\"",
    "medium": "Charcoal Pencils on White Paper",
    "year": 2024,
    "category_id": 4,
    "category_name": "Nature & Wildlife",
    "category_slug": "nature-wildlife",
    "image_url": "/uploads/artworks/the-temptation-2024.jpg",
    "description": "Subtle and intriguing wildlife vignette examining instinctive curiosity and intimate textures.",
    "is_featured": 0,
    "display_order": 9
  },
  {
    "id": 10,
    "title": "Haze",
    "slug": "haze-2024",
    "dimensions": "24\" x 36\"",
    "medium": "Charcoal Pencils on Linen Canvas",
    "year": 2024,
    "category_id": 4,
    "category_name": "Nature & Wildlife",
    "category_slug": "nature-wildlife",
    "image_url": "/uploads/artworks/haze-2024.jpg",
    "description": "Dreamlike atmospheric study on linen canvas exploring soft edge control and enigmatic charcoal gradients.",
    "is_featured": 0,
    "display_order": 10
  },
  {
    "id": 11,
    "title": "Taal",
    "slug": "taal-2023",
    "dimensions": "24\" x 36\"",
    "medium": "Charcoal Pencils on White Paper",
    "year": 2023,
    "category_id": 3,
    "category_name": "Music & Expression",
    "category_slug": "music-expression",
    "image_url": "/uploads/artworks/taal-2023.png",
    "description": "The visceral heartbeat of Indian percussion, celebrating the tabla and pakhawaj with intricate textural details.",
    "is_featured": 1,
    "display_order": 11
  },
  {
    "id": 12,
    "title": "Vigor",
    "slug": "vigor-2024",
    "dimensions": "24\" x 36\"",
    "medium": "Charcoal Pencils on Linen Canvas",
    "year": 2024,
    "category_id": 2,
    "category_name": "Wild Spirit & Equine",
    "category_slug": "wild-spirit-equine",
    "image_url": "/uploads/artworks/vigor-2024.png",
    "description": "Raw athletic equine vitality captured with energetic charcoal strokes across durable linen weave.",
    "is_featured": 0,
    "display_order": 12
  },
  {
    "id": 13,
    "title": "Maharaj",
    "slug": "maharaj-2020",
    "dimensions": "36\" x 48\"",
    "medium": "Charcoal Pencils on White Paper",
    "year": 2020,
    "category_id": 1,
    "category_name": "Spiritual & Divine",
    "category_slug": "spiritual-divine",
    "image_url": "/uploads/artworks/maharaj-2020.jpg",
    "description": "A majestic and reverent historical tribute capturing regal Maratha valor, wisdom, and compassionate sovereignty.",
    "is_featured": 1,
    "display_order": 13
  },
  {
    "id": 14,
    "title": "Shambhu",
    "slug": "shambhu-2024",
    "dimensions": "24\" x 36\"",
    "medium": "Charcoal Pencils on White Paper",
    "year": 2024,
    "category_id": 1,
    "category_name": "Spiritual & Divine",
    "category_slug": "spiritual-divine",
    "image_url": "/uploads/artworks/shambhu-2024.jpg",
    "description": "The eternal yogic presence of Lord Shiva, radiating cosmic stillness and ascetic majesty in pure charcoal shades.",
    "is_featured": 1,
    "display_order": 14
  },
  {
    "id": 15,
    "title": "Gajraaj",
    "slug": "gajraaj-2024",
    "dimensions": "40\" x 50\"",
    "medium": "Charcoal Pencils on Linen Canvas",
    "year": 2024,
    "category_id": 4,
    "category_name": "Nature & Wildlife",
    "category_slug": "nature-wildlife",
    "image_url": "/uploads/artworks/gajraaj-2024.jpg",
    "description": "Monumental scale portrait of an elephant, emphasizing the weathered wrinkles of wisdom and gentle strength.",
    "is_featured": 1,
    "display_order": 15
  },
  {
    "id": 16,
    "title": "Spirit Unbound",
    "slug": "spirit-unbound-2025",
    "dimensions": "36\" x 36\"",
    "medium": "Charcoal Pencils on Linen Canvas",
    "year": 2025,
    "category_id": 2,
    "category_name": "Wild Spirit & Equine",
    "category_slug": "wild-spirit-equine",
    "image_url": "/uploads/artworks/spirit-unbound-2025.jpg",
    "description": "A transcendent ode to absolute freedom, featuring an unbridled horse galloping across ethereal charcoal mist.",
    "is_featured": 1,
    "display_order": 16
  },
  {
    "id": 17,
    "title": "The Diamond Spectrum",
    "slug": "the-diamond-spectrum-2019",
    "dimensions": "24\" x 36\" each",
    "medium": "Charcoal Pencils on White Paper",
    "year": 2019,
    "category_id": 5,
    "category_name": "Series & Horizons",
    "category_slug": "series-horizons",
    "image_url": "/uploads/artworks/the-diamond-spectrum-2019.jpg",
    "description": "An ambitious multi-panel six-part charcoal series exploring light refractions, geometric facets, and tonal continuum.",
    "is_featured": 1,
    "display_order": 17
  }
];

function populateArtworkModalFields(art) {
  const modalEl = document.getElementById('artworkLightboxModal');
  if (!modalEl || !art) return;

  const modalTitle = document.getElementById('modalArtworkTitle');
  const modalYear = document.getElementById('modalArtworkYear');
  const modalMedium = document.getElementById('modalArtworkMedium');
  const modalDims = document.getElementById('modalArtworkDims');
  const modalCat = document.getElementById('modalArtworkCat');
  const modalDesc = document.getElementById('modalArtworkDesc');
  const modalImg = document.getElementById('modalArtworkImg');
  const inquireBtn = document.getElementById('modalInquireBtn');

  if (modalTitle) modalTitle.textContent = art.title || 'Masterpiece';
  if (modalYear) modalYear.textContent = art.year || '';
  if (modalMedium) modalMedium.textContent = art.medium || 'Charcoal & Graphite';
  if (modalDims) modalDims.textContent = art.dimensions || '';
  if (modalCat) modalCat.textContent = art.category_name || 'Charcoal Fine Art';
  if (modalDesc) modalDesc.textContent = art.description || 'Exclusive contemporary charcoal composition by master artist Om Thadkar.';
  if (modalImg) modalImg.src = art.image_url || '';

  if (inquireBtn) {
    inquireBtn.href = `/contact?artwork_id=${art.id}&artwork_title=${encodeURIComponent(art.title || '')}`;
  }
}

function showArtworkModal(modalEl) {
  if (!modalEl) modalEl = document.getElementById('artworkLightboxModal');
  if (!modalEl) return;

  if (window.bootstrap && window.bootstrap.Modal) {
    try {
      const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
      modal.show();
      return;
    } catch (e) {
      console.warn('Bootstrap Modal getOrCreateInstance failed, using fallback:', e);
    }
  }

  // Resilient DOM Fallback if Bootstrap JS is not ready
  modalEl.classList.add('show');
  modalEl.style.display = 'block';
  modalEl.removeAttribute('aria-hidden');
  modalEl.setAttribute('aria-modal', 'true');
  document.body.classList.add('modal-open');

  let backdrop = document.querySelector('.modal-backdrop');
  if (!backdrop) {
    backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop fade show';
    document.body.appendChild(backdrop);
    backdrop.addEventListener('click', closeArtworkModal);
  }
}

function closeArtworkModal() {
  const modalEl = document.getElementById('artworkLightboxModal');
  if (!modalEl) return;

  if (window.bootstrap && window.bootstrap.Modal) {
    try {
      const modal = bootstrap.Modal.getInstance(modalEl);
      if (modal) {
        modal.hide();
        return;
      }
    } catch (e) {}
  }

  modalEl.classList.remove('show');
  modalEl.style.display = 'none';
  modalEl.setAttribute('aria-hidden', 'true');
  modalEl.removeAttribute('aria-modal');
  document.body.classList.remove('modal-open');

  const backdrop = document.querySelector('.modal-backdrop');
  if (backdrop) backdrop.remove();
}

function openArtworkModal(artworkId) {
  if (!artworkId) return;

  // 1. Immediately find in embedded catalogue for zero-latency 0ms opening
  const art = FALLBACK_ARTWORKS.find(a => a.id == artworkId || a.slug == artworkId);
  const modalEl = document.getElementById('artworkLightboxModal');

  if (art) {
    populateArtworkModalFields(art);
    showArtworkModal(modalEl);
  }

  // 2. Background async enrichment from live server API if online
  fetch(`/api/artworks/${artworkId}?t=${Date.now()}`)
    .then(res => res.json())
    .then(data => {
      if (data && data.success && data.artwork) {
        populateArtworkModalFields(data.artwork);
        if (modalEl && !modalEl.classList.contains('show') && modalEl.style.display !== 'block') {
          showArtworkModal(modalEl);
        }
      }
    })
    .catch(() => {
      // Offline fallback already rendered smoothly
    });
}

// Global exposure
window.openArtworkModal = openArtworkModal;
window.closeArtworkModal = closeArtworkModal;
window.showArtworkModal = showArtworkModal;

// Global robust event delegation for all artwork cards, overlays, and buttons
document.addEventListener('click', function(e) {
  // Modal close trigger
  if (e.target.closest('[data-bs-dismiss="modal"], .btn-close')) {
    closeArtworkModal();
    return;
  }

  // Artwork click trigger
  const trigger = e.target.closest('.btn-view-art, .artwork-hover-overlay, .artwork-thumb-wrap');
  if (trigger) {
    const wrap = trigger.closest('.artwork-thumb-wrap') || trigger;
    const onclickStr = wrap.getAttribute('onclick') || (trigger.parentElement && trigger.parentElement.getAttribute('onclick'));
    if (onclickStr) {
      const match = onclickStr.match(/openArtworkModal\((['"]?)([^'")]+)\1\)/);
      if (match && match[2]) {
        e.preventDefault();
        openArtworkModal(match[2]);
      }
    }
  }
});


// Load dynamic featured exhibitions on homepage
async function loadHomeFeaturedExhibitions() {
  const container = document.getElementById('homeFeaturedExhibitions');
  if (!container) return;

  try {
    const res = await fetch('/api/exhibitions?featured=1&t=' + Date.now());
    const data = await res.json();
    if (data.success && Array.isArray(data.exhibitions)) {
      if (data.exhibitions.length === 0) {
        container.innerHTML = '<div class="col-12 text-center py-5 text-muted">No featured exhibitions currently showcased.</div>';
        return;
      }
      container.innerHTML = data.exhibitions.map(ex => `
        <div class="col-md-6 col-lg-3">
          <div class="exhibition-card h-100">
            <div class="exhibition-poster-wrap">
              <img src="${ex.poster_url || '/images/hero-art.jpg'}" alt="${escapeHtmlSimple(ex.title)}" loading="lazy">
              <span class="artwork-badge-year" style="top:12px; left:12px; right:auto;">Featured Show</span>
            </div>
            <div class="exhibition-body">
              <div>
                <span class="exhibition-year-badge">${escapeHtmlSimple(ex.year)} • ${escapeHtmlSimple(ex.location)}</span>
                <h4 class="exhibition-title">${escapeHtmlSimple(ex.title)}</h4>
                <div class="exhibition-location-item">
                  <i class="fa-solid fa-location-dot fa-xs"></i> <span>${escapeHtmlSimple(ex.venue)}</span>
                </div>
                ${ex.event_date ? `
                  <div class="exhibition-location-item mt-1">
                    <i class="fa-regular fa-calendar fa-xs"></i> <span>${escapeHtmlSimple(ex.event_date)}</span>
                  </div>
                ` : ''}
                <p class="exhibition-desc">${escapeHtmlSimple(ex.description || '')}</p>
              </div>
            </div>
          </div>
        </div>
      `).join('');
    }
  } catch (err) {
    console.warn('[Featured Exhibitions] Failed to load live featured shows:', err);
  }
}

// Load dynamic featured artworks on homepage
async function loadHomeFeaturedArtworks() {
  const container = document.getElementById('homeFeaturedArtworks');
  if (!container) return;

  try {
    const res = await fetch('/api/artworks?featured=1&t=' + Date.now());
    const data = await res.json();
    if (data.success && Array.isArray(data.artworks)) {
      if (data.artworks.length === 0) {
        container.innerHTML = '<div class="col-12 text-center py-5 text-muted">No featured artworks currently showcased.</div>';
        return;
      }
      container.innerHTML = data.artworks.slice(0, 6).map(art => `
        <div class="col-md-6 col-lg-4">
          <div class="artwork-card">
            <div class="artwork-thumb-wrap" onclick="openArtworkModal(${art.id})">
              <img src="${art.image_url}" alt="${escapeHtmlSimple(art.title)} - ${art.year} by Om Thadkar" loading="lazy">
              <div class="artwork-hover-overlay">
                <span class="btn-view-art"><i class="fa-regular fa-eye me-1"></i> View Details</span>
              </div>
            </div>
            <div class="artwork-info">
              <div>
                <h4 class="artwork-title">${escapeHtmlSimple(art.title)}</h4>
                <div class="artwork-meta-line">${escapeHtmlSimple(art.medium)}</div>
              </div>
              <div class="d-flex justify-content-between align-items-center mt-3 pt-2 border-top">
                <span class="artwork-dims">${escapeHtmlSimple(art.dimensions)}</span>
                <button class="btn btn-sm btn-outline-dark rounded-0 px-2" onclick="openArtworkModal(${art.id})">Inquire</button>
              </div>
            </div>
          </div>
        </div>
      `).join('');
    }
  } catch (err) {
    console.warn('[Featured Artworks] Failed to load live featured artworks:', err);
  }
}

// ====================================================================
// REAL-TIME AUTO UPDATE ENGINE (ZERO MANUAL REFRESH NEEDED)
// Multi-channel instant synchronization:
// 1. Server-Sent Events (SSE) across any device/session
// 2. BroadcastChannel for instant 0ms cross-tab updates
// 3. Storage event fallback
// ====================================================================
function initLiveSync() {
  let eventSource = null;
  let reconnectTimer = null;

  function connectSSE() {
    if (eventSource) {
      try { eventSource.close(); } catch (e) {}
    }

    let retryDelay = 5000;
    try {
      eventSource = new EventSource('/api/live-updates');

      eventSource.onopen = () => {
        // Connected successfully to real-time event stream
        retryDelay = 5000;
      };

      eventSource.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg && msg.type) {
            handleLiveUpdate(msg);
          }
        } catch (e) {}
      };

      eventSource.onerror = () => {
        if (eventSource && eventSource.readyState === EventSource.CLOSED) {
          clearTimeout(reconnectTimer);
          reconnectTimer = setTimeout(connectSSE, retryDelay);
          retryDelay = Math.min(retryDelay * 1.5, 30000);
        }
      };
    } catch (err) {
      console.warn('[LiveSync] SSE setup warning:', err);
    }
  }

  // Start SSE connection
  connectSSE();

  // Instant 0ms same-browser cross-tab listener via BroadcastChannel
  if ('BroadcastChannel' in window) {
    try {
      const bc = new BroadcastChannel('om_thadkar_live_updates');
      bc.onmessage = (event) => {
        if (event.data && event.data.type) {
          handleLiveUpdate(event.data);
        }
      };
    } catch (e) {}
  }

  // Cross-tab localStorage fallback listener
  window.addEventListener('storage', (e) => {
    if (e.key === 'om_thadkar_last_change' && e.newValue) {
      try {
        const payload = JSON.parse(e.newValue);
        if (payload && payload.type) {
          handleLiveUpdate(payload);
        }
      } catch (err) {}
    }
  });
}

// Debounce map to prevent rapid double-refresh
const liveUpdateDebounce = {};

function handleLiveUpdate(msg) {
  const type = msg.type;
  if (!type || type === 'connected') return;

  clearTimeout(liveUpdateDebounce[type]);
  liveUpdateDebounce[type] = setTimeout(async () => {
    console.log(`[LiveSync] Auto-updating section for: "${type}"`);

    if (type === 'settings') {
      // 1. Instantly reflect updated text, bio, contacts, hero & logo
      await loadWebsiteSettings(true);
    } else if (type === 'artworks') {
      // 2. Refresh Homepage featured artworks section if present
      if (document.getElementById('homeFeaturedArtworks')) {
        await loadHomeFeaturedArtworks();
      }
      // 3. Refresh Gallery page grid and categories if present
      if (typeof window.refreshGalleryLive === 'function') {
        await window.refreshGalleryLive();
      }
    } else if (type === 'exhibitions') {
      // 4. Refresh Homepage featured exhibitions section if present
      if (document.getElementById('homeFeaturedExhibitions')) {
        await loadHomeFeaturedExhibitions();
      }
      // 5. Refresh Exhibition page cards & timeline if present
      if (typeof window.refreshExhibitionsLive === 'function') {
        await window.refreshExhibitionsLive();
      }
    }
  }, 100);
}

function escapeHtmlSimple(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
