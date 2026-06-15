/**
 * Synthesizes a high-fidelity serene Temple Brass Bell chime
 * using the Web Audio API (sine waves and exponential decay envelopes).
 */
export function playTempleBell() {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();

    // Create 4 oscillators to create rich brass/bronze bell resonance
    const osc1 = ctx.createOscillator(); // Fundamental
    const osc2 = ctx.createOscillator(); // Second harmonic (Overtones)
    const osc3 = ctx.createOscillator(); // Third harmonic
    const osc4 = ctx.createOscillator(); // High chime shimmer

    const gain1 = ctx.createGain();
    const gain2 = ctx.createGain();
    const gain3 = ctx.createGain();
    const gain4 = ctx.createGain();
    const masterGain = ctx.createGain();

    // Frequencies designed for deep meditative resonance
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(293.66, ctx.currentTime); // D4 (Deep temple tone)

    osc2.type = "sine";
    osc2.frequency.setValueAtTime(440.00, ctx.currentTime); // A4 (Meditative fifth)

    osc3.type = "sine";
    osc3.frequency.setValueAtTime(587.33, ctx.currentTime); // D5 (Octave overtone)

    osc4.type = "sine";
    osc4.frequency.setValueAtTime(880.00, ctx.currentTime); // A5 (Chime)

    // Setup volumes with exponential decay profiles
    gain1.gain.setValueAtTime(0.4, ctx.currentTime);
    gain1.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 3.5);

    gain2.gain.setValueAtTime(0.2, ctx.currentTime);
    gain2.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.5);

    gain3.gain.setValueAtTime(0.15, ctx.currentTime);
    gain3.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.0);

    gain4.gain.setValueAtTime(0.08, ctx.currentTime);
    gain4.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.2);

    // Node connections
    osc1.connect(gain1);
    osc2.connect(gain2);
    osc3.connect(gain3);
    osc4.connect(gain4);

    gain1.connect(masterGain);
    gain2.connect(masterGain);
    gain3.connect(masterGain);
    gain4.connect(masterGain);

    masterGain.connect(ctx.destination);

    // Soft master strike gain envelope
    masterGain.gain.setValueAtTime(0, ctx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.8, ctx.currentTime + 0.02);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 4.0);

    // Trigger start
    osc1.start();
    osc2.start();
    osc3.start();
    osc4.start();

    // Clean up stop times
    osc1.stop(ctx.currentTime + 4.2);
    osc2.stop(ctx.currentTime + 4.2);
    osc3.stop(ctx.currentTime + 4.2);
    osc4.stop(ctx.currentTime + 4.2);
  } catch (error) {
    console.warn("Web Audio Context not allowed or initialized: ", error);
  }
}
