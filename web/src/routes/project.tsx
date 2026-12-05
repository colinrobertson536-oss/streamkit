import { createFileRoute, redirect } from "@tanstack/react-router";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { pageHead } from "@/lib/seo";
import { channelHomePath, fullName, siteConfig, TWITCH_URL } from "@/config/site.config";

const { project } = siteConfig;

export const Route = createFileRoute("/project")({
  // The project page is optional: with `project: null` in site.config.ts it sends visitors home.
  beforeLoad: () => {
    if (!project) throw redirect({ to: channelHomePath });
  },
  head: () =>
    project
      ? pageHead({
          path: "/project",
          title: `${project.name} | ${fullName}`,
          description: project.summary,
          image: project.image?.src ?? siteConfig.avatar,
          imageAlt: project.image?.alt ?? `${fullName} channel logo`,
        })
      : {},
  component: ProjectPage,
});

function ProjectPage() {
  if (!project) return null;

  return (
    <main className="min-h-screen bg-background font-sans text-foreground">
      <SiteNav active="project" />
      <section className="mx-auto grid max-w-6xl gap-8 px-5 pb-16 pt-28 lg:gap-10 lg:pb-24 lg:pt-32">
        <div>
          <p className="mb-3 text-sm uppercase tracking-widest text-primary">{project.status}</p>
          <h1 className="font-display text-6xl uppercase leading-none sm:text-7xl">
            {project.name}
          </h1>
          {project.details.map((paragraph, i) => (
            <p
              key={i}
              className={`max-w-xl leading-relaxed text-muted-foreground ${i === 0 ? "mt-4 text-lg" : "mt-3 text-base"}`}
            >
              {paragraph}
            </p>
          ))}
          <div className="mt-6 flex flex-wrap gap-3">
            {project.url && (
              <a
                href={project.url}
                target="_blank"
                rel="noreferrer"
                className="clip-hud bg-primary px-5 py-2 font-display text-xl uppercase text-primary-foreground hover:brightness-110"
              >
                Open {project.name}
              </a>
            )}
            <a
              href={TWITCH_URL}
              target="_blank"
              rel="noreferrer"
              className="clip-hud border border-border bg-secondary px-5 py-2 font-display text-xl uppercase hover:border-primary"
            >
              Follow along on Twitch
            </a>
          </div>
        </div>
        {project.image && (
          <figure className="overflow-hidden border border-border bg-card">
            <img src={project.image.src} alt={project.image.alt} className="block h-auto w-full" />
            {project.image.caption && (
              <figcaption className="border-t border-border px-4 py-3 text-sm text-muted-foreground">
                {project.image.caption}
              </figcaption>
            )}
          </figure>
        )}
      </section>
      <SiteFooter />
    </main>
  );
}
