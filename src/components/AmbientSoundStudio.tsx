"use client";

import { useEffect, useRef, useState } from "react";
import { AudioLines, ChevronDown, Pause, Play, Volume2 } from "lucide-react";

const SOUNDS = [
  { id: "rain", name: "Soft Rain on Glass", note: "Warm filtered rain" },
  { id: "space", name: "Cosmic Deep Space", note: "Slow harmonic drone" },
  { id: "gamma", name: "40Hz Gamma Focus", note: "Soft stereo focus tone" },
  { id: "ocean", name: "Midnight Ocean Waves", note: "Long, gentle swells" },
  { id: "vinyl", name: "Warm Vinyl & Cafe Hum", note: "Cozy room texture" },
] as const;
type SoundId = (typeof SOUNDS)[number]["id"];
type Engine = { context: AudioContext; master: GainNode; sources: AudioScheduledSourceNode[]; nodes: AudioNode[] };

export function AmbientSoundStudio() {
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [sound, setSound] = useState<SoundId>("rain");
  const [volume, setVolume] = useState(0.24);
  const [error, setError] = useState("");
  const engine = useRef<Engine | null>(null);

  const stop = async () => {
    const current = engine.current;
    engine.current = null;
    if (!current) { setPlaying(false); return; }
    const now = current.context.currentTime;
    current.master.gain.cancelScheduledValues(now);
    current.master.gain.setTargetAtTime(0, now, 0.35);
    window.setTimeout(() => {
      current.sources.forEach((source) => { try { source.stop(); } catch { /* source already ended */ } });
      current.nodes.forEach((node) => { try { node.disconnect(); } catch { /* node already disconnected */ } });
      void current.context.close();
    }, 1100);
    setPlaying(false);
  };

  const start = async (selected: SoundId = sound) => {
    setError("");
    try {
      const context = new AudioContext();
      await context.resume();
      const master = context.createGain();
      master.gain.setValueAtTime(0.0001, context.currentTime);
      master.gain.setTargetAtTime(volume, context.currentTime, 0.8);
      master.connect(context.destination);
      const sources: AudioScheduledSourceNode[] = [];
      const nodes: AudioNode[] = [master];
      const connectNoise = (kind: "pink" | "white", cutoff: number, type: BiquadFilterType = "lowpass", level = 0.16) => {
        const buffer = context.createBuffer(1, context.sampleRate * 4, context.sampleRate);
        const data = buffer.getChannelData(0);
        let last = 0;
        for (let i = 0; i < data.length; i++) {
          const white = Math.random() * 2 - 1;
          last = kind === "pink" ? (last + 0.035 * white) / 1.035 : white;
          data[i] = kind === "pink" ? last * 3 : white * 0.72;
        }
        const source = context.createBufferSource(); source.buffer = buffer; source.loop = true;
        const filter = context.createBiquadFilter(); filter.type = type; filter.frequency.value = cutoff; filter.Q.value = 0.55;
        const gain = context.createGain(); gain.gain.value = level;
        source.connect(filter); filter.connect(gain); gain.connect(master); source.start();
        sources.push(source); nodes.push(source, filter, gain);
        return { source, filter, gain };
      };
      const addLfo = (target: AudioParam, rate: number, depth: number) => {
        const oscillator = context.createOscillator(); oscillator.type = "sine"; oscillator.frequency.value = rate;
        const amount = context.createGain(); amount.gain.value = depth;
        oscillator.connect(amount); amount.connect(target); oscillator.start();
        sources.push(oscillator); nodes.push(oscillator, amount);
      };
      const addTone = (frequency: number, level: number, pan = 0, type: OscillatorType = "sine") => {
        const oscillator = context.createOscillator(); oscillator.type = type; oscillator.frequency.value = frequency;
        const gain = context.createGain(); gain.gain.value = level;
        const panner = context.createStereoPanner(); panner.pan.value = pan;
        oscillator.connect(gain); gain.connect(panner); panner.connect(master); oscillator.start();
        sources.push(oscillator); nodes.push(oscillator, gain, panner);
      };

      if (selected === "rain") {
        const bed = connectNoise("pink", 1450, "lowpass", 0.21); addLfo(bed.gain.gain, 0.22, 0.055);
        const shimmer = connectNoise("white", 5200, "lowpass", 0.018); addLfo(shimmer.gain.gain, 0.7, 0.014);
      } else if (selected === "space") {
        const pad = context.createBiquadFilter(); pad.type = "lowpass"; pad.frequency.value = 520; pad.connect(master); nodes.push(pad);
        [49, 73.5, 110].forEach((frequency, index) => {
          const oscillator = context.createOscillator(); oscillator.type = index === 1 ? "triangle" : "sine"; oscillator.frequency.value = frequency;
          const gain = context.createGain(); gain.gain.value = 0.035; oscillator.connect(gain); gain.connect(pad); oscillator.start();
          sources.push(oscillator); nodes.push(oscillator, gain);
        });
        const breath = context.createGain(); breath.gain.value = 0.7; addLfo(breath.gain, 0.08, 0.3); breath.connect(master); nodes.push(breath);
      } else if (selected === "gamma") {
        const toneBus = context.createGain(); toneBus.gain.value = 0.035; toneBus.connect(master); nodes.push(toneBus);
        [
          { hz: 180, pan: -0.8 },
          { hz: 220, pan: 0.8 },
        ].forEach(({ hz, pan }) => {
          const oscillator = context.createOscillator(); oscillator.type = "sine"; oscillator.frequency.value = hz;
          const gain = context.createGain(); gain.gain.value = 0.5;
          const panner = context.createStereoPanner(); panner.pan.value = pan;
          oscillator.connect(gain); gain.connect(panner); panner.connect(toneBus); oscillator.start();
          sources.push(oscillator); nodes.push(oscillator, gain, panner);
        });
        connectNoise("pink", 620, "lowpass", 0.035);
      } else if (selected === "ocean") {
        const waves = connectNoise("pink", 620, "lowpass", 0.19); addLfo(waves.gain.gain, 0.075, 0.15);
        const high = connectNoise("white", 1900, "lowpass", 0.018); addLfo(high.gain.gain, 0.075, 0.014);
      } else {
        const hum = connectNoise("pink", 380, "lowpass", 0.15); addLfo(hum.gain.gain, 0.12, 0.025);
        connectNoise("white", 7200, "highpass", 0.006);
        addTone(72, 0.018, 0, "triangle");
        const buffer = context.createBuffer(1, context.sampleRate * 4, context.sampleRate);
        const data = buffer.getChannelData(0);
        for (let click = 0; click < 160; click++) {
          const startAt = Math.floor(Math.random() * (data.length - 24));
          const amplitude = (Math.random() * 2 - 1) * 0.5;
          for (let sample = 0; sample < 24; sample++) data[startAt + sample] += amplitude * Math.exp(-sample / 3.5);
        }
        const crackleSource = context.createBufferSource(); crackleSource.buffer = buffer; crackleSource.loop = true;
        const crackleFilter = context.createBiquadFilter(); crackleFilter.type = "lowpass"; crackleFilter.frequency.value = 4200;
        const crackleGain = context.createGain(); crackleGain.gain.value = 0.035;
        crackleSource.connect(crackleFilter); crackleFilter.connect(crackleGain); crackleGain.connect(master); crackleSource.start();
        sources.push(crackleSource); nodes.push(crackleSource, crackleFilter, crackleGain);
      }
      engine.current = { context, master, sources, nodes };
      setSound(selected); setPlaying(true);
    } catch {
      setError("Audio could not start. Try again after interacting with the page.");
      setPlaying(false);
    }
  };

  const toggle = async () => {
    if (playing) await stop(); else await start();
  };

  const chooseSound = async (id: SoundId) => {
    setSound(id);
    if (playing) { await stop(); window.setTimeout(() => void start(id), 120); }
  };

  useEffect(() => {
    const current = engine.current;
    if (current) current.master.gain.setTargetAtTime(volume, current.context.currentTime, 0.18);
  }, [volume]);

  useEffect(() => () => {
    const current = engine.current;
    if (current) { current.sources.forEach((source) => { try { source.stop(); } catch { /* already stopped */ } }); void current.context.close(); }
  }, []);

  return <div className="relative">
    <button type="button" aria-expanded={open} aria-haspopup="dialog" onClick={() => setOpen((value) => !value)} className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${playing ? "border-violet-400/30 bg-violet-500/10 text-violet-700 dark:text-violet-200" : "border-slate-200 bg-white/70 text-slate-600 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"}`}>
      {playing ? <span className="sound-equalizer" aria-hidden="true"><i/><i/><i/><i/></span> : <AudioLines className="h-3.5 w-3.5" aria-hidden="true" />}
      <span>Ambient Studio</span><ChevronDown className="h-3 w-3 opacity-60" aria-hidden="true" />
    </button>
    {open && <section role="dialog" aria-label="Ambient Sound Studio" className="absolute right-0 top-full z-[60] mt-2 w-[min(22rem,calc(100vw-2rem))] rounded-2xl border border-white/10 bg-[#0b0c16]/95 p-4 text-slate-100 shadow-2xl shadow-black/40 backdrop-blur-xl">
      <div className="mb-3 flex items-start justify-between gap-3"><div><h2 className="text-sm font-bold">Ambient Sound Studio</h2><p className="mt-1 text-[11px] text-slate-400">Procedural soundscapes, generated live</p></div><button type="button" onClick={() => void toggle()} aria-label={playing ? "Fade out ambient sound" : "Play ambient sound"} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-violet-300/20 bg-violet-400/10 text-violet-200 hover:bg-violet-400/20">{playing ? <Pause className="h-4 w-4"/> : <Play className="h-4 w-4"/>}</button></div>
      <div className="space-y-1.5">{SOUNDS.map((item) => <button key={item.id} type="button" onClick={() => void chooseSound(item.id)} className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left transition ${sound === item.id ? "border-violet-300/25 bg-violet-400/[0.09]" : "border-transparent hover:border-white/[0.08] hover:bg-white/[0.035]"}`}><span><span className="block text-xs font-semibold text-slate-200">{item.name}</span><span className="mt-0.5 block text-[10px] text-slate-500">{item.note}</span></span>{sound === item.id && playing && <span className="sound-equalizer" aria-label="Playing"><i/><i/><i/><i/></span>}</button>)}</div>
      <label className="mt-4 flex items-center gap-3 border-t border-white/[0.08] pt-3"><Volume2 className="h-4 w-4 text-slate-400" aria-hidden="true"/><span className="text-[11px] font-medium text-slate-400">Volume</span><input aria-label="Ambient volume" type="range" min="0" max="0.6" step="0.01" value={volume} onChange={(event) => setVolume(Number(event.target.value))} className="h-1 flex-1 accent-violet-400"/><span className="w-8 text-right font-mono text-[10px] text-slate-500">{Math.round(volume / 0.6 * 100)}%</span></label>
      {error && <p role="status" className="mt-3 text-[11px] text-amber-300">{error}</p>}
    </section>}
  </div>;
}
