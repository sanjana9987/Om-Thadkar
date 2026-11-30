const fs = require('fs');
let content = fs.readFileSync('frontend/js/gallery.js', 'utf8');

// 1. fetchArtworks
content = content.replace(
  'if (data.success && data.artworks && data.artworks.length > 0) {',
  'if (data.success && Array.isArray(data.artworks)) {'
);

// 2. fetchCategories
content = content.replace(
  'if (data.success && data.categories && data.categories.length > 0) {',
  'if (data.success && Array.isArray(data.categories)) {'
);

// 3. fetchYears
content = content.replace(
  'if (data.success && data.years && data.years.length > 0) {',
  'if (data.success && Array.isArray(data.years)) {'
);

// 4. Expose window.refreshGalleryLive
if (!content.includes('window.refreshGalleryLive')) {
  content += `\n\n// Expose live refresh for real-time synchronization with admin updates
window.refreshGalleryLive = async function() {
  await fetchCategories();
  await fetchYears();
  await fetchArtworks();
};\n`;
}

fs.writeFileSync('frontend/js/gallery.js', content, 'utf8');
console.log('frontend/js/gallery.js successfully updated');
