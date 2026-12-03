# Flipbook

1. Put your photos in `src/photos/` (jpg, png, webp, gif, avif). They go in filename order, so name them `01.jpg`, `02.jpg`...
2. Photos fill both sides of each spread.
3. To put text on a right page, add the photo's filename to `src/captions.json`:
   `{ "03.jpg": "Summer, 2024" }` -> that photo goes left, text goes right.
4. `npm install`, then `npm run dev` to preview or `npm run build` to produce `dist/`.
