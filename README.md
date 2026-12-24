# All-City

Graffiti stealth game for iPhone. The game is plain HTML canvas and JavaScript in `www/`; `ios/` is a small native SwiftUI shell that bundles it, runs it offline and adds haptics.

## Run it on your iPhone (needs a Mac with Xcode)
1. Open `ios/AllCity.xcodeproj`.
2. Target AllCity > Signing & Capabilities: choose your team and change the bundle ID from `com.example.allcity` to your own.
3. Plug in the phone, select it, press Run.

To play in a browser, open `www/index.html`. Keys: arrows or WASD, Space to paint, H to hide, Esc to pause.

## Tuning (top of `www/game.js`)
- `CITIES`: districts, skies, signs, transit type and cop speed. Add a city here and give it a `LANDMARK` skyline.
- `STYLES`: base points, cans, unlock rep and paint layers for each kind of piece.
- `SPOTS`: point multiplier per surface. `PALS`: colour schemes. `NIGHT`: length of a night in seconds.
- `NEED`, `NEED_TRAIN`, `NEED_COP`: what it takes to go All City.

## Look
- `AMB`, `LAMP`, `WET`, `SKY`: darkness, street-lamp colour, road reflections and sky for each city.
- `paintLot` draws the buildings, `lights` the light map, `person` the people, `age` how paint sinks into a surface.

Font: Barlow Condensed, SIL Open Font License (`www/FONT-LICENSE.txt`).
