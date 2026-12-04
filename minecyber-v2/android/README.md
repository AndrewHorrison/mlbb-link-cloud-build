# MineCyber Android APK

This is a Trusted Web Activity (TWA) shell for the live MineCyber site.

- Application ID: `com.minecyber.app`
- Website: `https://minecyber-website.vercel.app/`
- The APK loads the live website; ordinary HTML/CSS/JavaScript releases do not require a new APK.
- The GitHub Actions workflow builds a signed APK and publishes the Digital Asset Links fingerprint at `/.well-known/assetlinks.json`.

The release signing identity is retained in the repository's GitHub Actions cache and is intentionally not uploaded as a public artifact. Keep that cache available for future Android package updates. If the signing cache is ever lost, a new signing identity means users may need to uninstall the previous APK before installing the replacement.

The APK uses Chrome's TWA runtime; Google Chrome or another TWA-compatible browser must be installed on the Android device.
