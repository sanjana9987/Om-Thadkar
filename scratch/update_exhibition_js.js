const fs = require('fs');
const path = require('path');

const fallbackData = require('../backend/data/catalogue_fallback.json');

const exhCatMap = {};
fallbackData.exhibition_categories.forEach(c => { exhCatMap[c.id] = c; });

const clientExhibitions = fallbackData.exhibitions.map(e => ({
  id: e.id,
  title: e.title,
  venue: e.venue,
  location: e.location,
  event_date: e.event_date,
  year: e.year,
  category_id: e.category_id,
  category_name: exhCatMap[e.category_id]?.name || 'Exhibition',
  category_slug: exhCatMap[e.category_id]?.slug || 'solo',
  poster_url: e.poster_url,
  description: e.description,
  is_featured: e.is_featured,
  display_order: e.display_order
}));

const clientExhibitionCategories = fallbackData.exhibition_categories.map(c => {
  const cnt = fallbackData.exhibitions.filter(e => e.category_id === c.id).length;
  return { ...c, exhibitions_count: cnt };
});

const exhibitionJsContent = `// ====================================================================
// OM THADKAR - EXHIBITION PAGE ENGINE
// Dynamic loading of authentic exhibitions, category filtering,
// and switching between Card View and Curated Timeline View.
// Includes embedded resilient catalogue data for zero-delay offline rendering.
// ====================================================================

const FALLBACK_EXHIBITIONS = ${JSON.stringify(clientExhibitions, null, 2)};
const FALLBACK_EXHIBITION_CATEGORIES = ${JSON.stringify(clientExhibitionCategories, null, 2)};

let allExhibitions = [...FALLBACK_EXHIBITIONS];
let currentCategory = 'all';
let currentView = 'cards'; // 'cards' or 'timeline'

document.addEventListener('DOMContentLoaded', async () => {
  renderExhibitionCategories(FALLBACK_EXHIBITION_CATEGORIES);
  initViewSwitchers();
  await fetchExhibitionCategories();
  await fetchExhibitions();
});

function renderExhibitionCategories(categories) {
  const container = document.getElementById('exhibitionCategoryFilters');
  if (!container || !categories || categories.length === 0) return;
  container.innerHTML = \`
    <button class="filter-btn \${currentCategory === 'all' ? 'active' : ''}" data-category="all" onclick="filterExhibitions('all', this)">All Exhibitions</button>
  \`;
  categories.forEach(cat => {
    container.innerHTML += \`
      <button class="filter-btn \${currentCategory === cat.slug ? 'active' : ''}" data-category="\${cat.slug}" onclick="filterExhibitions('\${cat.slug}', this)">
        \${cat.name} (\${cat.exhibitions_count || 0})
      </button>
    \`;
  });
}

async function fetchExhibitionCategories() {
  try {
    const res = await fetch('/api/exhibitions/categories?t=' + Date.now());
    const data = await res.json();
    if (data.success && data.categories && data.categories.length > 0) {
      renderExhibitionCategories(data.categories);
    }
  } catch (err) {
    console.warn('Using embedded exhibition categories cache:', err);
  }
}

async function fetchExhibitions() {
  try {
    const res = await fetch('/api/exhibitions?t=' + Date.now());
    const data = await res.json();
    if (data.success && data.exhibitions && data.exhibitions.length > 0) {
      allExhibitions = data.exhibitions;
      renderExhibitions();
    } else {
      allExhibitions = [...FALLBACK_EXHIBITIONS];
      renderExhibitions();
    }
  } catch (err) {
    console.warn('Using resilient embedded exhibitions catalogue:', err);
    allExhibitions = [...FALLBACK_EXHIBITIONS];
    renderExhibitions();
  }
}

function renderExhibitions() {
  const containerCards = document.getElementById('exhibitionsCardGrid');
  const containerTimeline = document.getElementById('exhibitionsTimeline');
  const countBadge = document.getElementById('exhibitionCountBadge');

  let filtered = allExhibitions.filter(ex => {
    return currentCategory === 'all' || ex.category_slug === currentCategory;
  });

  if (countBadge) {
    countBadge.textContent = \`\${filtered.length} Curated Shows\`;
  }

  // 1. Render Card View
  if (containerCards) {
    if (filtered.length === 0) {
      containerCards.innerHTML = '<div class="col-12 text-center py-5">No exhibitions in this category.</div>';
    } else {
      containerCards.innerHTML = filtered.map(ex => \`
        <div class="col-md-6 col-lg-4" data-cat="\${ex.category_slug || ''}">
          <div class="exhibition-card">
            <div class="exhibition-poster-wrap">
              <img src="\${ex.poster_url || '/images/hero-art.jpg'}" alt="\${ex.title}" loading="lazy">
              \${ex.is_featured ? '<span class="artwork-badge-year" style="top:12px; left:12px; right:auto;">Featured Show</span>' : ''}
            </div>
            <div class="exhibition-body">
              <div>
                <span class="exhibition-year-badge">\${ex.year} • \${ex.location}</span>
                <h4 class="exhibition-title">\${ex.title}</h4>
                <div class="exhibition-location-item">
                  <i class="fa-solid fa-location-dot fa-xs text-muted"></i>
                  <span>\${ex.venue}</span>
                </div>
                <div class="exhibition-location-item">
                  <i class="fa-regular fa-calendar fa-xs text-muted"></i>
                  <span>\${ex.event_date}</span>
                </div>
                <p class="exhibition-desc">\${ex.description || ''}</p>
              </div>
              <div class="mt-4 pt-3 border-top d-flex justify-content-between align-items-center">
                <span class="badge bg-secondary-subtle text-dark border text-uppercase" style="font-size:0.7rem; letter-spacing:0.05em;">
                  \${ex.category_name || 'Exhibition'}
                </span>
                <a href="/contact?subject=\${encodeURIComponent('Inquiry: ' + ex.title)}" class="btn btn-sm btn-outline-dark rounded-0 px-3">
                  Curatorial Inquiry
                </a>
              </div>
            </div>
          </div>
        </div>
      \`).join('');
    }
  }

  // 2. Render Timeline View
  if (containerTimeline) {
    if (filtered.length === 0) {
      containerTimeline.innerHTML = '<div class="text-center py-5">No timeline milestones in this category.</div>';
    } else {
      containerTimeline.innerHTML = filtered.map((ex, idx) => \`
        <div class="timeline-item \${idx % 2 === 0 ? 'left' : 'right'}">
          <div class="timeline-badge">\${ex.year}</div>
          <div class="timeline-content">
            <span class="badge bg-dark text-white mb-2">\${ex.category_name || 'Exhibition'}</span>
            <h4 class="font-display mb-1">\${ex.title}</h4>
            <div class="small text-muted mb-2">
              <i class="fa-solid fa-location-dot me-1"></i>\${ex.venue}, \${ex.location}
            </div>
            <div class="small text-secondary mb-3">
              <i class="fa-regular fa-calendar me-1"></i>\${ex.event_date}
            </div>
            <p class="small text-secondary mb-0">\${ex.description || ''}</p>
          </div>
        </div>
      \`).join('');
    }
  }
}

function filterExhibitions(categorySlug, btn) {
  currentCategory = categorySlug;
  document.querySelectorAll('#exhibitionCategoryFilters .filter-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderExhibitions();
}

function initViewSwitchers() {
  const cardsBtn = document.getElementById('viewCardsBtn');
  const timelineBtn = document.getElementById('viewTimelineBtn');
  const cardView = document.getElementById('exhibitionsCardView');
  const timelineView = document.getElementById('exhibitionsTimelineView');

  if (!cardsBtn || !timelineBtn) return;

  cardsBtn.addEventListener('click', () => {
    currentView = 'cards';
    cardsBtn.classList.add('active');
    timelineBtn.classList.remove('active');
    cardView.classList.remove('d-none');
    timelineView.classList.add('d-none');
  });

  timelineBtn.addEventListener('click', () => {
    currentView = 'timeline';
    timelineBtn.classList.add('active');
    cardsBtn.classList.remove('active');
    timelineView.classList.remove('d-none');
    cardView.classList.add('d-none');
  });
}
`;

fs.writeFileSync(path.resolve(__dirname, '..', 'frontend', 'js', 'exhibition.js'), exhibitionJsContent, 'utf8');
console.log('Updated frontend/js/exhibition.js with embedded resilient catalogue fallback!');

