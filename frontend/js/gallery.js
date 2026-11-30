// ====================================================================
// OM THADKAR GALLERY - DYNAMIC GALLERY ENGINE
// Supports real-time filter by category, filter by year, live search,
// and lightbox modal with pre-filled inquiry.
// Includes embedded resilient catalogue data for zero-delay offline rendering.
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
const FALLBACK_CATEGORIES = [
  {
    "id": 1,
    "name": "Spiritual & Divine",
    "slug": "spiritual-divine",
    "description": "Devotional charcoal studies capturing profound faith, sacred tranquility, and cultural spirituality.",
    "display_order": 1,
    "is_active": 1,
    "created_at": "2026-11-18 07:07:34",
    "updated_at": "2026-11-18 07:07:34",
    "artworks_count": 4
  },
  {
    "id": 2,
    "name": "Wild Spirit & Equine",
    "slug": "wild-spirit-equine",
    "description": "Explosive charcoal depictions of stallion power, muscular motion, and untamed kinetic energy.",
    "display_order": 2,
    "is_active": 1,
    "created_at": "2026-11-18 07:07:34",
    "updated_at": "2026-11-18 07:07:34",
    "artworks_count": 5
  },
  {
    "id": 3,
    "name": "Music & Expression",
    "slug": "music-expression",
    "description": "Rhythmic explorations of sound, classical heritage instruments, and expressive emotional moods.",
    "display_order": 3,
    "is_active": 1,
    "created_at": "2026-11-18 07:07:34",
    "updated_at": "2026-11-18 07:07:34",
    "artworks_count": 4
  },
  {
    "id": 4,
    "name": "Nature & Wildlife",
    "slug": "nature-wildlife",
    "description": "Intimate visual poetry of the natural animal kingdom and timeless earthy textures.",
    "display_order": 4,
    "is_active": 1,
    "created_at": "2026-11-18 07:07:34",
    "updated_at": "2026-11-18 07:07:34",
    "artworks_count": 3
  },
  {
    "id": 5,
    "name": "Series & Horizons",
    "slug": "series-horizons",
    "description": "Panoramic mountain horizons, multi-panel compositions, and conceptual spectrum studies.",
    "display_order": 5,
    "is_active": 1,
    "created_at": "2026-11-18 07:07:34",
    "updated_at": "2026-11-18 07:07:34",
    "artworks_count": 1
  }
];
const FALLBACK_YEARS = [
  {
    "year": 2025,
    "count": 2
  },
  {
    "year": 2024,
    "count": 5
  },
  {
    "year": 2023,
    "count": 2
  },
  {
    "year": 2022,
    "count": 2
  },
  {
    "year": 2020,
    "count": 2
  },
  {
    "year": 2019,
    "count": 2
  },
  {
    "year": 2018,
    "count": 1
  },
  {
    "year": 2017,
    "count": 1
  }
];

let allArtworks = [...FALLBACK_ARTWORKS];
let currentCategory = 'all';
let currentYear = 'all';
let currentSearch = '';

document.addEventListener('DOMContentLoaded', async () => {
  renderCategories(FALLBACK_CATEGORIES);
  renderYears(FALLBACK_YEARS);
  initSearch();
  await fetchCategories();
  await fetchYears();
  await fetchArtworks();
});

function renderCategories(cats) {
  const container = document.getElementById('categoryFilters');
  if (!container || !cats || cats.length === 0) return;
  container.innerHTML = `
    <button class="filter-btn ${currentCategory === 'all' ? 'active' : ''}" data-category="all" onclick="filterByCategory('all', this)">All Works</button>
  `;
  cats.forEach(cat => {
    container.innerHTML += `
      <button class="filter-btn ${currentCategory === cat.slug ? 'active' : ''}" data-category="${cat.slug}" onclick="filterByCategory('${cat.slug}', this)">
        ${cat.name} (${cat.artworks_count || 0})
      </button>
    `;
  });
}

async function fetchCategories() {
  try {
    const res = await fetch('/api/artworks/categories?t=' + Date.now());
    const data = await res.json();
    if (data.success && Array.isArray(data.categories)) {
      renderCategories(data.categories);
    }
  } catch (err) {
    console.warn('Using embedded category cache:', err);
  }
}

function renderYears(years) {
  const select = document.getElementById('yearFilterSelect');
  if (!select || !years || years.length === 0) return;
  const savedYear = currentYear;
  select.innerHTML = '<option value="all">All Years</option>';
  years.forEach(y => {
    select.innerHTML += `<option value="${y.year}" ${savedYear == y.year ? 'selected' : ''}>${y.year} (${y.count})</option>`;
  });
  select.value = savedYear;
  select.onchange = (e) => {
    filterByYear(e.target.value);
  };
}

async function fetchYears() {
  try {
    const res = await fetch('/api/artworks/years?t=' + Date.now());
    const data = await res.json();
    if (data.success && Array.isArray(data.years)) {
      renderYears(data.years);
    }
  } catch (err) {
    console.warn('Using embedded years cache:', err);
  }
}

async function fetchArtworks() {
  try {
    const res = await fetch('/api/artworks?t=' + Date.now());
    const data = await res.json();
    if (data.success && Array.isArray(data.artworks)) {
      allArtworks = data.artworks;
      renderArtworks(allArtworks);
    } else {
      allArtworks = [...FALLBACK_ARTWORKS];
      renderArtworks(allArtworks);
    }
  } catch (err) {
    console.warn('Using resilient embedded artworks catalogue:', err);
    allArtworks = [...FALLBACK_ARTWORKS];
    renderArtworks(allArtworks);
  }
}

function renderArtworks(list) {
  const galleryGrid = document.getElementById('galleryGrid');
  const countBadge = document.getElementById('galleryCountBadge');
  if (!galleryGrid) return;

  let filtered = list.filter(art => {
    const matchesCat = currentCategory === 'all' || art.category_slug === currentCategory;
    const matchesYear = currentYear === 'all' || art.year.toString() === currentYear.toString();
    const matchesSearch = !currentSearch || 
      art.title.toLowerCase().includes(currentSearch) ||
      art.medium.toLowerCase().includes(currentSearch) ||
      (art.category_name && art.category_name.toLowerCase().includes(currentSearch));
    return matchesCat && matchesYear && matchesSearch;
  });

  if (countBadge) {
    countBadge.textContent = `${filtered.length} Artworks Displayed`;
  }

  if (filtered.length === 0) {
    galleryGrid.innerHTML = `
      <div class="col-12 text-center py-5">
        <i class="fa-regular fa-folder-open fa-3x text-muted mb-3"></i>
        <h4 class="font-display">No artworks found</h4>
        <p class="text-secondary">Try adjusting your filters or search keywords.</p>
        <button class="btn btn-sm btn-outline-dark rounded-0 mt-2" onclick="resetFilters()">Reset Filters</button>
      </div>
    `;
    return;
  }

  galleryGrid.innerHTML = filtered.map(art => `
    <div class="col-md-6 col-lg-4 gallery-art-item" data-cat="${art.category_slug || ''}" data-year="${art.year}">
      <div class="artwork-card">
        <div class="artwork-thumb-wrap" onclick="openArtworkModal(${art.id})">
          <img src="${art.image_url}" alt="${art.title} - ${art.year} by Om Thadkar" loading="lazy">
          <div class="artwork-hover-overlay">
            <span class="btn-view-art"><i class="fa-regular fa-eye me-1"></i> View Full Piece</span>
          </div>
        </div>
        <div class="artwork-info">
          <div>
            <div class="d-flex justify-content-between align-items-center mb-1">
              <span class="text-muted small text-uppercase" style="font-size:0.75rem; letter-spacing:0.1em;">
                ${art.category_name || 'Charcoal Fine Art'}
              </span>
              <span class="artwork-dims">${art.dimensions}</span>
            </div>
            <h4 class="artwork-title mb-1">${art.title}</h4>
            <div class="artwork-meta-line small">${art.medium}</div>
          </div>
          <div class="d-flex justify-content-between align-items-center mt-3 pt-2 border-top">
            <button class="btn btn-sm btn-dark rounded-0 px-3" onclick="openArtworkModal(${art.id})">
              Details
            </button>
            <a href="/contact?artwork_id=${art.id}&artwork_title=${encodeURIComponent(art.title)}" class="btn btn-sm btn-outline-dark rounded-0 px-3">
              Inquire
            </a>
          </div>
        </div>
      </div>
    </div>
  `).join('');
}

function filterByCategory(slug, btn) {
  currentCategory = slug;
  document.querySelectorAll('#categoryFilters .filter-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderArtworks(allArtworks);
}

function filterByYear(year) {
  currentYear = year;
  renderArtworks(allArtworks);
}

function initSearch() {
  const searchInput = document.getElementById('gallerySearchInput');
  if (!searchInput) return;

  let debounceTimer;
  searchInput.addEventListener('input', (e) => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      currentSearch = e.target.value.trim().toLowerCase();
      renderArtworks(allArtworks);
    }, 250);
  });
}

function resetFilters() {
  currentCategory = 'all';
  currentYear = 'all';
  currentSearch = '';
  
  const searchInput = document.getElementById('gallerySearchInput');
  if (searchInput) searchInput.value = '';

  const yearSelect = document.getElementById('yearFilterSelect');
  if (yearSelect) yearSelect.value = 'all';

  document.querySelectorAll('#categoryFilters .filter-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.category === 'all');
  });

  renderArtworks(allArtworks);
}

function openArtworkModal(id) {
  if (!id) return;
  const art = (typeof allArtworks !== 'undefined' && allArtworks.length > 0)
    ? allArtworks.find(a => a.id == id || a.slug == id)
    : FALLBACK_ARTWORKS.find(a => a.id == id || a.slug == id);

  if (!art) return;

  const modalImg = document.getElementById('modalArtworkImg');
  const modalTitle = document.getElementById('modalArtworkTitle');
  const modalCat = document.getElementById('modalArtworkCat');
  const modalYear = document.getElementById('modalArtworkYear');
  const modalMedium = document.getElementById('modalArtworkMedium');
  const modalDims = document.getElementById('modalArtworkDims');
  const modalDesc = document.getElementById('modalArtworkDesc');
  const modalInquire = document.getElementById('modalInquireBtn');

  if (modalImg) modalImg.src = art.image_url;
  if (modalTitle) modalTitle.textContent = art.title;
  if (modalCat) modalCat.textContent = art.category_name || 'Charcoal Fine Art';
  if (modalYear) modalYear.textContent = art.year;
  if (modalMedium) modalMedium.textContent = art.medium;
  if (modalDims) modalDims.textContent = art.dimensions;
  if (modalDesc) modalDesc.textContent = art.description || 'Exclusive contemporary charcoal composition by master artist Om Thadkar.';
  if (modalInquire) {
    modalInquire.href = `/contact?artwork_id=${art.id}&artwork_title=${encodeURIComponent(art.title)}`;
  }

  const modalEl = document.getElementById('artworkLightboxModal');
  if (modalEl) {
    if (window.bootstrap && window.bootstrap.Modal) {
      try {
        const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
        modal.show();
        return;
      } catch (e) {
        console.warn('Bootstrap modal show failed, using fallback:', e);
      }
    }
    // Resilient CSS Fallback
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
      backdrop.onclick = () => {
        modalEl.classList.remove('show');
        modalEl.style.display = 'none';
        modalEl.setAttribute('aria-hidden', 'true');
        modalEl.removeAttribute('aria-modal');
        document.body.classList.remove('modal-open');
        backdrop.remove();
      };
    }
  }
}

window.openArtworkModal = openArtworkModal;


// Expose live refresh for real-time synchronization with admin updates
window.refreshGalleryLive = async function() {
  await fetchCategories();
  await fetchYears();
  await fetchArtworks();
};
