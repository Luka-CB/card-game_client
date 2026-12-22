// Web client only. Keep HTML audio for longer effects and as a fallback.
const moveSounds = ["playCard", "playJoker", "slideUnder"] as const;
const files: Record<string, string> = {
  playCard: "play-card",
  playJoker: "play-joker",
  slideUnder: "slide-under",
  dealerReveal: "dealer-reveal",
  dealCard: "deal-card",
  winCards: "win-cards",
  revealCards: "reveal-cards",
  gameFinished: "game-finished",
};

class SoundManager {
  private context?: AudioContext;
  private output?: GainNode;
  private buffers = new Map<string, AudioBuffer>();
  private players = new Map<string, HTMLAudioElement[]>();
  private level = 0.5;
  private muted = false;

  constructor() {
    if (typeof window === "undefined") return;

    for (const [name, file] of Object.entries(files)) {
      const player = new Audio(`/sounds/${file}.mp3`);
      player.preload = "auto";
      player.volume = this.level;
      if (name === "dealCard") player.playbackRate = 2;
      if (name === "dealerReveal") player.playbackRate = 1.7;
      this.players.set(name, [player]);
    }

    if (typeof window.AudioContext !== "function") return;
    // Start audio from a real interaction, before the first network-driven move.
    // Later interactions also recover a context suspended by the browser.
    window.addEventListener("pointerdown", this.unlock, true);
    window.addEventListener("pointerup", this.unlock, true);
    window.addEventListener("keydown", this.unlock, true);
  }

  private unlock = () => {
    try {
      if (!this.context || this.context.state === "closed") {
        const ctx = new AudioContext({ latencyHint: "interactive" });
        this.context = ctx;
        this.output = ctx.createGain();
        this.output.gain.value = this.muted ? 0 : this.level;
        this.output.connect(ctx.destination);
        this.buffers.clear();
        for (const name of moveSounds) void this.prepare(ctx, name);
      }
      if (this.context.state !== "running") {
        void this.context.resume().catch(() => {
          // A later interaction can retry. HTML playback remains available.
        });
      }
    } catch {
      // Some browsers restrict AudioContext creation.
    }
  };

  private async prepare(ctx: AudioContext, name: string) {
    try {
      const response = await fetch(`/sounds/${files[name]}.mp3`);
      if (!response.ok) throw new Error(String(response.status));
      const buffer = await ctx.decodeAudioData(await response.arrayBuffer());
      if (this.context === ctx) this.buffers.set(name, buffer);
    } catch (error) {
      console.warn("Using HTML audio for", name, error);
    }
  }

  play(name: string) {
    if (this.muted || this.level === 0) return;
    const ctx = this.context;
    const buffer = this.buffers.get(name);
    if (ctx?.state === "running" && this.output && buffer) {
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(this.output);
      source.onended = () => source.disconnect();
      source.start();
      return;
    }

    // Play immediately if the clip is still loading. Never queue a late replay.
    const pool = this.players.get(name);
    if (!pool) return;
    let player = pool[0];
    if (moveSounds.some((key) => key === name)) {
      const idle = pool.find((item) => item.ended || item.paused);
      if (idle) {
        player = idle;
      } else {
        if (pool.length >= 4) return;
        player = new Audio(player.src);
        player.volume = this.level;
        pool.push(player);
      }
    }
    if (player.currentTime > 0) player.currentTime = 0;
    void player.play().catch((error) => console.warn("Sound play failed:", error));
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    this.updateVolume();
  }

  setVolume(volume: number) {
    this.level = Math.max(0, Math.min(1, volume));
    this.updateVolume();
  }

  private updateVolume() {
    const level = this.muted ? 0 : this.level;
    if (this.output) this.output.gain.value = level;
    for (const pool of this.players.values()) {
      for (const player of pool) player.volume = level;
    }
  }
}

export const soundManager = new SoundManager();
