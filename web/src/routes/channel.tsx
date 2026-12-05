import { createFileRoute, redirect } from "@tanstack/react-router";

import { ChannelHome } from "@/components/channel-home";
import { siteConfig } from "@/config/site.config";
import { channelHomeHead } from "@/lib/seo";

export const Route = createFileRoute("/channel")({
  beforeLoad: () => {
    if (siteConfig.homepage !== "kit") throw redirect({ to: "/" });
  },
  head: () => channelHomeHead("/channel"),
  component: ChannelHome,
});
