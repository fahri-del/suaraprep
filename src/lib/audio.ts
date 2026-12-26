// Full-duplex Web Audio API helper for 16kHz PCM mic capture & gapless 24kHz PCM playback.

function floatTo16BitPCM(float32Array: Float32Array): ArrayBuffer {
  const buffer = new ArrayBuffer(float32Array.length * 2);
  const view = new DataView(buffer);
  for (let i = 0; i < float32Array.length; i++) {
    const s = Math.max(-1, Math.min(1, float32Array[i]));
    view.setInt16(i, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return buffer;
}

function downsampleBuffer(
  buffer: Float32Array,
  inputRate: number,
  targetRate: number
): Float32Array {
  if (targetRate === inputRate) return buffer;
  const ratio = inputRate / targetRate;
  const newLength = Math.round(buffer.length / ratio);
  const result = new Float32Array(newLength);
  let offsetResult = 0;
  let offsetBuffer = 0;
  while (offsetResult < result.length) {
    const nextOffsetBuffer = Math.round((offsetResult + 1) * ratio);
    let accum = 0;
    let count = 0;
    for (let i = offsetBuffer; i < nextOffsetBuffer && i < buffer.length; i++) {
      accum += buffer[i];
      count++;
    }
    result[offsetResult] = count > 0 ? accum / count : 0;
    offsetResult++;
    offsetBuffer = nextOffsetBuffer;
  }
  return result;
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

function base64ToInt16Array(base64: string): Int16Array {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Int16Array(bytes.buffer, bytes.byteOffset, Math.floor(bytes.byteLength / 2));
}

export interface LiveAudioCallbacks {
  onMicPcmBase64: (base64Pcm16k: string) => void;
  onMicLevel: (level: number) => void;
  onAiLevel: (level: number) => void;
  onAiPlayingChange: (playing: boolean) => void;
}

export class LiveAudioEngine {
  private inputCtx: AudioContext | null = null;
  private outputCtx: AudioContext | null = null;
  private mediaStream: MediaStream | null = null;
  private sourceNode: MediaStreamAudioSourceNode | null = null;
  private processorNode: ScriptProcessorNode | null = null;
  private aiAnalyser: AnalyserNode | null = null;
  private aiGain: GainNode | null = null;
  private activeSources: Set<AudioBufferSourceNode> = new Set();
  private nextStartTime = 0;
  private muted = false;
  private running = false;
  private rafId: number | null = null;
  private lastAiPlaying = false;
  private callbacks: LiveAudioCallbacks;

  constructor(callbacks: LiveAudioCallbacks) {
    this.callbacks = callbacks;
  }

  async start(): Promise<void> {
    if (this.running) return;
    this.running = true;

    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        channelCount: 1,
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    });
    this.mediaStream = stream;

    // Output context at 24kHz for Gemini Live native audio output
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.outputCtx = new AudioCtx({ sampleRate: 24000 });
    await this.outputCtx.resume().catch(() => {});

    this.aiGain = this.outputCtx.createGain();
    this.aiGain.gain.value = 1;
    this.aiAnalyser = this.outputCtx.createAnalyser();
    this.aiAnalyser.fftSize = 256;
    this.aiAnalyser.smoothingTimeConstant = 0.72;
    this.aiGain.connect(this.aiAnalyser);
    this.aiAnalyser.connect(this.outputCtx.destination);
    this.nextStartTime = this.outputCtx.currentTime;

    // Input context — target 16kHz (we also safely downsample if hardware forces 44.1/48kHz)
    this.inputCtx = new AudioCtx({ sampleRate: 16000 });
    await this.inputCtx.resume().catch(() => {});

    this.sourceNode = this.inputCtx.createMediaStreamSource(stream);
    this.processorNode = this.inputCtx.createScriptProcessor(4096, 1, 1);

    this.processorNode.onaudioprocess = (event: AudioProcessingEvent) => {
      if (!this.running || !this.inputCtx) return;
      const inputData = event.inputBuffer.getChannelData(0);

      // Compute RMS level for visual meter & silence detection
      let sum = 0;
      for (let i = 0; i < inputData.length; i++) {
        sum += inputData[i] * inputData[i];
      }
      const rms = Math.sqrt(sum / inputData.length);
      const normalized = this.muted ? 0 : Math.min(1, rms * 5.2);
      this.callbacks.onMicLevel(normalized);

      if (this.muted) return;

      const downsampled = downsampleBuffer(inputData, this.inputCtx.sampleRate, 16000);
      const pcmBuffer = floatTo16BitPCM(downsampled);
      const base64 = arrayBufferToBase64(pcmBuffer);
      this.callbacks.onMicPcmBase64(base64);
    };

    // Route through a silent gain node so onaudioprocess fires without local mic echo
    const silentSink = this.inputCtx.createGain();
    silentSink.gain.value = 0;
    this.sourceNode.connect(this.processorNode);
    this.processorNode.connect(silentSink);
    silentSink.connect(this.inputCtx.destination);

    this.startAiMeterLoop();
  }

  private startAiMeterLoop(): void {
    const data = new Uint8Array(128);
    const tick = () => {
      if (!this.running) return;
      let level = 0;
      if (this.aiAnalyser) {
        this.aiAnalyser.getByteTimeDomainData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) {
          const v = (data[i] - 128) / 128;
          sum += v * v;
        }
        level = Math.min(1, Math.sqrt(sum / data.length) * 4.5);
      }
      this.callbacks.onAiLevel(level);

      const playing = this.activeSources.size > 0;
      if (playing !== this.lastAiPlaying) {
        this.lastAiPlaying = playing;
        this.callbacks.onAiPlayingChange(playing);
      }
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) {
      this.callbacks.onMicLevel(0);
    }
  }

  setVolume(volume: number): void {
    if (this.aiGain) {
      this.aiGain.gain.value = Math.max(0, Math.min(1.5, volume));
    }
  }

  enqueuePcm24k(base64: string): void {
    if (!this.outputCtx || !this.aiGain || !this.running) return;
    if (this.outputCtx.state === 'suspended') {
      this.outputCtx.resume().catch(() => {});
    }

    const int16 = base64ToInt16Array(base64);
    if (int16.length === 0) return;

    const float32 = new Float32Array(int16.length);
    for (let i = 0; i < int16.length; i++) {
      float32[i] = int16[i] / 32768;
    }

    const audioBuffer = this.outputCtx.createBuffer(1, float32.length, 24000);
    audioBuffer.copyToChannel(float32, 0);

    const source = this.outputCtx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(this.aiGain);

    const now = this.outputCtx.currentTime;
    const startAt = Math.max(now + 0.02, this.nextStartTime);
    source.start(startAt);
    this.nextStartTime = startAt + audioBuffer.duration;

    this.activeSources.add(source);
    source.onended = () => {
      this.activeSources.delete(source);
      if (this.activeSources.size === 0 && this.lastAiPlaying) {
        this.lastAiPlaying = false;
        this.callbacks.onAiPlayingChange(false);
      }
    };
  }

  interruptPlayback(): void {
    for (const source of this.activeSources) {
      try {
        source.stop();
      } catch {
        // already stopped
      }
    }
    this.activeSources.clear();
    if (this.outputCtx) {
      this.nextStartTime = this.outputCtx.currentTime;
    }
    if (this.lastAiPlaying) {
      this.lastAiPlaying = false;
      this.callbacks.onAiPlayingChange(false);
    }
    this.callbacks.onAiLevel(0);
  }

  isAiSpeaking(): boolean {
    return this.activeSources.size > 0;
  }

  stop(): void {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.interruptPlayback();
    if (this.processorNode) {
      this.processorNode.onaudioprocess = null;
      this.processorNode.disconnect();
      this.processorNode = null;
    }
    if (this.sourceNode) {
      this.sourceNode.disconnect();
      this.sourceNode = null;
    }
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((t) => t.stop());
      this.mediaStream = null;
    }
    if (this.inputCtx) {
      this.inputCtx.close().catch(() => {});
      this.inputCtx = null;
    }
    if (this.outputCtx) {
      this.outputCtx.close().catch(() => {});
      this.outputCtx = null;
    }
    this.callbacks.onMicLevel(0);
    this.callbacks.onAiLevel(0);
    this.callbacks.onAiPlayingChange(false);
  }
}

export function playSoftConnectChime(): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.001, ctx.currentTime + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.06, ctx.currentTime + idx * 0.14 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + idx * 0.14 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.14);
      osc.stop(ctx.currentTime + idx * 0.14 + 0.5);
    });
    setTimeout(() => ctx.close().catch(() => {}), 1000);
  } catch {
    // ignore autoplay restriction errors
  }
}

export function playSoftEndChime(): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const notes = [440, 349.23];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.001, ctx.currentTime + idx * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.05, ctx.currentTime + idx * 0.12 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + idx * 0.12 + 0.32);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.12);
      osc.stop(ctx.currentTime + idx * 0.12 + 0.36);
    });
    setTimeout(() => ctx.close().catch(() => {}), 900);
  } catch {
    // ignore
  }
}
