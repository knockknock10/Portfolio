# Gallery photos

Drop photos in this folder (jpg, jpeg, png, webp, avif, gif) and push. They appear in the "Moments" section
after the next build; nothing else to edit.

- Upload: on GitHub open this folder, choose Add file -> Upload files, commit to main. The site rebuilds by itself
  and the photo is live a few minutes later, laid out automatically.
- Order: newest upload first, with no renaming needed. (Same-minute uploads fall back to file-name order.)
- Captions: the file name becomes the caption (`goa-trip.jpg` -> "Goa trip"). To write your own, add
  `captions.json` here: `{ "goa-trip.jpg": "Sunrise at Palolem" }`.
- Size: resize to about 1600 px on the long edge (under 500 KB) before uploading; phone originals are slow to load.
