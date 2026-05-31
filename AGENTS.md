# Authors of the Air - Agent Instructions

## Project Structure
- `index.html`: The official main site (previously `.store` / `.shop`).
- `maze.html`: The 3D catalog experience (previously `.space`).
- `dream.html`: The artistic/studio experience (previously `.site`).
- `Audio/`: Directory containing all audio assets (`.mp3` files).
- `assets/`: Directory containing images, fonts, and other assets if applicable.

## Catalog Data
The catalog data (tracks) should ideally be unified. Currently, it's embedded within the HTML files.
When adding new tracks, ensure they are added consistently across `index.html`, `maze.html`, and `dream.html` where audio playback is implemented.
The tracks currently available are:
- Anxiety (`Audio/Anxiety.mp3`)
- Two Way Street (`Audio/Two Way Street.mp3`)
- Secrets (`Audio/Secrets.mp3`)
- Skye Spirit (`Audio/Skye Spirit.mp3`)
- Bop (`Audio/bop.mp3`)

## Audio Assets
Audio assets are located in the `Audio/` directory.

## Site-Wide Styles
Styles are currently embedded in the `<head>` of each HTML file (`<style>` tags).
The visual direction is cinematic, premium, dark atmospheric background, and elegant typography.

## Adding New Tracks
When future agents add new tracks:
1. Place the new audio file in the `Audio/` directory.
2. Add the `<audio>` element for the new track in `index.html`, `maze.html`, and `dream.html`.
3. Update the track list/catalog arrays or DOM elements in each file to include the new track, ensuring consistent IDs, names, and metadata (mood, tempo, energy, etc.).
