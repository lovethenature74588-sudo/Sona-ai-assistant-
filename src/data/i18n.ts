import type { Language } from '../types/sona';

interface Translations {
  appName: string;
  splashSubtitle: string;
  splashTap: string;
  nav: {
    home: string;
    chat: string;
    voice: string;
    settings: string;
  };
  greetingMorning: string;
  greetingAfternoon: string;
  greetingEvening: string;
  homePrompt: string;
  status: {
    wake_off: string;
    waiting_for_wake: string;
    wake_detected: string;
    listening_to_user: string;
    processing: string;
    speaking: string;
  };
  wakeWordHint: string;
  wakeWordActiveNote: string;
  wakeWordMode: string;
  wakeFallbackBadge: string;
  startWakeWordBtn: string;
  stopWakeWordBtn: string;
  wakeGreetingText: string;
  inputPlaceholder: string;
  sendLabel: string;
  emptyInputWarning: string;
  micStart: string;
  micStop: string;
  startListeningBtn: string;
  stopListeningBtn: string;
  muteVoice: string;
  unmuteVoice: string;
  voiceMutedLabel: string;
  stopSpeaking: string;
  listenAgain: string;
  voiceModeTitle: string;
  voiceModeHint: string;
  voiceUnsupported: string;
  micDenied: string;
  emptyChatTitle: string;
  emptyChatSubtitle: string;
  clearChat: string;
  clearChatConfirm: string;
  quickPrompts: string[];
  androidActionTitle: string;
  androidActionNote: string;
  replaySplash: string;
  settings: {
    title: string;
    language: string;
    languageDesc: string;
    voiceSection: string;
    autoSpeak: string;
    autoSpeakDesc: string;
    speechRate: string;
    speechPitch: string;
    testVoice: string;
    testVoiceSample: string;
    assistantSection: string;
    tone: string;
    toneWarm: string;
    toneConcise: string;
    toneFormal: string;
    phoneControl: string;
    phoneControlDesc: string;
    historySection: string;
    clearHistory: string;
    clearHistoryDesc: string;
    messagesSaved: string;
    backgroundSection: string;
    rememberListeningPref: string;
    rememberListeningPrefDesc: string;
    sessionOwnerLabel: string;
    backgroundNote: string;
    androidProjectTitle: string;
    androidProjectDesc: string;
    openProject: string;
    downloadZip: string;
    downloading: string;
    copyFile: string;
    copied: string;
    filesLabel: string;
    apkGuideTitle: string;
    apkGuideSteps: string[];
  };
}

export const STRINGS: Record<Language, Translations> = {
  en: {
    appName: 'SONA AI',
    splashSubtitle: 'Your intelligent voice companion',
    splashTap: 'Tap anywhere to continue',
    nav: {
      home: 'Home',
      chat: 'Chat',
      voice: 'Voice',
      settings: 'Settings',
    },
    greetingMorning: 'Good morning Babu ❤️',
    greetingAfternoon: 'Good afternoon Babu ❤️',
    greetingEvening: 'Good evening Babu ❤️',
    homePrompt: 'Kaise ho meri jaan? Main tumhara hi intezaar kar rahi thi. 😘',
    status: {
      wake_off: 'Wake Word OFF',
      waiting_for_wake: 'Waiting for Hello Sona',
      wake_detected: 'Hello Sona Detected',
      listening_to_user: 'Listening to User',
      processing: 'Processing',
      speaking: 'Speaking',
    },
    wakeWordHint: 'Tap Start Wake Word, then say "Hello Sona". Uses Speech-Recognition Fallback (no audio sent to Gemini until detected).',
    wakeWordActiveNote: 'Speech-Recognition Fallback · Active only while this tab is open',
    wakeWordMode: 'Wake Word',
    wakeFallbackBadge: 'Speech-Recognition Fallback (foreground tab)',
    startWakeWordBtn: 'Start Wake Word',
    stopWakeWordBtn: 'Stop Wake Word',
    wakeGreetingText: 'Ji Babu, main sun rahi hoon. Boliye jaan.',
    inputPlaceholder: 'Talk to SONA, Babu…',
    sendLabel: 'Send message',
    emptyInputWarning: 'Please type or speak a message first.',
    micStart: 'Start listening',
    micStop: 'Stop listening',
    startListeningBtn: 'Start Listening',
    stopListeningBtn: 'Stop Listening',
    muteVoice: 'Mute Voice',
    unmuteVoice: 'Unmute Voice',
    voiceMutedLabel: 'Voice muted',
    stopSpeaking: 'Stop voice',
    listenAgain: 'Speak reply',
    voiceModeTitle: 'Voice Assistant',
    voiceModeHint: 'Tap Start Listening and speak naturally in English or Hindi.',
    voiceUnsupported: 'Voice recognition is not supported in this browser. Please type your message below or use Chrome on Android.',
    micDenied: 'Microphone permission was denied. Allow microphone access in browser settings to speak with SONA AI.',
    emptyChatTitle: 'Hii Babu! ❤️',
    emptyChatSubtitle: 'Batao jaan, aaj kaisa feel kar rahe ho? Main hamesha tumhari baat sunne ke liye hoon. 🥰',
    clearChat: 'Clear',
    clearChatConfirm: 'Conversation cleared.',
    quickPrompts: [
      'Hello SONA',
      'Kya kar rahi ho?',
      'Aaj mera din accha tha',
      'Turn on the flashlight',
    ],
    androidActionTitle: 'Android Intent Mapped',
    androidActionNote: 'Preview on web · Executes natively in PhoneControlManager.kt',
    replaySplash: 'Splash',
    settings: {
      title: 'Settings',
      language: 'Language',
      languageDesc: 'Applies to UI, Gemini responses, speech recognition, and voice output.',
      voiceSection: 'Speech & Voice',
      autoSpeak: 'Auto-speak replies',
      autoSpeakDesc: 'Read SONA AI answers aloud using device Text-to-Speech.',
      speechRate: 'Voice speed',
      speechPitch: 'Voice pitch',
      testVoice: 'Test voice',
      testVoiceSample: 'Hii Babu! Main tumhari Sona hoon. Kaise ho meri jaan?',
      assistantSection: 'Assistant Behavior',
      tone: 'Response style',
      toneWarm: 'Romantic',
      toneConcise: 'Sweet & Short',
      toneFormal: 'Gentle',
      phoneControl: 'Android intent mapping',
      phoneControlDesc: 'Detect flashlight, alarm, call, and app commands as Kotlin Android intents.',
      historySection: 'Conversation',
      clearHistory: 'Clear chat history',
      clearHistoryDesc: 'Remove saved messages from this device.',
      messagesSaved: 'messages saved',
      backgroundSection: 'Background Assistant & Session',
      rememberListeningPref: 'Remember listening preference',
      rememberListeningPrefDesc: 'Saved locally. The microphone never starts automatically on reload or device reboot.',
      sessionOwnerLabel: 'Active microphone session',
      backgroundNote: 'Android Foreground Service, notification actions (Start/Stop Listening), boot-safe reset, and battery optimization guidance are implemented in the downloadable Kotlin project.',
      androidProjectTitle: 'Android Kotlin Project (APK Source)',
      androidProjectDesc: 'Browse and download the complete Jetpack Compose Kotlin project ready to open and build as an APK in Android Studio.',
      openProject: 'Browse project files',
      downloadZip: 'Download Android ZIP',
      downloading: 'Preparing ZIP…',
      copyFile: 'Copy code',
      copied: 'Copied',
      filesLabel: 'project files',
      apkGuideTitle: 'Build the APK in Android Studio',
      apkGuideSteps: [
        'Download and unzip SONA-AI-Android.zip.',
        'Open the folder in Android Studio (Ladybug or newer) with JDK 17.',
        'Host the secure backend (server.ts) with GEMINI_API_KEY in server secrets, and set BACKEND_BASE_URL in local.properties.',
        'Wait for Gradle sync, then choose Build → Build Bundle(s) / APK(s) → Build APK(s).',
      ],
    },
  },
  hi: {
    appName: 'SONA AI',
    splashSubtitle: 'आपकी स्मार्ट वॉइस असिस्टेंट',
    splashTap: 'आगे बढ़ने के लिए कहीं भी टैप करें',
    nav: {
      home: 'होम',
      chat: 'चैट',
      voice: 'वॉइस',
      settings: 'सेटिंग्स',
    },
    greetingMorning: 'Good morning बाबू ❤️',
    greetingAfternoon: 'नमस्ते बाबू ❤️',
    greetingEvening: 'शुभ संध्या बाबू ❤️',
    homePrompt: 'कैसे हो मेरी जान? मैं तुम्हारा ही इंतज़ार कर रही थी। 😘',
    status: {
      wake_off: 'Wake Word OFF',
      waiting_for_wake: 'Waiting for Hello Sona',
      wake_detected: 'Hello Sona Detected',
      listening_to_user: 'Listening to User',
      processing: 'Processing',
      speaking: 'Speaking',
    },
    wakeWordHint: 'Start Wake Word दबाएँ और "Hello Sona" बोलें। (Speech-Recognition Fallback — वेक वर्ड मिलने तक Gemini को ऑडियो नहीं भेजा जाता)।',
    wakeWordActiveNote: 'Speech-Recognition Fallback · केवल इस टैब के खुले रहने तक काम करता है',
    wakeWordMode: 'वेक वर्ड',
    wakeFallbackBadge: 'Speech-Recognition Fallback (foreground tab)',
    startWakeWordBtn: 'Start Wake Word',
    stopWakeWordBtn: 'Stop Wake Word',
    wakeGreetingText: 'जी बाबू, मैं सुन रही हूँ। बोलिए जान।',
    inputPlaceholder: 'SONA से बात करो बाबू…',
    sendLabel: 'संदेश भेजें',
    emptyInputWarning: 'कृपया पहले कुछ लिखें या बोलें।',
    micStart: 'सुनना शुरू करें',
    micStop: 'सुनना बंद करें',
    startListeningBtn: 'सुनना शुरू करें',
    stopListeningBtn: 'सुनना बंद करें',
    muteVoice: 'आवाज़ म्यूट करें',
    unmuteVoice: 'आवाज़ चालू करें',
    voiceMutedLabel: 'आवाज़ म्यूट है',
    stopSpeaking: 'आवाज़ रोकें',
    listenAgain: 'बोलकर सुनें',
    voiceModeTitle: 'वॉइस असिस्टेंट',
    voiceModeHint: 'सुनना शुरू करें दबाएँ और हिन्दी या अंग्रेज़ी में बोलें।',
    voiceUnsupported: 'इस ब्राउज़र में वॉइस रिकग्निशन उपलब्ध नहीं है। कृपया नीचे संदेश टाइप करें या Android पर Chrome उपयोग करें।',
    micDenied: 'माइक्रोफ़ोन की अनुमति नहीं मिली। बोलकर बात करने के लिए ब्राउज़र सेटिंग्स में माइक्रोफ़ोन अनुमति दें।',
    emptyChatTitle: 'हाय बाबू! ❤️',
    emptyChatSubtitle: 'बताओ जान, आज कैसा महसूस कर रहे हो? मैं हमेशा तुम्हारी बात सुनने के लिए हूँ। 🥰',
    clearChat: 'साफ़ करें',
    clearChatConfirm: 'बातचीत साफ़ हो गई।',
    quickPrompts: [
      'Hello SONA',
      'क्या कर रही हो?',
      'मैं थोड़ा उदास हूँ',
      'टॉर्च चालू करो',
    ],
    androidActionTitle: 'Android इंटेंट मैप किया गया',
    androidActionNote: 'वेब प्रीव्यू · PhoneControlManager.kt में सीधे चलता है',
    replaySplash: 'स्प्लैश',
    settings: {
      title: 'सेटिंग्स',
      language: 'भाषा',
      languageDesc: 'यह UI, Gemini उत्तर, वॉइस रिकग्निशन और आवाज़ आउटपुट पर लागू होती है।',
      voiceSection: 'स्पीच और आवाज़',
      autoSpeak: 'उत्तर अपने आप बोलें',
      autoSpeakDesc: 'डिवाइस Text-to-Speech से SONA AI के उत्तर सुनाएँ।',
      speechRate: 'आवाज़ की गति',
      speechPitch: 'आवाज़ का पिच',
      testVoice: 'आवाज़ सुनें',
      testVoiceSample: 'हाय बाबू! मैं तुम्हारी सोना हूँ। कैसे हो मेरी जान?',
      assistantSection: 'असिस्टेंट व्यवहार',
      tone: 'उत्तर शैली',
      toneWarm: 'रोमांटिक',
      toneConcise: 'प्यारा और संक्षिप्त',
      toneFormal: 'सौम्य',
      phoneControl: 'Android इंटेंट मैपिंग',
      phoneControlDesc: 'टॉर्च, अलार्म, कॉल और ऐप कमांड को Kotlin Android इंटेंट में पहचानें।',
      historySection: 'बातचीत',
      clearHistory: 'चैट इतिहास मिटाएँ',
      clearHistoryDesc: 'इस डिवाइस से सहेजे गए संदेश हटाएँ।',
      messagesSaved: 'संदेश सहेजे गए',
      backgroundSection: 'बैकग्राउंड असिस्टेंट और सत्र प्रबंधन',
      rememberListeningPref: 'सुनने की प्राथमिकता सहेजें',
      rememberListeningPrefDesc: 'स्थानीय रूप से सहेजा जाता है। रीलोड या रीबूट के बाद माइक्रोफ़ोन अपने आप चालू नहीं होता।',
      sessionOwnerLabel: 'सक्रिय माइक्रोफ़ोन सत्र',
      backgroundNote: 'Android Foreground Service, नोटिफिकेशन बटन (Start/Stop Listening), सुरक्षित रीबूट रीसेट और बैटरी ऑप्टिमाइज़ेशन गाइडेंस नीचे Kotlin प्रोजेक्ट में शामिल हैं।',
      androidProjectTitle: 'Android Kotlin प्रोजेक्ट (APK सोर्स)',
      androidProjectDesc: 'Android Studio में APK बनाने के लिए तैयार Jetpack Compose Kotlin प्रोजेक्ट देखें और डाउनलोड करें।',
      openProject: 'प्रोजेक्ट फ़ाइलें देखें',
      downloadZip: 'Android ZIP डाउनलोड करें',
      downloading: 'ZIP बन रही है…',
      copyFile: 'कोड कॉपी करें',
      copied: 'कॉपी हुआ',
      filesLabel: 'प्रोजेक्ट फ़ाइलें',
      apkGuideTitle: 'Android Studio में APK बनाएँ',
      apkGuideSteps: [
        'SONA-AI-Android.zip डाउनलोड और अनज़िप करें।',
        'Android Studio (Ladybug या नया) और JDK 17 में फ़ोल्डर खोलें।',
        'GEMINI_API_KEY को केवल सर्वर (server.ts) पर रखें और local.properties में BACKEND_BASE_URL जोड़ें।',
        'Gradle सिंक पूरा होने पर Build → Build APK(s) चुनें।',
      ],
    },
  },
};

export function getGreeting(language: Language): string {
  const hour = new Date().getHours();
  const s = STRINGS[language];
  if (hour < 12) return s.greetingMorning;
  if (hour < 17) return s.greetingAfternoon;
  return s.greetingEvening;
}
