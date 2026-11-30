const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadsBase = path.join(__dirname, '..', 'uploads');

// Ensure target directories exist
const dirs = ['artworks', 'exhibitions', 'hero', 'logo'];
dirs.forEach(d => {
  const p = path.join(uploadsBase, d);
  if (!fs.existsSync(p)) {
    fs.mkdirSync(p, { recursive: true });
  }
});

function createStorage(folderName) {
  return multer.diskStorage({
    destination: (req, file, cb) => {
      const dest = path.join(uploadsBase, folderName);
      cb(null, dest);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const cleanName = path.basename(file.originalname, ext)
        .replace(/[^a-zA-Z0-9_-]/g, '-')
        .toLowerCase()
        .slice(0, 40);
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e4);
      cb(null, `${cleanName}-${uniqueSuffix}${ext}`);
    }
  });
}

const fileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|webp|gif/;
  const ext = path.extname(file.originalname).toLowerCase().replace('.', '');
  const mime = file.mimetype;

  if (allowed.test(ext) && (mime.startsWith('image/') || allowed.test(mime))) {
    cb(null, true);
  } else {
    cb(new Error('Only valid image files (JPG, PNG, WebP) are permitted.'), false);
  }
};

const limits = {
  fileSize: 15 * 1024 * 1024 // 15 MB limit for high-res charcoal artworks
};

const uploadArtwork = multer({
  storage: createStorage('artworks'),
  fileFilter,
  limits
});

const uploadExhibition = multer({
  storage: createStorage('exhibitions'),
  fileFilter,
  limits
});

const uploadHero = multer({
  storage: createStorage('hero'),
  fileFilter,
  limits
});

const uploadLogo = multer({
  storage: createStorage('logo'),
  fileFilter,
  limits
});

module.exports = {
  uploadArtwork,
  uploadExhibition,
  uploadHero,
  uploadLogo
};

