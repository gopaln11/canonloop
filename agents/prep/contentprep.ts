import { clean, firstSentence } from "../text";
import type { AgentDef, ContentPage, ContentSection, LanguageId, MediaRef, MusicPlan, Spec, VoicePlan } from "../types";
import { voiceProfile } from "../voices";

const PLATE = "https://commons.wikimedia.org/wiki/Special:FilePath/";

function plate(file: string): string {
  return `${PLATE}${encodeURIComponent(file)}`;
}

const FRONTISPIECE = plate(
  "RF Burton Vikram and the Vampire (1870) Illustrated by Ernest Griset frontispiece.png",
);
const TREE = plate("RF Burton Vikram and the Vampire (1870) Illustrated by Ernest Griset page048.png");
const ROAD = plate("RF Burton Vikram and the Vampire (1870) Illustrated by Ernest Griset page165f.png");

const PLATE_LICENSE =
  "Public domain. Ernest Griset, illustration for Richard F. Burton, Vikram and the Vampire (1870), via Wikimedia Commons. Use as an animation reference. This is not a page from the linked upload.";

function isVikram(spec: Spec): boolean {
  const blob = [
    spec.title,
    spec.brief.goal,
    ...spec.references.flatMap((item) => [item.title, item.locator]),
  ].join("\n");
  return /vikram|vetal|baital|betaal|kathaigal|kathai|வேதாள|விக்ர/i.test(blob);
}

export function bookUrl(spec: Spec): string {
  for (const item of spec.references) {
    for (const value of [item.locator, item.excerpt]) {
      const match = value.match(/https:\/\/\S+/);
      if (match) return match[0].replace(/[),.;]+$/g, "");
    }
  }
  return "";
}

function passage(text: string): string {
  const value = clean(text);
  if (/^https?:\/\/\S+$/.test(value)) return "";
  return value;
}

export const contentprep: AgentDef = {
  id: "contentprep",
  name: "Content prep",
  domain: "prep",
  reads: ["brief", "inputs", "references"],
  writes: ["content"],
  mustNot: [
    "Do not write the video, the scenes, or the packaging.",
    "Do not copy a book into the script. A link is a pointer until a person pastes the passage.",
    "Do not mark a picture, a voice, or a music cue accepted. Review does that.",
  ],
  job: "Builds the first content page from the reference: sections, picture and video references, a voice script, and a music cue. Video generation stays closed until that page is reviewed.",
  tools: [
    {
      name: "Reference ledger",
      phase: "now",
      purpose: "Reads the book link, pasted excerpts, and inputs. Writes sections only from pasted text, or from a named public-domain outline when the book itself cannot be read.",
      monetization: "A short that pretends a paywalled upload was the script will not survive a copyright or reused-content claim.",
    },
    {
      name: "Public-domain plates",
      phase: "now",
      purpose: "For the Vikramaditya cycle, proposes Ernest Griset’s 1870 plates from Wikimedia Commons as animation references, plus an empty slot for a page from the reader’s own copy.",
      monetization: "A plate you cannot name a license for does not go into a monetized video. The review rejects it.",
    },
    {
      name: "ElevenLabs",
      phase: "next",
      purpose: "Reads the accepted script. Tamil is not in Kling’s own speech list, so the narration is recorded here and handed to Kling as a voice reference.",
      monetization: "A commercial voice plan is what you can monetize. A preview voice is not.",
    },
  ],
  run({ spec, prompt }) {
    const page = isVikram(spec) ? vikramPage(spec) : genericPage(spec);
    const asked = clean(prompt);
    if (asked && asked !== clean(spec.brief.goal)) {
      page.openQuestions = [...page.openQuestions, `From your prompt: ${asked}`].slice(0, 8);
    }
    return {
      summary: `${page.form === "illustrated-story" ? "Illustrated" : "Explainer"} page, ${page.sections.length} sections, ${page.media.length} references. Video stays closed.`,
      content: page,
    };
  },
};

export function needsTamil(spec: Spec): boolean {
  if (!spec.content || spec.content.form !== "illustrated-story") return false;
  if (spec.brief.language === "en") return false;
  const blob = `${spec.title}\n${spec.brief.goal}\n${spec.content.workTitle}`;
  const vikram = spec.brief.language === "ta" || /vikram|kathaigal|vetal|baital|வேதாள/i.test(blob);
  if (!vikram) return false;
  if (!/[\u0B80-\u0BFF]/.test(spec.content.voice.script)) return true;
  return spec.brief.language === "ta" && !/[\u0B80-\u0BFF]/.test(spec.content.retrieval);
}

function keepFetchNote(existing: string, told: string): string {
  const kept = existing
    .split(/(?<=\.)\s+/)
    .filter((sentence) => /returned a public page|was not copied into the script/i.test(sentence))
    .join(" ");
  return `${kept} ${told}`.replace(/\s+/g, " ").trim();
}

export function retellInTamil(spec: Spec): ContentPage | null {
  if (!needsTamil(spec) || !spec.content) return null;
  const told = vikramPage({ ...spec, brief: { ...spec.brief, language: "ta" } });
  return {
    ...told,
    retrieval: keepFetchNote(spec.content.retrieval, told.retrieval),
    media: spec.content.media,
    music: { ...told.music, status: spec.content.music.status },
    voice: { ...told.voice, status: spec.content.voice.status },
    reviewed: spec.content.reviewed,
  };
}

function vikramPage(spec: Spec): ContentPage {
  const source = bookUrl(spec);
  const tamil = spec.brief.language === "ta";
  const sections: ContentSection[] = tamil ? tamilSections() : [
    {
      id: "sec-errand",
      heading: "The errand",
      narration:
        "King Vikramaditya walks into a cremation ground at night to bring back a corpse that hangs from a tree.",
      motion: "Slow push in. One figure walks toward a tree in a dark ground. Keep the accepted plate’s drawing. Do not invent a new face.",
      sourceNote: "Public-domain frame of the Vetala tales. Not copied from the linked upload.",
    },
    {
      id: "sec-spirit",
      heading: "The corpse speaks",
      narration:
        "The body is not empty. A vetala, a spirit that speaks through the dead, lets the king carry it, then begins a story.",
      motion: "The carried figure shifts once. The king keeps walking. No cut to a new character.",
      sourceNote: "Public-domain frame of the Vetala tales. Not copied from the linked upload.",
    },
    {
      id: "sec-rule",
      heading: "The rule",
      narration:
        "Each story ends in a riddle. If the king knows the answer and stays silent, his head will burst. If he answers, the vetala flies back to the tree.",
      motion: "Hold on the two figures. A small motion of the spirit leaving upward, then stop.",
      sourceNote: "Public-domain frame of the Vetala tales. Not copied from the linked upload.",
    },
    {
      id: "sec-nights",
      heading: "Twenty-four times",
      narration:
        "He answers, the spirit escapes, and the walk starts again. That is the shape of the book: one tale, one judgement, then the road.",
      motion: "Repeat the walk with a slightly wider frame. Same plate, same king, no new costume.",
      sourceNote: "Public-domain frame of the Vetala tales. Not copied from the linked upload.",
    },
    {
      id: "sec-warning",
      heading: "The night he does not answer",
      narration:
        "On the last riddle he will not invent an answer. The vetala warns him that the man who sent him means to take his life.",
      motion: "The spirit settles. The king stops. End on that stillness. No triumph pose.",
      sourceNote: "Public-domain frame of the Vetala tales. Not copied from the linked upload.",
    },
  ];
  const media: MediaRef[] = [
    {
      id: "pic-frontispiece",
      kind: "picture",
      use: "animation-reference",
      title: "The vetala leaves the king",
      origin: "open-web",
      locator: FRONTISPIECE,
      license: PLATE_LICENSE,
      note: "Frontispiece. Best plate for the flight back to the tree.",
      status: "proposed",
    },
    {
      id: "pic-tree",
      kind: "picture",
      use: "animation-reference",
      title: "Griset plate, page 48",
      origin: "open-web",
      locator: TREE,
      license: PLATE_LICENSE,
      note: "Second plate from the same 1870 book. The file name does not name the scene. Accept it only if the drawing is the one you want animated.",
      status: "proposed",
    },
    {
      id: "pic-road",
      kind: "picture",
      use: "animation-reference",
      title: "Griset plate, page 165",
      origin: "open-web",
      locator: ROAD,
      license: PLATE_LICENSE,
      note: "Third plate from the same edition. Scene not identified beyond the page. Reject it if it is the wrong night.",
      status: "proposed",
    },
    {
      id: "pic-book",
      kind: "picture",
      use: "animation-reference",
      title: "A page from your copy",
      origin: "book",
      locator: source,
      license: "Your copy. Nothing was extracted from this link.",
      note: "The upload did not yield a page image. Paste a photo of the page you want, or reject this slot.",
      status: "proposed",
    },
    {
      id: "vid-motion",
      kind: "video",
      use: "footage",
      title: "No cleared motion clip yet",
      origin: "research",
      locator: "",
      license: "Do not paste a YouTube retelling you do not own.",
      note: "Kling animates an accepted plate. This slot is only for a clip you have the right to use.",
      status: "proposed",
    },
  ];
  return {
    form: "illustrated-story",
    workTitle: tamil ? "விக்கிரமாதித்தனும் வேதாளமும்" : "Vikramaditya and the Vetala",
    retrieval: tamil
      ? "இணைத்த கோப்பு நகலெடுக்கப்படவில்லை. கீழே இருப்பது வேதாளக் கதைகளின் பொதுச் சட்டகம். அந்தப் பதிவிலிருந்து எடுக்கப்படவில்லை."
      : "The linked file was not copied into this page. What follows is the public frame of the twenty-five Vetala tales, which is the story these books are known for.",
    chosenStory: tamil
      ? "அரசர், பிணம், மரத்துக்குத் திரும்பும் புதிர்."
      : "The frame: the king, the corpse, and the riddle that sends the spirit back.",
    why: tamil
      ? "தமிழ் தொகுப்புகள் இந்தச் சட்டகக் கதையாலேயே அறியப்படுகின்றன. உள்ளே உள்ள கதைகளை அடுத்த பகுதியாகச் சொல்லலாம்."
      : "The Tamil collections are known by this frame. Inner tales can be later episodes once you name the one you want.",
    sections,
    media: [...media, ...imageInputs(spec)],
    voice: voicePlan(sections, tamil ? "ta" : "en"),
    music: musicPlan("Night walk. Low strings, a soft drum, no lyrics."),
    openQuestions: [
      "Confirm this short is the frame, not one of the inner riddles.",
      "Accept or reject every plate, the empty video slot, the voice, and the music before generation.",
    ],
    reviewed: false,
  };
}

function tamilSections(): ContentSection[] {
  const sourceNote = "வேதாளக் கதைகளின் பொதுச் சட்டகம். இணைத்த கோப்பிலிருந்து எடுக்கப்படவில்லை.";
  return [
    {
      id: "sec-errand",
      heading: "பணி",
      narration:
        "அரசர் விக்கிரமாதித்தன் இரவில் சுடுகாட்டுக்குள் நடக்கிறார். மரத்தில் தொங்கும் பிணத்தைக் கொண்டு வர வேண்டும்.",
      motion: "Slow push in. One figure walks toward a tree in a dark ground. Keep the accepted plate’s drawing. Do not invent a new face.",
      sourceNote,
    },
    {
      id: "sec-spirit",
      heading: "பிணம் பேசுகிறது",
      narration:
        "அந்த உடல் வெறுமையாக இல்லை. இறந்த உடலில் இருக்கும் வேதாளம், அரசர் அதைத் தூக்க விட்டு, ஒரு கதையைத் தொடங்குகிறது.",
      motion: "The carried figure shifts once. The king keeps walking. No cut to a new character.",
      sourceNote,
    },
    {
      id: "sec-rule",
      heading: "விதி",
      narration:
        "ஒவ்வொரு கதையும் ஒரு புதிரில் முடிகிறது. விடை தெரிந்தும் அரசர் பேசாவிட்டால் தலை வெடிக்கும். பதில் சொன்னால் வேதாளம் மரத்துக்குத் திரும்பிப் பறக்கும்.",
      motion: "Hold on the two figures. A small motion of the spirit leaving upward, then stop.",
      sourceNote,
    },
    {
      id: "sec-nights",
      heading: "இருபத்து நான்கு முறை",
      narration:
        "அவர் பதில் சொல்கிறார். ஆவி தப்பித்துவிடுகிறது. நடை மீண்டும் தொடங்குகிறது. புத்தகத்தின் வடிவம் இதுவே. ஒரு கதை, ஒரு தீர்ப்பு, பிறகு வழி.",
      motion: "Repeat the walk with a slightly wider frame. Same plate, same king, no new costume.",
      sourceNote,
    },
    {
      id: "sec-warning",
      heading: "எச்சரிக்கை",
      narration:
        "கடைசிப் புதிருக்கு அவர் பொய்யான பதிலைச் சொல்ல மாட்டார். தன்னை அனுப்பியவன் தன் உயிரை எடுக்க நினைப்பதாக வேதாளம் எச்சரிக்கிறது.",
      motion: "The spirit settles. The king stops. End on that stillness. No triumph pose.",
      sourceNote,
    },
  ];
}

function genericPage(spec: Spec): ContentPage {
  const sections: ContentSection[] = [];
  for (const input of spec.inputs) {
    const narration = clean(input.body);
    if (!narration) continue;
    sections.push({
      id: input.id,
      heading: input.label || "Input",
      narration,
      motion: "Hold on the line. No stock footage.",
      sourceNote: `Input: ${input.label}`,
    });
  }
  for (const reference of spec.references) {
    const narration = passage(reference.excerpt);
    if (!narration) continue;
    sections.push({
      id: reference.id,
      heading: reference.title || "Reference",
      narration,
      motion: "Hold on the line. No stock footage.",
      sourceNote: `Reference: ${reference.title}`,
    });
  }
  const unread = spec.references.filter((item) => bookUrl({ ...spec, references: [item] }) && !passage(item.excerpt));
  const illustrated = unread.length > 0 && sections.length === 0;
  if (sections.length === 0) {
    sections.push({
      id: "sec-gap",
      heading: "Nothing readable yet",
      narration: "The reference did not include a passage. Paste the tale this short should tell.",
      motion: "No picture until a plate is accepted.",
      sourceNote: "Gap. Not a story.",
    });
  }
  const form = illustrated ? "illustrated-story" : "explainer";
  return {
    form,
    workTitle: spec.title,
    retrieval: unread.length
      ? `${unread.map((item) => item.title || "A link").join(", ")} had no pasted passage, so it was not used as the script.`
      : "The page is built from the inputs and excerpts you filed.",
    chosenStory: firstSentence(sections[0]?.narration ?? spec.brief.goal) || spec.title,
    why: illustrated
      ? "A link without a passage cannot be the video. Review starts from that gap."
      : "These are the lines you already filed. Pictures and audio still have to be accepted.",
    sections,
    media: [
      ...unread.map((item) => ({
        id: `book-${item.id}`,
        kind: "picture" as const,
        use: "animation-reference" as const,
        title: item.title || "Page from the book",
        origin: "book" as const,
        locator: bookUrl({ ...spec, references: [item] }) || item.locator,
        license: "Not extracted.",
        note: "Paste a picture of the page, or reject this slot.",
        status: "proposed" as const,
      })),
      ...imageInputs(spec),
    ],
    voice: voicePlan(sections, spec.brief.language === "ta" ? "ta" : "en"),
    music: musicPlan("Under the voice. No lyrics."),
    openQuestions: unread.map((item) => `Paste a passage from ${item.title || "the linked book"}, or reject it as a source.`),
    reviewed: false,
  };
}

function imageInputs(spec: Spec): MediaRef[] {
  const found: MediaRef[] = [];
  const blobs = [
    ...spec.inputs.map((item) => item.body),
    ...spec.references.map((item) => `${item.excerpt} ${item.locator}`),
  ];
  for (const blob of blobs) {
    for (const match of blob.match(/https:\/\/\S+/g) ?? []) {
      const locator = match.replace(/[),.;]+$/g, "");
      if (!/\.(png|jpe?g|gif|webp)(\?|$)/i.test(locator)) continue;
      if (found.some((item) => item.locator === locator)) continue;
      found.push({
        id: `pic-input-${found.length + 1}`,
        kind: "picture",
        use: "animation-reference",
        title: "Picture from your notes",
        origin: "input",
        locator,
        license: "Filed by you. Confirm you can use it.",
        note: "Taken from an input or a reference you pasted.",
        status: "proposed",
      });
    }
  }
  return found.slice(0, 4);
}

function voicePlan(sections: ContentSection[], language: LanguageId): VoicePlan {
  const profile = voiceProfile(language);
  return {
    id: "voice",
    profileId: profile.id,
    tool: profile.name,
    language: profile.languageLabel,
    speaker: profile.speaker,
    script: sections.map((section) => section.narration).join(" "),
    note: profile.note,
    status: "proposed",
  };
}

function musicPlan(mood: string): MusicPlan {
  return {
    id: "music",
    tool: "Epidemic Sound or Artlist",
    mood,
    cue: "Under the narration, ducked. No lyrics, so the voice stays clear.",
    license: "A library that clears YouTube Content ID. Kling’s generated stereo is ambience, not the bed you monetize.",
    note: "Accept a bed, or reject music and ship the voice alone.",
    status: "proposed",
  };
}
