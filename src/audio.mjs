const TAU = 2 * Math.PI;
const MAX_SAMPLE_RATE = 192000;
const MIN_SAMPLE_RATE = 8000;
const MAX_SECONDS = 600;
const MAX_PCM_SAMPLES = 30000000; // 120 MB of Float32 samples.
const RENDER_CHUNK_SAMPLES = 65536;
const OSCILLATOR_RESET_SAMPLES = 1024;

// Un partiel : [rapport à la fondamentale, amplitude, décroissance propre en secondes (0 = aucune)].
const freezePartials = (partials) => Object.freeze(partials.map(([harmonic, amplitude, decay = 0]) =>
  Object.freeze({ harmonic, amplitude, decay })),
);

// Piano : deux cordes légèrement désaccordées sur les 4 premiers partiels, décroissance en deux temps
// (son « direct » puis « résonance »), légère inharmonicité, partiels aigus qui s'éteignent plus vite.
const pianoPartials = (() => {
  const amplitudes = [1, 0.62, 0.4, 0.27, 0.17, 0.12, 0.08, 0.055, 0.035, 0.022];
  const B = 0.00028;
  const out = [];
  amplitudes.forEach((amplitude, index) => {
    const n = index + 1;
    const ratio = n * Math.sqrt(1 + B * n * n);
    const slow = 7.5 / (1 + 0.7 * (n - 1));
    const strings = n <= 4 ? [ratio * 0.9996, ratio * 1.0004] : [ratio];
    for (const r of strings) {
      const share = amplitude / strings.length;
      if (n <= 3) out.push([r, share * 0.55, 0.9 / n], [r, share * 0.45, slow]);
      else out.push([r, share, slow]);
    }
  });
  out.push([11.3, 0.025, 0.05], [15.9, 0.015, 0.035]);
  return out;
})();
const profile = (id, label, description, options) => Object.freeze({
  id,
  label,
  description,
  gain: options.gain,
  partials: freezePartials(options.partials),
  envelope: options.envelope || 'smooth',
  attackSeconds: options.attackSeconds || 0,
  releaseSeconds: options.releaseSeconds || 0,
  decaySeconds: options.decaySeconds || 0,
  ringSeconds: options.ringSeconds || 0,
  noiseAmplitude: options.noiseAmplitude || 0,
  noiseSeconds: options.noiseSeconds || 0,
  brightnessHz: options.brightnessHz || 0,
  legacy: Boolean(options.legacy),
  tailSilenceSeconds: options.legacy ? 0.05 : 0,
});

const legacyTrianglePartials = Array.from({ length: 32 }, (_, index) => {
  const harmonic = 2 * index + 1;
  const sign = index % 2 === 0 ? 1 : -1;
  return [harmonic, sign * (8 / (Math.PI ** 2)) / (harmonic ** 2)];
});

/**
 * Named, fixed timbres. The modern profiles use only integer harmonics, fixed
 * partial weights and fixed headroom; no note-by-note loudness normalization.
 */
export const AUDIO_PROFILES = Object.freeze({
  reference: profile('reference', 'Référence', 'Sinusoïde pure, attaque douce.', {
    gain: 0.9,
    partials: [[1, 1]],
    attackSeconds: 0.008,
    releaseSeconds: 0.035,
  }),
  velours: profile('velours', 'Velours', 'Fondamentale dominante et harmoniques doux.', {
    gain: 0.68,
    partials: [[1, 1], [2, 0.22], [3, 0.09], [4, 0.03]],
    attackSeconds: 0.018,
    releaseSeconds: 0.05,
  }),
  bois: profile('bois', 'Bois', 'Attaque plus vive et décroissance percussive, partiels harmoniques.', {
    gain: 0.56,
    partials: [[1, 1], [2, 0.28], [3, 0.14], [4, 0.06], [5, 0.025]],
    attackSeconds: 0.003,
    releaseSeconds: 0.028,
    decaySeconds: 0.42,
  }),
  piano: profile('piano', 'Piano', 'Attaque nette, harmoniques décroissants et résonance qui s’éteint (approximation synthétique).', {
    gain: 0.3,
    partials: pianoPartials,
    attackSeconds: 0.006,
    releaseSeconds: 0.12,
    decaySeconds: 0,
    ringSeconds: 7,
    noiseAmplitude: 0.018,
    noiseSeconds: 0.02,
    brightnessHz: 2000,
  }),
  harpe: profile('harpe', 'Harpe', 'Pincement bref, peu d’harmoniques, résonance courte (approximation synthétique).', {
    gain: 0.4,
    partials: [[1, 1, 2.4], [2, 0.3, 1.1], [3, 0.12, 0.55], [4, 0.05, 0.3], [5, 0.02, 0.18]],
    attackSeconds: 0.003,
    releaseSeconds: 0.08,
    decaySeconds: 0,
    ringSeconds: 2.6,
    noiseAmplitude: 0.012,
    noiseSeconds: 0.012,
    brightnessHz: 2800,
  }),
  brevet: profile('brevet', 'Brevet', 'Timbre propre à la molécule : harmoniques déduits de la répartition de ses notes (brevet, II §5).', {
    gain: 0.55,
    partials: [[1, 1], [2, 0.5], [3, 0.25]],
    attackSeconds: 0.02,
    releaseSeconds: 0.09,
  }),
  'legacy-soft': profile('legacy-soft', 'V1 · doux', 'Timbre V1 doux avec enveloppe linéaire conservée.', {
    gain: 0.5,
    partials: [[1, 1 / 1.3], [2, 0.22 / 1.3], [3, 0.08 / 1.3]],
    envelope: 'legacy-v1',
    legacy: true,
  }),
  'legacy-sine': profile('legacy-sine', 'V1 · sinus', 'Sinusoïde V1 avec enveloppe linéaire conservée.', {
    gain: 0.5,
    partials: [[1, 1]],
    envelope: 'legacy-v1',
    legacy: true,
  }),
  'legacy-triangle': profile('legacy-triangle', 'V1 · triangle', 'Triangle V1 approché par ses harmoniques sous Nyquist.', {
    gain: 0.5,
    partials: legacyTrianglePartials,
    envelope: 'legacy-v1',
    legacy: true,
  }),
});

const PROFILE_ALIASES = Object.freeze({
  soft: 'legacy-soft',
  sine: 'legacy-sine',
  triangle: 'legacy-triangle',
});

function resolveProfile(name = 'reference') {
  const key = PROFILE_ALIASES[name] || name;
  const resolved = AUDIO_PROFILES[key];
  if (!resolved) throw new Error(`Profil audio inconnu : ${String(name)}.`);
  return resolved;
}

function checkedSampleRate(value = 48000) {
  const sampleRate = Number(value);
  if (!Number.isInteger(sampleRate) || sampleRate < MIN_SAMPLE_RATE || sampleRate > MAX_SAMPLE_RATE) {
    throw new Error(`Fréquence d’échantillonnage attendue entre ${MIN_SAMPLE_RATE} et ${MAX_SAMPLE_RATE} Hz.`);
  }
  return sampleRate;
}

function checkedNoteOptions(options = {}) {
  const frequency = Number(options.frequency);
  const gate = Number(options.gate);
  const sampleRate = checkedSampleRate(options.sampleRate);
  const volume = options.volume === undefined ? 1 : Number(options.volume);
  const selectedProfile = resolveProfile(options.profile);
  if (!Number.isFinite(frequency) || frequency <= 0 || frequency >= sampleRate / 2) {
    throw new Error('La fréquence doit être positive et strictement sous Nyquist.');
  }
  if (!Number.isFinite(gate) || gate <= 0 || gate > MAX_SECONDS) {
    throw new Error(`La durée de note doit être supérieure à 0 et inférieure ou égale à ${MAX_SECONDS} s.`);
  }
  if (!Number.isFinite(volume) || volume < 0 || volume > 1) {
    throw new Error('Le volume doit être compris entre 0 et 1.');
  }
  const sampleCount = Math.max(1, Math.round((gate + selectedProfile.ringSeconds) * sampleRate));
  if (sampleCount > MAX_PCM_SAMPLES) throw new Error('La note demande trop de mémoire.');
  // Filtre passe-bas doux optionnel : atténue les partiels dont la fréquence dépasse `brightnessHz` (son plus rond, plus doux).
  const rolloff = (hz) => (selectedProfile.brightnessHz > 0 ? 1 / Math.sqrt(1 + (hz / selectedProfile.brightnessHz) ** 4) : 1);
  // Profil « brevet » : harmoniques fournis par la molécule (validés, au plus 16), gain ajusté pour garder la marge.
  let source = selectedProfile.partials;
  let gain = selectedProfile.gain;
  if (selectedProfile.id === 'brevet' && Array.isArray(options.partials)) {
    if (options.partials.length < 1 || options.partials.length > 16 || options.partials.some((p) => !Array.isArray(p) || !(p[0] > 0) || !Number.isFinite(p[1]) || Math.abs(p[1]) > 10)) {
      throw new Error('Harmoniques du timbre de la molécule invalides.');
    }
    source = freezePartials(options.partials);
    gain = Math.min(0.6, 0.85 / source.reduce((sum, p) => sum + Math.abs(p.amplitude), 0));
  }
  const partials = source
    .filter((item) => item.harmonic * frequency < sampleRate / 2)
    .map((item) => (selectedProfile.brightnessHz > 0
      ? Object.freeze({ ...item, amplitude: item.amplitude * rolloff(item.harmonic * frequency) })
      : item));
  return { frequency, gate, sampleRate, volume, profile: selectedProfile, partials, sampleCount, gain };
}

function noiseAt(index) {
  let x = Math.imul(index + 1, 2654435761) >>> 0;
  x ^= x >>> 15;
  x = Math.imul(x, 2246822519) >>> 0;
  x ^= x >>> 13;
  return (x / 4294967295) * 2 - 1;
}

/** Limiteur doux commun au lecteur et à l'export : tanh sur [-2, 2]. Utilisé seulement pour les profils à résonance. */
export function softLimit(value) {
  return Math.tanh(Math.max(-2, Math.min(2, value)));
}

function smoothstep(value) {
  const x = Math.max(0, Math.min(1, value));
  return x * x * (3 - 2 * x);
}

function envelopeAt(time, gate, selectedProfile) {
  if (selectedProfile.envelope === 'legacy-v1') {
    const attack = Math.min(0.012, gate / 4);
    const release = Math.min(0.05, gate / 3);
    return Math.min(1, time / attack) * Math.min(1, Math.max(0, (gate - time) / release));
  }
  if (selectedProfile.ringSeconds > 0) {
    // Instrument à résonance : la note continue de sonner après la durée écrite, puis s'éteint en douceur.
    const attackRing = Math.min(selectedProfile.attackSeconds, gate * 0.45);
    const rise = time < attackRing ? smoothstep(time / attackRing) : 1;
    const fall = time > gate ? Math.max(0, 1 - (time - gate) / selectedProfile.ringSeconds) ** 2 : 1;
    return rise * (selectedProfile.decaySeconds > 0 ? Math.exp(-time / selectedProfile.decaySeconds) : 1) * fall;
  }
  const attack = Math.min(selectedProfile.attackSeconds, gate * 0.45);
  const release = Math.min(selectedProfile.releaseSeconds, gate * 0.45);
  let value = 1;
  if (time < attack) value = smoothstep(time / attack);
  else if (time > gate - release) value = smoothstep((gate - time) / release);
  if (selectedProfile.decaySeconds > 0) value *= Math.exp(-time / selectedProfile.decaySeconds);
  return value;
}

function throwIfAborted(signal) {
  if (!signal?.aborted) return;
  const error = new Error('Le rendu audio a été annulé.');
  error.name = 'AbortError';
  throw error;
}

function yieldToEventLoop() {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

/**
 * Render one mono note to Float32 PCM.
 *
 * The optional second argument is reserved for renderPCM's bounded internal
 * writes. Regular callers should pass only the documented note options.
 */
export function renderNote(options, internalRange) {
  const note = checkedNoteOptions(options);
  let output;
  let firstSample = 0;
  let count = note.sampleCount;
  let outputOffset = 0;
  let mix = false;
  if (internalRange !== undefined) {
    if (!(internalRange.samples instanceof Float32Array)) throw new Error('Tampon PCM interne invalide.');
    firstSample = Number(internalRange.startSample);
    count = Number(internalRange.sampleCount);
    outputOffset = Number(internalRange.offset);
    if (!Number.isInteger(firstSample) || firstSample < 0 || firstSample + count > note.sampleCount ||
        !Number.isInteger(count) || count < 0 || !Number.isInteger(outputOffset) || outputOffset < 0 ||
        outputOffset + count > internalRange.samples.length) {
      throw new Error('Plage de rendu audio invalide.');
    }
    output = internalRange.samples;
    mix = true;
  } else {
    output = new Float32Array(count);
  }

  const oscillators = note.partials.map(({ harmonic, amplitude, decay }) => {
    const cyclesPerSample = (note.frequency * harmonic) / note.sampleRate;
    const phase = TAU * ((cyclesPerSample * firstSample) % 1);
    const decaySamples = decay * note.sampleRate;
    return {
      harmonic,
      amplitude,
      level: decay > 0 ? Math.exp(-firstSample / decaySamples) : 1,
      levelStep: decay > 0 ? Math.exp(-1 / decaySamples) : 1,
      cyclesPerSample,
      sine: Math.sin(phase),
      cosine: Math.cos(phase),
      stepSine: Math.sin(TAU * cyclesPerSample),
      stepCosine: Math.cos(TAU * cyclesPerSample),
    };
  });

  const noiseSamples = Math.round(note.profile.noiseSeconds * note.sampleRate);
  let noiseState = 0;
  for (let local = 0; local < count; local++) {
    const sampleIndex = firstSample + local;
    if (sampleIndex % OSCILLATOR_RESET_SAMPLES === 0) {
      for (const oscillator of oscillators) {
        const phase = TAU * ((oscillator.cyclesPerSample * sampleIndex) % 1);
        oscillator.sine = Math.sin(phase);
        oscillator.cosine = Math.cos(phase);
      }
    }
    let wave = 0;
    for (const oscillator of oscillators) {
      wave += oscillator.amplitude * oscillator.level * oscillator.sine;
      oscillator.level *= oscillator.levelStep;
      const nextSine = oscillator.sine * oscillator.stepCosine + oscillator.cosine * oscillator.stepSine;
      const nextCosine = oscillator.cosine * oscillator.stepCosine - oscillator.sine * oscillator.stepSine;
      oscillator.sine = nextSine;
      oscillator.cosine = nextCosine;
    }
    const time = sampleIndex / note.sampleRate;
    if (sampleIndex < noiseSamples) {
      // Transitoire d'attaque : bruit déterministe filtré passe-bas, qui s'éteint en quelques millisecondes.
      noiseState += 0.35 * (noiseAt(sampleIndex) - noiseState);
      wave += note.profile.noiseAmplitude * noiseState * Math.exp(-4 * sampleIndex / noiseSamples) * 6;
    }
    let sample = note.gain * note.volume * wave * envelopeAt(time, note.gate, note.profile);
    // New profiles end exactly at silence; legacy profiles retain the V1 envelope samples.
    if (!note.profile.legacy && sampleIndex === note.sampleCount - 1) sample = 0;
    sample += 0; // normalise -0 en 0
    const destinationIndex = outputOffset + local;
    output[destinationIndex] = mix ? output[destinationIndex] + sample : sample;
  }
  return output;
}

function checkedRenderResult(result) {
  if (!result || !Array.isArray(result.notes)) throw new Error('Résultat audio invalide : notes absentes.');
  const duration = Number(result.duration);
  if (!Number.isFinite(duration) || duration < 0 || duration > MAX_SECONDS) {
    throw new Error(`Export WAV limité à ${MAX_SECONDS} secondes.`);
  }
  const volume = result.settings?.volume === undefined ? 1 : Number(result.settings.volume);
  if (!Number.isFinite(volume) || volume < 0 || volume > 1) throw new Error('Le volume du projet doit être compris entre 0 et 1.');
  for (const note of result.notes) {
    if (!Number.isFinite(Number(note.time)) || Number(note.time) < 0) throw new Error('Le temps de note doit être positif.');
  }
  return { duration, volume };
}

/**
 * Render an engine result with the same note synthesis as renderNote.
 * Legacy profiles retain the V1 50 ms queue silence after the sequence.
 */
export async function renderPCM(result, {
  profile: profileName = 'velours',
  sampleRate = 48000,
  fadeSeconds = 0,
  onProgress,
  signal,
  partials,
} = {}) {
  const { duration, volume } = checkedRenderResult(result);
  const rate = checkedSampleRate(sampleRate);
  const selectedProfile = resolveProfile(profileName);
  if (onProgress !== undefined && typeof onProgress !== 'function') throw new Error('onProgress doit être une fonction.');
  const fade = Number(fadeSeconds);
  if (!Number.isFinite(fade) || fade < 0 || fade > MAX_SECONDS) throw new Error('fadeSeconds doit être compris entre 0 et 600.');

  const notePlans = result.notes.map((note) => {
    const noteVolume = volume * Math.max(0, Math.min(1, note.velocity === undefined ? 1 : Number(note.velocity)));
    const checked = checkedNoteOptions({
      frequency: note.frequency,
      gate: note.gate,
      profile: selectedProfile.id,
      sampleRate: rate,
      volume: noteVolume,
      partials,
    });
    const time = Number(note.time);
    const begin = Math.round(time * rate);
    return { frequency: checked.frequency, gate: checked.gate, begin, sampleCount: checked.sampleCount, volume: noteVolume };
  });
  const tailSeconds = selectedProfile.tailSilenceSeconds;
  const outputSeconds = duration + tailSeconds;
  if (outputSeconds > MAX_SECONDS) throw new Error(`Export WAV limité à ${MAX_SECONDS} secondes, queue V1 comprise.`);
  let totalSamples = Math.ceil(outputSeconds * rate - 1e-9);
  for (const plan of notePlans) totalSamples = Math.max(totalSamples, plan.begin + plan.sampleCount);
  if (totalSamples > MAX_SECONDS * rate) throw new Error(`Export WAV limité à ${MAX_SECONDS} secondes, notes comprises.`);
  if (totalSamples > MAX_PCM_SAMPLES) throw new Error('Export PCM trop volumineux; réduisez le fragment ou la fréquence d’échantillonnage.');

  const samples = new Float32Array(totalSamples);
  const totalWork = notePlans.reduce((sum, plan) => sum + plan.sampleCount, 0);
  let completed = 0;
  if (onProgress) onProgress(0);
  await yieldToEventLoop();
  throwIfAborted(signal);

  const DAMP_SAMPLES = Math.round(0.08 * rate);
  if (selectedProfile.ringSeconds > 0) {
    // Étouffement : une corde rejouée coupe la résonance précédente de même hauteur (fondu de 80 ms).
    for (let i = 0; i < notePlans.length; i++) {
      const next = notePlans.slice(i + 1).find((p) => p.frequency === notePlans[i].frequency);
      if (next && next.begin - notePlans[i].begin < notePlans[i].sampleCount) notePlans[i].cut = Math.max(1, next.begin - notePlans[i].begin);
    }
  }
  for (const plan of notePlans) {
    if (plan.cut !== undefined) {
      const tone = renderNote({ frequency: plan.frequency, gate: plan.gate, profile: selectedProfile.id, sampleRate: rate, volume: plan.volume, partials });
      const end = Math.min(tone.length, plan.cut + DAMP_SAMPLES);
      for (let i = 0; i < end; i++) {
        const fade = i < plan.cut ? 1 : 1 - (i - plan.cut) / DAMP_SAMPLES;
        samples[plan.begin + i] += tone[i] * fade;
      }
      completed += plan.sampleCount;
      if (onProgress) onProgress(totalWork ? Math.min(1, completed / totalWork) : 1);
      await yieldToEventLoop();
      throwIfAborted(signal);
      continue;
    }
    for (let startSample = 0; startSample < plan.sampleCount; startSample += RENDER_CHUNK_SAMPLES) {
      throwIfAborted(signal);
      const sampleCount = Math.min(RENDER_CHUNK_SAMPLES, plan.sampleCount - startSample);
      renderNote({
        frequency: plan.frequency,
        gate: plan.gate,
        profile: selectedProfile.id,
        sampleRate: rate,
        volume: plan.volume,
        partials,
      }, {
        samples,
        offset: plan.begin + startSample,
        startSample,
        sampleCount,
      });
      completed += sampleCount;
      if (onProgress) onProgress(totalWork ? Math.min(1, completed / totalWork) : 1);
      await yieldToEventLoop();
      throwIfAborted(signal);
    }
  }

  const fadeSamples = Math.min(totalSamples, Math.round(fade * rate));
  if (fadeSamples === 1) samples[totalSamples - 1] = 0;
  else if (fadeSamples > 1) {
    const start = totalSamples - fadeSamples;
    for (let i = 0; i < fadeSamples; i++) {
      const progress = i / (fadeSamples - 1);
      samples[start + i] *= 1 - smoothstep(progress);
    }
  }
  const limited = selectedProfile.ringSeconds > 0;
  if (limited) for (let i = 0; i < samples.length; i++) samples[i] = softLimit(samples[i]) * 0.98;
  let peak = 0;
  for (const sample of samples) peak = Math.max(peak, Math.abs(sample));
  if (!limited && peak > 0.98) throw new Error('Le mélange dépasse la marge de sécurité sans écrêtage; vérifiez les chevauchements et le volume.');
  if (onProgress) onProgress(1);
  throwIfAborted(signal);
  return { samples, sampleRate: rate, duration: samples.length / rate, peak };
}

/** Encode renderPCM output as mono 16-bit PCM RIFF/WAVE. */
export function wavFromPCM(pcm) {
  if (!pcm || !(pcm.samples instanceof Float32Array)) throw new Error('Un tampon Float32 PCM est requis.');
  const sampleRate = checkedSampleRate(pcm.sampleRate);
  const samples = pcm.samples;
  if (samples.length > MAX_PCM_SAMPLES || samples.length / sampleRate > MAX_SECONDS) {
    throw new Error(`WAV limité à ${MAX_SECONDS} secondes et ${MAX_PCM_SAMPLES} échantillons.`);
  }
  const dataBytes = samples.length * 2;
  if (dataBytes > 0xffffffff - 36) throw new Error('Le fichier WAV dépasse la taille RIFF maximale.');
  const buffer = new ArrayBuffer(44 + dataBytes);
  const view = new DataView(buffer);
  const put = (offset, text) => {
    for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i));
  };
  put(0, 'RIFF');
  view.setUint32(4, 36 + dataBytes, true);
  put(8, 'WAVE');
  put(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  put(36, 'data');
  view.setUint32(40, dataBytes, true);
  for (let i = 0; i < samples.length; i++) {
    const sample = samples[i];
    if (!Number.isFinite(sample) || Math.abs(sample) > 1) throw new Error('Le tampon PCM contient une valeur non finie ou dépasse ±1.');
    const quantized = sample < 0 ? Math.round(sample * 32768) : Math.round(sample * 32767);
    view.setInt16(44 + i * 2, quantized, true);
  }
  return new Uint8Array(buffer);
}
