// Turns résumé data into LaTeX, a PDF and plain text. The PDF is set with Tectonic, which
// `npm run resume` and `npm run resumes` expect in .tools/tectonic/ or on the PATH.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const local = path.resolve('.tools/tectonic/tectonic.exe');
const tectonic = fs.existsSync(local) ? local : 'tectonic';

// From roomiest to tightest. The first setting that fits one page is used, so each résumé
// fills its page without being cramped. Values are font size, leading, the gap above a
// section, the gap between bullets and the gap between entries, all in points.
const settings = [
  [10.6, 14.2, 13, 3.2, 7.5],
  [10.4, 13.8, 12, 2.9, 7],
  [10.2, 13.4, 11, 2.6, 6.5],
  [10, 13, 10, 2.3, 6],
  [10, 12.6, 9, 2, 5.5],
  [9.8, 12.3, 8.5, 1.7, 5],
  [9.6, 12, 8, 1.5, 4.5],
  [9.5, 11.8, 7.5, 1.3, 4],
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
const row = (left, right) => `${left}\\hfill ${right}\\par`;
const bullets = (points) => ['\\begin{itemize}', ...points.map((point) => `  \\item ${escape(point)}`), '\\end{itemize}'];

export function toTex(resume, [size, leading, section, item, entry]) {
  const lines = [
    '% Compile with XeLaTeX or Tectonic. On Overleaf: Menu, Compiler, XeLaTeX.',
    '\\documentclass[10pt,a4paper]{article}',
    '\\usepackage[a4paper,left=0.62in,right=0.62in,top=0.5in,bottom=0.5in]{geometry}',
    '\\usepackage{fontspec}',
    // Ligatures and kerning are off so that every word reaches a parser whole, letter by letter.
    '\\setmainfont{XCharter}[Extension=.otf,UprightFont=*-Roman,BoldFont=*-Bold,ItalicFont=*-Italic,BoldItalicFont=*-BoldItalic,Ligatures={NoCommon},Kerning=Off]',
    '\\usepackage{xcolor}',
    '\\usepackage{enumitem}',
    `\\usepackage[hidelinks,pdftitle={${resume.name} Resume, ${resume.title}},pdfauthor={${resume.name}}]{hyperref}`,
    '\\definecolor{link}{HTML}{0B3D91}',
    '\\pagestyle{empty}',
    '\\setlength{\\parindent}{0pt}',
    '\\setlength{\\parskip}{0pt}',
    '\\raggedright',
    // No word is split across lines, so no keyword is ever read as two fragments.
    '\\hyphenpenalty=10000 \\exhyphenpenalty=10000',
    `\\setlist[itemize]{leftmargin=1.2em,labelsep=0.5em,itemsep=${item}pt,parsep=0pt,topsep=${item + 1}pt,partopsep=0pt,label=\\textbullet}`,
    `\\newcommand{\\heading}[1]{\\vspace{${section}pt}{\\bfseries\\MakeUppercase{#1}}\\par\\vspace{2pt}\\hrule height 0.5pt\\vspace{${Math.max(4, section / 2)}pt}}`,
    `\\newcommand{\\gap}{\\vspace{${entry}pt}}`,
    '\\begin{document}',
    `\\fontsize{${size}}{${leading}}\\selectfont`,
    '\\begin{center}',
    `  {\\fontsize{22}{26}\\selectfont\\bfseries ${escape(resume.name)}}\\par\\vspace{4pt}`,
    `  {\\fontsize{${size + 1}}{${leading + 1}}\\selectfont ${escape(resume.title)}}\\par\\vspace{3pt}`,
    `  ${[escape(resume.location), ...resume.links.map(link)].join(' \\textbar{} ')}\\par`,
    '\\end{center}',
    '\\vspace{-4pt}',
    '\\heading{Summary}',
    `${escape(resume.summary)}\\par`,
    '\\heading{Experience}',
  ];
  resume.experience.forEach((job, index) => {
    if (index) lines.push('\\gap');
    if (job.line) return lines.push(row(`\\textbf{${escape(job.line)}}: ${escape(job.text)}`, escape(job.dates)));
    lines.push(row(`\\textbf{${escape(job.company)}}${job.note ? ` (${escape(job.note)})` : ''}`, escape(job.location)));
    lines.push(row(`\\textit{${escape(job.role)}}`, `\\textit{${escape(job.dates)}}`));
    for (const group of job.groups) {
      if (group.label) lines.push(`\\vspace{${item + 1}pt}\\textbf{\\textit{${escape(group.label)}}}: ${escape(group.detail)}\\par`);
      lines.push(...bullets(group.points));
    }
  });
  lines.push(`\\heading{${escape(resume.projectsTitle)}}`);
  resume.projects.forEach((project, index) => {
    if (index) lines.push('\\gap');
    lines.push(row(`\\textbf{${escape(project.name)}} \\textbar{} ${escape(project.tagline)} \\textbar{} ${link(project.link)}${project.paper ? ` \\textbar{} \\textit{${escape(project.paper)}}` : ''}`, escape(project.dates)));
    lines.push(...bullets(project.points));
  });
  lines.push('\\heading{Education}');
  for (const item of resume.education) lines.push(row(`\\textbf{${escape(item.school)}}, ${escape(item.degree)}`, escape(item.dates)));
  lines.push('\\heading{Skills}');
  for (const group of resume.skills) lines.push(`\\textbf{${escape(group.label)}:} ${escape(group.items)}\\par`);
  lines.push(`\\heading{${escape(resume.extras.title)}}`);
  lines.push('\\begin{itemize}', ...resume.extras.items.map((item) => `  \\item \\href{${item.href}}{${escape(item.text)}}`), '\\end{itemize}');
  lines.push('\\end{document}', '');
  return lines.join('\n');
}

// The same content as plain text, in reading order, for forms that take pasted text.
export function toText(resume) {
  const lines = [resume.name, resume.title, [resume.location, ...resume.links.map((item) => (/[.@]/.test(item.text) ? item.text : item.href))].join(' | ')];
  lines.push('', 'SUMMARY', resume.summary, '', 'EXPERIENCE');
  for (const job of resume.experience) {
    if (job.line) {
      lines.push(`${job.line}: ${job.text} | ${job.dates}`);
      continue;
    }
    lines.push(`${job.role}, ${job.company}${job.note ? ` (${job.note})` : ''} | ${job.location} | ${job.dates}`);
    for (const group of job.groups) {
      if (group.label) lines.push(`${group.label}: ${group.detail}`);
      lines.push(...group.points.map((point) => `- ${point}`));
    }
  }
  lines.push('', resume.projectsTitle.toUpperCase());
  for (const project of resume.projects) {
    lines.push(`${[project.name, project.tagline, project.link.text, project.paper, project.dates].filter(Boolean).join(' | ')}`, ...project.points.map((point) => `- ${point}`));
  }
  lines.push('', 'EDUCATION', ...resume.education.map((item) => `${item.school}, ${item.degree} | ${item.dates}`));
  lines.push('', 'SKILLS', ...resume.skills.map((group) => `${group.label}: ${group.items}`));
  lines.push('', resume.extras.title.toUpperCase(), ...resume.extras.items.map((item) => `- ${item.text}`));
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
