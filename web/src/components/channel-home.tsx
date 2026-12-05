import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav, SECTION_TABS } from "@/components/site-nav";
import { StatsSection } from "@/components/stats-section";
import { ThemeBackdrop } from "@/components/theme-backdrop";
import { siteTheme } from "@/lib/theme/site-theme";
import { fullName, isDemoChannel, siteConfig, TWITCH_URL } from "@/config/site.config";

const { schedule, merch, project } = siteConfig;

type TwitchEmbedConstructor = new (
  target: string,
  options: {
    channel: string;
    width: string;
    height: string;
    layout: "video-with-chat";
    muted: boolean;
    theme: "dark" | "light";
  },
) => unknown;

function Embeds() {
  const frameRef = useRef<HTMLDivElement>(null);
  const embedRef = useRef<HTMLDivElement>(null);
  const [wideEnough, setWideEnough] = useState<boolean | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const measure = () => setWideEnough(frame.clientWidth >= 400);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const target = embedRef.current;
    if (!target || !wideEnough) return;

    const init = () => {
      const Embed = (window as Window & { Twitch?: { Embed?: TwitchEmbedConstructor } }).Twitch
        ?.Embed;
      if (!Embed) {
        setFailed(true);
        return;
      }

      try {
        new Embed(target.id, {
          channel: siteConfig.twitchChannel,
          width: "100%",
          height: "100%",
          layout: "video-with-chat",
          muted: true,
          theme: siteTheme.mode,
        });
      } catch {
        setFailed(true);
      }
    };

    const script = document.createElement("script");
    script.src = "https://embed.twitch.tv/embed/v1.js";
    script.async = true;
    script.onload = init;
    script.onerror = () => setFailed(true);
    document.head.append(script);

    return () => {
      script.onload = null;
      script.onerror = null;
      script.remove();
      target.replaceChildren();
    };
  }, [wideEnough]);

  const showFallback = wideEnough === false || failed;

  return (
    <div ref={frameRef} className="clip-hud bg-card shadow-glow">
      {showFallback ? (
        <a
          href={TWITCH_URL}
          target="_blank"
          rel="noreferrer"
          className="block px-4 py-8 text-lg font-semibold text-primary hover:underline"
        >
          Watch and chat on Twitch
        </a>
      ) : (
        <div
          ref={embedRef}
          id="twitch-embed"
          aria-label={`${fullName} Twitch stream and chat`}
          className="h-[600px] w-full lg:h-[520px]"
        />
      )}
    </div>
  );
}

function Heading({ kicker, title }: { kicker: string; title: string }) {
  return (
    <div className="mb-8">
      <p className="text-sm tracking-[0.3em] text-primary">{kicker}</p>
      <h2 className="font-display text-5xl uppercase leading-none md:text-6xl">{title}</h2>
    </div>
  );
}

const btn =
  "clip-hud inline-flex items-center gap-2 px-6 py-3 font-display text-2xl uppercase tracking-wide transition";

export function ChannelHome() {
  const [active, setActive] = useState("live");
  useEffect(() => {
    const onScroll = () => {
      let current = "live";
      for (const t of SECTION_TABS) {
        const el = document.getElementById(t.id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.4) current = t.id;
      }
      setActive(current);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <main className="min-h-screen bg-background font-sans text-foreground">
      <SiteNav active={active} />

      <section id="live" className="relative flex min-h-screen items-center overflow-hidden">
        <ThemeBackdrop theme={siteTheme} />
        <div className="relative mx-auto flex w-full max-w-6xl flex-col items-center gap-8 px-5 pb-16 pt-28 text-center">
          <h1 className="font-display text-glow text-7xl uppercase leading-[0.8] md:text-9xl">
            {siteConfig.name}
            {siteConfig.nameAccent && <span className="text-primary">{siteConfig.nameAccent}</span>}
          </h1>
          <div className="w-full">
            <div className="mb-3 flex items-center justify-between gap-4">
              <p className="text-sm tracking-[0.3em] text-primary">// LIVE FEED</p>
              <span
                className={`clip-hud px-3 py-1 text-sm font-semibold uppercase tracking-widest text-foreground ${isDemoChannel ? "bg-secondary" : "bg-live"}`}
              >
                {isDemoChannel ? "Channel preview" : `● ${siteConfig.badge}`}
              </span>
            </div>
            {isDemoChannel ? (
              <div className="clip-hud grid min-h-52 place-content-center gap-2 bg-card px-5 py-10 shadow-glow sm:min-h-72">
                <p className="font-display text-4xl uppercase leading-none">
                  Twitch player preview
                </p>
                <p className="text-sm text-muted-foreground">
                  Set your Twitch username in <code>web/src/config/site.config.ts</code> to show
                  your stream and chat here.
                </p>
              </div>
            ) : (
              <Embeds />
            )}
            {!isDemoChannel && (
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <a
                  href={TWITCH_URL}
                  target="_blank"
                  rel="noreferrer"
                  className={`${btn} bg-primary text-primary-foreground shadow-glow hover:brightness-110`}
                >
                  Follow on Twitch
                </a>
              </div>
            )}
          </div>
        </div>
      </section>

      {schedule.days.length > 0 && (
        <section id="schedule" className="mx-auto max-w-6xl px-5 py-20">
          <Heading kicker="// WHEN I'M LIVE" title="Stream Schedule" />
          <div className="grid grid-cols-2 gap-3 md:grid-cols-7">
            {schedule.days.map((s) => (
              <div
                key={s.day}
                className={`clip-hud p-4 ${s.time ? "bg-card border-l-2 border-primary" : "bg-muted opacity-60"}`}
              >
                <p className="font-display text-4xl text-primary">{s.day}</p>
                <p className="text-sm font-semibold">
                  {s.time ? `${s.time} ${schedule.timeZone}` : "OFF"}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {s.title || (s.time ? "" : "Rest day")}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      <StatsSection />

      {project && (
        <section className="mx-auto max-w-6xl px-5 pb-10">
          <div className="clip-hud bg-card p-6">
            <h2 className="font-display text-3xl uppercase">{project.name}</h2>
            <p className="mt-2 text-muted-foreground">{project.summary}</p>
            <Link
              to="/project"
              className="mt-3 inline-block font-semibold text-primary hover:underline"
            >
              Learn more about {project.name}
            </Link>
          </div>
        </section>
      )}

      {merch && (
        <section id="merch" className="mx-auto max-w-6xl px-5 py-20">
          <Heading kicker="// GEAR" title="Merch" />
          {merch.items.length > 0 && (
            <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
              {merch.items.map((item) => (
                <div key={item.name} className="clip-hud bg-card p-4">
                  <p className="font-semibold">{item.name}</p>
                  <p className="text-sm text-primary">{item.price}</p>
                </div>
              ))}
            </div>
          )}
          <div className="clip-hud bg-card p-6">
            {merch.url ? (
              <a
                href={merch.url}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-primary hover:underline"
              >
                Shop {fullName} merch
              </a>
            ) : (
              <p className="text-muted-foreground">{merch.comingSoonText}</p>
            )}
          </div>
        </section>
      )}

      <SiteFooter />
    </main>
  );
}
