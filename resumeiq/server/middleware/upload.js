const path = require('path');
const multer = require('multer');

const ALLOWED = new Set(['.pdf', '.docx']);
// Files are kept in memory only: text is extracted and the original file is never written to disk.
module.exports = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter(req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED.has(ext)) return cb(Object.assign(new Error('Only PDF and DOCX files are supported.'), { status: 400 }));
    cb(null, true);
  },
}).single('resume');
