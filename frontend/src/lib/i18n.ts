import type { Lang } from "@/types";

export const LANGUAGES: { code: Lang; label: string; native: string; speech: string }[] = [
  { code: "en", label: "English", native: "English", speech: "en-IN" },
  { code: "te", label: "Telugu", native: "తెలుగు", speech: "te-IN" },
  { code: "hi", label: "Hindi", native: "हिन्दी", speech: "hi-IN" },
];

type Entry = Record<Lang, string>;

// Interface strings only. Long marketing copy and agronomy content stay in English.
// Telugu and Hindi strings should be reviewed by a native speaker before launch.
export const DICT = {
  "app.tagline": {
    en: "Your Intelligent Farming Companion",
    te: "మీ తెలివైన వ్యవసాయ సహచరుడు",
    hi: "आपका बुद्धिमान खेती साथी",
  },
  "nav.features": { en: "Features", te: "లక్షణాలు", hi: "सुविधाएँ" },
  "nav.how": { en: "How it works", te: "ఎలా పనిచేస్తుంది", hi: "कैसे काम करता है" },
  "nav.crops": { en: "Crops", te: "పంటలు", hi: "फसलें" },
  "nav.assistant": { en: "Assistant", te: "సహాయకుడు", hi: "सहायक" },
  "nav.login": { en: "Log in", te: "లాగిన్", hi: "लॉग इन" },
  "nav.register": { en: "Create account", te: "ఖాతా సృష్టించండి", hi: "खाता बनाएँ" },
  "nav.dashboard": { en: "Dashboard", te: "డ్యాష్‌బోర్డ్", hi: "डैशबोर्ड" },
  "nav.detect": { en: "Check a leaf", te: "ఆకును పరీక్షించండి", hi: "पत्ती जाँचें" },
  "nav.history": { en: "History", te: "చరిత్ర", hi: "इतिहास" },
  "nav.profile": { en: "Profile", te: "ప్రొఫైల్", hi: "प्रोफ़ाइल" },
  "nav.logout": { en: "Log out", te: "లాగ్ అవుట్", hi: "लॉग आउट" },

  "hero.title": {
    en: "Smarter Farming Starts With Early Disease Detection",
    te: "ముందస్తు తెగులు గుర్తింపుతో తెలివైన వ్యవసాయం మొదలవుతుంది",
    hi: "समय पर रोग की पहचान से स्मार्ट खेती की शुरुआत होती है",
  },
  "hero.sub": {
    en: "Photograph a rice leaf, get the model's result with its confidence, and ask the assistant what it means in your own language.",
    te: "వరి ఆకు ఫోటో తీయండి, మోడల్ ఫలితాన్ని నమ్మకంతో పొందండి, మీ భాషలో సహాయకుడిని అడగండి.",
    hi: "धान की पत्ती की फोटो लें, मॉडल का परिणाम विश्वास स्तर के साथ पाएँ और अपनी भाषा में सहायक से पूछें।",
  },
  "hero.upload": { en: "Upload crop image", te: "పంట చిత్రాన్ని అప్‌లోడ్ చేయండి", hi: "फसल की तस्वीर अपलोड करें" },
  "hero.explore": { en: "Explore features", te: "లక్షణాలను చూడండి", hi: "सुविधाएँ देखें" },
  "lang.sample": {
    en: "Check your crop leaf today.",
    te: "ఈరోజే మీ పంట ఆకును పరీక్షించండి.",
    hi: "आज ही अपनी फसल की पत्ती की जाँच करें।",
  },

  "common.save": { en: "Save", te: "సేవ్ చేయండి", hi: "सहेजें" },
  "common.saved": { en: "Saved", te: "సేవ్ అయింది", hi: "सहेजा गया" },
  "common.cancel": { en: "Cancel", te: "రద్దు చేయండి", hi: "रद्द करें" },
  "common.loading": { en: "Loading…", te: "లోడ్ అవుతోంది…", hi: "लोड हो रहा है…" },
  "common.retry": { en: "Try again", te: "మళ్ళీ ప్రయత్నించండి", hi: "फिर कोशिश करें" },
  "common.language": { en: "Language", te: "భాష", hi: "भाषा" },
  "common.welcome": { en: "Welcome", te: "స్వాగతం", hi: "स्वागत है" },
  "common.askAssistant": { en: "Ask the assistant", te: "సహాయకుడిని అడగండి", hi: "सहायक से पूछें" },
  "common.downloadReport": { en: "Download report", te: "నివేదిక డౌన్‌లోడ్", hi: "रिपोर्ट डाउनलोड करें" },
  "common.saveDiagnosis": { en: "Save diagnosis", te: "నిర్ధారణను సేవ్ చేయండి", hi: "निदान सहेजें" },

  "detect.title": { en: "Check a rice leaf", te: "వరి ఆకును పరీక్షించండి", hi: "धान की पत्ती जाँचें" },
  "detect.drop": {
    en: "Drag a leaf photo here, or choose a file",
    te: "ఆకు ఫోటోను ఇక్కడ వదలండి, లేదా ఫైల్ ఎంచుకోండి",
    hi: "पत्ती की फोटो यहाँ छोड़ें, या फ़ाइल चुनें",
  },
  "detect.camera": { en: "Take photo", te: "ఫోటో తీయండి", hi: "फोटो लें" },
  "detect.choose": { en: "Choose file", te: "ఫైల్ ఎంచుకోండి", hi: "फ़ाइल चुनें" },
  "detect.submit": { en: "Check disease", te: "తెగులును తనిఖీ చేయండి", hi: "रोग जाँचें" },
  "detect.remove": { en: "Remove photo", te: "ఫోటో తొలగించండి", hi: "फोटो हटाएँ" },
  "detect.saveToHistory": { en: "Save to my history", te: "నా చరిత్రలో సేవ్ చేయండి", hi: "मेरे इतिहास में सहेजें" },

  "result.confidence": { en: "Model confidence", te: "మోడల్ నమ్మకం", hi: "मॉडल का विश्वास" },
  "result.low": {
    en: "The model is not sure about this photo. Take another clear photo of a single leaf in daylight, or ask an agricultural expert to confirm.",
    te: "ఈ ఫోటో గురించి మోడల్‌కు నమ్మకం లేదు. పగటి వెలుగులో ఒక ఆకు స్పష్టమైన ఫోటో మళ్ళీ తీయండి, లేదా వ్యవసాయ నిపుణుడిని సంప్రదించండి.",
    hi: "इस फोटो के बारे में मॉडल को भरोसा नहीं है। दिन की रोशनी में एक पत्ती की साफ़ फोटो फिर से लें, या कृषि विशेषज्ञ से पुष्टि करें।",
  },
  "result.notDiagnosis": {
    en: "This is a prediction from a photo, not a confirmed diagnosis.",
    te: "ఇది ఫోటో ఆధారిత అంచనా మాత్రమే, నిర్ధారిత రోగ నిర్ధారణ కాదు.",
    hi: "यह फोटो पर आधारित अनुमान है, पुष्टि किया हुआ निदान नहीं।",
  },

  "assistant.title": { en: "Farming assistant", te: "వ్యవసాయ సహాయకుడు", hi: "खेती सहायक" },
  "assistant.placeholder": { en: "Ask about your crop…", te: "మీ పంట గురించి అడగండి…", hi: "अपनी फसल के बारे में पूछें…" },
  "assistant.send": { en: "Send", te: "పంపండి", hi: "भेजें" },
  "voice.tap": { en: "Tap to speak", te: "మాట్లాడటానికి నొక్కండి", hi: "बोलने के लिए दबाएँ" },
  "voice.listening": { en: "Listening… tap to stop", te: "వింటోంది… ఆపడానికి నొక్కండి", hi: "सुन रहा है… रोकने के लिए दबाएँ" },
  "voice.thinking": { en: "Preparing the answer…", te: "సమాధానం సిద్ధం చేస్తోంది…", hi: "उत्तर तैयार हो रहा है…" },
} satisfies Record<string, Entry>;

export type TKey = keyof typeof DICT;

export function translate(key: TKey, lang: Lang): string {
  const entry: Entry = DICT[key];
  return entry[lang] || entry.en;
}
