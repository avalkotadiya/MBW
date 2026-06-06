# Video tooling (ffmpeg watermarking)

A standalone helper that swaps an old watermark for the MBW logo on product
videos. It is **not** part of the Next.js build and has its own dependencies.

## Setup

```powershell
cd scripts/video
npm install
```

This installs a local `ffmpeg` binary via `ffmpeg-static`.

## Usage

From `scripts/video/`, pass paths relative to this folder:

```powershell
./replace-watermark.ps1 `
  -Video "../../assets/video/shivling-panchamrit-source.mp4" `
  -Logo "../../public/logo.png" `
  -Output "../../public/videos/shivling-panchamrit.mp4"
```

The script removes the previous watermark region (`delogo`) and overlays
`logo.png` in the bottom-right corner, re-encoding with `libx264 -crf 18`.

## Notes

- Source/output `*.mp4` files are git-ignored (see root `.gitignore`). For
  production, host the final video on the Shopify CDN or Cloudinary rather than
  bundling it into the repo.
- `node_modules/` under `scripts/` is git-ignored too.
