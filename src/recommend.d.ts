export function recommend(
  hardware: { gpu?: { vendor: string }; cpuThreads: number },
  options?: { uploadMbps?: number; game?: string },
): {
  encoder: { id: string; label: string };
  width: number;
  height: number;
  fps: number;
  bitrateKbps: number;
  audioKbps: number;
  notes: string[];
};
