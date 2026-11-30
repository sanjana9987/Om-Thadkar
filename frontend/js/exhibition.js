// ====================================================================
// OM THADKAR - EXHIBITION PAGE ENGINE
// Dynamic loading of authentic exhibitions, category filtering,
// and switching between Card View and Curated Timeline View.
// Includes embedded resilient catalogue data for zero-delay offline rendering.
// ====================================================================

const FALLBACK_EXHIBITIONS = [
  {
    "id": 1,
    "title": "World Art Dubai",
    "venue": "Dubai World Trade Centre",
    "location": "Dubai, UAE",
    "event_date": "April 2022",
    "year": "2022",
    "category_id": 1,
    "category_name": "International",
    "category_slug": "international",
    "poster_url": "/uploads/exhibitions/exhibition-world-art-dubai.jpg",
    "description": "Featured presentation of contemporary Indian charcoal fine art at World Art Dubai, showcasing equine vitality and grand scale pencil mastery to global collectors.",
    "is_featured": 1,
    "display_order": 1
  },
  {
    "id": 2,
    "title": "India Art Festival Mumbai",
    "venue": "Nehru Centre, Worli",
    "location": "Mumbai, India",
    "event_date": "Annual Edition 2018 – 2025",
    "year": "2018-2025",
    "category_id": 2,
    "category_name": "National Art Fair",
    "category_slug": "national-art-fair",
    "poster_url": "/uploads/exhibitions/exhibition-india-art-festival-mumbai.jpg",
    "description": "Multi-year flagship solo and curated booth exhibits at the prestigious India Art Festival Mumbai, engaging connoisseurs, patrons, and architects.",
    "is_featured": 1,
    "display_order": 2
  },
  {
    "id": 3,
    "title": "India Art Festival Delhi",
    "venue": "Thyagaraj Stadium",
    "location": "New Delhi, India",
    "event_date": "Annual Edition 2018 – 2025",
    "year": "2018-2025",
    "category_id": 2,
    "category_name": "National Art Fair",
    "category_slug": "national-art-fair",
    "poster_url": "/uploads/exhibitions/exhibition-india-art-festival-delhi.jpg",
    "description": "Major national presentation exhibiting large-format charcoal on linen canvas series, drawing art enthusiasts across northern India.",
    "is_featured": 1,
    "display_order": 3
  },
  {
    "id": 4,
    "title": "India Art Festival Hyderabad",
    "venue": "Hitex Exhibition Centre",
    "location": "Hyderabad, India",
    "event_date": "2024 – 2025",
    "year": "2024/25",
    "category_id": 2,
    "category_name": "National Art Fair",
    "category_slug": "national-art-fair",
    "poster_url": "/uploads/exhibitions/exhibition-india-art-festival-hyderabad.jpg",
    "description": "Showcase of spiritual and majestic wildlife charcoal collections at Hyderabad's premier contemporary art gathering.",
    "is_featured": 0,
    "display_order": 4
  },
  {
    "id": 5,
    "title": "India Art Festival Bengaluru",
    "venue": "Palace Grounds",
    "location": "Bengaluru, India",
    "event_date": "2022 – 2024",
    "year": "2022-2024",
    "category_id": 2,
    "category_name": "National Art Fair",
    "category_slug": "national-art-fair",
    "poster_url": "/uploads/exhibitions/exhibition-india-art-festival-bengaluru.jpg",
    "description": "Exhibition of dynamic equine compositions and figurative pencil depth in the Silicon Valley of India.",
    "is_featured": 0,
    "display_order": 5
  },
  {
    "id": 6,
    "title": "Mumbai Art Fair",
    "venue": "Nehru Centre, Worli",
    "location": "Mumbai, India",
    "event_date": "2018 – 2024",
    "year": "2018-2024",
    "category_id": 3,
    "category_name": "Art Fair",
    "category_slug": "art-fair",
    "poster_url": "/uploads/exhibitions/exhibition-mumbai-art-fair.jpg",
    "description": "Celebrated annual presence at the Mumbai Art Fair, featuring spiritual iconography, heritage expressions, and archaic charcoal medium revival.",
    "is_featured": 1,
    "display_order": 6
  },
  {
    "id": 7,
    "title": "The Haat of Art Mumbai",
    "venue": "Nesco Exhibition Centre, Goregaon",
    "location": "Mumbai, India",
    "event_date": "November 2023",
    "year": "2023",
    "category_id": 3,
    "category_name": "Art Fair",
    "category_slug": "art-fair",
    "poster_url": "/uploads/exhibitions/exhibition-the-haat-of-art-mumbai.jpg",
    "description": "Curated selection highlighting rhythm, classical instruments, and melodic soul rendered through hyper-detailed charcoal textures.",
    "is_featured": 0,
    "display_order": 7
  },
  {
    "id": 8,
    "title": "Association with Hotel Novotel BKC",
    "venue": "Hotel Novotel, Bandra Kurla Complex",
    "location": "Mumbai, India",
    "event_date": "2023",
    "year": "2023",
    "category_id": 6,
    "category_name": "Corporate & Hospitality",
    "category_slug": "corporate-hospitality",
    "poster_url": "/uploads/exhibitions/exhibition-association-with-hotel-novotel-bkc.jpg",
    "description": "Exclusive corporate art showcase and luxury lobby gallery collaboration in Mumbai's prime business district.",
    "is_featured": 0,
    "display_order": 8
  },
  {
    "id": 9,
    "title": "Pandit Bhimsen Joshi Art Gallery",
    "venue": "Pandit Bhimsen Joshi Kalagram, Aundh",
    "location": "Pune, India",
    "event_date": "2019",
    "year": "2019",
    "category_id": 4,
    "category_name": "Gallery Solo/Group",
    "category_slug": "gallery-solo-group",
    "poster_url": "/uploads/exhibitions/exhibition-pandit-bhimsen-joshi-art-gallery.jpg",
    "description": "Exhibition celebrating musical divinity and Indian classical performing art heritage in Pune's cultural center.",
    "is_featured": 0,
    "display_order": 9
  },
  {
    "id": 10,
    "title": "Shahu Smarak Bhavan Exhibition",
    "venue": "Shahu Smarak Bhavan",
    "location": "Kolhapur, India",
    "event_date": "2019",
    "year": "2019",
    "category_id": 5,
    "category_name": "Regional & Heritage",
    "category_slug": "regional-heritage",
    "poster_url": "/uploads/exhibitions/exhibition-shahu-smarak-bhavan-exhibition.jpg",
    "description": "Special showcase in the historic city of Kolhapur celebrating royal heritage, Maratha legacy, and portraiture.",
    "is_featured": 0,
    "display_order": 10
  },
  {
    "id": 11,
    "title": "Balgandharva Art Gallery",
    "venue": "Balgandharva Rangmandir Complex, JM Road",
    "location": "Pune, India",
    "event_date": "2018",
    "year": "2018",
    "category_id": 4,
    "category_name": "Gallery Solo/Group",
    "category_slug": "gallery-solo-group",
    "poster_url": "/uploads/exhibitions/exhibition-balgandharva-art-gallery.jpg",
    "description": "Renowned exhibition in historic Balgandharva gallery, displaying deep devotion and Saint Tukaram / Vithoba motifs.",
    "is_featured": 0,
    "display_order": 11
  },
  {
    "id": 12,
    "title": "Kalavishwa, Raja Ravi Verma Art Gallery",
    "venue": "Raja Ravi Verma Art Gallery, Ghole Road",
    "location": "Pune, India",
    "event_date": "2017 – 2018",
    "year": "2017/18",
    "category_id": 4,
    "category_name": "Gallery Solo/Group",
    "category_slug": "gallery-solo-group",
    "poster_url": "/uploads/exhibitions/exhibition-kalavishwa-raja-ravi-verma-art-gallery.jpg",
    "description": "Critically acclaimed two-year exhibition series in homage to master Indian realism, presented at Raja Ravi Verma Gallery.",
    "is_featured": 0,
    "display_order": 12
  },
  {
    "id": 13,
    "title": "DD Neroy Art Gallery",
    "venue": "DD Neroy Gallery, Chowpatty",
    "location": "Mumbai, India",
    "event_date": "2018",
    "year": "2018",
    "category_id": 4,
    "category_name": "Gallery Solo/Group",
    "category_slug": "gallery-solo-group",
    "poster_url": "/uploads/exhibitions/exhibition-dd-neroy-art-gallery.jpg",
    "description": "Curated collection of panoramic landscapes and figurative fine art in South Mumbai's prestigious arts district.",
    "is_featured": 0,
    "display_order": 13
  },
  {
    "id": 14,
    "title": "State Art Gallery Hyderabad",
    "venue": "Telangana State Art Gallery, Madhapur",
    "location": "Hyderabad, India",
    "event_date": "2018",
    "year": "2018",
    "category_id": 7,
    "category_name": "State Exhibition",
    "category_slug": "state-exhibition",
    "poster_url": "/uploads/exhibitions/exhibition-state-art-gallery-hyderabad.jpg",
    "description": "Prominent state gallery showcase introducing Om Thadkar's charcoal fine art to the art community of Hyderabad.",
    "is_featured": 0,
    "display_order": 14
  },
  {
    "id": 15,
    "title": "Latur Art Festival",
    "venue": "Town Hall Cultural Centre",
    "location": "Latur, Maharashtra, India",
    "event_date": "2012",
    "year": "2012",
    "category_id": 5,
    "category_name": "Regional & Heritage",
    "category_slug": "regional-heritage",
    "poster_url": "/uploads/exhibitions/exhibition-latur-art-festival.jpg",
    "description": "Debut milestone exhibition at the artist's birthplace in Latur, marking the genesis of Om Thadkar's professional artistic career.",
    "is_featured": 0,
    "display_order": 15
  }
];
const FALLBACK_EXHIBITION_CATEGORIES = [
  {
    "id": 1,
    "name": "International",
    "slug": "international",
    "created_at": "2026-11-18 07:07:34",
    "exhibitions_count": 1
  },
  {
    "id": 2,
    "name": "National Art Fair",
    "slug": "national-art-fair",
    "created_at": "2026-11-18 07:07:34",
    "exhibitions_count": 4
  },
  {
    "id": 3,
    "name": "Art Fair",
    "slug": "art-fair",
    "created_at": "2026-11-18 07:07:34",
    "exhibitions_count": 2
  },
  {
    "id": 4,
    "name": "Gallery Solo/Group",
    "slug": "gallery-solo-group",
    "created_at": "2026-11-18 07:07:34",
    "exhibitions_count": 4
  },
  {
    "id": 5,
    "name": "Regional & Heritage",
    "slug": "regional-heritage",
    "created_at": "2026-11-18 07:07:34",
    "exhibitions_count": 2
  },
  {
    "id": 6,
    "name": "Corporate & Hospitality",
    "slug": "corporate-hospitality",
    "created_at": "2026-11-18 07:07:34",
    "exhibitions_count": 1
  },
  {
    "id": 7,
    "name": "State Exhibition",
    "slug": "state-exhibition",
    "created_at": "2026-11-18 07:07:34",
    "exhibitions_count": 1
  }
];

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
  container.innerHTML = `
    <button class="filter-btn ${currentCategory === 'all' ? 'active' : ''}" data-category="all" onclick="filterExhibitions('all', this)">All Exhibitions</button>
  `;
  categories.forEach(cat => {
    container.innerHTML += `
      <button class="filter-btn ${currentCategory === cat.slug ? 'active' : ''}" data-category="${cat.slug}" onclick="filterExhibitions('${cat.slug}', this)">
        ${cat.name} (${cat.exhibitions_count || 0})
      </button>
    `;
  });
}

async function fetchExhibitionCategories() {
  try {
    const res = await fetch('/api/exhibitions/categories?t=' + Date.now());
    const data = await res.json();
    if (data.success && Array.isArray(data.categories)) {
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
    if (data.success && Array.isArray(data.exhibitions)) {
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
    countBadge.textContent = `${filtered.length} Curated Shows`;
  }

  // 1. Render Card View
  if (containerCards) {
    if (filtered.length === 0) {
      containerCards.innerHTML = '<div class="col-12 text-center py-5">No exhibitions in this category.</div>';
    } else {
      containerCards.innerHTML = filtered.map(ex => `
        <div class="col-md-6 col-lg-4" data-cat="${ex.category_slug || ''}">
          <div class="exhibition-card">
            <div class="exhibition-poster-wrap">
              <img src="${ex.poster_url || '/images/hero-art.jpg'}" alt="${ex.title}" loading="lazy">
              ${ex.is_featured ? '<span class="artwork-badge-year" style="top:12px; left:12px; right:auto;">Featured Show</span>' : ''}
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
                  ${ex.category_name || 'Exhibition'}
                </span>
                <a href="/contact?subject=${encodeURIComponent('Inquiry: ' + ex.title)}" class="btn btn-sm btn-outline-dark rounded-0 px-3">
                  Curatorial Inquiry
                </a>
              </div>
            </div>
          </div>
        </div>
      `).join('');
    }
  }

  // 2. Render Timeline View
  if (containerTimeline) {
    if (filtered.length === 0) {
      containerTimeline.innerHTML = '<div class="text-center py-5">No timeline milestones in this category.</div>';
    } else {
      containerTimeline.innerHTML = filtered.map((ex, idx) => `
        <div class="timeline-item ${idx % 2 === 0 ? 'left' : 'right'}">
          <div class="timeline-badge">${ex.year}</div>
          <div class="timeline-content">
            <span class="badge bg-dark text-white mb-2">${ex.category_name || 'Exhibition'}</span>
            <h4 class="font-display mb-1">${ex.title}</h4>
            <div class="small text-muted mb-2">
              <i class="fa-solid fa-location-dot me-1"></i>${ex.venue}, ${ex.location}
            </div>
            <div class="small text-secondary mb-3">
              <i class="fa-regular fa-calendar me-1"></i>${ex.event_date}
            </div>
            <p class="small text-secondary mb-0">${ex.description || ''}</p>
          </div>
        </div>
      `).join('');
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


// Expose live refresh for real-time synchronization with admin updates
window.refreshExhibitionsLive = async function() {
  await fetchExhibitionCategories();
  await fetchExhibitions();
};
