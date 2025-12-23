# Extension Icons

This directory should contain the following icon files:

- **icon16.png** - 16x16 pixels - Shown in browser toolbar
- **icon48.png** - 48x48 pixels - Shown in extensions management page
- **icon128.png** - 128x128 pixels - Shown in Chrome Web Store

## Icon Requirements

- **Format**: PNG
- **Background**: Transparent or solid color
- **Style**: Simple, recognizable at small sizes
- **Theme**: Related to ALTTPR/Zelda/gaming

## Icon Ideas

1. **Triforce + Controller** - Combination of Zelda triforce symbol and game controller
2. **Link Icon** - Stylized Link character sprite
3. **Master Sword** - Simple sword icon
4. **Rupee** - ALTTP rupee sprite
5. **Heart Container** - Classic Zelda heart

## Temporary Solution

For testing, you can use placeholder icons or simple geometric shapes. The extension will work without icons, but Chrome will show a default puzzle piece icon.

## Creating Icons

### Option 1: Online Tools
- Use https://favicon.io/ to create simple icons from text/emoji
- Use https://www.canva.com/ for more complex designs

### Option 2: From Existing Assets
- Check if ALTTPR has public assets (verify licensing!)
- Use sprites from the game (verify licensing!)

### Option 3: Generate Programmatically
Create simple colored squares with text:

```bash
# Using ImageMagick (if installed)
convert -size 16x16 xc:#667eea -pointsize 12 -fill white -gravity center -annotate +0+0 "Z" icon16.png
convert -size 48x48 xc:#667eea -pointsize 36 -fill white -gravity center -annotate +0+0 "Z" icon48.png
convert -size 128x128 xc:#667eea -pointsize 96 -fill white -gravity center -annotate +0+0 "Z" icon128.png
```

## Current Status

⚠️ **Icons not yet created** - This is tracked as issue **z3ro-c9o.14**

The extension will function without icons, but should have proper icons before publishing to Chrome Web Store.
