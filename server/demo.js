// Demo-mode sample explanation (no API key). Clearly labelled in the UI.
// Telugu is the first slice; the same sample is provided for all 11 languages
// so judges can preview every language before a key is added.
export const LANGUAGES = [
  { code: "te-IN", name: "Telugu", native: "తెలుగు" },
  { code: "hi-IN", name: "Hindi", native: "हिन्दी" },
  { code: "en-IN", name: "English", native: "English" },
  { code: "bn-IN", name: "Bengali", native: "বাংলা" },
  { code: "ta-IN", name: "Tamil", native: "தமிழ்" },
  { code: "kn-IN", name: "Kannada", native: "ಕನ್ನಡ" },
  { code: "ml-IN", name: "Malayalam", native: "മലയാളം" },
  { code: "mr-IN", name: "Marathi", native: "मराठी" },
  { code: "gu-IN", name: "Gujarati", native: "ગુજરાતી" },
  { code: "pa-IN", name: "Punjabi", native: "ਪੰਜਾਬੀ" },
  { code: "od-IN", name: "Odia", native: "ଓଡ଼ିଆ" },
];

export const SAMPLE_NOTICE =
  "IN THE COURT OF THE PRINCIPAL DISTRICT JUDGE, GUNTUR. O.S. No. 214 of 2025. " +
  "Notice to the respondent: The above suit is posted for hearing on 15-01-2027 at 10:30 AM. " +
  "You are directed to appear in person or through your advocate and file your written statement. " +
  "Bring your government identity proof and all documents relating to the suit property. " +
  "In default, the matter may be heard and decided in your absence.";

const S = (whatHappened, whatItMeans, nextStep, documents, spokenSummary) =>
  ({ whatHappened, whatItMeans, nextStep, documents, spokenSummary });

export const DEMO_EXPLANATIONS = {
  "en-IN": S(
    "A court in Guntur has sent you this notice in case O.S. No. 214 of 2025.",
    "The court wants you present for the next hearing. If you do not come, the case can be decided without hearing your side.",
    "Come to court on 15 January 2027 at 10:30 AM, yourself or through your advocate, and file your written statement.",
    ["Government identity proof (Aadhaar / voter ID)", "All documents about the suit property"],
    "Your next hearing is on 15 January 2027 at 10:30 in the morning. Please come to court and bring your identity card and property documents."),
  "te-IN": S(
    "గుంటూరు కోర్టు O.S. No. 214 of 2025 కేసులో మీకు ఈ నోటీసు పంపింది.",
    "తదుపరి విచారణకు మీరు హాజరు కావాలని కోర్టు కోరుతోంది. మీరు రాకపోతే, మీ వాదన వినకుండానే కేసుపై నిర్ణయం తీసుకోవచ్చు.",
    "2027 జనవరి 15న ఉదయం 10:30 గంటలకు మీరు స్వయంగా లేదా మీ న్యాయవాది ద్వారా కోర్టుకు వచ్చి, మీ లిఖిత వాదన దాఖలు చేయాలి.",
    ["ప్రభుత్వ గుర్తింపు కార్డు (ఆధార్ / ఓటరు కార్డు)", "కేసు ఆస్తికి సంబంధించిన అన్ని పత్రాలు"],
    "మీ తదుపరి విచారణ 2027 జనవరి పదిహేనున ఉదయం పదిన్నర గంటలకు జరుగుతుంది. దయచేసి కోర్టుకు వచ్చి, మీ గుర్తింపు కార్డు మరియు ఆస్తి పత్రాలు తీసుకురండి."),
  "hi-IN": S(
    "गुंटूर की अदालत ने O.S. No. 214 of 2025 मामले में आपको यह नोटिस भेजा है।",
    "अदालत चाहती है कि आप अगली सुनवाई में उपस्थित हों। यदि आप नहीं आते हैं, तो आपकी बात सुने बिना ही मामले का फैसला हो सकता है।",
    "15 जनवरी 2027 को सुबह 10:30 बजे स्वयं या अपने वकील के माध्यम से अदालत आएं और अपना लिखित बयान दाखिल करें।",
    ["सरकारी पहचान पत्र (आधार / वोटर आईडी)", "मुकदमे की संपत्ति से जुड़े सभी दस्तावेज़"],
    "आपकी अगली सुनवाई 15 जनवरी 2027 को सुबह साढ़े दस बजे है। कृपया अदालत आएं और अपना पहचान पत्र और संपत्ति के दस्तावेज़ साथ लाएं।"),
  "bn-IN": S(
    "গুন্টুর আদালত O.S. No. 214 of 2025 মামলায় আপনাকে এই নোটিশ পাঠিয়েছে।",
    "আদালত চায় আপনি পরবর্তী শুনানিতে উপস্থিত থাকুন। আপনি না এলে আপনার কথা না শুনেই মামলার রায় হতে পারে।",
    "১৫ জানুয়ারি ২০২৭ সকাল ১০:৩০-এ নিজে বা আপনার উকিলের মাধ্যমে আদালতে এসে লিখিত বক্তব্য জমা দিন।",
    ["সরকারি পরিচয়পত্র (আধার / ভোটার কার্ড)", "মামলার সম্পত্তি সংক্রান্ত সব নথি"],
    "আপনার পরবর্তী শুনানি ১৫ জানুয়ারি ২০২৭ সকাল সাড়ে দশটায়। অনুগ্রহ করে আদালতে আসুন এবং পরিচয়পত্র ও সম্পত্তির নথি সঙ্গে আনুন।"),
  "ta-IN": S(
    "குண்டூர் நீதிமன்றம் O.S. No. 214 of 2025 வழக்கில் உங்களுக்கு இந்த அறிவிப்பை அனுப்பியுள்ளது.",
    "அடுத்த விசாரணைக்கு நீங்கள் வர வேண்டும் என்று நீதிமன்றம் விரும்புகிறது. நீங்கள் வராவிட்டால், உங்கள் தரப்பைக் கேட்காமலேயே வழக்கு முடிவு செய்யப்படலாம்.",
    "15 ஜனவரி 2027 காலை 10:30 மணிக்கு நீங்களாகவோ உங்கள் வழக்கறிஞர் மூலமாகவோ நீதிமன்றத்திற்கு வந்து எழுத்துப்பூர்வ பதிலை தாக்கல் செய்யவும்.",
    ["அரசு அடையாள அட்டை (ஆதார் / வாக்காளர் அட்டை)", "வழக்கு சொத்து தொடர்பான அனைத்து ஆவணங்களும்"],
    "உங்கள் அடுத்த விசாரணை 15 ஜனவரி 2027 காலை பத்தரை மணிக்கு. தயவுசெய்து நீதிமன்றத்திற்கு வந்து அடையாள அட்டையும் சொத்து ஆவணங்களையும் கொண்டு வாருங்கள்."),
  "kn-IN": S(
    "ಗುಂಟೂರು ನ್ಯಾಯಾಲಯವು O.S. No. 214 of 2025 ಪ್ರಕರಣದಲ್ಲಿ ನಿಮಗೆ ಈ ನೋಟಿಸ್ ಕಳುಹಿಸಿದೆ.",
    "ಮುಂದಿನ ವಿಚಾರಣೆಗೆ ನೀವು ಹಾಜರಾಗಬೇಕೆಂದು ನ್ಯಾಯಾಲಯ ಬಯಸುತ್ತದೆ. ನೀವು ಬಾರದಿದ್ದರೆ, ನಿಮ್ಮ ಮಾತು ಕೇಳದೆಯೇ ಪ್ರಕರಣ ತೀರ್ಮಾನವಾಗಬಹುದು.",
    "15 ಜನವರಿ 2027 ಬೆಳಿಗ್ಗೆ 10:30ಕ್ಕೆ ನೀವೇ ಅಥವಾ ನಿಮ್ಮ ವಕೀಲರ ಮೂಲಕ ನ್ಯಾಯಾಲಯಕ್ಕೆ ಬಂದು ಲಿಖಿತ ಹೇಳಿಕೆ ಸಲ್ಲಿಸಿ.",
    ["ಸರ್ಕಾರಿ ಗುರುತಿನ ಚೀಟಿ (ಆಧಾರ್ / ಮತದಾರರ ಚೀಟಿ)", "ಪ್ರಕರಣದ ಆಸ್ತಿಗೆ ಸಂಬಂಧಿಸಿದ ಎಲ್ಲಾ ದಾಖಲೆಗಳು"],
    "ನಿಮ್ಮ ಮುಂದಿನ ವಿಚಾರಣೆ 15 ಜನವರಿ 2027 ಬೆಳಿಗ್ಗೆ ಹತ್ತೂವರೆಗೆ ಇದೆ. ದಯವಿಟ್ಟು ನ್ಯಾಯಾಲಯಕ್ಕೆ ಬಂದು ಗುರುತಿನ ಚೀಟಿ ಮತ್ತು ಆಸ್ತಿ ದಾಖಲೆಗಳನ್ನು ತನ್ನಿ."),
  "ml-IN": S(
    "ഗുണ്ടൂർ കോടതി O.S. No. 214 of 2025 കേസിൽ നിങ്ങൾക്ക് ഈ നോട്ടീസ് അയച്ചിരിക്കുന്നു.",
    "അടുത്ത വാദം കേൾക്കലിന് നിങ്ങൾ ഹാജരാകണമെന്ന് കോടതി ആഗ്രഹിക്കുന്നു. നിങ്ങൾ വന്നില്ലെങ്കിൽ നിങ്ങളുടെ ഭാഗം കേൾക്കാതെ തന്നെ കേസ് തീരുമാനിക്കാം.",
    "2027 ജനുവരി 15ന് രാവിലെ 10:30ന് സ്വയം അല്ലെങ്കിൽ നിങ്ങളുടെ അഭിഭാഷകൻ വഴി കോടതിയിൽ വന്ന് രേഖാമൂലമുള്ള മറുപടി സമർപ്പിക്കുക.",
    ["സർക്കാർ തിരിച്ചറിയൽ കാർഡ് (ആധാർ / വോട്ടർ ഐഡി)", "കേസ് വസ്തുവുമായി ബന്ധപ്പെട്ട എല്ലാ രേഖകളും"],
    "നിങ്ങളുടെ അടുത്ത വാദം കേൾക്കൽ 2027 ജനുവരി 15ന് രാവിലെ പത്തരയ്ക്കാണ്. ദയവായി കോടതിയിൽ വന്ന് തിരിച്ചറിയൽ കാർഡും വസ്തു രേഖകളും കൊണ്ടുവരിക."),
  "mr-IN": S(
    "गुंटूर न्यायालयाने O.S. No. 214 of 2025 प्रकरणात तुम्हाला ही नोटीस पाठवली आहे.",
    "पुढील सुनावणीला तुम्ही उपस्थित राहावे अशी न्यायालयाची इच्छा आहे. तुम्ही आला नाहीत तर तुमची बाजू न ऐकताच प्रकरणाचा निर्णय होऊ शकतो.",
    "15 जानेवारी 2027 रोजी सकाळी 10:30 वाजता स्वतः किंवा तुमच्या वकिलामार्फत न्यायालयात येऊन लेखी निवेदन दाखल करा.",
    ["सरकारी ओळखपत्र (आधार / मतदार ओळखपत्र)", "प्रकरणातील मालमत्तेशी संबंधित सर्व कागदपत्रे"],
    "तुमची पुढील सुनावणी 15 जानेवारी 2027 रोजी सकाळी साडेदहा वाजता आहे. कृपया न्यायालयात या आणि ओळखपत्र व मालमत्तेची कागदपत्रे सोबत आणा."),
  "gu-IN": S(
    "ગુંટુર કોર્ટે O.S. No. 214 of 2025 કેસમાં તમને આ નોટિસ મોકલી છે.",
    "કોર્ટ ઇચ્છે છે કે તમે આગામી સુનાવણીમાં હાજર રહો. જો તમે નહીં આવો તો તમારી વાત સાંભળ્યા વગર જ કેસનો નિર્ણય થઈ શકે છે.",
    "15 જાન્યુઆરી 2027ના રોજ સવારે 10:30 વાગ્યે જાતે અથવા તમારા વકીલ દ્વારા કોર્ટમાં આવીને લેખિત જવાબ દાખલ કરો.",
    ["સરકારી ઓળખપત્ર (આધાર / મતદાર કાર્ડ)", "કેસની મિલકતને લગતા તમામ દસ્તાવેજો"],
    "તમારી આગામી સુનાવણી 15 જાન્યુઆરી 2027ના રોજ સવારે સાડા દસ વાગ્યે છે. કૃપા કરીને કોર્ટમાં આવો અને ઓળખપત્ર તથા મિલકતના દસ્તાવેજો સાથે લાવો."),
  "pa-IN": S(
    "ਗੁੰਟੂਰ ਅਦਾਲਤ ਨੇ O.S. No. 214 of 2025 ਮਾਮਲੇ ਵਿੱਚ ਤੁਹਾਨੂੰ ਇਹ ਨੋਟਿਸ ਭੇਜਿਆ ਹੈ।",
    "ਅਦਾਲਤ ਚਾਹੁੰਦੀ ਹੈ ਕਿ ਤੁਸੀਂ ਅਗਲੀ ਸੁਣਵਾਈ ਵਿੱਚ ਹਾਜ਼ਰ ਹੋਵੋ। ਜੇ ਤੁਸੀਂ ਨਹੀਂ ਆਉਂਦੇ, ਤਾਂ ਤੁਹਾਡੀ ਗੱਲ ਸੁਣੇ ਬਿਨਾਂ ਹੀ ਮਾਮਲੇ ਦਾ ਫੈਸਲਾ ਹੋ ਸਕਦਾ ਹੈ।",
    "15 ਜਨਵਰੀ 2027 ਨੂੰ ਸਵੇਰੇ 10:30 ਵਜੇ ਖੁਦ ਜਾਂ ਆਪਣੇ ਵਕੀਲ ਰਾਹੀਂ ਅਦਾਲਤ ਆ ਕੇ ਲਿਖਤੀ ਬਿਆਨ ਦਾਖਲ ਕਰੋ।",
    ["ਸਰਕਾਰੀ ਪਛਾਣ ਪੱਤਰ (ਆਧਾਰ / ਵੋਟਰ ਕਾਰਡ)", "ਮਾਮਲੇ ਦੀ ਜਾਇਦਾਦ ਨਾਲ ਸਬੰਧਤ ਸਾਰੇ ਦਸਤਾਵੇਜ਼"],
    "ਤੁਹਾਡੀ ਅਗਲੀ ਸੁਣਵਾਈ 15 ਜਨਵਰੀ 2027 ਨੂੰ ਸਵੇਰੇ ਸਾਢੇ ਦਸ ਵਜੇ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਅਦਾਲਤ ਆਓ ਅਤੇ ਪਛਾਣ ਪੱਤਰ ਤੇ ਜਾਇਦਾਦ ਦੇ ਦਸਤਾਵੇਜ਼ ਨਾਲ ਲਿਆਓ।"),
  "od-IN": S(
    "ଗୁଣ୍ଟୁର ଅଦାଲତ O.S. No. 214 of 2025 ମାମଲାରେ ଆପଣଙ୍କୁ ଏହି ନୋଟିସ ପଠାଇଛନ୍ତି।",
    "ଅଦାଲତ ଚାହୁଁଛନ୍ତି ଯେ ଆପଣ ପରବର୍ତ୍ତୀ ଶୁଣାଣିରେ ଉପସ୍ଥିତ ରୁହନ୍ତୁ। ଆପଣ ନ ଆସିଲେ, ଆପଣଙ୍କ କଥା ନ ଶୁଣି ମାମଲାର ନିଷ୍ପତ୍ତି ହୋଇପାରେ।",
    "15 ଜାନୁଆରୀ 2027 ସକାଳ 10:30ରେ ନିଜେ କିମ୍ବା ଆପଣଙ୍କ ଓକିଲଙ୍କ ମାଧ୍ୟମରେ ଅଦାଲତକୁ ଆସି ଲିଖିତ ବକ୍ତବ୍ୟ ଦାଖଲ କରନ୍ତୁ।",
    ["ସରକାରୀ ପରିଚୟ ପତ୍ର (ଆଧାର / ଭୋଟର କାର୍ଡ)", "ମାମଲା ସମ୍ପତ୍ତି ସହ ଜଡ଼ିତ ସମସ୍ତ ଦସ୍ତାବିଜ"],
    "ଆପଣଙ୍କ ପରବର୍ତ୍ତୀ ଶୁଣାଣି 15 ଜାନୁଆରୀ 2027 ସକାଳ ସାଢ଼େ ଦଶଟାରେ। ଦୟାକରି ଅଦାଲତକୁ ଆସନ୍ତୁ ଏବଂ ପରିଚୟ ପତ୍ର ଓ ସମ୍ପତ୍ତି ଦସ୍ତାବିଜ ସାଙ୍ଗରେ ଆଣନ୍ତୁ।"),
};

// Pre-recorded Bulbul Telugu sample voice for demo mode (MP3, base64 so the
// repo snapshot stays text-only). Labelled as a demo sample in the UI;
// live mode speaks the user's exact explanation via Bulbul.
export const DEMO_VOICE_MP3_B64 =
  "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" +
  "5NwUAyAy2BaDI5hpaWuuD6ihdSq+oLrIUBmxi/pHzDlIYmiEFpur4hTVDT/9PbvuWZ9uYdfUNjrQ0kFAw9C7bWMzPL7OWalQSiSz" +
  "CxdaY1Magk4mE3Vvfv/zQMTAEsFCGABQUByYa2pQ0oQFAgZUilyGshoeywkLrvJ3oZAddSoMqK2Xuz6u79zqan1G+k87FQv5K1E0" +
  "q9ruEbhKVMxhJ3TkN81lRWg6EQeoNUXU9wUd0eerm+xL2GV5Ie2WSWPK//NCxNARiTIYAFBQPEN/zV6R5zhMZ6kU1sM0fDF0vPYo" +
  "xxynKIiCzu6v8srVrvxnkgSYBEEbuaaqc0XInfdejWdtf+njtszLIolYBGom/1d+zvlIHVPUFH2tFtzwnuAo0/pf1uYmZGq6//NA" +
  "xOUSCTYYAFGHJDM89e+Z1SI3biP/l9/C5b/uuH71PZd5ovS7gG7T4dUKAgInTrAxW4YwMr1D8CYUwYwx0r36qMcAlWCqTMKWfG19" +
  "eGXwjpN69JvjHWpUtStJmYy1P6vUbpMwYCP/80LE9xjy5gwAakaZL/P+sZessINVVYasxs37LG/2rrP+Cl6X9Kqv3shw1KhWHykl" +
  "lUYFeMM6AbFhMEgwk9BKWvEjSwTAQLCxEFhYChRqHirfSLEgZFiRoGRQPGlivijUGgqJDQVYz/3/80DE7xWI2hVqWEwVbNbPULM/" +
  "9QsLmfrihLFhGZaBVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV" +
  "VVVVVVVVVVVVVf/zQsTzGBM6AMhgRglVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV" +
  "VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zQMTuElBNtAR6TABVVVVVVVVVVVVVVVVVVVVVVVVVTEFN" +
  "RTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NCxKMA" +
  "AANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVBQ22BgjMgDIaaDQmMZa9Oh3JSudCWg+oO49Zy5HEHIikTYexOeAHADj0SRcOwbg0" +
  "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" +
  "TNgF//NAxOgQ8c5SNgmHSAqGQWEbvgIJCoZMjP+32mgqyBRUyEv6fULzKkxBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq" +
  "qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqr/80LE/xrR2jCiKk0tqqqqqqqqqqqqqqqqqqqqqqqqqqpMQU1FMy4xMDCq" +
  "qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqr/80DE7xSZVf1iMJJc" +
  "qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq" +
  "qqqqqqqqqqqqqqqqqqqqqv/zQsSjAAADSAAAAACqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq" +
  "qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqg==" ;
