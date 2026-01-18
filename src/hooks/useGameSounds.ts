import { useCallback, useRef } from "react";

const createOscillatorSound = (
  type: OscillatorType,
  frequency: number,
  duration: number,
  gainValue: number = 0.3
): void => {
  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
  gainNode.gain.setValueAtTime(gainValue, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);

  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + duration);
};

const playApplause = (): void => {
  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  
  // Create noise for applause effect
  const bufferSize = audioContext.sampleRate * 2;
  const noiseBuffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
  const output = noiseBuffer.getChannelData(0);
  
  for (let i = 0; i < bufferSize; i++) {
    output[i] = Math.random() * 2 - 1;
  }

  // Create multiple "clap" bursts
  const clapTimes = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1.05, 1.2];
  
  clapTimes.forEach((time) => {
    const source = audioContext.createBufferSource();
    source.buffer = noiseBuffer;
    
    const bandpass = audioContext.createBiquadFilter();
    bandpass.type = "bandpass";
    bandpass.frequency.value = 1000 + Math.random() * 500;
    bandpass.Q.value = 0.5;
    
    const gainNode = audioContext.createGain();
    gainNode.gain.setValueAtTime(0, audioContext.currentTime + time);
    gainNode.gain.linearRampToValueAtTime(0.15 + Math.random() * 0.1, audioContext.currentTime + time + 0.02);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + time + 0.12);
    
    source.connect(bandpass);
    bandpass.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    source.start(audioContext.currentTime + time);
    source.stop(audioContext.currentTime + time + 0.15);
  });

  // Add some cheerful tones
  const cheerTones = [523, 659, 784, 1047]; // C5, E5, G5, C6
  cheerTones.forEach((freq, i) => {
    setTimeout(() => {
      createOscillatorSound("sine", freq, 0.3, 0.15);
    }, i * 200 + 300);
  });
};

const playMissSound = (): void => {
  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  
  // Sad descending tones
  const frequencies = [400, 350, 300, 250];
  
  frequencies.forEach((freq, i) => {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(freq, audioContext.currentTime + i * 0.15);
    
    gainNode.gain.setValueAtTime(0.2, audioContext.currentTime + i * 0.15);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + i * 0.15 + 0.3);
    
    oscillator.start(audioContext.currentTime + i * 0.15);
    oscillator.stop(audioContext.currentTime + i * 0.15 + 0.3);
  });
};

export const useGameSounds = () => {
  const hasPlayedRef = useRef(false);

  const playWinSound = useCallback(() => {
    if (!hasPlayedRef.current) {
      hasPlayedRef.current = true;
      playApplause();
    }
  }, []);

  const playLoseSound = useCallback(() => {
    if (!hasPlayedRef.current) {
      hasPlayedRef.current = true;
      playMissSound();
    }
  }, []);

  const resetSoundState = useCallback(() => {
    hasPlayedRef.current = false;
  }, []);

  return { playWinSound, playLoseSound, resetSoundState };
};
