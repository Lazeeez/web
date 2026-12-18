// Turns résumé data into LaTeX, a PDF and plain text. The PDF is set with Tectonic, which
// `npm run resume` and `npm run resumes` expect in .tools/tectonic/ or on the PATH.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { splitOutcome } from '../src/data/resume.ts';

const local = path.resolve('.tools/tectonic/tectonic.exe');
const tectonic = fs.existsSync(local) ? local : 'tectonic';

// From roomiest to tightest. The first setting that fits one page is used, so each résumé
// fills its page. Values are font size, leading, the gap above a section, the gap between
// bullets and the gap between entries, all in points.
const settings = [
  [10.4, 13.4, 11, 2.3, 6],
  [10.1, 13, 10, 2, 6],
  [10, 12.6, 9, 1.8, 5],
  [9.8, 12.3, 8.5, 1.6, 4.5],
  [9.6, 12, 8, 1.4, 4],
  [9.6, 11.5, 7, 1.2, 3.3],
  [9.5, 11.2, 6, 1, 2.8],
  [9.4, 11, 5.5, 0.9, 2.5],
  [9.2, 10.9, 5, 0.8, 2.2],
];

const escape = (text) =>
  text
    .replace(/\\/g, '\\textbackslash{}')
    .replace(/([&%$#_{}])/g, '\\$1')
    .replace(/~/g, '\\textasciitilde{}')
    .replace(/\^/g, '\\textasciicircum{}')
    // A number stays on the same line as its unit.
    .replace(/(\d) (ms|s|PB|MB|M|µs)\b/g, '$1~$2');

const link = ({ text, href }) => `\\href{${href.replace(/([%#])/g, '\\$1')}}{\\color{link}${escape(text)}}`;
// Keep dates in the same text run as the role, project or degree when extracting the PDF.
const row = (left, right) => `${left} \\enspace\\textbar{}\\enspace ${right}\\par`;
function highlight(point) {
  const [before, outcome, after] = splitOutcome(point);
  return outcome ? `${escape(before)}\\textbf{${escape(outcome)}}${escape(after)}` : escape(point);
}
const bullets = (points) => ['\\begin{itemize}', ...points.map((point) => `  \\item ${highlight(point)}`), '\\end{itemize}'];

export function toTex(resume, [size, leading, section, item, entry]) {
  const lines = [
    '% Compile with XeLaTeX or Tectonic. On Overleaf: Menu, Compiler, XeLaTeX.',
    '\\documentclass[10pt,a4paper]{article}',
    '\\usepackage[a4paper,hmargin=0.38in,vmargin=0.33in]{geometry}',
    '\\usepackage{fontspec}',
    // Ligatures and kerning are off so that every word reaches a parser whole, letter by letter.
    '\\setmainfont{XCharter}[Extension=.otf,UprightFont=*-Roman,BoldFont=*-Bold,ItalicFont=*-Italic,BoldItalicFont=*-BoldItalic,Ligatures={NoCommon},Kerning=Off]',
    '\\usepackage{xcolor}',
    '\\usepackage{enumitem}',
    `\\usepackage[hidelinks,pdftitle={${resume.name} Resume, ${resume.title}},pdfauthor={${resume.name}}]{hyperref}`,
    '\\definecolor{link}{HTML}{006962}',
    '\\definecolor{ink}{HTML}{14283B}',
    '\\definecolor{rule}{HTML}{AAC5C5}',
    '\\pagestyle{empty}',
    '\\setlength{\\parindent}{0pt}',
    '\\setlength{\\parskip}{0pt}',
    '\\raggedright',
    // No word is split across lines, so no keyword is ever read as two fragments.
    '\\hyphenpenalty=10000 \\exhyphenpenalty=10000',
    `\\setlist[itemize]{leftmargin=1.2em,labelsep=0.5em,itemsep=${item}pt,parsep=0pt,topsep=${item + 1}pt,partopsep=0pt,label=\\textbullet}`,
    `\\newcommand{\\heading}[1]{\\vspace{${section}pt}{\\color{link}\\fontsize{9.4}{11}\\selectfont\\bfseries\\MakeUppercase{#1}}\\par\\vspace{2pt}{\\color{rule}\\hrule height 0.6pt}\\vspace{4pt}}`,
    `\\newcommand{\\gap}{\\vspace{${entry}pt}}`,
    '\\begin{document}',
    '\\color{ink}',
    `\\fontsize{${size}}{${leading}}\\selectfont`,
    `{\\fontsize{24}{27}\\selectfont\\bfseries ${escape(resume.name)}}\\par\\vspace{3pt}`,
    `{\\fontsize{12}{15}\\selectfont\\bfseries ${escape(resume.title)} \\enspace{\\color{link}\\textbar{}\\enspace ${escape(resume.focus)}}}\\par\\vspace{4pt}`,
    `{\\fontsize{9.5}{11.2}\\selectfont ${[escape(resume.location), ...resume.links.map(link)].join(' \\textbar{} ')}\\par}`,
    '\\heading{Experience}',
  ];
  resume.experience.forEach((job, index) => {
    if (index) lines.push('\\gap');
    lines.push(row(`{\\fontsize{11.5}{14}\\selectfont\\bfseries ${escape(job.company)}} \\enspace\\textbar{}\\enspace \\textbf{${escape(job.role)}} (${escape(job.note)}) \\enspace\\textbar{}\\enspace ${escape(job.location)}`, escape(job.dates)));
    for (const group of job.groups) {
      if (group.label) lines.push(`\\vspace{3pt}\\textbf{${escape(group.label)}} \\textemdash{} ${escape(group.detail)}\\par`);
      lines.push(...bullets(group.points));
    }
  });
  lines.push(`\\heading{${escape(resume.projectsTitle)}}`);
  resume.projects.forEach((project, index) => {
    if (index) lines.push('\\gap');
    const source = { text: project.name, href: project.source };
    lines.push(row(`{\\fontsize{11.5}{14}\\selectfont\\bfseries ${link(source)}} \\textemdash{} ${escape(project.tagline)} \\enspace\\textbar{}\\enspace ${link(project.link)} \\enspace\\textbar{}\\enspace ${link(project.evidence)}`, escape(project.dates)));
    lines.push(...bullets(project.points));
  });
  if (resume.research?.length) {
    lines.push('\\heading{Research}');
    for (const study of resume.research) {
      lines.push(`\\textbf{${link(study)}} \\textemdash{} ${escape(study.detail)}\\par`);
    }
  }
  lines.push(`\\heading{${escape(resume.extras.title)}}`);
  for (const item of resume.extras.items) {
    lines.push(`\\textbf{${item.href ? link(item) : escape(item.text)}}${item.detail ? ' \\textemdash{} ' + escape(item.detail) : ''}\\par`);
  }
  lines.push('\\heading{Education}');
  for (const item of resume.education) lines.push(row(`\\textbf{${escape(item.school)}}, ${escape(item.degree)}`, escape(item.dates)));
  lines.push('\\heading{Skills}');
  for (const group of resume.skills) lines.push(`\\textbf{${escape(group.label)}} \\textemdash{} ${escape(group.items)}\\par`);
  lines.push('\\end{document}', '');
  return lines.join('\n');
}

// The same content as plain text, in reading order, for forms that take pasted text.
export function toText(resume) {
  const lines = [resume.name, [resume.title, resume.focus].join(' | '), [resume.location, ...resume.links.map(item => item.text)].join(' | ')];
  lines.push('', 'EXPERIENCE');
  for (const job of resume.experience) {
    lines.push(`${job.company} | ${job.role} (${job.note}) | ${job.location} | ${job.dates}`);
    for (const group of job.groups) {
      if (group.label) lines.push(`${group.label} — ${group.detail}`);
      lines.push(...group.points.map((point) => `- ${point}`));
    }
  }
  lines.push('', resume.projectsTitle.toUpperCase());
  for (const project of resume.projects) {
    lines.push([project.name, project.tagline, project.link.text, project.evidence.href, project.dates].join(' | '), ...project.points.map((point) => `- ${point}`));
  }
  if (resume.research?.length) {
    lines.push('', 'RESEARCH', ...resume.research.map(study => `${study.text} — ${study.detail} ${study.href}`));
  }
  lines.push('', resume.extras.title.toUpperCase(), ...resume.extras.items.map((item) => [item.text, item.detail].filter(Boolean).join(' — ')));
  lines.push('', 'EDUCATION', ...resume.education.map((item) => `${item.school}, ${item.degree} | ${item.dates}`));
  lines.push('', 'SKILLS', ...resume.skills.map((group) => `${group.label} — ${group.items}`));
  return `${lines.join('\n')}\n`;
}

function compile(tex) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'resume-'));
  fs.writeFileSync(path.join(folder, 'resume.tex'), tex);
  try {
    execFileSync(tectonic, ['-X', 'compile', '--keep-logs', 'resume.tex'], { cwd: folder, stdio: 'pipe' });
  } catch (error) {
    throw new Error(error.code === 'ENOENT' ? 'Tectonic was not found. Put tectonic.exe in .tools/tectonic/ or on the PATH.' : `LaTeX failed:\n${error.stderr ?? error}`);
  }
  const pages = Number(fs.readFileSync(path.join(folder, 'resume.log'), 'utf8').match(/Output written on .*?\((\d+) pages?/)?.[1] ?? 0);
  const pdf = fs.readFileSync(path.join(folder, 'resume.pdf'));
  fs.rmSync(folder, { recursive: true, force: true });
  return { pdf, pages };
}

// Sets the résumé at the roomiest setting that still fits one page.
export function build(resume) {
  for (const setting of settings) {
    const tex = toTex(resume, setting);
    const { pdf, pages } = compile(tex);
    if (pages === 1) return { tex, pdf, text: toText(resume), size: setting[0] };
  }
  const { pages } = compile(toTex(resume, settings.at(-1)));
  throw new Error(`${resume.title} takes ${pages} pages even at the tightest setting. Cut some text.`);
}
