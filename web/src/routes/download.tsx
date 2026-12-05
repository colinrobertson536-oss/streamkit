import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowUpRight,
  BookOpen,
  Download,
  FileArchive,
  Globe2,
  Layers,
  Radio,
  SlidersHorizontal,
  Terminal,
} from "lucide-react";

import { ChannelPreview, OverlayPreview, PlanPreview } from "@/components/kit-previews";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Route = createFileRoute("/download")({
  head: () => ({
    meta: [
      { title: "StreamKit Download Guide" },
      {
        name: "description",
        content:
          "Preview the OBS tools, overlays, and Twitch channel website in the StreamKit ZIP.",
      },
    ],
  }),
  component: DownloadGuide,
});

const archives = import.meta.glob<string>("../downloads/streamkit.zip", {
  eager: true,
  import: "default",
  query: "?url&no-inline",
});
const archiveUrl = archives["../downloads/streamkit.zip"];

const sections = [
  { id: "overlays", label: "OBS overlays", icon: Layers, Preview: OverlayPreview },
  { id: "settings", label: "OBS settings", icon: SlidersHorizontal, Preview: PlanPreview },
  { id: "website", label: "Channel site", icon: Globe2, Preview: ChannelPreview },
];

const files = [
  { path: "README.md", description: "Start here for setup instructions and the OBS walkthrough." },
  {
    path: "src/ + config/",
    description: "Hardware detection, OBS recommendations, and a sample configuration.",
  },
  {
    path: "overlays/",
    description: "Local Twitch chat and simulated follow, sub, and raid alerts.",
  },
  {
    path: "web/",
    description: "Twitch channel site, Theme Studio, and themed OBS browser sources.",
  },
  {
    path: "AGENTS.md",
    description: "Lets an AI coding agent pick your theme and build your OBS scenes for you.",
  },
];

const focus = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

function DownloadGuide() {
  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-5 gap-y-1 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-md bg-primary text-primary-foreground">
              <Radio aria-hidden="true" className="size-5" />
            </span>
            <span className="font-display text-3xl uppercase leading-none tracking-wide">
              StreamKit
            </span>
          </div>
          <nav aria-label="StreamKit" className="flex flex-wrap items-center gap-x-4 sm:gap-x-6">
            <Link
              to="/studio"
              className={`inline-flex min-h-10 items-center rounded-sm text-sm text-muted-foreground hover:text-foreground ${focus}`}
            >
              Theme Studio
            </Link>
            <Link
              to="/"
              className={`inline-flex min-h-10 items-center gap-1 rounded-sm text-sm text-muted-foreground hover:text-foreground ${focus}`}
            >
              Channel site <ArrowUpRight aria-hidden="true" className="size-3.5" />
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <section
          aria-labelledby="download-heading"
          className="grid items-center gap-6 py-8 sm:py-10 lg:grid-cols-[1.45fr_1fr] lg:gap-12 lg:py-12"
        >
          <div>
            <h1
              id="download-heading"
              className="font-display text-[clamp(3.75rem,8.5vw,7.5rem)] uppercase leading-[0.82]"
            >
              See what’s in <span className="block text-primary">your kit.</span>
            </h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
              Try the OBS overlays, see what settings StreamKit recommends, and preview the Twitch
              channel website. It all comes in one ZIP.
            </p>
          </div>

          <div className="rounded-lg border border-border bg-card p-4 sm:p-5">
            <div className="flex items-center gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-md border border-primary/30 bg-primary/10 text-primary">
                <FileArchive aria-hidden="true" className="size-5" />
              </span>
              <div>
                <h2 className="text-base font-semibold">StreamKit source ZIP</h2>
                <p className="font-mono text-xs text-muted-foreground">streamkit.zip</p>
              </div>
            </div>
            {archiveUrl ? (
              <a
                href={archiveUrl}
                download="streamkit.zip"
                className={`mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-bold text-primary-foreground hover:brightness-110 ${focus}`}
              >
                <Download aria-hidden="true" className="size-4" /> Download ZIP
              </a>
            ) : (
              <p className="mt-4 text-sm text-muted-foreground">
                This preview has no ZIP attached.
              </p>
            )}
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              Node.js 18+ for the OBS tools, 22.18+ for the website and one-command setup. Install
              OBS Studio separately.
            </p>
          </div>
        </section>

        <section aria-labelledby="preview-heading">
          <h2
            id="preview-heading"
            className="mb-3 font-display text-4xl uppercase leading-none sm:text-5xl"
          >
            Try before you download
          </h2>
          <Tabs defaultValue="overlays" className="rounded-lg border border-border bg-card">
            <TabsList
              aria-label="Kit previews"
              className="grid h-auto w-full grid-cols-3 gap-1 rounded-none border-b border-border bg-transparent p-1.5 sm:p-2"
            >
              {sections.map(({ id, label, icon: Icon }) => (
                <TabsTrigger
                  key={id}
                  value={id}
                  className="min-h-11 gap-2 whitespace-normal px-1.5 py-2 leading-tight hover:text-foreground data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-none sm:px-3"
                >
                  <Icon aria-hidden="true" className="hidden size-4 shrink-0 sm:block" />
                  {label}
                </TabsTrigger>
              ))}
            </TabsList>
            {sections.map(({ id, Preview }) => (
              <TabsContent
                key={id}
                value={id}
                className="mt-0 p-3 data-[state=active]:grid data-[state=active]:gap-4 sm:p-5 lg:data-[state=active]:grid-cols-[minmax(0,2.1fr)_minmax(0,1fr)] lg:data-[state=active]:gap-6"
              >
                <Preview />
              </TabsContent>
            ))}
          </Tabs>
          <a
            href="#zip-contents"
            className={`mt-4 inline-flex min-h-10 items-center gap-2 rounded-sm text-sm font-semibold text-primary hover:underline ${focus}`}
          >
            <ArrowDown aria-hidden="true" className="size-4" /> See what’s in the ZIP
          </a>
        </section>

        <section
          id="zip-contents"
          aria-labelledby="contents-heading"
          className="mt-8 grid gap-6 border-t border-border pt-8 lg:grid-cols-[1.4fr_1fr] lg:gap-10"
        >
          <div>
            <h2
              id="contents-heading"
              className="flex items-center gap-3 font-display text-4xl uppercase leading-none sm:text-5xl"
            >
              <FileArchive aria-hidden="true" className="size-6 shrink-0 text-primary" />
              Inside the ZIP
            </h2>
            <dl className="mt-4 divide-y divide-border border-y border-border">
              {files.map(({ path, description }) => (
                <div key={path} className="grid gap-1 py-3 sm:grid-cols-[9rem_1fr] sm:gap-3">
                  <dt className="font-mono text-sm text-foreground">{path}</dt>
                  <dd className="text-sm text-muted-foreground">{description}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="rounded-lg border border-border bg-card p-4 sm:p-5">
            <h2 className="font-display text-3xl uppercase leading-none sm:text-4xl">
              After you unzip
            </h2>
            <ol className="mt-4 space-y-4 text-sm leading-relaxed text-muted-foreground">
              <li className="flex gap-3">
                <BookOpen aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>
                  Open <code className="text-foreground">README.md</code> and follow the OBS setup
                  guide.
                </span>
              </li>
              <li className="flex gap-3">
                <Terminal aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>
                  Run <code className="text-foreground">npm run plan -- --upload 10</code> on your
                  streaming computer. Replace <code>10</code> with your upload speed in Mbps.
                </span>
              </li>
              <li className="flex gap-3">
                <Globe2 aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>Follow the website setup to add your channel name, schedule, and theme.</span>
              </li>
            </ol>
          </div>
        </section>
      </main>
    </div>
  );
}
