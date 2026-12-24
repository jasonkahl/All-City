# All-City

Graffiti stealth game for iPhone. The game is plain HTML canvas and JavaScript in `www/`; `ios/` is a small native SwiftUI shell that bundles it, runs it offline and adds haptics.

## Run it on your iPhone (needs a Mac with Xcode)
1. Open `ios/AllCity.xcodeproj`.
2. Target AllCity > Signing & Capabilities: choose your team and change the bundle ID from `com.example.allcity` to your own.
3. Plug in the phone, select it, press Run.

To play in a browser, open `www/index.html`. Keys: arrows or WASD, Space to paint, H to hide, Esc to pause.

## Landmarks (`www/landmarks.js`)
| City | Neighborhood landmarks | On the skyline |
|---|---|---|
| New York | Yankee Stadium, The Unisphere, Washington Square Arch, Brooklyn Bridge, Staten Island Ferry | Empire State Building, Statue of Liberty |
| Los Angeles | Venice sign, Hollywood Sign, City Hall, Mariachi Plaza, Compton Courthouse | Griffith Observatory |
| Chicago | Uptown Theatre, Northwest Tower, Buckingham Fountain, Thalia Hall, Chicago Bee Building | Willis Tower, former Hancock tower, Navy Pier wheel |
| Minneapolis | Grain Belt Brewhouse, Hennepin Avenue Bridge, First Avenue, Riverside Plaza, Uptown Theater | IDS Center, Stone Arch Bridge |

They are drawn from scratch without logos. Some of these names and likenesses (for example the Hollywood Sign and Yankee Stadium) are trademarked: check them before a commercial release.

## Tuning (top of `www/game.js`)
- `CITIES`: districts, skies, signs, transit type and cop speed. Add a city here and give it a `LANDMARK` skyline.
- `STYLES`: base points, cans, unlock rep and paint layers for each kind of piece.
- `SPOTS`: point multiplier per surface. `PALS`: colour schemes. `NIGHT`: length of a night in seconds.
- `NEED`, `NEED_TRAIN`, `NEED_COP`: what it takes to go All City.

## Look
- `AMB`, `LAMP`, `WET`, `SKY`: darkness, street-lamp colour, road reflections and sky for each city.
- `paintLot` draws the buildings, `lights` the light map, `person` the people, `age` how paint sinks into a surface.

Font: Barlow Condensed, SIL Open Font License (`www/FONT-LICENSE.txt`).
