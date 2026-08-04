const multer = require('multer');
const path = require('path');
const fs = require('fs');

const createStorage = (folderName) => {
  const uploadPath = path.join(__dirname, `../uploads/${folderName}`);
  if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath, { recursive: true });
  }

  return multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
      cb(null, `${folderName}-${uniqueSuffix}${path.extname(file.originalname)}`);
    }
  });
};

const fileFilter = (req, file, cb) => {
  const allowed = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Formato de archivo no soportado. Debe ser imagen.'), false);
  }
};

const uploadAvatar = multer({ storage: createStorage('avatars'), fileFilter });
const uploadEmblem = multer({ storage: createStorage('emblems'), fileFilter });
const uploadAchievement = multer({ storage: createStorage('achievements'), fileFilter });

module.exports = { uploadAvatar, uploadEmblem, uploadAchievement };
