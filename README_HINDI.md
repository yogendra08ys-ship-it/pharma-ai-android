# PHARMA AI — Android APK project

यह ZIP आपके दिए हुए React JSX ऐप को Vite + Capacitor प्रोजेक्ट में रखती है। Android APK GitHub Actions के cloud computer पर बनेगा; आपके फोन में Android Studio की जरूरत नहीं है।

## फोन से APK बनाने के चरण

1. ZIP को extract करें।
2. GitHub पर नया **Public या Private repository** बनाएं।
3. Extract किए हुए folder के अंदर की सभी files/folders repository के root में upload करें। `src` और `.github` folders भी जरूर upload हों।
4. GitHub repository में **Actions** tab खोलें।
5. अगर पहली बार Actions बंद हों, तो **I understand my workflows, go ahead and enable them** दबाएं।
6. `Build PHARMA AI APK` workflow चुनें और **Run workflow** दबाएं (या `main` पर files upload करने से build अपने-आप शुरू होगा)।
7. Build पूरा होने पर workflow run खोलें।
8. नीचे **Artifacts** में `pharma-ai-debug-apk` डाउनलोड करें।
9. ZIP खोलकर `app-debug.apk` पर टैप करें। Android पूछे तो browser/files app के लिए “Install unknown apps” अनुमति दें।

## जरूरी बातें

- यह **debug APK** है, शुरुआती फोन परीक्षण के लिए। Play Store/release signing अभी सेट नहीं है।
- अभी ऐप का UI और demo flows package किए गए हैं। Photo-to-Bill में असली Gemini Vision API नहीं जुड़ी है; source code में sample detections/simulation है।
- Firebase Auth/Firestore/Cloud Functions भी इस package में configured नहीं हैं। इसीलिए इसे अभी production pharmacy billing/data storage के लिए इस्तेमाल न करें।
- ऐप में demo store/customer/medicine data है। असली ग्राहक या मरीज का डेटा इसमें न डालें।
- API key या password को source code या GitHub repository में न डालें।
- Build पहली बार fail हो तो GitHub Actions में लाल error वाली आखिरी lines का screenshot भेजें।

## Project structure

- `src/App.jsx` — आपका मूल React ऐप
- `src/main.jsx` — React entry point
- `src/index.css`, `tailwind.config.js`, `postcss.config.js` — styling
- `vite.config.js`, `package.json` — web build setup
- `capacitor.config.json` — Android wrapper settings
- `.github/workflows/build-android.yml` — cloud APK build workflow
