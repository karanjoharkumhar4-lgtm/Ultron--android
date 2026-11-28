# ULTRON — Android AI Assistant

A Kotlin + Jetpack Compose Android starter application with a Node.js API backend.

## Included
- Futuristic orange/blue Android dashboard
- Gemini chat through a backend proxy
- Android speech recognition (microphone permission requested at runtime)
- Android text-to-speech fallback
- Local conversation history stored on device
- YouTube search, Google Meet opening, Calendar event composer, and phone dialer shortcuts
- Optional ElevenLabs speech endpoint
- Optional Alpha Vantage stock quote endpoint

## Requirements
- Android Studio (recent stable version)
- JDK 17
- Android SDK 35
- Node.js 20+
- Gemini API key
- Optional ElevenLabs and Alpha Vantage API keys

## 1. Run the backend
```bash
cd backend
cp .env.example .env
# Edit .env and add your API keys
npm install
npm start
```
The backend listens on port 3000. Check `http://localhost:3000/health`.

## 2. Run Android app
Open this project folder in Android Studio and sync Gradle.

The default API URL is:
- Android Emulator: `http://10.0.2.2:3000/`
- Physical Android phone: change `API_BASE_URL` in `app/build.gradle.kts` to your computer's reachable LAN address, e.g. `http://192.168.1.10:3000/`.

For a production deployment, use HTTPS and update the API base URL. Do not expose `.env` or API keys in the APK or source control.

## 3. Voice and integrations
- Tap the microphone and grant audio permission to dictate a request.
- Android's system speech recognizer handles speech-to-text.
- The app uses Android TTS as a fallback voice output.
- `/speak` is the ElevenLabs audio-generation endpoint. Wire audio playback into the Android client before using it as the primary voice.
- Commands supported by the current app:
  - `youtube lo-fi music`
  - `calendar Dentist appointment`
  - `meet` or `meet https://meet.google.com/abc-defg-hij`
  - `call +911234567890` (opens dialer; user confirms the call)
- Stock quote API: `GET /stocks/AAPL` after adding an Alpha Vantage key.

## Important production work
This is a runnable MVP foundation, not a Play Store-ready release. Before production:
- Add authentication and per-user authorization to the backend.
- Add HTTPS, rate limits, request validation, logging, and secret rotation.
- Implement Google OAuth for account-backed Calendar/Meet access if needed.
- Implement ElevenLabs audio streaming/playback in Android.
- Add a proper stock data provider and market-data licensing checks.
- Add Room database, memory controls, deletion/export, and privacy disclosure.
- Add foreground-service-based wake-word support only with explicit user consent and battery/privacy safeguards.
- Configure a real phone backend/provider if calls must be placed automatically; current implementation intentionally opens the dialer for confirmation.
- Test on physical devices and build signed release APK/AAB.

## API routes
- `GET /health`
- `POST /chat` `{ "message": "...", "history": [] }`
- `POST /speak` `{ "text": "..." }` returns audio/mpeg
- `GET /stocks/:symbol`


## Build APK using only an Android phone (GitHub Actions)

1. Create a GitHub account and a new repository named `ultron-android`.
2. In the repository, use **Add file → Upload files** and upload the extracted project contents (including the hidden `.github` folder if your file manager shows it). The workflow file must end up at `.github/workflows/android-apk.yml`.
3. Commit the upload to the `main` branch.
4. Open the repository's **Actions** tab. Select **Build ULTRON Android APK** and tap **Run workflow** if it has not started automatically.
5. Wait for the workflow to finish successfully. Open that run, scroll to **Artifacts**, and download `ULTRON-debug-apk`.
6. Extract the downloaded artifact ZIP and tap `app-debug.apk` to install it.

For a physical phone, deploy the backend separately over HTTPS and replace the default emulator URL in `app/build.gradle.kts` (`API_BASE_URL`) with your deployed backend URL, then commit again to rebuild. Never put Gemini or ElevenLabs secret keys in Android source code.

This workflow builds a debug APK only; it does not sign a Play Store release.
