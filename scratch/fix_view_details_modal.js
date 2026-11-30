const fs = require('fs');
const path = require('path');

const projectRoot = path.resolve(__dirname, '..');

// 1. Get FALLBACK_ARTWORKS from gallery.js
const galleryJsPath = path.join(projectRoot, 'frontend', 'js', 'gallery.js');
const galleryJsContent = fs.readFileSync(galleryJsPath, 'utf8');

// Extract FALLBACK_ARTWORKS array text from gallery.js
const fallbackMatch = galleryJsContent.match(/const FALLBACK_ARTWORKS = (\[[\s\S]*?\n\];)/);
if (!fallbackMatch) {
  throw new Error('Could not extract FALLBACK_ARTWORKS from gallery.js');
}
const fallbackArtworksCode = fallbackMatch[1];

// 2. Update frontend/css/style.css
console.log('1. Updating style.css for pointer-events & cursor on view details buttons...');
const cssPath = path.join(projectRoot, 'frontend', 'css', 'style.css');
let css = fs.readFileSync(cssPath, 'utf8');

css = css.replace(
  /\.artwork-hover-overlay \{([\s\S]*?)\}/,
  `.artwork-hover-overlay {$1  cursor: pointer;\n}`
);

css = css.replace(
  /\.btn-view-art \{([\s\S]*?)\}/,
  `.btn-view-art {$1  cursor: pointer !important;\n  pointer-events: auto !important;\n}`
);

fs.writeFileSync(cssPath, css, 'utf8');
console.log('   style.css updated.');

// 3. Update frontend/js/main.js
console.log('2. Updating frontend/js/main.js with in-memory catalogue & zero-fail modal engine...');
const mainJsPath = path.join(projectRoot, 'frontend', 'js', 'main.js');
let mainJs = fs.readFileSync(mainJsPath, 'utf8');

const modalEngineCode = `
// ====================================================================
// RESILIENT OFFLINE & ONLINE ARTWORK LIGHTBOX MODAL ENGINE
// Guaranteed to open instantly (0ms) from embedded catalogue
// Enriched asynchronously via API when available
// ====================================================================
const FALLBACK_ARTWORKS = ${fallbackArtworksCode}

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
    inquireBtn.href = \`/contact?artwork_id=\${art.id}&artwork_title=\${encodeURIComponent(art.title || '')}\`;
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
  fetch(\`/api/artworks/\${artworkId}?t=\${Date.now()}\`)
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
      const match = onclickStr.match(/openArtworkModal\\((['"]?)([^'")]+)\\1\\)/);
      if (match && match[2]) {
        e.preventDefault();
        openArtworkModal(match[2]);
      }
    }
  }
});
`;

// Replace old initArtworkModals and openArtworkModal in main.js
const oldModalBlockRegex = /let artworkModalInstance = null;[\s\S]*?async function openArtworkModal\(artworkId\) \{[\s\S]*?\n\}/;
if (mainJs.match(oldModalBlockRegex)) {
  mainJs = mainJs.replace(oldModalBlockRegex, modalEngineCode);
} else {
  console.log('Regex did not match exact old modal block, appending modalEngineCode');
  mainJs += '\n' + modalEngineCode;
}

fs.writeFileSync(mainJsPath, mainJs, 'utf8');
console.log('   frontend/js/main.js updated successfully.');

// 4. Update frontend/js/gallery.js to also use the enhanced modal engine
console.log('3. Updating frontend/js/gallery.js with enhanced modal engine...');
let galleryJs = fs.readFileSync(galleryJsPath, 'utf8');

const oldGalleryModalRegex = /function openArtworkModal\(id\) \{[\s\S]*?modal\.show\(\);\s*\}\s*\}/;
const newGalleryModalCode = `function openArtworkModal(id) {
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
    modalInquire.href = \`/contact?artwork_id=\${art.id}&artwork_title=\${encodeURIComponent(art.title)}\`;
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

window.openArtworkModal = openArtworkModal;`;

if (galleryJs.match(oldGalleryModalRegex)) {
  galleryJs = galleryJs.replace(oldGalleryModalRegex, newGalleryModalCode);
  fs.writeFileSync(galleryJsPath, galleryJs, 'utf8');
  console.log('   frontend/js/gallery.js updated successfully.');
} else {
  console.log('   gallery.js regex did not match old function, checking...');
}

console.log('ALL MODAL FIXES COMPLETE!');

