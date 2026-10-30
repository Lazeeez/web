import type { APIRoute } from 'astro';
import { experience, openSource, principles, skills } from '../data/profile';
import { projects } from '../data/projects';

export const GET: APIRoute = () => {
  const docs = projects.flatMap((project) => {
    const href = `/work/${project.slug}`;
    return [
      { title: project.name, text: project.summary, href, section: project.kicker },
      ...project.problem.map((text) => ({ title: `${project.name}: the problem`, text, href, section: project.name })),
      ...project.flow.steps.map((step) => ({ title: step.title, text: step.body, href, section: project.name })),
      ...project.decisions.map((item) => ({ title: item.title, text: item.body, href, section: `${project.name} decision` })),
      ...project.failures.map((item) => ({ title: item.title, text: item.body, href, section: `${project.name}, what broke` })),
      ...project.caveats.map((text) => ({ title: `${project.name}: limits`, text, href, section: project.name })),
      ...project.results.flatMap((table) =>
        table.rows.map((row) => ({ title: row[0], text: `${table.title}: ${row.slice(1).join(', ')}`, href, section: project.name })),
      ),
    ];
  });

  docs.push(
    ...experience.flatMap((job) =>
      job.points.map((text) => ({ title: `${job.title}, ${job.org}`, text, href: '/#experience', section: 'Experience' })),
    ),
    ...skills.map((group) => ({ title: group.area, text: group.items.join(', '), href: '/#skills', section: 'Skills' })),
    ...principles.map((item) => ({ title: item.title, text: item.body, href: '/', section: 'How I work' })),
    ...openSource.map((item) => ({ title: item.title, text: item.body, href: '/', section: 'Open source' })),
  );

  return new Response(JSON.stringify(docs), { headers: { 'Content-Type': 'application/json' } });
};
