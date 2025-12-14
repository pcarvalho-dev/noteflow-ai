# Application Icons

This directory should contain the application icons for different platforms.

## Required Icons

### For Linux (.deb and AppImage)
- **icon.png** - A 512x512 PNG icon (or higher resolution, square)
  - Can be 1024x1024 for better quality
  - Must be square (same width and height)
  - Transparent background recommended

### For Windows (.exe installer)
- **icon.ico** - Multi-resolution ICO file
  - Should contain: 16x16, 32x32, 48x48, 64x64, 128x128, 256x256
  - Use tools like ImageMagick or online converters

## Creating Icons

### From SVG or High-Res PNG

If you have an SVG or high-resolution PNG logo:

**For Linux (PNG):**
```bash
# Using ImageMagick
convert logo.svg -resize 512x512 icon.png

# Or if you have a PNG
convert logo.png -resize 512x512 icon.png
```

**For Windows (ICO):**
```bash
# Using ImageMagick
convert icon.png -define icon:auto-resize=256,128,64,48,32,16 icon.ico
```

### Online Tools

If you don't have command-line tools:

1. **PNG to ICO**: Use https://convertio.co/png-ico/
2. **Resize PNG**: Use https://www.iloveimg.com/resize-image

## Design Guidelines

- **Simple and Recognizable**: Icon should be clear at small sizes (16x16)
- **High Contrast**: Works well on both dark and light backgrounds
- **Professional**: Represents a note-taking/productivity app
- **Consistent**: Use the same design across all platforms

## NoteFlow AI Icon Suggestions

For a note-taking app with AI:
- A notepad/document with sparkles/stars (AI element)
- A brain icon with document lines
- A flowing ribbon/wave (representing flow) with text/notes
- Gradient colors: Purple/Blue (#667eea to #764ba2)

## Placeholder

Until you create custom icons, you can use a simple colored square or download free icons from:
- https://www.flaticon.com/
- https://icons8.com/
- https://www.iconfinder.com/

**Note:** Make sure any downloaded icons have appropriate licenses for commercial use.
