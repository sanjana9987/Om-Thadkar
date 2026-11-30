const fs = require('fs');
const path = require('path');

const fallbackData = require('../backend/data/catalogue_fallback.json');

const artCatMap = {};
fallbackData.artwork_categories.forEach(c => { artCatMap[c.id] = c; });

const clientArtworks = fallbackData.artworks.map(a => ({
  id: a.id,
  title: a.title,
  slug: a.slug,
  dimensions: a.dimensions,
  medium: a.medium,
  year: a.year,
  category_id: a.category_id,
  category_name: artCatMap[a.category_id]?.name || 'Charcoal Fine Art',
  category_slug: artCatMap[a.category_id]?.slug || 'charcoal',
  image_url: a.image_url,
  description: a.description,
  is_featured: a.is_featured,
  display_order: a.display_order
}));

const counts = {};
fallbackData.artworks.forEach(a => { counts[a.year] = (counts[a.year] || 0) + 1; });
const clientYears = Object.keys(counts).sort((a,b) => b - a).map(y => ({ year: parseInt(y, 10), count: counts[y] }));

const clientCategories = fallbackData.artwork_categories.map(c => {
  const cnt = fallbackData.artworks.filter(a => a.category_id === c.id).length;
  return { ...c, artworks_count: cnt };
});

const galleryJsContent = `// ====================================================================
// OM THADKAR GALLERY - DYNAMIC GALLERY ENGINE
// Supports real-time filter by category, filter by year, live search,
// and lightbox modal with pre-filled inquiry.
// Includes embedded resilient catalogue data for zero-delay offline rendering.
// ====================================================================

const FALLBACK_ARTWORKS = ${JSON.stringify(clientArtworks, null, 2)};
const FALLBACK_CATEGORIES = ${JSON.stringify(clientCategories, null, 2)};
const FALLBACK_YEARS = ${JSON.stringify(clientYears, null, 2)};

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
  container.innerHTML = \`
    <button class="filter-btn \${currentCategory === 'all' ? 'active' : ''}" data-category="all" onclick="filterByCategory('all', this)">All Works</button>
  \`;
  cats.forEach(cat => {
    container.innerHTML += \`
      <button class="filter-btn \${currentCategory === cat.slug ? 'active' : ''}" data-category="\${cat.slug}" onclick="filterByCategory('\${cat.slug}', this)">
        \${cat.name} (\${cat.artworks_count || 0})
      </button>
    \`;
  });
}

async function fetchCategories() {
  try {
    const res = await fetch('/api/artworks/categories?t=' + Date.now());
    const data = await res.json();
    if (data.success && data.categories && data.categories.length > 0) {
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
    select.innerHTML += \`<option value="\${y.year}" \${savedYear == y.year ? 'selected' : ''}>\${y.year} (\${y.count})</option>\`;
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
    if (data.success && data.years && data.years.length > 0) {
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
    if (data.success && data.artworks && data.artworks.length > 0) {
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
    countBadge.textContent = \`\${filtered.length} Artworks Displayed\`;
  }

  if (filtered.length === 0) {
    galleryGrid.innerHTML = \`
      <div class="col-12 text-center py-5">
        <i class="fa-regular fa-folder-open fa-3x text-muted mb-3"></i>
        <h4 class="font-display">No artworks found</h4>
        <p class="text-secondary">Try adjusting your filters or search keywords.</p>
        <button class="btn btn-sm btn-outline-dark rounded-0 mt-2" onclick="resetFilters()">Reset Filters</button>
      </div>
    \`;
    return;
  }

  galleryGrid.innerHTML = filtered.map(art => \`
    <div class="col-md-6 col-lg-4 gallery-art-item" data-cat="\${art.category_slug || ''}" data-year="\${art.year}">
      <div class="artwork-card">
        <div class="artwork-thumb-wrap" onclick="openArtworkModal(\${art.id})">
          <img src="\${art.image_url}" alt="\${art.title} - \${art.year} by Om Thadkar" loading="lazy">
          <span class="artwork-badge-year">\${art.year}</span>
          <div class="artwork-hover-overlay">
            <span class="btn-view-art"><i class="fa-regular fa-eye me-1"></i> View Full Piece</span>
          </div>
        </div>
        <div class="artwork-info">
          <div>
            <div class="d-flex justify-content-between align-items-center mb-1">
              <span class="text-muted small text-uppercase" style="font-size:0.75rem; letter-spacing:0.1em;">
                \${art.category_name || 'Charcoal Fine Art'}
              </span>
              <span class="artwork-dims">\${art.dimensions}</span>
            </div>
            <h4 class="artwork-title mb-1">\${art.title}</h4>
            <div class="artwork-meta-line small">\${art.medium}</div>
          </div>
          <div class="d-flex justify-content-between align-items-center mt-3 pt-2 border-top">
            <button class="btn btn-sm btn-dark rounded-0 px-3" onclick="openArtworkModal(\${art.id})">
              Details
            </button>
            <a href="/contact?artwork_id=\${art.id}&artwork_title=\${encodeURIComponent(art.title)}" class="btn btn-sm btn-outline-dark rounded-0 px-3">
              Inquire
            </a>
          </div>
        </div>
      </div>
    </div>
  \`).join('');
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
  const art = allArtworks.find(a => a.id === id);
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
    modalInquire.href = \`/contact?artwork_id=\${art.id}&artwork_title=\${encodeURIComponent(art.title)}\`;
  }

  const modalEl = document.getElementById('artworkLightboxModal');
  if (modalEl && window.bootstrap) {
    const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
    modal.show();
  }
}
`;

fs.writeFileSync(path.resolve(__dirname, '..', 'frontend', 'js', 'gallery.js'), galleryJsContent, 'utf8');
console.log('Updated frontend/js/gallery.js with embedded resilient catalogue fallback!');

