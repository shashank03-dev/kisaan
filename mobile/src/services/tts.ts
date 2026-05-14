import Tts from 'react-native-tts';
import Sound from 'react-native-sound';
import { isOnline } from './api';

Sound.setCategory('Playback');

let currentSound: Sound | null = null;

export async function initTTS(): Promise<void> {
  Tts.setDefaultRate(0.9);
  Tts.setDefaultPitch(1.0);
  Tts.setDefaultLanguage('en-IN');
}

export async function speakText(text: string, rate: number = 0.9): Promise<void> {
  return new Promise((resolve, reject) => {
    Tts.setDefaultRate(rate);
    Tts.speak(text);
    Tts.addEventListener('tts-finish', () => resolve());
    Tts.addEventListener('tts-error', (e) => reject(e));
  });
}

export async function playAudioUrl(url: string): Promise<void> {
  if (!url) return;

  stopCurrentAudio();

  return new Promise((resolve, reject) => {
    const sound = new Sound(url, '', (error) => {
      if (error) {
        reject(error);
        return;
      }
      currentSound = sound;
      sound.play((success) => {
        sound.release();
        currentSound = null;
        if (success) {
          resolve();
        } else {
          reject(new Error('Audio playback failed'));
        }
      });
    });
  });
}

export function stopCurrentAudio(): void {
  Tts.stop();
  if (currentSound) {
    currentSound.stop();
    currentSound.release();
    currentSound = null;
  }
}

export async function speakDiseaseResult(result: {
  voice_summary?: string;
  disease?: string;
  severity?: string;
  treatments?: string[];
  voice_audio_url?: string;
}): Promise<void> {
  const online = await isOnline();

  if (online && result.voice_audio_url) {
    try {
      await playAudioUrl(result.voice_audio_url);
      return;
    } catch {
      // Fall through to TTS
    }
  }

  const text =
    result.voice_summary ||
    buildDiseaseVoiceText(result);

  await speakText(text);
}

export async function speakYieldResult(result: {
  voice_summary?: string;
  crop?: string;
  prediction?: { yield_tons_per_acre: number; total_expected_tons: number };
  voice_audio_url?: string;
}): Promise<void> {
  const online = await isOnline();

  if (online && result.voice_audio_url) {
    try {
      await playAudioUrl(result.voice_audio_url);
      return;
    } catch {
      // Fall through to TTS
    }
  }

  const text =
    result.voice_summary ||
    buildYieldVoiceText(result);

  await speakText(text);
}

function buildDiseaseVoiceText(result: {
  disease?: string;
  severity?: string;
  treatments?: string[];
}): string {
  const disease = result.disease ?? 'an unknown condition';
  const severity = result.severity ?? '';
  const treatment = result.treatments?.[0] ?? 'consult an agronomist';
  return `Your crop shows ${severity} ${disease}. ${treatment}.`;
}

function buildYieldVoiceText(result: {
  crop?: string;
  prediction?: { yield_tons_per_acre: number; total_expected_tons: number };
}): string {
  const crop = result.crop ?? 'your crop';
  const yieldPerAcre = result.prediction?.yield_tons_per_acre?.toFixed(1) ?? '—';
  const total = result.prediction?.total_expected_tons?.toFixed(1) ?? '—';
  return `Expected ${crop} yield is ${yieldPerAcre} tons per acre, totaling ${total} tons this season.`;
}

export function setTTSLanguage(lang: 'en-IN' | 'hi-IN' | 'kn-IN'): void {
  Tts.setDefaultLanguage(lang);
}
