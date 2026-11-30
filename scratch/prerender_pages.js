const fs = require('fs');
const path = require('path');

const fallbackData = require('../backend/data/catalogue_fallback.json');

// Map categories
const artCatMap = {};
fallbackData.artwork_categories.forEach(c => { artCatMap[c.id] = c; });

const exhCatMap = {};
fallbackData.exhibition_categories.forEach(c => { exhCatMap[c.id] = c; });

// 1. Generate Gallery Grid Cards HTML
const galleryCardsHtml = fallbackData.artworks.map(art => {
  const catName = artCatMap[art.category_id]?.name || 'Charcoal Fine Art';
  const catSlug = artCatMap[art.category_id]?.slug || 'charcoal';
  return `        <div class="col-md-6 col-lg-4 gallery-art-item" data-cat="${catSlug}" data-year="${art.year}">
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
                    ${catName}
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
        </div>`;
}).join('\n');

// Update gallery.html
const galleryPath = path.resolve(__dirname, '..', 'frontend', 'pages', 'gallery.html');
let galleryHtml = fs.readFileSync(galleryPath, 'utf8');

// Replace badge
galleryHtml = galleryHtml.replace(
  /<span class="badge bg-dark text-white rounded-0 px-3 py-2 font-display text-uppercase" id="galleryCountBadge"[^>]*>[\s\S]*?<\/span>/,
  `<span class="badge bg-dark text-white rounded-0 px-3 py-2 font-display text-uppercase" id="galleryCountBadge" style="letter-spacing:0.12em; color:#ffffff !important; background-color:#0a0a0a !important;">17 Artworks Displayed</span>`
);

// Replace grid
galleryHtml = galleryHtml.replace(
  /<div class="row g-4" id="galleryGrid">[\s\S]*?<\/div>\s*<\/div>\s*<\/section>/,
  `<div class="row g-4" id="galleryGrid">\n${galleryCardsHtml}\n      </div>\n    </div>\n  </section>`
);

fs.writeFileSync(galleryPath, galleryHtml, 'utf8');
console.log('Pre-rendered gallery.html with', fallbackData.artworks.length, 'artwork cards!');

// 2. Generate Exhibition Cards HTML
const exhibitionCardsHtml = fallbackData.exhibitions.map(ex => {
  const catName = exhCatMap[ex.category_id]?.name || 'Exhibition';
  const catSlug = exhCatMap[ex.category_id]?.slug || 'solo';
  const featuredBadge = ex.is_featured ? '<span class="artwork-badge-year" style="top:12px; left:12px; right:auto;">Featured Show</span>' : '';
  return `          <div class="col-md-6 col-lg-4" data-cat="${catSlug}">
            <div class="exhibition-card">
              <div class="exhibition-poster-wrap">
                <img src="${ex.poster_url || '/images/hero-art.jpg'}" alt="${ex.title}" loading="lazy">
                ${featuredBadge}
              </div>
              <div class="exhibition-body">
                <div>
                  <span class="exhibition-year-badge">${ex.year} • ${ex.location}</span>
                  <h4 class="exhibition-title">${ex.title}</h4>
                  <div class="exhibition-location-item">
                    <i class="fa-solid fa-location-dot fa-xs text-muted"></i>
                    <span>${ex.venue}</span>
                  </div>
                  <div class="exhibition-location-item">
                    <i class="fa-regular fa-calendar fa-xs text-muted"></i>
                    <span>${ex.event_date}</span>
                  </div>
                  <p class="exhibition-desc">${ex.description || ''}</p>
                </div>
                <div class="mt-4 pt-3 border-top d-flex justify-content-between align-items-center">
                  <span class="badge bg-secondary-subtle text-dark border text-uppercase" style="font-size:0.7rem; letter-spacing:0.05em;">
                    ${catName}
                  </span>
                  <a href="/contact?subject=${encodeURIComponent('Inquiry: ' + ex.title)}" class="btn btn-sm btn-outline-dark rounded-0 px-3">
                    Curatorial Inquiry
                  </a>
                </div>
              </div>
            </div>
          </div>`;
}).join('\n');

// Update exhibition.html
const exhibitionPath = path.resolve(__dirname, '..', 'frontend', 'pages', 'exhibition.html');
let exhibitionHtml = fs.readFileSync(exhibitionPath, 'utf8');

// Replace badge
exhibitionHtml = exhibitionHtml.replace(
  /<span class="badge bg-dark text-white rounded-0 px-3 py-2 font-display text-uppercase" id="exhibitionCountBadge"[^>]*>[\s\S]*?<\/span>/,
  `<span class="badge bg-dark text-white rounded-0 px-3 py-2 font-display text-uppercase" id="exhibitionCountBadge" style="letter-spacing:0.12em; color:#ffffff !important; background-color:#0a0a0a !important;">15 Curated Shows</span>`
);

// Replace grid
exhibitionHtml = exhibitionHtml.replace(
  /<div class="row g-4" id="exhibitionsCardGrid">[\s\S]*?<\/div>\s*<\/div>/,
  `<div class="row g-4" id="exhibitionsCardGrid">\n${exhibitionCardsHtml}\n        </div>\n      </div>`
);

fs.writeFileSync(exhibitionPath, exhibitionHtml, 'utf8');
console.log('Pre-rendered exhibition.html with', fallbackData.exhibitions.length, 'exhibition cards!');

