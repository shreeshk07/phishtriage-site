# phishtriage.company

The website for PhishTriage. Plain HTML, CSS and JavaScript with no build step, no cookies, no trackers and no outside requests. Fonts (Fraunces and Instrument Sans, both SIL Open Font License) are hosted in `assets/fonts`.

© 2026 Shreesh Kallihal. All rights reserved. See `LICENSE.txt`.

## Links

- Website: https://phishtriage.company
- Chrome Web Store: https://chromewebstore.google.com/detail/phishtriage-phishing-emai/gfbklmjfepdngamcgldplokmighlcfim
- Plans and pricing: https://phishtriage.company/#plans
- Privacy policy: https://phishtriage.company/privacy.html
- Terms of use: https://phishtriage.company/terms.html
- Support: shreeshield07@gmail.com

The store link lives in one place, the `STORE_URL` setting at the top of `assets/main.js`. Every "Add to Chrome" button on the site reads it.

## Files

- `index.html` home page
- `privacy.html`, `terms.html` legal pages
- `404.html` page shown for broken links
- `assets/site.css` all styles, `assets/main.js` all behaviour, `assets/boot.js` tiny early script
- `og.jpg` the preview image for links shared on LinkedIn, WhatsApp and so on
- `netlify.toml` security headers, used only if the site is hosted on Netlify
- `CNAME` tells GitHub Pages to serve the site on phishtriage.company

## Hosting

The site is live on GitHub Pages from the `shreeshk07/phishtriage-site` repository, with HTTPS on phishtriage.company. To update it, upload the changed files to that repository.

To move it to Netlify instead:

1. Go to app.netlify.com, choose Add new site, then Deploy manually, and drop this whole folder.
2. In the new site, open Domain management, add `phishtriage.company`, and follow the steps Netlify shows.
3. At Name.com, replace the four GitHub A records with the Netlify record Netlify gives you, and point the `www` CNAME to your `.netlify.app` address.
4. Wait for Netlify to issue the HTTPS certificate, then turn off GitHub Pages in the repository settings so the two hosts don't compete.

## Hidden extras

Type the word phish anywhere on the home page. The browser console has a note for curious visitors too.
