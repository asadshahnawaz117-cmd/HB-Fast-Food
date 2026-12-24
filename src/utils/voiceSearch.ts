import type { MenuCategory, PageRoute } from '../types';

// Keep a module reference so Chromium garbage collection never cuts off active speech
let activeUtterance: SpeechSynthesisUtterance | null = null;
let voicesReady = false;

function getLoadedVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) voicesReady = true;
  return voices;
}

export function initVoiceSynthesis() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  getLoadedVoices();
  if (!voicesReady && 'addEventListener' in window.speechSynthesis) {
    window.speechSynthesis.addEventListener('voiceschanged', () => {
      getLoadedVoices();
    });
  }
}

interface MultilingualSpeech {
  urdu: string;
  hindi: string;
  roman: string;
}

function pickVoiceAndText(phrases: MultilingualSpeech): {
  voice: SpeechSynthesisVoice | null;
  text: string;
  lang: string;
} {
  const voices = getLoadedVoices();

  const urVoice = voices.find((v) => v.lang.toLowerCase().startsWith('ur'));
  if (urVoice) {
    return { voice: urVoice, text: phrases.urdu, lang: urVoice.lang };
  }

  // Hindi voices speak identical Urdu/Hindi words naturally and are widely installed on Chrome/Android/Windows
  const hiVoice = voices.find((v) => v.lang.toLowerCase().startsWith('hi'));
  if (hiVoice) {
    return { voice: hiVoice, text: phrases.hindi, lang: hiVoice.lang };
  }

  // Clean English fallback using phonetic Roman Urdu so English TTS never reads raw Urdu script silently or garbled
  const enSubcontinent = voices.find((v) => {
    const l = v.lang.toLowerCase();
    return l.startsWith('en-pk') || l.startsWith('en-in');
  });
  const anyEnglish = enSubcontinent || voices.find((v) => v.lang.toLowerCase().startsWith('en'));

  return {
    voice: anyEnglish || null,
    text: phrases.roman,
    lang: anyEnglish?.lang || 'en-IN',
  };
}

function speakSmart(phrases: MultilingualSpeech) {
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;
    synth.resume();

    if (synth.speaking || synth.pending) {
      synth.cancel();
    }

    const chosen = pickVoiceAndText(phrases);
    const utterance = new SpeechSynthesisUtterance(chosen.text);
    utterance.lang = chosen.lang;
    if (chosen.voice) utterance.voice = chosen.voice;
    utterance.rate = 0.94;
    utterance.pitch = 1.02;
    utterance.volume = 1;

    activeUtterance = utterance;
    utterance.onend = () => {
      if (activeUtterance === utterance) activeUtterance = null;
    };
    utterance.onerror = () => {
      if (activeUtterance === utterance) activeUtterance = null;
    };

    // Calling speak synchronously keeps user-gesture permission active in Chrome/Safari
    synth.speak(utterance);
  } catch {
    // Graceful silent fallback when browser speech API is unavailable
  }
}

export function speakAssistantGreeting() {
  speakSmart({
    urdu: 'ایچ بی فاسٹ فوڈ کی ویب سائٹ میں آپ کا ویلکم ہے!',
    hindi: 'एच बी फ़ास्ट फ़ूड की वेबसाइट में आपका वेलकम है!',
    roman: 'H B Fast Food ki website mein aap ka welcome hai!',
  });
}

export function speakTypedSearch(typedText: string) {
  const clean = typedText.trim();
  if (!clean) return;
  speakSmart({
    urdu: `آپ نے یہ سرچ کیا ہے: ${clean}`,
    hindi: `आपने यह सर्च किया है: ${clean}`,
    roman: `Aap ne yeh search kiya hai: ${clean}`,
  });
}

export function speakSignInInstructions() {
  speakSmart({
    urdu: 'آپ نے پہلے باکس میں اپنا نام لکھنا ہے، دوسرے باکس میں ای میل، پھر سائن ان کے بٹن پر کلک کر دو، سائن ان ہو جائے گی۔',
    hindi: 'आपने पहले बॉक्स में अपना नाम लिखना है, दूसरे बॉक्स में ईमेल, फिर साइन इन के बटन पर क्लिक कर दो, साइन इन हो जाएगी।',
    roman: 'Aap ne pehle box mein apna name likhna hai, doosre box mein email, phir sign in ke button par click kar do, sign in ho jayegi.',
  });
}

export function speakUrduHelp(urduText: string, romanFallback?: string) {
  const fallback = romanFallback ?? urduText;
  speakSmart({
    urdu: urduText,
    hindi: fallback,
    roman: fallback,
  });
}

export interface VoiceResolution {
  page?: PageRoute;
  category?: MenuCategory;
  searchQuery?: string;
  spokenFeedback: string;
}

export function resolveVoiceCommand(rawText: string): VoiceResolution {
  const t = rawText.trim().toLowerCase();

  // Direct page commands (English, Roman Urdu & Urdu script)
  if (/home|ہوم|واپس/.test(t)) {
    return { page: 'home', spokenFeedback: 'Home page khol diya hai.' };
  }
  if (/combo|کومبو|ڈیل|deal/.test(t)) {
    return { page: 'combos', spokenFeedback: 'Combos page khol diya hai.' };
  }
  if (/offer|آفر|discount|ڈسکاؤنٹ|sale/.test(t)) {
    return { page: 'offers', spokenFeedback: 'Special offers khol diye hain.' };
  }
  if (/about|ہمارے بارے|story|shop|دکان/.test(t)) {
    return { page: 'about', spokenFeedback: 'About page khol diya hai.' };
  }
  if (/blog|بلاگ|article|tip|recipe/.test(t)) {
    return { page: 'blog', spokenFeedback: 'Blog page khol diya hai.' };
  }
  if (/contact|رابطہ|phone|number|address|location|نمبر|پتہ/.test(t)) {
    return { page: 'contact', spokenFeedback: 'Contact page khol diya hai.' };
  }
  if (/login|لاگ ان|sign in|account|سائن ان/.test(t)) {
    return { page: 'login', spokenFeedback: 'Sign In page khol diya hai.' };
  }
  if (/customer|costumer|visitor|کسٹمر|وزیٹر/.test(t)) {
    return { page: 'customer', spokenFeedback: 'Customer page khol diya hai.' };
  }
  if (/order|آرڈر|checkout|buy|خرید/.test(t)) {
    return { page: 'order', spokenFeedback: 'Order page khol diya hai.' };
  }

  // Menu category commands
  if (/burger|zinger|برگر|زنگر/.test(t)) {
    return { page: 'menu', category: 'Burgers', searchQuery: '', spokenFeedback: 'Burgers dikha raha hoon.' };
  }
  if (/shawarma|shwarma|wrap|roll|شاورما|رول/.test(t)) {
    return { page: 'menu', category: 'Shawarma', searchQuery: '', spokenFeedback: 'Shawarma dikha raha hoon.' };
  }
  if (/bbq|tikka|fries|chicken|wings|تکہ|باربی کیو|فرائز|چکن/.test(t)) {
    return { page: 'menu', category: 'BBQ & Snacks', searchQuery: '', spokenFeedback: 'BBQ aur snacks dikha raha hoon.' };
  }
  if (/shake|mango|strawberry|chocolate|cola|drink|ice bar|شیک|ملک شیک|آم|چاکلیٹ|کولا/.test(t)) {
    return { page: 'menu', category: 'Ice Bar & Shakes', searchQuery: '', spokenFeedback: 'Ice Bar shakes dikha raha hoon.' };
  }
  if (/chaat|cream|fruit|چاٹ|کریم|فروٹ/.test(t)) {
    return { page: 'menu', category: 'Chaat & Desserts', searchQuery: '', spokenFeedback: 'Cream aur fruit chaat dikha raha hoon.' };
  }
  if (/menu|مینیو|food|کھانا/.test(t)) {
    return { page: 'menu', category: 'All Items', searchQuery: '', spokenFeedback: 'Menu khol diya hai.' };
  }

  // Fallback: run general menu search with whatever the user spoke
  return {
    page: 'menu',
    category: 'All Items',
    searchQuery: rawText.trim(),
    spokenFeedback: `${rawText.trim()} search kar diya hai.`,
  };
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function createSpeechRecognition(): SpeechRecognitionLike | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!Ctor) return null;
  const rec = new Ctor();
  rec.lang = 'ur-PK';
  rec.interimResults = true;
  rec.maxAlternatives = 1;
  rec.continuous = false;
  return rec;
}
