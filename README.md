# Jason's Farmhouse Apothecary — Nature, Knowledge & Healing

A mobile-first, offline-capable web app (PWA) about herbs, home remedies and safety. It is made for iPhone Safari.
It is educational only. It is not medical advice, and it does not replace any prescribed treatment.

## Install on iPhone
1. Open the link in **Safari**.
2. Tap the **Share** button (the square with an arrow).
3. Tap **Add to Home Screen**, then **Add**.

## Privacy
There is no backend. The optional health profile, favorites, diary and settings are stored only in this browser's localStorage.
They are erased if Safari website data is cleared. No personal medical details are included in the source code.

## Credits
- Herb photos come from Wikimedia Commons. The artist and license are shown under each photo (see `js/photos.js`).
- The font is Atkinson Hyperlegible, from the Braille Institute, under the SIL Open Font License (`fonts/OFL.txt`).
- The cover, the French Bulldog guides and the farm illustrations are AI-generated artwork.
- Health information links to NCCIH, NIH ODS, PubMed, LiverTox, EMA, the FDA/DailyMed label and the University of Liverpool HIV Drug Interactions checker.

## Development
Run `python3 build-sw.py` after changing any file; this rebuilds the service worker's precache list.
Run the tests with `python3 tests/test_app.py http://127.0.0.1:8765/ webkit`. They need Playwright.
