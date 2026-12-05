import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Clapperboard, Monitor, Play, Radio } from "lucide-react";
import { useState, type ReactNode } from "react";

import { ChannelAvatar } from "@/components/channel-avatar";
import { ThemeBackdrop } from "@/components/theme-backdrop";
import { fullName, siteConfig } from "@/config/site.config";
import { OVERLAY_PREVIEWS } from "@/lib/overlay-previews";
import { siteTheme } from "@/lib/theme/site-theme";
import { recommend } from "../../../src/recommend.js";

const SAMPLE_PC = { gpu: { vendor: "nvidia" }, cpuThreads: 12 };
const detailLink =
  "inline-flex min-h-10 items-center gap-1.5 rounded-sm text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

function PreviewWindow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0 overflow-hidden rounded-lg border border-border bg-background">
      <div className="flex items-center justify-between gap-3 border-b border-border bg-secondary/60 px-4 py-2.5">
        <div className="flex gap-1.5" aria-hidden="true">
          <span className="size-2 rounded-full bg-primary" />
          <span className="size-2 rounded-full bg-muted-foreground/50" />
          <span className="size-2 rounded-full bg-muted-foreground/30" />
        </div>
        <span className="min-w-0 truncate font-mono text-xs text-muted-foreground">{label}</span>
        <Monitor aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
      </div>
      {children}
    </div>
  );
}

function PreviewDetails({
  title,
  description,
  label,
  value,
  children,
}: {
  title: string;
  description: string;
  label: string;
  value: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col px-1 py-2 lg:px-2 lg:py-4">
      <div aria-live="polite">
        <h3 className="font-display text-4xl uppercase leading-none">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
        <dl className="mt-5 border-t border-border pt-4 text-sm">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="mt-1 break-words font-mono text-foreground">{value}</dd>
        </dl>
      </div>
      {children && <div className="mt-3">{children}</div>}
    </div>
  );
}

export function OverlayPreview() {
  const [scene, setScene] = useState<(typeof OVERLAY_PREVIEWS)[number]>(OVERLAY_PREVIEWS[0]);
  const src = `${scene.path}${scene.demo ? `?${scene.demo}` : ""}`;
  const isChat = scene.path === "/overlay/chat";
  const isWebcam = scene.path === "/overlay/webcam";

  return (
    <>
      <div className="min-w-0">
        <PreviewWindow label={scene.path}>
          <div className="relative aspect-video overflow-hidden bg-secondary">
            <ThemeBackdrop theme={siteTheme} fade={false} />
            <iframe
              key={src}
              title={`${scene.label} overlay preview`}
              src={src}
              tabIndex={-1}
              className={
                isChat
                  ? "pointer-events-none absolute inset-y-0 right-0 h-full w-full max-w-80"
                  : isWebcam
                    ? "pointer-events-none absolute inset-[12%] h-[76%] w-[76%]"
                    : "pointer-events-none absolute inset-0 size-full"
              }
            />
          </div>
        </PreviewWindow>
        <div role="group" aria-label="Overlay scene" className="mt-3 flex flex-wrap gap-2">
          {OVERLAY_PREVIEWS.map((item) => (
            <button
              key={item.path}
              type="button"
              aria-pressed={scene === item}
              onClick={() => setScene(item)}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-3 text-sm text-muted-foreground hover:border-primary hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-pressed:border-primary/55 aria-pressed:bg-primary/10 aria-pressed:text-primary"
            >
              <Clapperboard aria-hidden="true" className="size-3.5" />
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <PreviewDetails
        title={scene.label}
        description={scene.description}
        label="OBS Browser Source size"
        value={scene.size}
      >
        <a href={src} target="_blank" rel="noreferrer" className={detailLink}>
          Open full preview <ArrowUpRight aria-hidden="true" className="size-4" />
        </a>
      </PreviewDetails>
    </>
  );
}

export function PlanPreview() {
  const [uploadMbps, setUploadMbps] = useState(10);
  const { encoder, width, height, fps, bitrateKbps } = recommend(SAMPLE_PC, { uploadMbps });
  const metrics = [
    { label: "Resolution", value: `${width} × ${height}` },
    { label: "Frame rate", value: `${fps} fps` },
    { label: "Video bitrate", value: `${bitrateKbps.toLocaleString("en-US")} kbps` },
  ];

  return (
    <>
      <PreviewWindow label="OBS settings example">
        <div className="px-4 py-5 sm:px-6">
          <p className="text-xs text-muted-foreground">Sample PC · NVIDIA GPU · 12 CPU threads</p>
          <label htmlFor="sample-upload" className="mt-4 flex flex-wrap justify-between gap-2">
            <span className="text-sm font-semibold">Upload speed</span>
            <span className="font-mono text-sm tabular-nums text-primary">{uploadMbps} Mbps</span>
          </label>
          <input
            id="sample-upload"
            className="mt-2 h-7 w-full cursor-pointer accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            type="range"
            min="3"
            max="20"
            value={uploadMbps}
            aria-valuetext={`${uploadMbps} Mbps`}
            onChange={(event) => setUploadMbps(event.currentTarget.valueAsNumber)}
          />
          <dl
            aria-live="polite"
            className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-md border border-border bg-border sm:grid-cols-3"
          >
            {metrics.map(({ label, value }) => (
              <div className="bg-card p-3" key={label}>
                <dt className="text-xs text-muted-foreground">{label}</dt>
                <dd className="mt-1 font-mono text-sm tabular-nums text-foreground sm:text-base">
                  {value}
                </dd>
              </div>
            ))}
            <div className="bg-card p-3 sm:col-span-3">
              <dt className="text-xs text-muted-foreground">Encoder</dt>
              <dd className="mt-1 font-mono text-sm text-primary">{encoder.label}</dd>
            </div>
          </dl>
          <p className="mt-4 break-words font-mono text-xs text-muted-foreground">
            <span className="text-primary" aria-hidden="true">
              ${" "}
            </span>
            npm run plan -- --upload {uploadMbps}
          </p>
        </div>
      </PreviewWindow>
      <PreviewDetails
        title="Settings for your PC"
        description="Try an upload speed here. Run the tool on your streaming computer to detect its hardware and get a recommendation for OBS."
        label="Files generated by npm run obs"
        value="out/obs/"
      >
        <p className="text-sm text-muted-foreground">
          Import the profile and scene collection yourself, then check the settings in OBS.
        </p>
      </PreviewDetails>
    </>
  );
}

export function ChannelPreview() {
  const schedule = siteConfig.schedule.days.filter((day) => day.time).slice(0, 3);

  return (
    <>
      <PreviewWindow label="Channel website example">
        <div className="relative overflow-hidden p-5 sm:p-6">
          <ThemeBackdrop theme={siteTheme} />
          <div className="relative mx-auto max-w-xl">
            <div className="flex items-center gap-2">
              <ChannelAvatar className="clip-hud size-8 object-cover" />
              <p className="font-display text-2xl uppercase leading-none">{fullName}</p>
            </div>
            <div className="clip-hud mt-3 grid min-h-28 place-content-center justify-items-center gap-2 border border-border bg-background/90 p-4 sm:min-h-40">
              <Play aria-hidden="true" className="size-7 text-primary sm:size-9" />
              <p className="text-sm text-muted-foreground">Twitch player and chat</p>
            </div>
            {schedule.length > 0 && (
              <div className="mt-4 border-t border-border pt-3">
                <p className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
                  <Radio aria-hidden="true" className="size-3.5 text-primary" /> Stream schedule
                </p>
                <ul className="flex flex-wrap gap-2">
                  {schedule.map((day) => (
                    <li key={day.day} className="rounded-sm bg-secondary px-2.5 py-1 text-xs">
                      {day.day} <span className="ml-1 text-muted-foreground">{day.time}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </PreviewWindow>
      <PreviewDetails
        title="A home for your channel"
        description="Give viewers a place to watch, find your schedule, and follow your links. You can try a theme in the Studio before you change the website."
        label="Edit your channel details in"
        value="web/src/config/site.config.ts"
      >
        <Link to="/" className={detailLink}>
          Open channel site <ArrowUpRight aria-hidden="true" className="size-4" />
        </Link>
      </PreviewDetails>
    </>
  );
}
