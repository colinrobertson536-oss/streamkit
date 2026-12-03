const ENCODERS = {
  nvidia: { id: 'nvenc', label: 'NVIDIA NVENC (hardware)' },
  amd: { id: 'amd', label: 'AMD AMF (hardware)' },
  intel: { id: 'qsv', label: 'Intel QuickSync (hardware)' },
  apple: { id: 'apple_h264', label: 'Apple VideoToolbox (hardware)' },
};

const WIDTHS = { 1080: 1920, 720: 1280, 540: 960 };

/**
 * Pick encoder, resolution, framerate and bitrate from detected hardware.
 * Pure function so it is easy to test.
 *
 * @param {{gpu:{vendor:string}, cpuThreads:number}} hw
 * @param {{uploadMbps?:number, game?:string}} opts  game: "fps" favours 60fps over resolution.
 */
export function recommend(hw, { uploadMbps, game = 'general' } = {}) {
  const notes = [];
  const hardware = ENCODERS[hw.gpu?.vendor];
  const encoder = hardware ?? { id: 'x264', label: 'x264 (CPU, software)' };

  let height = 1080;
  let fps = 60;
  let bitrateKbps = 6000; // Twitch's usual guidance for 1080p60

  if (!hardware) {
    notes.push('No supported hardware encoder found, so the CPU encodes the stream.');
    if (hw.cpuThreads < 8) {
      height = 720;
      fps = 30;
      bitrateKbps = 3500;
      notes.push('Fewer than 8 CPU threads: dropped to 720p30 so the game and encoder both fit.');
    }
  }

  if (uploadMbps) {
    const cap = Math.floor((uploadMbps * 1000 * 0.7) / 100) * 100; // keep 30% headroom
    if (cap < bitrateKbps) {
      bitrateKbps = Math.max(cap, 1500);
      notes.push(`Bitrate capped at ${bitrateKbps} kbps (70% of your ${uploadMbps} Mbps upload).`);
    }
  } else {
    notes.push('Upload speed not given, so the default bitrate is used. Pass --upload <Mbps> to tune it.');
  }

  // Not enough bitrate for clean 1080p: step the resolution down before touching framerate for fast games.
  if (height === 1080 && bitrateKbps < 4500) {
    height = 720;
    notes.push('Under 4500 kbps, 720p looks cleaner than starved 1080p.');
  }
  if (bitrateKbps < 2500 && fps === 60 && game !== 'fps') {
    fps = 30;
    notes.push('Under 2500 kbps: 30fps keeps the picture usable.');
  }

  return {
    encoder,
    width: WIDTHS[height],
    height,
    fps,
    bitrateKbps,
    audioKbps: 160,
    notes,
  };
}
