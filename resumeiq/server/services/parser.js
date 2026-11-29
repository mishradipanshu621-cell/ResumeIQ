const path = require('path');
const { httpError } = require('../utils/validate');

const clean = (t) => (t || '').replace(/\r/g, '').replace(/\u0000/g, '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();

// Checks the real file signature instead of trusting the extension or MIME type.
function detect(buffer, filename) {
  const ext = path.extname(filename).toLowerCase();
  if (ext === '.pdf' && buffer.slice(0, 5).toString() === '%PDF-') return 'pdf';
  if (ext === '.docx' && buffer[0] === 0x50 && buffer[1] === 0x4b) return 'docx';
  throw httpError(400, 'This file does not look like a valid PDF or DOCX document.');
}

async function extractText(buffer, filename) {
  const kind = detect(buffer, filename);
  let text = '';
  try {
    if (kind === 'pdf') {
      const pdfParse = require('pdf-parse/lib/pdf-parse.js'); // avoids the package index.js debug-mode quirk
      text = (await pdfParse(buffer)).text;
    } else {
      text = (await require('mammoth').extractRawText({ buffer })).value;
    }
  } catch (e) {
    throw httpError(422, 'We could not read this file. It may be corrupted or password protected.');
  }
  text = clean(text);
  if (text.length < 100) throw httpError(422, 'No readable text was found. If your resume is a scanned image, export it as a text-based PDF or DOCX and try again.');
  return text.slice(0, 40000);
}

module.exports = { extractText };
