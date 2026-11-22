// Sets all three résumés with LaTeX and writes each as a PDF, its .tex source and plain text
// to resumes/. Only the Backend and AI version is on the website; the other two stay local.
import fs from 'node:fs';
import path from 'node:path';
import { build } from './latex.mjs';
import { resume } from '../src/data/resume.ts';
import { files, variants } from '../src/data/resumes.ts';

fs.mkdirSync('resumes', { recursive: true });
for (const [key, data] of Object.entries({ mixed: resume, ...variants })) {
  const { tex, pdf, text, size } = build(data);
  for (const [extension, content] of Object.entries({ pdf, tex, txt: text })) fs.writeFileSync(path.join('resumes', `${files[key]}.${extension}`), content);
  console.log(`${files[key]}: one page at ${size} pt`);
}
