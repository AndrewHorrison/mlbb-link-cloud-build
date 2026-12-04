# MineCyber Android APK

This is a Trusted Web Activity (TWA) shell for the live MineCyber site.

- Application ID: `com.minecyber.app`
- Website: `https://minecyber-website.vercel.app/`
- The APK loads the live website; ordinary HTML/CSS/JavaScript releases do not require a new APK.
- The GitHub Actions workflow builds a signed APK and publishes the Digital Asset Links fingerprint at `/.well-known/assetlinks.json`.

Keep the generated `release.jks` signing file and its password backup secure. The same signing key is required for future APK upgrades. The APK uses Chrome's TWA runtime; Google Chrome or another TWA-compatible browser must be installed on the Android device.
