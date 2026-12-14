export type VoiceProfile = {
  id: string;
  name: string;
  language: "en" | "ta";
  languageLabel: string;
  engine: "kuyil" | "espeak";
  espeak?: string;
  speed?: string;
  kuyilVoice?: "male" | "female";
  speaker: string;
  license: string;
  note: string;
  patentFree: boolean;
};

export const VOICE_PROFILES: readonly VoiceProfile[] = [
  {
    id: "kuyil-ta",
    name: "Kuyil Tamil, male",
    language: "ta",
    languageLabel: "Tamil",
    engine: "kuyil",
    kuyilVoice: "male",
    speaker: "One narrator. The male speaker from the IIT Madras IndicTTS Tamil recordings. Literary read, not a formant voice.",
    license:
      "CC BY 4.0. Credit Zhagaram Labs and IIT Madras IndicTTS. No patent royalty. These are two real speakers. Do not present the read as their own speech.",
    note: "Native Tamil, trained only on Tamil. eSpeak is not used. The picture does not speak this line.",
    patentFree: true,
  },
  {
    id: "espeak-en",
    name: "eSpeak NG English",
    language: "en",
    languageLabel: "English",
    engine: "espeak",
    espeak: "en-us",
    speed: "148",
    speaker: "One narrator. Male formant voice, voice name en-us.",
    license:
      "GPL-3.0 engine. Formant synthesis, not a cloned speaker. No patent royalty and no per-minute fee.",
    note: "English only. It is the wrong voice for Tamil.",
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
