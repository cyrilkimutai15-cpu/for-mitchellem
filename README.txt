Double-click start-preview.bat, then open http://127.0.0.1:8087 if it does not open by itself.
Use this preview instead of opening index.html directly so the voice permission works.

Your current memories are already connected:
- photo 1.png
- photo 2.jpg
- photo 3.jpg
- photo 4.jpg
- photo 5.jpg
- 43045320e8304600afe5a63c17c8bea1.mov

To add or change memories later:
1. Put photos and videos in the assets folder.
2. Open script.js.
3. Add them inside mediaSources near the top, like:

const mediaSources = [
  { type: "image", src: "assets/photo-1.jpg", label: "Our first date" },
  { type: "video", src: "assets/video-1.mp4", label: "That perfect day" },
];

Short MP4 videos work best.
