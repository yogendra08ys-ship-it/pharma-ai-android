# PHARMA AI Android APK project

यह React ऐप को Capacitor Android wrapper में पैक करने वाला प्रोजेक्ट है। APK GitHub Actions से बनेगी।

## Android मोबाइल से GitHub पर अपलोड
1. इस ZIP को Extract करें।
2. GitHub में नया repository बनाएं: `PHARMA-AI-Android` (Public या Private)।
3. Repository के अंदर **Add file → Upload files** चुनें।
4. Extract किए हुए `PHARMA_AI_Android_Project` फोल्डर के अंदर की सभी फाइलें/फोल्डर अपलोड करें। ध्यान रहे कि `package.json`, `src`, `.github` आदि सीधे repository के मुख्य पेज पर दिखें; पूरा parent folder एक अतिरिक्त स्तर में न रहे।
5. Commit changes करें।
6. Repository में **Actions** टैब खोलें। `Build PHARMA AI Android APK` workflow चलेगा। पहली बार जरूरत पड़े तो workflow खोलकर **Run workflow** दबाएं।
7. सफल run के बाद नीचे **Artifacts** में `PHARMA-AI-debug-APK` डाउनलोड करें। ZIP के अंदर `app-debug.apk` होगा।

## जरूरी सीमाएं
- यह APK अभी दिए गए React UI को Android ऐप में लपेटती है।
- मौजूदा कोड में फोटो पहचान Gemini का असली API नहीं है; वह demo/simulated detection है।
- Firestore/Firebase sync, वास्तविक cloud database, login, और production billing backend इस प्रोजेक्ट में configure नहीं हैं।
- डेमो डेटा को असली ग्राहक/दवा/बिलिंग रिकॉर्ड के रूप में इस्तेमाल न करें। वास्तविक फार्मेसी उपयोग से पहले backend, सुरक्षा, GST और दवा-स्टॉक नियमों का परीक्षण जरूरी है।
- यह GitHub Actions से बनने वाली unsigned debug APK है, Play Store release के लिए signed release build अलग से चाहिए।
