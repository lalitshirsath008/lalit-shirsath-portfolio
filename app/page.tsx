import SiteChrome from '@/components/site/SiteChrome';
import Hero, { MobileStats } from '@/components/site/Hero';
import { Activities, Certifications, CornerPreview, Education, Experience, Projects, Skills } from '@/components/site/Sections';
import { Contact, Footer } from '@/components/site/Contact';
import { getSiteContent } from '@/lib/server-content';

export const revalidate = 60;

export default async function Home() {
  const c = await getSiteContent();
  const stats = {
    companies: c.experiences.length,
    certifications: c.certifications.length,
    skills: c.skills.length,
    projects: c.projects.length,
  };
  // Post bodies aren't needed on the homepage; keep the payload small
  const posts = c.posts.map(({ id, title, body, imageIds, createdAt }) => ({ id, title, body: body.slice(0, 140), imageIds, createdAt }));

  return (
    <>
      <SiteChrome phrases={c.hero.typewriter} />
      <main className="relative z-[1]">
        <Hero hero={c.hero} stats={stats} />
        <MobileStats stats={stats} />
        <Skills skills={c.skills} />
        <Activities activities={c.activities} />
        <Projects projects={c.projects} />
        <Experience experiences={c.experiences} />
        <Education education={c.education} />
        <Certifications certifications={c.certifications} />
        <CornerPreview posts={posts} />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
