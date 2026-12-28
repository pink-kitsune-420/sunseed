(function () {
  'use strict';

  var Sunseed = (window.Sunseed = window.Sunseed || {});

  // Soft pentatonic frequencies (C5, D5, E5, G5, A5, C6)
  var PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

  var ctx = null;
  var enabled = true;
  var noteIndex = 0;

  function ensureContext() {
    if (!enabled) return null;
    if (!ctx && typeof window !== 'undefined') {
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        ctx = new AudioCtx();
      } catch (e) {
        return null;
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  function playTone(freq, duration, volume, delay, type) {
    var ac = ensureContext();
    if (!ac) return;
    var t0 = ac.currentTime + (delay || 0);
    var osc = ac.createOscillator();
    var gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);

    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(volume || 0.05, t0 + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + (duration || 0.32));

    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + (duration || 0.32) + 0.04);
  }

  function setEnabled(val) {
    enabled = Boolean(val);
  }

  function isEnabled() {
    return enabled;
  }

  function playScrub() {
    var f = PENTATONIC[noteIndex % 4];
    noteIndex = (noteIndex + 1) % PENTATONIC.length;
    playTone(f, 0.22, 0.035, 0, 'sine');
  }

  function playSunbeam() {
    playTone(659.25, 0.28, 0.045, 0, 'triangle');
    playTone(880.0, 0.36, 0.04, 0.06, 'sine');
    playTone(1046.5, 0.45, 0.032, 0.12, 'sine');
  }

  function playBuy() {
    playTone(523.25, 0.24, 0.04, 0, 'sine');
    playTone(659.25, 0.32, 0.038, 0.07, 'sine');
  }

  function playMilestone() {
    playTone(523.25, 0.45, 0.042, 0, 'triangle');
    playTone(659.25, 0.50, 0.038, 0.12, 'sine');
    playTone(783.99, 0.65, 0.038, 0.24, 'sine');
  }

  function playComplete() {
    var chord = [523.25, 659.25, 783.99, 1046.5];
    for (var i = 0; i < chord.length; i++) {
      playTone(chord[i], 1.15, 0.04, i * 0.11, 'sine');
    }
  }

  Sunseed.audio = {
    setEnabled: setEnabled,
    isEnabled: isEnabled,
    playScrub: playScrub,
    playSunbeam: playSunbeam,
    playBuy: playBuy,
    playMilestone: playMilestone,
    playComplete: playComplete
  };
})();
