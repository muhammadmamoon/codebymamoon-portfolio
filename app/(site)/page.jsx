import Hero from '@/components/sections/Hero';
import About from '@/components/sections/About';
import Services from '@/components/sections/Services';
import Projects from '@/components/sections/Projects';
import LatestPosts from '@/components/sections/LatestPosts';
import Faq from '@/components/sections/Faq';
import Contact from '@/components/sections/Contact';
import { getFaqs, getPosts, getProfile, getProjects, getServices } from '@/lib/data';

// Static page, regenerated instantly when you save in the admin (tag revalidation),
// and at most every 10 minutes as a safety net.
export const revalidate = 600;

export default async function Home() {
  const [profile, services, projects, posts, faqs] = await Promise.all([getProfile(), getServices(), getProjects(), getPosts(), getFaqs()]);
  return (
    <>
      <Hero profile={profile} />
      <About profile={profile} />
      <Services services={services} />
      <Projects projects={projects} />
      <LatestPosts posts={posts} />
      <Faq faqs={faqs} />
      <Contact profile={profile} services={services} />
    </>
  );
}
