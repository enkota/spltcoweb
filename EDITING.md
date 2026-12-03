# Editing the website

The site is one page: edit `src/index.html`.

Save while `npm run dev` is running to rebuild and refresh the browser. `dist` is generated output; make edits in `src`.

The `<!-- COMMUNITY_LINKS -->` marker inserts the icon buttons at the top right of the hero, and `<!-- FOOTER_LINKS -->` inserts smaller copies in the footer. Edit the list in `scripts/navigation.mjs`. `<!-- ICON discord -->` inserts one of the `src/assets/community-*.svg` icons. Pixel borders are added automatically during the build, so the source HTML stays easy to read.

New HTML files in `src` are included in the build automatically.

## Hero video

The hero plays a looping clip of a live bot round, recorded in the game with the promo camera:

```
tools/sandbox.sh --map=ski_lodge --players=24 --live --skip-hide --hunt=600 --botcam
```

Put three files in `src/assets`:

- `hero.mp4`: the loop for desktop, H.264 with `-movflags +faststart` and no audio.
- `hero-1080.mp4`: a smaller copy for screens up to 1000px wide.
- `hero.jpg`: the poster, a frame from the clip. It shows while the video loads and for visitors who turn off motion.

## Website settings

Edit `src/site-config.json`:

- `steamButtonMode`: `"soon"` while the Steam page is not public, `"wishlist"` once it is, or `"buy"` after release. Soon turns every Steam button into a "Wishlist soon" label that is not a link.
- `steamUrl`: the Steam store URL for the game. Currently the placeholder Steam homepage.
- `launchYear`: the launch year mentioned in `llms.txt` before release. Currently 2027.
- `siteUrl`: the live address of the site, ending in `/`. Used for canonical links, social previews, the sitemap and `llms.txt`.

## Search, social and AI crawlers

The build adds these automatically, so there is nothing to keep in sync by hand:

- Canonical, Open Graph and X card tags on every page, taken from each page's `<title>` and `<meta name="description">`. Write those two well and the link previews follow.
- Structured data describing the game on the homepage (`scripts/seo.mjs`). The Steam store link is added there once `steamUrl` points to the real store page.
- `robots.txt` and `sitemap.xml`. New pages in `src` are added to the sitemap.
- `llms.txt`, a plain summary of the game for AI tools. Edit the text in `src/llms.txt`.

The link preview image is `dist/assets/social-preview.jpg` (1200 × 630).

`npm run dev` rebuilds and refreshes the browser when you save these settings. For production, run `npm run build`, then commit and push to `main`.

## Feature scenes

Each of the three feature sections has a full-width film behind it. Replace these files in `src/assets` with clips of the same names (8 to 15 seconds, looping, no audio):

- `feature-hide.mp4` and its poster `feature-hide.jpg`.
- `feature-hunt.mp4` and its poster `feature-hunt.jpg`.

The map editor section uses `map-editor.png`. To give it a film too, swap the `<img>` for a `<video>` like the other two and add the files to the list in `scripts/build.mjs`.
