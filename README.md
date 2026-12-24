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

### The other 31 metro areas (`www/metros.js`)
| Metro area | Landmarks (neighborhood) |
|---|---|
| Philadelphia | City Hall (Center City), Independence Hall (Old City), Museum of Art (Fairmount), Italian Market (South Philly), Metropolitan Opera House (North Philly) |
| Washington, D.C. | U.S. Capitol (Capitol Hill), Lincoln Theatre (U Street), Washington Monument (National Mall), Friendship Archway (Chinatown), The Big Chair (Anacostia) |
| Boston | Trinity Church (Back Bay), Fenway Park (Fenway), Custom House Tower (Downtown), Old North Church (North End), Zakim Bridge (Charlestown) |
| Baltimore | Seven Foot Knoll Light (Inner Harbor), Washington Monument (Mount Vernon), Bromo Seltzer Tower (Downtown), Broadway Market (Fells Point), Parkway Theatre (Station North) |
| Pittsburgh | Roberto Clemente Bridge (Downtown), Duquesne Incline (Mount Washington), Cathedral of Learning (Oakland), St. Stanislaus Kostka (Strip District), Mexican War Streets rowhouses (Mexican War Streets) |
| Detroit | Fox Theatre (Downtown), Michigan Central Station (Corktown), Fisher Building (New Center), Eastern Market (Eastern Market), Ambassador Bridge (Southwest) |
| St. Louis | Gateway Arch (Downtown), Eads Bridge (Laclede's Landing), Soulard Farmers Market (Soulard), Fabulous Fox Theatre (Grand Center), The Jewel Box (Forest Park) |
| Cincinnati | Findlay Market (Over-the-Rhine), Union Terminal (West End), Carew Tower (Downtown), Roebling Suspension Bridge (The Banks), Holy Cross–Immaculata Church (Mount Adams) |
| Atlanta | Fox Theatre (Midtown), Ponce City Market (Old Fourth Ward), Krog Street Tunnel (Cabbagetown), Georgia State Capitol (Downtown), Variety Playhouse (Little Five Points) |
| Miami | Colony Hotel (South Beach), Freedom Tower (Downtown), Wynwood Walls (Wynwood), Tower Theater (Little Havana), Lyric Theater (Overtown) |
| Tampa Bay | El Centro Español (Ybor City), Tampa Theatre (Downtown), Plant Hall minarets (North Hyde Park), Sunshine Skyway Bridge (St. Petersburg), Pier 60 (Clearwater) |
| Orlando | Lake Eola Fountain (Downtown), Old Orlando Railroad Depot (Church Street), Wells'Built Hotel (Parramore), Orlando observation wheel (International Drive), Knowles Memorial Chapel (Winter Park) |
| Charlotte | Carolina Theatre (Uptown), Johnston Mill (NoDa), Atherton Mill (South End), Biddle Hall (West End), Visulite Theatre (Elizabeth) |
| Dallas–Fort Worth | Reunion Tower (Downtown), Knights of Pythias Temple (Deep Ellum), Hall of State (Fair Park), Texas Theatre (Oak Cliff), Margaret Hunt Hill Bridge (Trinity Groves) |
| Houston | Niels Esperson Building (Downtown), Eldorado Ballroom (Third Ward), Heights Theater (The Heights), The Astrodome (South Main), Rocket Park (Clear Lake) |
| San Antonio | The Alamo (Downtown), Tower of the Americas (Hemisfair), Mission San José (Mission District), Guadalupe Theater (West Side), Pearl brewhouse (Pearl) |
| Austin | Paramount Theatre (Downtown), Texas State Capitol (Capitol), Congress Avenue Bridge (South Congress), Zilker moonlight tower (Zilker), Victory Grill (East Austin) |
| Phoenix | Orpheum Theatre (Downtown), Hotel Westward Ho (Roosevelt Row), Arizona Capitol (Capitol Mall), Hole-in-the-Rock (Papago Park), Hayden Flour Mill (Tempe) |
| Denver | Union Station (LoDo), Daniels & Fisher Tower (Downtown), Colorado State Capitol (Capitol Hill), Rossonian Hotel (Five Points), Red Rocks (Morrison) |
| Las Vegas | Welcome to Fabulous Las Vegas sign (The Strip), Fremont Street canopy (Fremont Street), Las Vegas observation wheel (Paradise), Huntridge Theater (Huntridge), Hoover Dam (Boulder City) |
| Inland Empire | Mission Inn (Riverside), Santa Fe Depot (San Bernardino), Smiley Library (Redlands), Cucamonga Service Station (Rancho Cucamonga), Center Stage Theater (Fontana) |
| San Francisco | Golden Gate Bridge (The Presidio), Coit Tower (North Beach), Ferry Building (Embarcadero), Mission Dolores (Mission District), Castro Theatre (The Castro) |
| San Diego | Gaslamp Quarter sign (Gaslamp Quarter), Chicano Park (Barrio Logan), California Tower (Balboa Park), North Park Theatre (North Park), Old Point Loma Lighthouse (Point Loma) |
| Sacramento | California State Capitol (Downtown), Tower Bridge (Old Sacramento), Sutter's Fort (Midtown), Tower Theatre (Land Park), Guild Theater (Oak Park) |
| Portland | Union Station (Old Town), St. Johns Bridge (St. Johns), Portland theater sign (Downtown), Hawthorne Bridge (Central Eastside), Bagdad Theater (Hawthorne) |
| Seattle | Space Needle (Lower Queen Anne), Pike Place Market (Pike Place), Smith Tower (Pioneer Square), Egyptian Theatre (Capitol Hill), Gas Works Park (Wallingford) |
| Kansas City | Power & Light Building (Downtown), City Market (River Market), Union Station (Crown Center), Gem Theater (18th & Vine), Giralda Tower (Country Club Plaza) |
| Columbus | LeVeque Tower (Downtown), Ohio Statehouse (Capitol Square), Short North Arches (Short North), St. Mary Church (German Village), Lincoln Theatre (King-Lincoln) |
| Cleveland | Terminal Tower (Public Square), Playhouse Square chandelier (Playhouse Square), West Side Market (Ohio City), Detroit–Superior Bridge (The Flats), Capitol Theatre (Detroit–Shoreway) |
| Indianapolis | Indiana Statehouse (Downtown), Union Station (Wholesale District), Walker Theatre (Indiana Avenue), Fountain Square Theatre (Fountain Square), Speedway pagoda (Speedway) |
| Nashville | Ryman Auditorium (Lower Broadway), Union Station (The Gulch), The Parthenon (Centennial Park), Tennessee State Capitol (Capitol Hill), Marathon Motor Works (Marathon Village) |

These are built from shared parts (theater, tower, capitol, bridge and so on), so treat them as likenesses, not scale models. To add a metro area, add a line to `list`: name, region, mood, wall colors, transit, then five `[neighborhood, landmark]` pairs. Put it at the end of `list`. Never change the `seed` or order of existing cities: saved pieces depend on their streets.

They are drawn from scratch without logos. Some of these names and likenesses (for example the Hollywood Sign, Yankee Stadium, Fenway Park, the Space Needle and the Speedway pagoda) are trademarked: check them before a commercial release.

Winning a city takes 4 spots in each of its 5 neighborhoods, plus 3 train cars and 2 cop cars. Winning every city in a region wins the region; all 35 is All Country.

## Tuning (top of `www/game.js`)
- `CITIES`: districts, skies, signs, transit type and cop speed. The other 31 metro areas are in `www/metros.js`.
- `STYLES`: base points, cans, unlock rep and paint layers for each kind of piece.
- `SPOTS`: point multiplier per surface. `PALS`: colour schemes. `NIGHT`: length of a night in seconds.
- `NEED`, `NEED_TRAIN`, `NEED_COP`: what it takes to go All City.

## Lettering (`www/game.js`)
- `HAND` is the tag handstyle; `BARS` is the thick-and-thin alphabet behind throw-ups (inflated), pieces (bars and arrows) and wildstyle (angular, interlocked). Points are `x,y,width`; a trailing `c` curves through the point.
- `FILLS` holds the fill-in patterns. `renderArt` draws backdrop, second outline, 3D, outline, fill and shine. Each spot gets its own mix, and saved pieces redraw in the new style.

## Soundtrack (`www/music.js`)
Nine original hip hop instrumentals, generated live from note patterns. There are no samples or recordings, so nothing to license. `TRACKS` holds the beats and `HOME` says which ones each region starts with. Each city plays them in its own key, and a tense layer comes in when cops give chase.

## People (`www/people.js`)
`LOOKS` lists what the neighbors wear; the first five are the ones who tend to notice you. `UNI` and `CITY` set police uniforms by city, and cold cities add patrol jackets and knit caps. Clothes, faces and gear are small SVG paths that face right. Looks are picked when a night starts and last until it ends.

## Look
- `AMB`, `LAMP`, `WET`, `SKY`: darkness, street-lamp colour, road reflections and sky for each city.
- `paintLot` draws the buildings, `lights` the light map, `person` the people, `age` how paint sinks into a surface.

Font: Barlow Condensed, SIL Open Font License (`www/FONT-LICENSE.txt`).
