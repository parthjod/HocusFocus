import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create a simple 1x1 pixel green PNG file for each size
const createPlaceholderPNG = (size, filename) => {
  // This is a minimal 1x1 green PNG file
  const pngData = Buffer.from([
    0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, // PNG signature
    0x00, 0x00, 0x00, 0x0D, // IHDR chunk length (13 bytes)
    0x49, 0x48, 0x44, 0x52, // IHDR
    size >> 24, size >> 16, size >> 8, size, // Width (4 bytes, big-endian)
    size >> 24, size >> 16, size >> 8, size, // Height (4 bytes, big-endian)
    0x08, // Bit depth
    0x02, // Color type (RGB)
    0x00, 0x00, 0x00, // Compression, filter, interlace
    0x00, 0x00, 0x00, 0x0C, // IDAT chunk length (12 bytes)
    0x49, 0x44, 0x41, 0x54, // IDAT
    0x78, 0x9C, 0x62, 0x00, 0x02, 0x00, 0x00, 0x05, 0x00, 0x01, 0x0D, 0x0A, // Compressed RGB data for 1x1 green pixel
    0x00, 0x00, 0x00, 0x00, // IEND chunk length (0)
    0x49, 0x45, 0x4E, 0x44, // IEND
  ]);
  
  fs.writeFileSync(filename, pngData);
  console.log(`Created ${filename} (${size}x${size})`);
};

// Create icons directory if it doesn't exist
const iconsDir = path.join(__dirname, 'public', 'icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir);
}

// Create placeholder icons for all required sizes
createPlaceholderPNG(16, path.join(iconsDir, 'icon16.png'));
createPlaceholderPNG(48, path.join(iconsDir, 'icon48.png'));
createPlaceholderPNG(128, path.join(iconsDir, 'icon128.png'));

console.log('Icon files created successfully!');