const fs = require('fs');
let content = fs.readFileSync('frontend/js/exhibition.js', 'utf8');

// 1. fetchExhibitions
content = content.replace(
  'if (data.success && data.exhibitions && data.exhibitions.length > 0) {',
  'if (data.success && Array.isArray(data.exhibitions)) {'
);

// 2. fetchExhibitionCategories
content = content.replace(
  'if (data.success && data.categories && data.categories.length > 0) {',
  'if (data.success && Array.isArray(data.categories)) {'
);

// 3. Expose window.refreshExhibitionsLive
if (!content.includes('window.refreshExhibitionsLive')) {
  content += `\n\n// Expose live refresh for real-time synchronization with admin updates
window.refreshExhibitionsLive = async function() {
  await fetchExhibitionCategories();
  await fetchExhibitions();
};\n`;
}

fs.writeFileSync('frontend/js/exhibition.js', content, 'utf8');
console.log('frontend/js/exhibition.js successfully updated');
