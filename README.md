# starhour.theivies.in

The website for Starhour. Plain files, no build step, nothing from anywhere else, no cookies.

- `index.html`, `style.css`: the home page. Each section is one piece of metal with a phone lying on it; the big dial and the dial on the phone share their middle.
- `dial.js`, `site.js`: the live dial at the top sets itself to the visitor's own clock, and a birthday can be added up on the page. Nothing typed there is sent or kept. With Reduce Motion on, or without scripts, the page shows a still dial and the same words.
- `support/`, `privacy/`, `404.html`: help, the privacy policy and the wrong-link page.
- `plates/`, `screens/`, `art/`, `fonts/`, the icons: made by `Tools/make_website_pictures.sh` in the app's project. `share.jpg` is the picture shown when someone shares the link.

## When the app is live

1. In `index.html`, add the `apple-itunes-app` line that waits in the comment near the top, with the app's number.
2. Turn both "Coming soon to the App Store" buttons into links: `<a class="get" href="https://apps.apple.com/app/idTHE-APP-NUMBER">Get it on the App Store</a>`.
3. Check the price in "Pay once, go deeper" against the App Store.

Anek Latin by Ek Type is shared under the SIL Open Font License 1.1 (`fonts/OFL.txt`).
