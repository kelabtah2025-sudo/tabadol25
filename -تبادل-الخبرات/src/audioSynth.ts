/**
 * Professional Cinematic Sound Synthesizer using Web Audio API
 * Specially handcrafted for "Teach For Qatar – Cohort 25" Experience
 * Features:
 * 1. Warm Vocal-Formant Choir synthesizing inspiring human-like vowel tones.
 * 2. Crystalline resonant delays that give absolute clarity and depth to narration and alerts.
 * 3. Deep cinematic sub-boosters for powerful but well-balanced achievements and transitions.
 * 4. High-definition star shower sequences for futurism and hope.
 */

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  // Resume if suspended due to browser autoplay policies
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

/**
 * Creates an elegant resonant vocal-formant filter band (human choir simulator)
 * This models the physical resonance of throat formants to create emotional "Ah" and "Oh" sounds
 */
function createVocalFormantFilter(ctx: AudioContext, frequency: number, vowel: 'ah' | 'oh'): BiquadFilterNode[] {
  const f1 = ctx.createBiquadFilter();
  const f2 = ctx.createBiquadFilter();
  
  f1.type = 'bandpass';
  f2.type = 'bandpass';

  if (vowel === 'ah') {
    // English/Arabic 'Ah' formants for a bright, inspiring blend
    f1.frequency.value = 800;
    f1.Q.value = 8;
    f2.frequency.value = 1200;
    f2.Q.value = 6;
  } else {
    // Majestic, deep, emotional 'Oh' formants
    f1.frequency.value = 400;
    f1.Q.value = 10;
    f2.frequency.value = 800;
    f2.Q.value = 8;
  }
  return [f1, f2];
}

/**
 * Helper to apply beautiful high-frequency stereo spatial delays for dreamlike clarity.
 */
function applyClarityDelay(ctx: AudioContext, source: AudioNode, delayTime = 0.4, feedback = 0.35, gainVal = 0.25) {
  const delayNode = ctx.createDelay();
  delayNode.delayTime.value = delayTime;
  
  const feedbackNode = ctx.createGain();
  feedbackNode.gain.value = feedback;

  const filterNode = ctx.createBiquadFilter();
  filterNode.type = 'highpass';
  filterNode.frequency.value = 400; // Keep delay tail clean from muddy low frequencies

  const wetGain = ctx.createGain();
  wetGain.gain.value = gainVal;

  source.connect(delayNode);
  delayNode.connect(filterNode);
  filterNode.connect(feedbackNode);
  feedbackNode.connect(delayNode); // loop feedback
  feedbackNode.connect(wetGain);
  wetGain.connect(ctx.destination);
}

/**
 * 1. AI Core Activation
 * An immense, deep cyber drone accompanied by rising harmonics and inspiring choir pads.
 */
export function playAICoreActivation() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const subOsc = ctx.createOscillator();
  const mainFilter = ctx.createBiquadFilter();
  const gainNode = ctx.createGain();

  // Root drone: Low F (43.65 Hz) rising to Bb (58.27 Hz)
  osc1.type = 'sawtooth';
  osc1.frequency.setValueAtTime(43.65, now);
  osc1.frequency.exponentialRampToValueAtTime(58.27, now + 3.5);

  osc2.type = 'triangle';
  osc2.frequency.setValueAtTime(43.90, now); // Detuned for warmth
  osc2.frequency.exponentialRampToValueAtTime(58.55, now + 3.5);

  subOsc.type = 'sine';
  subOsc.frequency.setValueAtTime(29.14, now); // Ultra-deep sub frequency

  mainFilter.type = 'lowpass';
  mainFilter.frequency.setValueAtTime(70, now);
  mainFilter.frequency.exponentialRampToValueAtTime(1400, now + 2.8);
  mainFilter.Q.setValueAtTime(3.5, now);

  gainNode.gain.setValueAtTime(0.001, now);
  gainNode.gain.linearRampToValueAtTime(0.24, now + 0.6);
  gainNode.gain.linearRampToValueAtTime(0.18, now + 2.5);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 3.8);

  osc1.connect(mainFilter);
  osc2.connect(mainFilter);
  subOsc.connect(mainFilter);
  mainFilter.connect(gainNode);
  gainNode.connect(ctx.destination);

  osc1.start(now);
  osc2.start(now);
  subOsc.start(now);

  osc1.stop(now + 4.0);
  osc2.stop(now + 4.0);
  subOsc.stop(now + 4.0);

  // Play beautiful, slow-swelling vocal/choir highlights alongside the core drone
  playVoiceInspiringChoralEffect([220, 275, 330, 440], 2.8, 'ah', 0.12);
}

/**
 * 2. Mission Control
 * A deep atmospheric sub-bass pulse with precise radar-like stereo pings.
 */
export function playMissionControl() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const sub = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gainNode = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(65.41, now); // C2
  osc.frequency.exponentialRampToValueAtTime(32.7, now + 1.8);

  sub.type = 'sine';
  sub.frequency.setValueAtTime(32.7, now);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(160, now);
  filter.frequency.exponentialRampToValueAtTime(55, now + 1.4);

  gainNode.gain.setValueAtTime(0.001, now);
  gainNode.gain.linearRampToValueAtTime(0.38, now + 0.2);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 2.5);

  osc.connect(filter);
  sub.connect(filter);
  filter.connect(gainNode);
  gainNode.connect(ctx.destination);

  osc.start(now);
  sub.start(now);
  osc.stop(now + 2.6);
  sub.stop(now + 2.6);

  // Perfect crystal echo ping (delivering space and clarity)
  const ping = ctx.createOscillator();
  const pingGain = ctx.createGain();
  const pingFilter = ctx.createBiquadFilter();
  
  ping.type = 'sine';
  ping.frequency.setValueAtTime(1046.50, now + 0.15); // Clear high C6
  
  pingFilter.type = 'highpass';
  pingFilter.frequency.value = 600;

  pingGain.gain.setValueAtTime(0, now);
  pingGain.gain.setValueAtTime(0.08, now + 0.15);
  pingGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);

  ping.connect(pingFilter);
  pingFilter.connect(pingGain);
  pingGain.connect(ctx.destination);
  applyClarityDelay(ctx, pingGain, 0.3, 0.45, 0.05);

  ping.start(now + 0.15);
  ping.stop(now + 1.5);
}

/**
 * 3. Data Synchronization
 * Phase-shifting grid connection humming effect representing matching power fields with voice accents.
 */
export function playDataSynchronization() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const mod = ctx.createOscillator();
  const modGain = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  const gainNode = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(146.83, now); // D3
  osc.frequency.linearRampToValueAtTime(293.66, now + 2.2); // rising to D4

  mod.type = 'sine';
  mod.frequency.value = 6; // slow emotional sweep speed
  modGain.gain.value = 35;

  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(400, now);
  filter.frequency.linearRampToValueAtTime(2400, now + 2.2);
  filter.Q.value = 1.8;

  gainNode.gain.setValueAtTime(0.001, now);
  gainNode.gain.linearRampToValueAtTime(0.18, now + 0.4);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);

  mod.connect(modGain);
  modGain.connect(osc.frequency);
  osc.connect(filter);
  filter.connect(gainNode);
  gainNode.connect(ctx.destination);

  mod.start(now);
  osc.start(now);
  mod.stop(now + 2.3);
  osc.stop(now + 2.3);

  // Soft inspirational choir backdrop for warmth and depth
  playVoiceInspiringChoralEffect([293.66, 369.99, 440.00], 2.2, 'oh', 0.08); // D Major
}

/**
 * 4. Knowledge Transfer
 * Multi-channel high-speed telemetry sequence indicating digital stream integration.
 * Upgraded with emotional crystalline arpeggios that glide elegantly to convey growth and success.
 */
export function playKnowledgeTransfer() {
  const ctx = getAudioContext();
  if (!ctx) return;
  
  const now = ctx.currentTime;
  // A triumphant, pentatonic rising sequence representing cognitive achievement
  const notes = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50, 1174.66, 1318.51, 1567.98, 1760.00]; // C Major Pentatonic
  
  notes.forEach((freq, idx) => {
    const scheduledTime = now + (idx * 0.12);
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, scheduledTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.5, scheduledTime + 0.22);

    filter.type = 'highpass';
    filter.frequency.value = 500;

    gainNode.gain.setValueAtTime(0, scheduledTime);
    gainNode.gain.linearRampToValueAtTime(0.05, scheduledTime + 0.03);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, scheduledTime + 0.22);

    osc.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    // Add micro delay for ambient space and clarity
    applyClarityDelay(ctx, gainNode, 0.2, 0.4, 0.03);

    osc.start(scheduledTime);
    osc.stop(scheduledTime + 0.3);
  });
}

/**
 * 5. Neural Network Pulse
 * A majestic crystalline synth arpeggio for unlocking actions and success highlights.
 * Upgraded into a breathtaking, inspiring vocal chords & bell chime melody.
 */
export function playNeuralNetworkPulse() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // C Major 7th/9th chord mapping - pure optimistic, inspiring progression
  const chordFrequencies = [261.63, 329.63, 392.00, 493.88, 587.33, 659.25, 783.99, 987.77, 1174.66];
  
  // 1. Play emotional soft-voices (Ah) for maximum depth
  playVoiceInspiringChoralEffect([261.63, 329.63, 392.00, 523.25], 2.2, 'ah', 0.12);

  // 2. Play crystalline cascading cascade chime
  chordFrequencies.forEach((frequency, index) => {
    const offset = now + index * 0.06;
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(frequency, offset);
    osc.frequency.exponentialRampToValueAtTime(frequency * 2.0, offset + 0.35);

    filter.type = 'highpass';
    filter.frequency.setValueAtTime(300, offset);

    gainNode.gain.setValueAtTime(0, offset);
    gainNode.gain.linearRampToValueAtTime(0.08, offset + 0.04);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, offset + 0.38);

    osc.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    // Apply stereo delay loops to give depth and clarity to transitions
    applyClarityDelay(ctx, gainNode, 0.25, 0.4, 0.04);

    osc.start(offset);
    osc.stop(offset + 0.45);
  });
}

/**
 * 6. Final Reveal Impact (The Epic Climax)
 * Deep dramatic theatrical boom combined with high-pitch majestic chord lines, 
 * soaring angelic voices and glittering success sweeps.
 */
export function playFinalRevealImpact() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // 1. Massive deep cinematic sub boom (F1 43.65Hz downwards)
  const subOsc = ctx.createOscillator();
  const subGain = ctx.createGain();
  const subFilter = ctx.createBiquadFilter();

  subOsc.type = 'sawtooth';
  subOsc.frequency.setValueAtTime(90, now);
  subOsc.frequency.exponentialRampToValueAtTime(28, now + 2.8);

  subFilter.type = 'lowpass';
  subFilter.frequency.setValueAtTime(100, now);

  subGain.gain.setValueAtTime(0, now);
  subGain.gain.linearRampToValueAtTime(0.55, now + 0.08); // Quick dramatic surge
  subGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);

  subOsc.connect(subFilter);
  subFilter.connect(subGain);
  subGain.connect(ctx.destination);
  
  subOsc.start(now);
  subOsc.stop(now + 3.0);

  // 2. Inspiring Cinematic Angelic Choir Swell (Ab Major scale transition to C Major victory)
  playVoiceInspiringChoralEffect([220.00, 275.00, 330.00, 440.00, 554.37, 659.25], 3.5, 'ah', 0.22);

  // 3. Futuristic Triumph Star Sparkles Sequence
  const highGlows = [880, 1100, 1320, 1760, 2200];
  highGlows.forEach((freq, idx) => {
    const shimmerOsc = ctx.createOscillator();
    const shimmerGain = ctx.createGain();
    const shimmerTime = now + (idx * 0.08);

    shimmerOsc.type = 'sine';
    shimmerOsc.frequency.setValueAtTime(freq, shimmerTime);
    shimmerOsc.frequency.exponentialRampToValueAtTime(freq * 0.4, shimmerTime + 0.8);

    shimmerGain.gain.setValueAtTime(0, shimmerTime);
    shimmerGain.gain.linearRampToValueAtTime(0.06, shimmerTime + 0.04);
    shimmerGain.gain.exponentialRampToValueAtTime(0.0001, shimmerTime + 0.8);

    shimmerOsc.connect(shimmerGain);
    shimmerGain.connect(ctx.destination);
    
    applyClarityDelay(ctx, shimmerGain, 0.35, 0.5, 0.04);

    shimmerOsc.start(shimmerTime);
    shimmerOsc.stop(shimmerTime + 0.9);
  });

  // 4. White noise wind sweep for cinematic "cavernous" depth
  try {
    const size = ctx.sampleRate * 2.5;
    const buffer = ctx.createBuffer(1, size, ctx.sampleRate);
    const channelData = buffer.getChannelData(0);
    for (let i = 0; i < size; i++) {
      channelData[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'lowpass';
    noiseFilter.frequency.setValueAtTime(1500, now);
    noiseFilter.frequency.exponentialRampToValueAtTime(120, now + 2.2);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0, now);
    noiseGain.gain.linearRampToValueAtTime(0.24, now + 0.15); // gentle wind fade in
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.5);

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(ctx.destination);

    noise.start(now);
    noise.stop(now + 2.6);
  } catch (err) {
    console.warn("Audio buffer creation skipped on client limitations:", err);
  }
}

/**
 * Procedural Vocal Choir Synthesizer that creates breathing, humanized choral pads
 */
function playVoiceInspiringChoralEffect(frequencies: number[], duration = 2.5, vowel: 'ah' | 'oh', totalVolume = 0.1) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const vocalGroupGain = ctx.createGain();
  vocalGroupGain.gain.setValueAtTime(0, now);
  vocalGroupGain.gain.linearRampToValueAtTime(totalVolume, now + 0.4); // slow emotional swell
  vocalGroupGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  vocalGroupGain.connect(ctx.destination);

  frequencies.forEach((fundamental) => {
    // We construct 1 fundamental carrier + 2 warm harmonic overtones to mimic human voice chest resonance
    const voiceOsc = ctx.createOscillator();
    const overtoneOsc = ctx.createOscillator();
    
    // Slow human pitch vibrato (LFO)
    const vibratoLFO = ctx.createOscillator();
    const vibratoGain = ctx.createGain();

    vibratoLFO.type = 'sine';
    vibratoLFO.frequency.value = 5.2; // typical warm singing vibrato speed (Hz)
    vibratoGain.gain.value = fundamental * 0.012; // 1.2% depth

    voiceOsc.type = 'triangle'; // triangle has even/odd harmonics, closer to vocal fold tension
    voiceOsc.frequency.setValueAtTime(fundamental, now);

    overtoneOsc.type = 'sine'; // pure harmonic addition
    overtoneOsc.frequency.setValueAtTime(fundamental * 2, now); // Octave overtone

    // Build Formant throat filters
    const fd = createVocalFormantFilter(ctx, fundamental, vowel);
    const filterResonanceGain = ctx.createGain();
    filterResonanceGain.gain.value = 0.55;

    // Connect modulators
    vibratoLFO.connect(vibratoGain);
    vibratoGain.connect(voiceOsc.frequency);
    vibratoGain.connect(overtoneOsc.frequency);

    // Parallel throat resonance filtration
    voiceOsc.connect(fd[0]);
    voiceOsc.connect(fd[1]);
    overtoneOsc.connect(fd[0]);
    overtoneOsc.connect(fd[1]);

    fd[0].connect(filterResonanceGain);
    fd[1].connect(filterResonanceGain);
    
    // Add direct soft bypass line for breathiness (high-passed noise)
    const breathGain = ctx.createGain();
    breathGain.gain.value = 0.12;
    voiceOsc.connect(breathGain);

    filterResonanceGain.connect(vocalGroupGain);
    breathGain.connect(vocalGroupGain);

    vibratoLFO.start(now);
    voiceOsc.start(now);
    overtoneOsc.start(now);

    vibratoLFO.stop(now + duration + 0.5);
    voiceOsc.stop(now + duration + 0.5);
    overtoneOsc.stop(now + duration + 0.5);
  });
}

/**
 * GEAR NETWORK ACTIVATION SOUND
 * Highly professional, technological, and command-center sound inspired by Jarvis AI / Iron Man.
 * Combines mechanical servo chirp sweeps, energy induction hum charging, and precision digital pings.
 */
export function playGearNetworkActivationSound() {
  const ctx = getAudioContext();
  if (!ctx || ctx.state === 'suspended') return;
  const now = ctx.currentTime;

  // 1. Robotic Servo Chirp Speed-of-light Sweep
  const osc1 = ctx.createOscillator();
  const filter1 = ctx.createBiquadFilter();
  const gain1 = ctx.createGain();

  osc1.type = 'sawtooth';
  osc1.frequency.setValueAtTime(320, now);
  osc1.frequency.exponentialRampToValueAtTime(1800, now + 0.11);

  filter1.type = 'bandpass';
  filter1.frequency.setValueAtTime(750, now);
  filter1.frequency.exponentialRampToValueAtTime(2800, now + 0.11);
  filter1.Q.value = 5.5;

  gain1.gain.setValueAtTime(0, now);
  gain1.gain.linearRampToValueAtTime(0.12, now + 0.012);
  gain1.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

  osc1.connect(filter1);
  filter1.connect(gain1);
  gain1.connect(ctx.destination);
  
  osc1.start(now);
  osc1.stop(now + 0.14);

  // 2. Iron Man Reactor Core Resonance Charging Hum
  const osc2 = ctx.createOscillator();
  const filter2 = ctx.createBiquadFilter();
  const gain2 = ctx.createGain();

  osc2.type = 'triangle';
  osc2.frequency.setValueAtTime(78, now);
  osc2.frequency.exponentialRampToValueAtTime(260, now + 0.45);

  filter2.type = 'lowpass';
  filter2.frequency.setValueAtTime(90, now);
  filter2.frequency.exponentialRampToValueAtTime(850, now + 0.45);

  gain2.gain.setValueAtTime(0, now);
  gain2.gain.linearRampToValueAtTime(0.26, now + 0.07);
  gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.7);

  osc2.connect(filter2);
  filter2.connect(gain2);
  gain2.connect(ctx.destination);

  osc2.start(now);
  osc2.stop(now + 0.75);

  // 3. High-Tech Precise Dual Digital Confirmation Pings (Jarvis)
  const chime1 = ctx.createOscillator();
  const chime2 = ctx.createOscillator();
  const chimeGain = ctx.createGain();

  chime1.type = 'sine';
  chime1.frequency.setValueAtTime(1480, now + 0.07); // High F#6
  chime2.type = 'sine';
  chime2.frequency.setValueAtTime(1975.5, now + 0.13); // High B6

  chimeGain.gain.setValueAtTime(0, now);
  chimeGain.gain.setValueAtTime(0.06, now + 0.07);
  chimeGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);

  chime1.connect(chimeGain);
  chime2.connect(chimeGain);
  chimeGain.connect(ctx.destination);
  
  applyClarityDelay(ctx, chimeGain, 0.22, 0.42, 0.04);
  
  chime1.start(now + 0.07);
  chime2.start(now + 0.13);
  chime1.stop(now + 1.25);
  chime2.stop(now + 1.25);
}

// BACKWARDS COMPATIBILITY WRAPPERS & BRAND MAPS
export function playDeepBassPulse() { playMissionControl(); }
export function playDigitalUnlock() {
  playNeuralNetworkPulse();
  playGearNetworkActivationSound();
}
export function playQuantumDataTransfer() { playKnowledgeTransfer(); }
export function playEnergyLink() { playDataSynchronization(); }
export function playAISystemActivation() { playAICoreActivation(); }
export function playEpicReveal() { playNeuralNetworkPulse(); }
export function playCinematicImpact() { playFinalRevealImpact(); }

export function playMissionStart() { playMissionControl(); }
export function playDigitalUpload() { playNeuralNetworkPulse(); }
export function playWarningAlert() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  
  // 1. Futuristic command center low thud pulse
  const osc1 = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gainNode = ctx.createGain();

  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(110, now);
  osc1.frequency.linearRampToValueAtTime(70, now + 0.4);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(300, now);

  gainNode.gain.setValueAtTime(0, now);
  gainNode.gain.linearRampToValueAtTime(0.25, now + 0.08);
  gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

  osc1.connect(filter);
  filter.connect(gainNode);
  gainNode.connect(ctx.destination);

  osc1.start(now);
  osc1.stop(now + 0.45);

  // 2. Twin high-precision cinematic digital pings
  const ping1 = ctx.createOscillator();
  const pingGain = ctx.createGain();
  ping1.type = 'sine';
  ping1.frequency.setValueAtTime(2200, now);
  pingGain.gain.setValueAtTime(0, now);
  pingGain.gain.linearRampToValueAtTime(0.04, now + 0.015);
  pingGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
  ping1.connect(pingGain);
  pingGain.connect(ctx.destination);
  ping1.start(now);
  ping1.stop(now + 0.13);

  const ping2 = ctx.createOscillator();
  const pingGain2 = ctx.createGain();
  ping2.type = 'sine';
  ping2.frequency.setValueAtTime(2200, now + 0.1);
  pingGain2.gain.setValueAtTime(0, now + 0.1);
  pingGain2.gain.linearRampToValueAtTime(0.04, now + 0.115);
  pingGain2.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
  ping2.connect(pingGain2);
  pingGain2.connect(ctx.destination);
  ping2.start(now + 0.1);
  ping2.stop(now + 0.23);
}
export function playDataExchange() { playKnowledgeTransfer(); }
export function playSystemActivation() { playAICoreActivation(); }
export function playMechanicalPowerUp() { playDataSynchronization(); }
export function playCinematicReveal() { playFinalRevealImpact(); }

/**
 * Elegant and professional Group Completion / Mission Confirmed Sound.
 * Synthesizes a deep sub-bass control pulse accompanied by positive rising dual-harmony major chime layers
 * structured exactly like modern aerospace telemetry confirmations.
 */
export function playGroupCompletionSound() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Trigger professional technological gear activation sound
  playGearNetworkActivationSound();

  // 1. Warm control room low drone (F2 detuned for analog warmth)
  const drone1 = ctx.createOscillator();
  const drone2 = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  drone1.type = 'triangle';
  drone1.frequency.setValueAtTime(87.31, now); // F2
  drone1.frequency.linearRampToValueAtTime(110.00, now + 1.2); // rises to A2 for positive feeling
  
  drone2.type = 'sine';
  drone2.frequency.setValueAtTime(87.50, now); // Detuned sine
  drone2.frequency.linearRampToValueAtTime(110.20, now + 1.2);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(180, now);

  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.35, now + 0.1);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);

  drone1.connect(filter);
  drone2.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  drone1.start(now);
  drone2.start(now);
  drone1.stop(now + 2.0);
  drone2.stop(now + 2.0);

  // 2. High status dual chimes (E5 then B5 for majestic space feeling)
  const notes = [659.25, 987.77]; // E5 then B5 (perfect 5th interval for clean professional telemetry confirm)
  notes.forEach((freq, idx) => {
    const triggerTime = now + (idx * 0.18);
    
    const chime = ctx.createOscillator();
    const chimeGain = ctx.createGain();
    const chimeFilter = ctx.createBiquadFilter();

    chime.type = 'sine';
    chime.frequency.setValueAtTime(freq, triggerTime);

    chimeFilter.type = 'highpass';
    chimeFilter.frequency.setValueAtTime(400, triggerTime);

    // Exponential decay
    chimeGain.gain.setValueAtTime(0, triggerTime);
    chimeGain.gain.linearRampToValueAtTime(0.18, triggerTime + 0.03);
    chimeGain.gain.exponentialRampToValueAtTime(0.0001, triggerTime + 1.2);

    chime.connect(chimeFilter);
    chimeFilter.connect(chimeGain);
    chimeGain.connect(ctx.destination);

    applyClarityDelay(ctx, chimeGain, 0.28, 0.45, 0.08);

    chime.start(triggerTime);
    chime.stop(triggerTime + 1.5);
  });
}

/**
 * Ultimate Command Center Achievement / Mission Accomplished Cinematic Sound.
 * Combines deep celestial sub booms, majestic detuned major chord swells,
 * sweeping high-tech star showers, and vocal choir formant highlights.
 * Feels 100% technological, powerful, and professional.
 */
export function playStrongAchievementSound() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // 1. Mighty Cinematic Deep Sub Boom (Triumphant landing thud)
  const boomOsc = ctx.createOscillator();
  const boomSub = ctx.createOscillator();
  const boomFilter = ctx.createBiquadFilter();
  const boomGain = ctx.createGain();

  boomOsc.type = 'sawtooth';
  boomOsc.frequency.setValueAtTime(110, now);
  boomOsc.frequency.exponentialRampToValueAtTime(32, now + 3.0);

  boomSub.type = 'sine';
  boomSub.frequency.setValueAtTime(55, now);
  boomSub.frequency.exponentialRampToValueAtTime(27.5, now + 3.0);

  boomFilter.type = 'lowpass';
  boomFilter.frequency.setValueAtTime(150, now);
  boomFilter.frequency.exponentialRampToValueAtTime(45, now + 2.5);

  boomGain.gain.setValueAtTime(0, now);
  boomGain.gain.linearRampToValueAtTime(0.45, now + 0.05); // sharp build
  boomGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.0);

  boomOsc.connect(boomFilter);
  boomSub.connect(boomFilter);
  boomFilter.connect(boomGain);
  boomGain.connect(ctx.destination);

  boomOsc.start(now);
  boomSub.start(now);
  boomOsc.stop(now + 3.1);
  boomSub.stop(now + 3.1);

  // 2. Inspiring Vocal "Choir of Heroes" Formant Pad (Db Major Chord)
  playVoiceInspiringChoralEffect([138.59, 207.65, 277.18, 349.23, 415.30, 523.25], 4.2, 'ah', 0.28);

  // 3. Cinematic Star Dust Rise Sequence (Pentatonic starting high and gleaming up)
  const sparkleNotes = [622.25, 698.46, 783.99, 932.33, 1046.50, 1244.51, 1396.91, 1567.98, 1864.66, 2093.00];
  sparkleNotes.forEach((frequency, index) => {
    const scheduledTime = now + (index * 0.1);
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(frequency, scheduledTime);
    osc.frequency.exponentialRampToValueAtTime(frequency * 1.6, scheduledTime + 0.4);

    filter.type = 'highpass';
    filter.frequency.value = 600;

    gainNode.gain.setValueAtTime(0, scheduledTime);
    gainNode.gain.linearRampToValueAtTime(0.06, scheduledTime + 0.02);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, scheduledTime + 0.45);

    osc.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    applyClarityDelay(ctx, gainNode, 0.3, 0.5, 0.05);

    osc.start(scheduledTime);
    osc.stop(scheduledTime + 0.5);
  });
}

/**
 * 6. GROUP ENTRY SOUND: Play a short, professional, high-tech sound.
 * Style: "Connection Established / Signal Detected / Unit Online"
 * Feels like a command center - clean, futuristic, no game/arcade elements.
 */
export function playGroupEntrySound() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Modern digital chirp / pulse
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gainNode = ctx.createGain();

  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(587.33, now); // D5
  osc1.frequency.linearRampToValueAtTime(880.00, now + 0.08); // A5

  osc2.type = 'triangle';
  osc2.frequency.setValueAtTime(880.00, now);
  osc2.frequency.linearRampToValueAtTime(1174.66, now + 0.12); // D6

  filter.type = 'highpass';
  filter.frequency.setValueAtTime(600, now);

  gainNode.gain.setValueAtTime(0, now);
  gainNode.gain.linearRampToValueAtTime(0.14, now + 0.01);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

  osc1.connect(filter);
  osc2.connect(filter);
  filter.connect(gainNode);
  gainNode.connect(ctx.destination);

  // Apply subtle space delay
  applyClarityDelay(ctx, gainNode, 0.2, 0.35, 0.04);

  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + 0.5);
  osc2.stop(now + 0.5);
}

/**
 * 7. RADAR ACTIVATION SOUND: Subtle futuristic radar confirmation sound.
 * Feeling: "New Unit Detected" / subtle radar blip crossing a target.
 */
export function playRadarConfirmSound() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const sweepOsc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gainNode = ctx.createGain();

  // Primary sonar/blip signature
  osc.type = 'sine';
  osc.frequency.setValueAtTime(1296, now); // High clean chime frequency
  osc.frequency.exponentialRampToValueAtTime(800, now + 0.3); // Quick subtle slide down

  // Faint high-tech sweep crossing
  sweepOsc.type = 'sine';
  sweepOsc.frequency.setValueAtTime(200, now);
  sweepOsc.frequency.exponentialRampToValueAtTime(1500, now + 0.15);

  filter.type = 'highpass';
  filter.frequency.setValueAtTime(700, now);

  gainNode.gain.setValueAtTime(0, now);
  gainNode.gain.linearRampToValueAtTime(0.08, now + 0.015); // soft and elegant
  gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

  osc.connect(filter);
  sweepOsc.connect(filter);
  filter.connect(gainNode);
  gainNode.connect(ctx.destination);

  osc.start(now);
  sweepOsc.start(now);
  osc.stop(now + 0.4);
  sweepOsc.stop(now + 0.4);
}

/**
 * 8. ALL GROUPS CONNECTED SOUND: Strong technological readiness sound.
 * Feeling: "All Units Ready / Mission Ready" with a command-center atmosphere.
 */
export function playAllGroupsReadySound() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // 1. Solid deep system base chime
  const dbOsc = ctx.createOscillator();
  const dbGain = ctx.createGain();
  dbOsc.type = 'sine';
  dbOsc.frequency.setValueAtTime(110.0, now); // A2 deep drone
  dbGain.gain.setValueAtTime(0, now);
  dbGain.gain.linearRampToValueAtTime(0.18, now + 0.05);
  dbGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);
  dbOsc.connect(dbGain);
  dbGain.connect(ctx.destination);
  dbOsc.start(now);
  dbOsc.stop(now + 1.8);

  // 2. Rising harmonic chime array (A Major 9th chord of system readiness)
  const readyChord = [220.0, 277.18, 330.0, 440.0, 554.37, 659.25, 880.0]; // A3, C#4, E4, A4, C#5, E5, A5
  readyChord.forEach((freq, index) => {
    const trigger = now + (index * 0.08); // clean tech rolling sweep
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = index % 2 === 0 ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(freq, trigger);
    
    // Sweeping filtering like cooling fans accelerating or circuits aligning
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(300, trigger);
    filter.frequency.exponentialRampToValueAtTime(3000, trigger + 0.6);

    gain.gain.setValueAtTime(0, trigger);
    gain.gain.linearRampToValueAtTime(0.07, trigger + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, trigger + 1.4);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    // Apply digital delays to make it epic
    applyClarityDelay(ctx, gain, 0.25, 0.4, 0.06);

    osc.start(trigger);
    osc.stop(trigger + 1.6);
  });
}

/**
 * Stage 1: Technological Synchronization Sound
 * Feeling: "Initializing Impact Network"
 * A stunning futuristic technological synchronization sweep.
 * Features a deep warm power-on resonance combined with two high-tech intersecting alignment sweeps.
 */
export function playMergeStage1() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // 1. Deep sub-bass unit click and warm initial charge sweep (Root F1 -> F2)
  const chargeOsc1 = ctx.createOscillator();
  const chargeOsc2 = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  chargeOsc1.type = 'triangle';
  chargeOsc1.frequency.setValueAtTime(43.65, now); // F1
  chargeOsc1.frequency.exponentialRampToValueAtTime(174.61, now + 1.2); // F3

  chargeOsc2.type = 'sawtooth';
  chargeOsc2.frequency.setValueAtTime(43.90, now);
  chargeOsc2.frequency.exponentialRampToValueAtTime(175.00, now + 1.2);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(80, now);
  filter.frequency.exponentialRampToValueAtTime(500, now + 1.2); // Sweeps to open up
  filter.Q.value = 4.0;

  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.35, now + 0.15); // Powerful initial charge surge
  gain.gain.exponentialRampToValueAtTime(0.001, now + 1.3);

  chargeOsc1.connect(filter);
  chargeOsc2.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  chargeOsc1.start(now);
  chargeOsc2.start(now);
  chargeOsc1.stop(now + 1.35);
  chargeOsc2.stop(now + 1.35);

  // 2. Twin high-tech laser/communication pings crossing to indicate alignment
  const ping1 = ctx.createOscillator();
  const ping2 = ctx.createOscillator();
  const pingGain = ctx.createGain();

  ping1.type = 'sine';
  ping1.frequency.setValueAtTime(880, now + 0.1);
  ping1.frequency.linearRampToValueAtTime(1318.51, now + 0.55); // A5 -> E6

  ping2.type = 'sine';
  ping2.frequency.setValueAtTime(1760, now + 0.1);
  ping2.frequency.linearRampToValueAtTime(1318.51, now + 0.55); // A6 -> E6 (converges)

  pingGain.gain.setValueAtTime(0, now);
  pingGain.gain.setValueAtTime(0.12, now + 0.1);
  pingGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);

  ping1.connect(pingGain);
  ping2.connect(pingGain);
  pingGain.connect(ctx.destination);
  applyClarityDelay(ctx, pingGain, 0.22, 0.45, 0.06);

  ping1.start(now + 0.1);
  ping2.start(now + 0.1);
  ping1.stop(now + 0.9);
  ping2.stop(now + 0.9);
}

/**
 * Stage 2: Cinematic Technological Sound
 * Feeling: "Impact Network Activating"
 * An ascending cinematic technological sweep that gradually increases in intensity and frequency.
 * Designed with dual detuned sawtooths, a rising bandpass filter sweep, and a swelling vocal harmony.
 */
export function playMergeStage2() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  
  const duration = 2.8;

  // 1. Dual detuned sawtooth oscillators climbing high to build intense tension
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gainNode = ctx.createGain();

  osc1.type = 'sawtooth';
  osc1.frequency.setValueAtTime(110.00, now); // A2
  osc1.frequency.exponentialRampToValueAtTime(440.00, now + duration); // Ascends 2 octaves to A4

  osc2.type = 'triangle';
  osc2.frequency.setValueAtTime(110.50, now); // Detuned for analog thickness
  osc2.frequency.exponentialRampToValueAtTime(442.00, now + duration);

  // Bandpass sweep to focus the climb with electronic sharpness
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(200, now);
  filter.frequency.exponentialRampToValueAtTime(2600, now + duration);
  filter.Q.value = 3.2;

  // Volume build-up representing network activation (Intensity increases!)
  gainNode.gain.setValueAtTime(0.001, now);
  gainNode.gain.linearRampToValueAtTime(0.32, now + duration - 0.4); // volume climbs
  gainNode.gain.exponentialRampToValueAtTime(0.0001, now + duration + 0.1);

  osc1.connect(filter);
  osc2.connect(filter);
  filter.connect(gainNode);
  gainNode.connect(ctx.destination);

  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + duration + 0.2);
  osc2.stop(now + duration + 0.2);

  // 2. Play matching growing vocal choral sound to provide cinematic majesty
  playVoiceInspiringChoralEffect([220.00, 277.18, 330.00], duration, 'ah', 0.18);
}

/**
 * Stage 3: Professional Command-Center Ultimate Achievement
 * Feeling: "Mission Accomplished / Impact Achieved / Network Activated"
 * The definitive technological victory anthem using Web Audio API.
 * Combines a massive sub-bass boom, epic major chord choral swells, and high-clarity cascading data arrays.
 */
export function playMergeStage3() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // 1. Mammoth Cinematic Sound Sub-Bass Boom (Root F1 43.65 Hz)
  const subOsc = ctx.createOscillator();
  const lowSaw = ctx.createOscillator();
  const boomFilter = ctx.createBiquadFilter();
  const boomGain = ctx.createGain();

  subOsc.type = 'sine';
  subOsc.frequency.setValueAtTime(43.65, now); // F1
  subOsc.frequency.exponentialRampToValueAtTime(25.00, now + 3.8); // Slides down to infrasound

  lowSaw.type = 'triangle';
  lowSaw.frequency.setValueAtTime(87.31, now); // F2 octave resonance
  lowSaw.frequency.exponentialRampToValueAtTime(43.65, now + 3.8);

  boomFilter.type = 'lowpass';
  boomFilter.frequency.setValueAtTime(160, now);
  boomFilter.frequency.exponentialRampToValueAtTime(38, now + 3.2);

  boomGain.gain.setValueAtTime(0, now);
  boomGain.gain.linearRampToValueAtTime(0.68, now + 0.05); // Rapid titanic surge
  boomGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.8);

  subOsc.connect(boomFilter);
  lowSaw.connect(boomFilter);
  boomFilter.connect(boomGain);
  boomGain.connect(ctx.destination);

  subOsc.start(now);
  lowSaw.start(now);
  subOsc.stop(now + 4.0);
  lowSaw.stop(now + 4.0);

  // 2. Heavenly, Room-Filling "Symphony of Cohort 25" Voiced Choral Resonance (F Major 7th / Bb Major epic transition)
  playVoiceInspiringChoralEffect([174.61, 220.00, 261.63, 349.23, 440.00, 523.25, 659.25], 5.2, 'ah', 0.38);

  // 3. Ascending crystal chime cascades (Triumphant star rain sweep)
  const epicScale = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50, 1174.66, 1318.51, 1567.98, 1760.00, 2093.00];
  epicScale.forEach((frequency, index) => {
    const scheduledTime = now + (index * 0.08); // rhythmic staggered cascade
    const chimeOsc = ctx.createOscillator();
    const chimeFilter = ctx.createBiquadFilter();
    const chimeGain = ctx.createGain();

    chimeOsc.type = 'sine';
    chimeOsc.frequency.setValueAtTime(frequency, scheduledTime);
    chimeOsc.frequency.exponentialRampToValueAtTime(frequency * 1.5, scheduledTime + 0.4);

    chimeFilter.type = 'highpass';
    chimeFilter.frequency.value = 500;

    chimeGain.gain.setValueAtTime(0, scheduledTime);
    chimeGain.gain.linearRampToValueAtTime(0.12, scheduledTime + 0.02);
    chimeGain.gain.exponentialRampToValueAtTime(0.0001, scheduledTime + 0.5);

    chimeOsc.connect(chimeFilter);
    chimeFilter.connect(chimeGain);
    chimeGain.connect(ctx.destination);

    applyClarityDelay(ctx, chimeGain, 0.32, 0.52, 0.08);

    chimeOsc.start(scheduledTime);
    chimeOsc.stop(scheduledTime + 0.7);
  });

  // 4. Low-pass air/circuit sweep
  try {
    const bufferSize = ctx.sampleRate * 3.5;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const channelData = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
         channelData[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const noiseF = ctx.createBiquadFilter();
    noiseF.type = 'lowpass';
    noiseF.frequency.setValueAtTime(1400, now);
    noiseF.frequency.exponentialRampToValueAtTime(100, now + 3.0);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0, now);
    noiseGain.gain.linearRampToValueAtTime(0.25, now + 0.1);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);

    noise.connect(noiseF);
    noiseF.connect(noiseGain);
    noiseGain.connect(ctx.destination);

    noise.start(now);
    noise.stop(now + 3.6);
  } catch (err) {
    console.warn("High-tech noise generator initialization skipped.", err);
  }
}

/**
 * Plays a highly professional, technological, and command-center sound for each step of the merged values cinematic reveal.
 * Removes any trace of playful/gamey sounds.
 * Synthesizes pure sci-fi telemetry sweeps, resonances, and chords, using the Web Audio API.
 * @param index - The active reveal line index (0 to 9)
 */
export function playCampaignClimaxStep(index: number) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  if (index === 9) {
    // FINAL SENTENCE: Play a SPECTACULAR, EXTREMELY POWERFUL command center victory sound.
    // Feeling: Impact Achieved, Mission Accomplished, Network Activated, Operation Successful, WOW Effect!
    // Absolute cinematic mastery:
    // 1. Massive deep sub boom (Triangle + Sine saturation) dropping from 70Hz to 28Hz
    const subOsc = ctx.createOscillator();
    const lowSaw = ctx.createOscillator();
    const subFilter = ctx.createBiquadFilter();
    const subGain = ctx.createGain();

    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(70, now);
    subOsc.frequency.exponentialRampToValueAtTime(28, now + 5.0);

    lowSaw.type = 'triangle';
    lowSaw.frequency.setValueAtTime(140, now);
    lowSaw.frequency.exponentialRampToValueAtTime(56, now + 5.0);

    subFilter.type = 'lowpass';
    subFilter.frequency.setValueAtTime(300, now);
    subFilter.frequency.exponentialRampToValueAtTime(40, now + 4.0);

    subGain.gain.setValueAtTime(0, now);
    subGain.gain.linearRampToValueAtTime(1.1, now + 0.05); // Rich and powerful depth
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 4.8);

    subOsc.connect(subFilter);
    lowSaw.connect(subFilter);
    subFilter.connect(subGain);
    subGain.connect(ctx.destination);
    
    subOsc.start(now);
    lowSaw.start(now);
    subOsc.stop(now + 5.0);
    lowSaw.stop(now + 5.0);

    // 2. Inspiring Cinematic Angelic Choir Swell (Majestic, wide F Major 9th chord)
    playVoiceInspiringChoralEffect([174.61, 220.00, 261.63, 349.23, 440.00, 523.25, 659.25, 880.00], 6.0, 'ah', 0.85);

    // 3. Command Center Multi-Chime Cascade (High-tech control room activation)
    const sparkleNotes = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98, 2093.00, 2637.02];
    sparkleNotes.forEach((freq, idx) => {
      const scheduledTime = now + (idx * 0.10);
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      const filterNode = ctx.createBiquadFilter();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, scheduledTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.25, scheduledTime + 0.8);

      filterNode.type = 'highpass';
      filterNode.frequency.setValueAtTime(450, scheduledTime);

      gainNode.gain.setValueAtTime(0, scheduledTime);
      gainNode.gain.linearRampToValueAtTime(0.25, scheduledTime + 0.03);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, scheduledTime + 0.8);

      osc.connect(filterNode);
      filterNode.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      applyClarityDelay(ctx, gainNode, 0.45, 0.55, 0.12);

      osc.start(scheduledTime);
      osc.stop(scheduledTime + 0.9);
    });

    // 4. White noise sweep (NASA Control room ventilation/telemetry hiss)
    try {
      const size = ctx.sampleRate * 4.0;
      const buffer = ctx.createBuffer(1, size, ctx.sampleRate);
      const channelData = buffer.getChannelData(0);
      for (let i = 0; i < size; i++) {
        channelData[i] = Math.random() * 2 - 1;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = 'lowpass';
      noiseFilter.frequency.setValueAtTime(2200, now);
      noiseFilter.frequency.exponentialRampToValueAtTime(100, now + 3.5);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0, now);
      noiseGain.gain.linearRampToValueAtTime(0.45, now + 0.15); 
      noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.8);

      noise.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(ctx.destination);

      noise.start(now);
      noise.stop(now + 3.9);
    } catch (err) {
      console.warn("Telemetry noise buffer generation skipped:", err);
    }
    return;
  }

  if (index === 0) {
    // Sentence 1: Short futuristic success sound.
    // Fast, precise chime cascade combined with high-tech status beep.
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gainNode = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(659.25, now); // E5
    osc1.frequency.exponentialRampToValueAtTime(1318.51, now + 0.35); // Rising to E6

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(987.77, now + 0.05); // B5

    filter.type = 'highpass';
    filter.frequency.setValueAtTime(400, now);

    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(0.55, now + 0.02);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.7);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);

    applyClarityDelay(ctx, gainNode, 0.22, 0.40, 0.12);

    osc1.start(now);
    osc2.start(now + 0.05);
    osc1.stop(now + 0.85);
    osc2.stop(now + 0.85);

    // Minor low resonant thud
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(90, now);
    subGain.gain.setValueAtTime(0, now);
    subGain.gain.linearRampToValueAtTime(0.35, now + 0.02);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
    sub.connect(subGain);
    subGain.connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.55);
    return;
  }

  if (index === 1) {
    // Sentence 2: Stronger technological confirmation sound.
    // Dual detuned sweep and elegant double-harmony chime.
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gainNode = ctx.createGain();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(110, now);
    osc1.frequency.exponentialRampToValueAtTime(329.63, now + 0.45); // E4

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(110.6, now);
    osc2.frequency.exponentialRampToValueAtTime(331.0, now + 0.45);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(120, now);
    filter.frequency.exponentialRampToValueAtTime(1600, now + 0.45);
    filter.Q.value = 5.0;

    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(0.58, now + 0.03);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 1.0);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 1.15);
    osc2.stop(now + 1.15);

    // Highlight confirmation chime
    const tone = ctx.createOscillator();
    const toneGain = ctx.createGain();
    tone.type = 'sine';
    tone.frequency.setValueAtTime(1479.98, now + 0.05); // F#6
    toneGain.gain.setValueAtTime(0, now);
    toneGain.gain.setValueAtTime(0.18, now + 0.05);
    toneGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);
    tone.connect(toneGain);
    toneGain.connect(ctx.destination);
    applyClarityDelay(ctx, toneGain, 0.28, 0.45, 0.10);
    tone.start(now + 0.05);
    tone.stop(now + 1.2);
    return;
  }

  if (index === 2) {
    // Sentence 3: Premium command center activation sound.
    // Sonar sweeps, telemetry beeps, and deep sub activation layer.
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(58.27, now); // Bb1 (powerful key)
    subGain.gain.setValueAtTime(0, now);
    subGain.gain.linearRampToValueAtTime(0.70, now + 0.04);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);
    sub.connect(subGain);
    subGain.connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 1.2);

    const sweep = ctx.createOscillator();
    const sweepFilter = ctx.createBiquadFilter();
    const sweepGain = ctx.createGain();
    sweep.type = 'triangle';
    sweep.frequency.setValueAtTime(196.00, now);
    sweep.frequency.exponentialRampToValueAtTime(783.99, now + 0.6); // G5
    sweepFilter.type = 'bandpass';
    sweepFilter.frequency.setValueAtTime(400, now);
    sweepFilter.frequency.exponentialRampToValueAtTime(2800, now + 0.6);
    sweepFilter.Q.value = 6.0;

    sweepGain.gain.setValueAtTime(0, now);
    sweepGain.gain.linearRampToValueAtTime(0.38, now + 0.05);
    sweepGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);

    sweep.connect(sweepFilter);
    sweepFilter.connect(sweepGain);
    sweepGain.connect(ctx.destination);
    sweep.start(now);
    sweep.stop(now + 1.15);

    // Cyber telemetry chords
    const chord = [587.33, 739.99, 880.00, 1174.66]; // D Major chord sweeps
    chord.forEach((freq, idx) => {
      const time = now + 0.06 + (idx * 0.08);
      const ring = ctx.createOscillator();
      const ringGain = ctx.createGain();
      ring.type = 'sine';
      ring.frequency.setValueAtTime(freq, time);
      ringGain.gain.setValueAtTime(0, time);
      ringGain.gain.linearRampToValueAtTime(0.18, time + 0.02);
      ringGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.9);
      ring.connect(ringGain);
      ringGain.connect(ctx.destination);
      applyClarityDelay(ctx, ringGain, 0.25, 0.48, 0.08);
      ring.start(time);
      ring.stop(time + 1.0);
    });
    return;
  }

  if (index === 3) {
    // Sentence 4: Cinematic achievement pulse.
    // Sub thud, warm swell choir, and pristine status confirmation bleeps.
    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(43.65, now); // F1
    subOsc.frequency.exponentialRampToValueAtTime(29, now + 1.4);
    subGain.gain.setValueAtTime(0, now);
    subGain.gain.linearRampToValueAtTime(0.85, now + 0.05);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);
    subOsc.connect(subGain);
    subGain.connect(ctx.destination);
    subOsc.start(now);
    subOsc.stop(now + 1.5);

    // Warm vocal chord backdrop
    playVoiceInspiringChoralEffect([220.00, 261.63, 349.23], 2.2, 'ah', 0.45); // F Major

    // NASA beep twin harmonics
    const beep1 = ctx.createOscillator();
    const beep2 = ctx.createOscillator();
    const beepGain = ctx.createGain();
    beep1.type = 'sine';
    beep1.frequency.setValueAtTime(1760.00, now + 0.08); // A6
    beep2.type = 'sine';
    beep2.frequency.setValueAtTime(2200.00, now + 0.16); // C#7

    beepGain.gain.setValueAtTime(0, now);
    beepGain.gain.setValueAtTime(0.18, now + 0.08);
    beepGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.3);

    beep1.connect(beepGain);
    beep2.connect(beepGain);
    beepGain.connect(ctx.destination);
    applyClarityDelay(ctx, beepGain, 0.35, 0.5, 0.12);

    beep1.start(now + 0.08);
    beep2.start(now + 0.16);
    beep1.stop(now + 1.4);
    beep2.stop(now + 1.4);
    return;
  }

  if (index === 4) {
    // Sentence 5: Majestic progress and success excitation level 1.
    // Growing major-pentatonic chord arpeggio with rich feedback echo.
    const chord = [293.66, 369.99, 440.00, 587.33, 739.99]; // D Major Pentatonic
    chord.forEach((freq, idx) => {
      const scheduleTime = now + (idx * 0.08);
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      const filterNode = ctx.createBiquadFilter();

      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, scheduleTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.5, scheduleTime + 0.45);

      filterNode.type = 'bandpass';
      filterNode.frequency.setValueAtTime(freq * 1.2, scheduleTime);
      filterNode.Q.setValueAtTime(4.0, scheduleTime);

      gainNode.gain.setValueAtTime(0, scheduleTime);
      gainNode.gain.linearRampToValueAtTime(0.48, scheduleTime + 0.03);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, scheduleTime + 1.0);

      osc.connect(filterNode);
      filterNode.connect(gainNode);
      gainNode.connect(ctx.destination);

      applyClarityDelay(ctx, gainNode, 0.32, 0.52, 0.14);

      osc.start(scheduleTime);
      osc.stop(scheduleTime + 1.1);
    });

    playVoiceInspiringChoralEffect([293.66, 369.99, 440.00], 2.8, 'ah', 0.50);
    return;
  }

  if (index === 5) {
    // Sentence 6: Majestic progress and success excitation level 2.
    // Deep drone + majestic vocal swell + FM synthesizer cyber confirmation trigger.
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(65.41, now); // C2
    subGain.gain.setValueAtTime(0, now);
    subGain.gain.linearRampToValueAtTime(0.72, now + 0.05);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);
    sub.connect(subGain);
    subGain.connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 1.7);

    playVoiceInspiringChoralEffect([261.63, 329.63, 392.00, 523.25], 3.2, 'oh', 0.55); // C Major chord

    // modulated high-tech chime
    const carrier = ctx.createOscillator();
    const modulator = ctx.createOscillator();
    const modGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    const gainNode = ctx.createGain();

    carrier.type = 'sine';
    carrier.frequency.setValueAtTime(880.00, now); // A5

    modulator.type = 'sine';
    modulator.frequency.setValueAtTime(18, now); // LFO at 18Hz
    modGain.gain.setValueAtTime(40, now);

    filter.type = 'highpass';
    filter.frequency.setValueAtTime(400, now);

    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(0.55, now + 0.02);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 1.3);

    modulator.connect(modGain);
    modGain.connect(carrier.frequency);

    carrier.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);

    applyClarityDelay(ctx, gainNode, 0.35, 0.50, 0.16);

    modulator.start(now);
    carrier.start(now);
    modulator.stop(now + 1.45);
    carrier.stop(now + 1.45);
    return;
  }

  if (index === 6) {
    // Sentence 7: Robotic command center connection climax sweep.
    // Sweeping riser + high-speed star-sparkle arpeggio array.
    const sweep = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gainNode = ctx.createGain();

    sweep.type = 'sawtooth';
    sweep.frequency.setValueAtTime(146.83, now); // D3
    sweep.frequency.exponentialRampToValueAtTime(587.33, now + 0.95); // D5

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(150, now);
    filter.frequency.exponentialRampToValueAtTime(3200, now + 0.95);
    filter.Q.value = 4.5;

    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(0.40, now + 0.8);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);

    sweep.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);

    sweep.start(now);
    sweep.stop(now + 1.25);

    // Star shower telemetry notes
    const stars = [783.99, 987.77, 1174.66, 1567.98, 1975.53, 2349.32]; // G major arpeggio
    stars.forEach((freq, idx) => {
      const scheduledTime = now + (idx * 0.08);
      const toneOSC = ctx.createOscillator();
      const toneGain = ctx.createGain();
      
      toneOSC.type = 'sine';
      toneOSC.frequency.setValueAtTime(freq, scheduledTime);
      toneOSC.frequency.exponentialRampToValueAtTime(freq * 1.3, scheduledTime + 0.4);

      toneGain.gain.setValueAtTime(0, scheduledTime);
      toneGain.gain.linearRampToValueAtTime(0.18, scheduledTime + 0.02);
      toneGain.gain.exponentialRampToValueAtTime(0.0001, scheduledTime + 0.45);

      toneOSC.connect(toneGain);
      toneGain.connect(ctx.destination);
      
      applyClarityDelay(ctx, toneGain, 0.28, 0.48, 0.12);

      toneOSC.start(scheduledTime);
      toneOSC.stop(scheduledTime + 0.55);
    });
    return;
  }

  if (index === 7) {
    // Sentence 8: Incredible aerospace communication & sub-boost swell.
    // Extremely excited, prestigious and cinematic activation alert style.
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(51.91, now); // Ab1 ground bass
    subGain.gain.setValueAtTime(0, now);
    subGain.gain.linearRampToValueAtTime(0.80, now + 0.05);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);
    sub.connect(subGain);
    subGain.connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 1.95);

    playVoiceInspiringChoralEffect([207.65, 261.63, 311.13, 415.30], 3.8, 'ah', 0.65); // Ab Major chord pad

    const laser = ctx.createOscillator();
    const laserGain = ctx.createGain();
    laser.type = 'sine';
    laser.frequency.setValueAtTime(2637.02, now); // High E7 telemetry chirp
    laser.frequency.exponentialRampToValueAtTime(1318.51, now + 0.2); // Sliding down to E6
    
    laserGain.gain.setValueAtTime(0, now);
    laserGain.gain.linearRampToValueAtTime(0.38, now + 0.012);
    laserGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);

    laser.connect(laserGain);
    laserGain.connect(ctx.destination);
    applyClarityDelay(ctx, laserGain, 0.3, 0.5, 0.14);
    
    laser.start(now);
    laser.stop(now + 0.65);
    return;
  }

  if (index === 8) {
    // Sentence 9: HIGH-IMPACT EMOTIONAL CHORD "لنعد إلى البداية..." (Returning to the beginning style!)
    // Deep celestial sub-bass thud with exceptionally lush, wide-stereo cinematic chorus chords.
    // Gives goosebumps and sets the stage beautifully for the ultimate climax sentence.
    const subBoom = ctx.createOscillator();
    const subGain = ctx.createGain();
    subBoom.type = 'sine';
    subBoom.frequency.setValueAtTime(55, now); // A1 massive base frequency
    subBoom.frequency.exponentialRampToValueAtTime(27.5, now + 3.9); // slides deep down
    
    subGain.gain.setValueAtTime(0, now);
    subGain.gain.linearRampToValueAtTime(0.95, now + 0.04);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.8);
    
    subBoom.connect(subGain);
    subGain.connect(ctx.destination);
    subBoom.start(now);
    subBoom.stop(now + 4.0);

    // Beautiful Suspended G major 9th Chord Swell - Pure emotional/nostalgia styling
    playVoiceInspiringChoralEffect([196.00, 246.94, 293.66, 392.00, 440.00, 587.33, 880.00], 4.8, 'ah', 0.90);
    
    // Ambient high pristine bells cascading down
    const bellNotes = [1174.66, 987.77, 783.99, 587.33]; // D6, B5, G5, D5
    bellNotes.forEach((freq, idx) => {
      const delayVal = now + 0.1 + (idx * 0.15);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, delayVal);
      gain.gain.setValueAtTime(0, delayVal);
      gain.gain.linearRampToValueAtTime(0.24, delayVal + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, delayVal + 1.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      applyClarityDelay(ctx, gain, 0.40, 0.55, 0.14);
      osc.start(delayVal);
      osc.stop(delayVal + 1.4);
    });
    return;
  }
}


