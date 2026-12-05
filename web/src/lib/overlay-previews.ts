export const OVERLAY_PREVIEWS = [
  {
    path: "/overlay/starting",
    label: "Starting Soon",
    size: "1920 × 1080",
    demo: "minutes=5",
    description: "Give viewers a countdown while you get ready to go live.",
  },
  {
    path: "/overlay/brb",
    label: "Be Right Back",
    size: "1920 × 1080",
    demo: "",
    description: "Put up a full-screen message when you step away from the stream.",
  },
  {
    path: "/overlay/ending",
    label: "Ending",
    size: "1920 × 1080",
    demo: "",
    description: "Close out the stream and show when you’re next live if you have a schedule.",
  },
  {
    path: "/overlay/webcam",
    label: "Webcam frame",
    size: "Match your camera, e.g. 640 × 360",
    demo: "",
    description: "Place a themed frame above your webcam source in OBS.",
  },
  {
    path: "/overlay/chat",
    label: "Chat",
    size: "420 × 700",
    demo: "demo=1&size=14",
    description: "Show Twitch messages on stream. The preview plays sample messages.",
  },
] as const;
