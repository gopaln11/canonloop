export type VoiceProfile = {
  id: string;
  name: string;
  language: "en" | "ta";
  languageLabel: string;
  espeak: string;
  speed: string;
  speaker: string;
  license: string;
  note: string;
  patentFree: true;
};

export const VOICE_PROFILES: readonly VoiceProfile[] = [
  {
    id: "espeak-ta",
    name: "eSpeak NG Tamil",
    language: "ta",
    languageLabel: "Tamil",
    espeak: "ta",
    speed: "118",
    speaker: "One narrator. Male formant voice, voice name ta.",
    license:
      "GPL-3.0 engine. Formant synthesis, not a cloned speaker. No patent royalty and no per-minute fee. The spoken file can go in a video you monetize.",
    note: "This is the patent-free Tamil read. It is plain on purpose. Do not swap in a commercial neural voice for this cut.",
    patentFree: true,
  },
  {
    id: "espeak-en",
    name: "eSpeak NG English",
    language: "en",
    languageLabel: "English",
    espeak: "en-us",
    speed: "148",
    speaker: "One narrator. Male formant voice, voice name en-us.",
    license:
      "GPL-3.0 engine. Formant synthesis, not a cloned speaker. No patent royalty and no per-minute fee. The spoken file can go in a video you monetize.",
    note: "Patent-free English read for a type-led explainer or an English draft.",
    patentFree: true,
  },
];

export function voiceProfile(language: "en" | "ta"): VoiceProfile {
  const found = VOICE_PROFILES.find((profile) => profile.language === language);
  if (!found) return VOICE_PROFILES[1];
  return found;
}

export function voiceById(id: string | undefined): VoiceProfile {
  return VOICE_PROFILES.find((profile) => profile.id === id) ?? VOICE_PROFILES[1];
}
