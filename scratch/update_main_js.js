const fs = require('fs');
let content = fs.readFileSync('frontend/js/main.js', 'utf8');

// 1. Define initArtworkModals
if (!content.includes('function initArtworkModals')) {
  content = content.replace(
    "document.addEventListener('DOMContentLoaded', async () => {",
    "function initArtworkModals() {\n  // Artwork modal event delegation active\n}\n\ndocument.addEventListener('DOMContentLoaded', async () => {"
  );
}

// 2. loadWebsiteSettings cache busting
content = content.replace(
  "const url = '/api/settings/public' + (isLiveUpdate ? `?t=${Date.now()}` : '');",
  "const url = `/api/settings/public?t=${Date.now()}`;"
);

// 3. applyWebsiteSettings cache busting
content = content.replace(
  "const cacheBust = isLiveUpdate ? `?v=${Date.now()}` : '';",
  "const cacheBust = `?v=${Date.now()}`;"
);

// 4. loadHomeFeaturedExhibitions
const oldExhStr = "if (data.success && data.exhibitions && data.exhibitions.length > 0) {";
const newExhStr = `if (data.success && Array.isArray(data.exhibitions)) {
      if (data.exhibitions.length === 0) {
        container.innerHTML = '<div class="col-12 text-center py-5 text-muted">No featured exhibitions currently showcased.</div>';
        return;
      }`;

// We only replace the one inside loadHomeFeaturedExhibitions
const exhIdx = content.indexOf('async function loadHomeFeaturedExhibitions()');
if (exhIdx !== -1) {
  const afterExh = content.substring(exhIdx);
  const updatedAfterExh = afterExh.replace(oldExhStr, newExhStr);
  content = content.substring(0, exhIdx) + updatedAfterExh;
}

// 5. loadHomeFeaturedArtworks
const oldArtStr = "if (data.success && data.artworks && data.artworks.length > 0) {";
const newArtStr = `if (data.success && Array.isArray(data.artworks)) {
      if (data.artworks.length === 0) {
        container.innerHTML = '<div class="col-12 text-center py-5 text-muted">No featured artworks currently showcased.</div>';
        return;
      }`;

const artIdx = content.indexOf('async function loadHomeFeaturedArtworks()');
if (artIdx !== -1) {
  const afterArt = content.substring(artIdx);
  const updatedAfterArt = afterArt.replace(oldArtStr, newArtStr);
  content = content.substring(0, artIdx) + updatedAfterArt;
}

fs.writeFileSync('frontend/js/main.js', content, 'utf8');
console.log('frontend/js/main.js successfully updated');
