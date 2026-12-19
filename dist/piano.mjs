/* Piano échantillonné (Salamander Grand Piano, CC BY 3.0 — Alexander Holm). 30 notes, en tierces mineures depuis La0. */

export const PIANO_SAMPLE_NAMES = Object.freeze(
  [0, 1, 2, 3, 4, 5, 6, 7].flatMap((octave) => [
    ...(octave === 0 ? ['A0'] : [`C${octave}`, `Ds${octave}`, `Fs${octave}`, `A${octave}`]),
  ]).concat(['C8']),
);

const PITCH_CLASS = { C: 0, Ds: 3, Fs: 6, A: 9 };

export function sampleMidi(name) {
  const match = /^(C|Ds|Fs|A)(\d)$/.exec(name);
  if (!match) throw new Error(`Nom d’échantillon inconnu : ${name}`);
  return 12 * (Number(match[2]) + 1) + PITCH_CLASS[match[1]];
}

/** Échantillon le plus proche d'une note MIDI et rapport de vitesse de lecture pour atteindre `frequency`. */
export function pianoSampleFor(midi, frequency) {
  let best = null;
  for (const name of PIANO_SAMPLE_NAMES) {
    const m = sampleMidi(name);
    const distance = Math.abs(m - midi);
    if (!best || distance < best.distance) best = { name, midi: m, distance };
  }
  const baseFrequency = 440 * 2 ** ((best.midi - 69) / 12);
  return { name: best.name, midi: best.midi, rate: frequency / baseFrequency };
}

export const PIANO_RELEASE_SECONDS = 1.1; // constante de temps de l'extinction après la durée écrite (effet de pédale)
export const PIANO_TAIL_SECONDS = 5; // durée de résonance après la durée écrite
export const PIANO_DAMP_SECONDS = 0.08; // une touche rejouée étouffe la résonance précédente de même hauteur
export const PIANO_GAIN = 0.85;

/**
 * Mixe les notes d'un résultat avec les échantillons (Map nom -> {data: Float32Array mono, rate}).
 * Même enveloppe que le lecteur : maintien jusqu'à la fin de la durée écrite, puis extinction exponentielle.
 */
export async function mixSampledPiano(result, { samples, sampleRate = 48000, onProgress, signal, yieldEvery = 20 } = {}) {
  if (!result || !Array.isArray(result.notes)) throw new Error('Résultat audio invalide : notes absentes.');
  const volume = result.settings?.volume === undefined ? 1 : Number(result.settings.volume);
  if (!Number.isFinite(volume) || volume < 0 || volume > 1) throw new Error('Le volume du projet doit être compris entre 0 et 1.');
  const total = Math.ceil((result.duration + PIANO_TAIL_SECONDS) * sampleRate);
  if (total > 600 * sampleRate) throw new Error('Export WAV limité à 600 secondes, résonance comprise.');
  const out = new Float32Array(total);
  let done = 0;
  const notes = result.notes;
  for (const [index, note] of notes.entries()) {
    if (signal?.aborted) { const e = new Error('Le rendu audio a été annulé.'); e.name = 'AbortError'; throw e; }
    const plan = pianoSampleFor(note.midi, note.frequency);
    const sample = samples.get(plan.name);
    if (!sample) throw new Error(`Échantillon de piano manquant : ${plan.name}`);
    const start = Math.round(note.time * sampleRate);
    const next = notes.slice(index + 1).find((n) => n.midi === note.midi);
    let length = Math.min(Math.round((note.gate + PIANO_TAIL_SECONDS) * sampleRate), total - start);
    const cut = next ? Math.round(next.time * sampleRate) - start : Infinity;
    const dampSamples = Math.round(PIANO_DAMP_SECONDS * sampleRate);
    if (cut < length) length = cut + dampSamples;
    const step = plan.rate * sample.rate / sampleRate;
    for (let i = 0; i < length; i++) {
      const position = i * step;
      const index = Math.floor(position);
      if (index + 1 >= sample.data.length) break;
      const fraction = position - index;
      const value = sample.data[index] * (1 - fraction) + sample.data[index + 1] * fraction;
      const seconds = i / sampleRate;
      let gain = seconds <= note.gate ? 1 : Math.exp(-(seconds - note.gate) / PIANO_RELEASE_SECONDS);
      if (seconds < 0.002) gain *= seconds / 0.002; // évite un clic à l'attaque
      const tail = length - i;
      if (tail < 480) gain *= tail / 480; // fondu final
      if (i >= cut) gain *= Math.max(0, 1 - (i - cut) / dampSamples); // étouffement
      out[start + i] += value * gain * PIANO_GAIN * volume * (note.velocity ?? 1);
    }
    if (++done % yieldEvery === 0) {
      if (onProgress) onProgress(done / result.notes.length);
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
  }
  if (onProgress) onProgress(1);
  return out;
}
