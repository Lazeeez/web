// Sets the public résumé as a PDF with LaTeX and writes it, with a plain-text copy, to public/
// and dist/. Run after `npm run build`. A deploy stops here if the résumé doesn't fit one page.
import fs from 'node:fs';
import path from 'node:path';
import { build } from './latex.mjs';
import { resume } from '../src/data/resume.ts';

const { pdf, text, size } = build(resume);
for (const folder of ['public', 'dist']) {
  if (!fs.existsSync(folder)) continue;
  fs.writeFileSync(path.join(folder, 'Lajat_Manekar_Resume.pdf'), pdf);
  fs.writeFileSync(path.join(folder, 'Lajat_Manekar_Resume.txt'), text);
}
console.log(`Resume written: one page at ${size} pt, ${Math.round(pdf.length / 1024)} KB`);
