# Writing Sorted puzzles

A guide for writing the next batch of Sorted puzzles: what a puzzle needs, the
red herring patterns that work, the mistakes the first batch made, every theme
used so far, and fresh themes to draw on. The publishing rules (append-only,
the CI guard) are in [setup.md](setup.md#sorted-puzzles); the original design
is in [the Sorted spec](superpowers/specs/2026-12-21-sorted-design.md).

The first batch is puzzles #1–#90, played from Monday 21 December 2026 to
Saturday 20 March 2027. **Merge the next batch before 20 March 2027**, or the
game shows "Back soon".

## How a puzzle works

Each puzzle has 16 tiles that make four hidden groups of four, one group at
each heat level. Players get four lives. A guess with three of a group's four
tiles shows "One away…".

| Level | Square | What the group is like |
| --- | --- | --- |
| 1 mild | 🟨 | A plain category most players get, such as Tube stations or cheeses |
| 2 warm | 🟧 | Needs a bit of knowledge, or hides behind a herring |
| 3 hot | 🟥 | Narrower knowledge, or a category hidden by overlaps |
| 4 devious | 🟪 | Wordplay or a lateral link: `___ cake`, hidden words, homophones, rhyming slang |

Every group also has a **field**: games, tech, tv, internet, music, sport,
places, food, nature, wordplay or other. Players never see it; it only keeps
the batch balanced. `tv` covers TV and film; `other` is everything that fits
nowhere else.

Puzzles live in `site/sorted/puzzles.js`, one entry per day, groups in level
order:

```js
  // #91
  {
    groups: [
      { level: 1, field: 'places', theme: 'Tube stations', tiles: ['TEMPLE', 'OVAL', 'MONUMENT', 'BANK'] },
      { level: 2, field: 'games', theme: 'MMO slang', tiles: ['TANK', 'AGGRO', 'RAID', 'WIPE'] },
      { level: 3, field: 'sport', theme: 'Pool and snooker terms', tiles: ['BREAK', 'KISS', 'PLANT', 'RACK'] },
      { level: 4, field: 'wordplay', theme: '___ cake', tiles: ['ANGEL', 'POUND', 'CUP', 'FISH'] },
    ],
    notes: 'ANGEL is a Tube station too, and BANK a pool shot, but only ANGEL makes a fourth cake, so BANK goes to the Tube.',
  },
```

`notes` are for whoever reviews the puzzle: name each red herring and why it
can only go where it is. They ship with the site (everything is public), but
the game never shows them.

## Who it's for

The players are friends aged 30–40, living in the UK, into games (online and
board), technology, big cultural memes and a bit of sport. One is Dutch, so a
Dutch reference now and then (football, Eurovision, words English borrowed
from Dutch) is a welcome nod, as long as UK players can still get it.

- **Fair means gettable.** Anyone who knows the topic should spot a mild or
  warm group. Hot and devious groups may lean on one interest (WoW, board
  games, football) but must be solvable by elimination once the other three
  are found.
- **Their childhood is 1990s and 2000s Britain.** N64, Neopets, Britpop,
  Saturday-morning TV, Rainbow, the original Gladiators and Bebo are all fair
  game.
- **British English and UK names.** "Football" means football. Use the UK
  title of a game or product (Lylat Wars, not Star Fox 64).
- **Weight towards their interests.** Games and tech appear most, then UK TV
  and memes, then music, sport and places.

## Rules every puzzle must pass

`tests/puzzles.test.mjs` checks these on every `make test`:

| Rule | Limit |
| --- | --- |
| Groups and tiles | 4 groups of 4, levels 1–4 in order |
| Fields | From the list above; no field twice in one puzzle |
| Theme | 1–40 characters; the same theme text not again within 14 puzzles |
| Notes | Every puzzle has some |
| Tile characters | Starts with a capital or digit; then capitals (accented ones such as Ö too), digits, spaces and `' & . , ! ? : / -` (no `+`) |
| Tile length | At most 16 characters, and no word over 10 letters (words split on spaces only, so a hyphenated word counts whole) |
| Distinct | 16 different tiles per puzzle, ignoring case, spaces and punctuation |
| Tile reuse | The same tile not again within 30 puzzles |
| Field balance | No field but wordplay in more than 40% of all puzzles |

The tests can't check the craft rules, so the writer and a reviewer do:

- **Exactly one solution.** Every tile that could fit two groups must be
  forced into one. See [Checking for a second solution](#checking-for-a-second-solution).
- **At least two red herrings.** The best puzzles have five, six or seven
  candidates for one theme.
- **A difficulty curve** from mild to devious, as in the table above.
- **Correct, current facts.** Spell names as the official source does (the
  Tube map, the club, the show's credits). Avoid categories whose membership
  is disputed or has changed recently, unless the theme says which version
  (for example "Original Gladiators").
- **Nothing offensive or grim.** Check song titles and slang before using
  them. Skip anything that brings death, politics or a divisive public
  figure into a light-hearted game: the final review flagged a Tide Pod
  challenge, Shergar (kidnapped and presumably killed), Derry (its name is
  contested), Elon Musk and Harry Potter, and all five were replaced.

## Red herring patterns that work

These are the patterns behind the best puzzles in the first batch.

| Pattern | Example |
| --- | --- |
| **A fifth candidate, forced by a full group.** One theme has five candidates on the board, but another group needs one of them. | #57: BARKING is a Tube station, but "Mad" (BONKERS, LOOPY, POTTY, BARKING) needs it. |
| **Many candidates for one theme.** Several groups each lend a tile to the same obvious theme. | #62: CUT, SAVE and PRINT are keyboard shortcuts too, but the film set, goalkeeping and `___ screen` each need theirs. |
| **A chain of forced moves.** Each herring is forced by the next group, so solving one unlocks the rest. | #64: the voice assistants need CORTANA, so Halo needs WARTHOG, so African mammals need ZEBRA, so ZEBRA isn't a crossing. |
| **One word, two fields.** A word that's a real member of two unrelated categories. | #48: FEDORA (hat or Linux), PANAMA (hat or canal), GENTOO (penguin or Linux). |
| **A blank that catches other groups' words.** The devious `___ X` group could take tiles from a plain group. | #89: LAST OVER and THE LAST LEG work for "Last ___", but cricket needs OVER and LEG. |
| **A theme that echoes another group.** Two groups that sound related. | #57: Madness songs on the same board as words for "mad". |
| **A tile that sounds like another theme.** No second solution, just a false trail. | #85: FIRE STICK (an Amazon device) next to "Set alight". |

Good tiles for doubling up, used in the first batch:

- **Tech or nature:** PYTHON, RUBY, JAVA, GO, ELIXIR, DART, CANARY.
- **Gladiators:** WOLF, COBRA, ACE, PYRAMID, GAUNTLET, THE WALL.
- **Playing cards or Batman:** JOKER, PENGUIN.
- **Bridges, football clubs and car makers:** CHELSEA, VAUXHALL, ALBERT.
- **Bears or London stations:** PADDINGTON, WATERLOO.

Remember the 30-puzzle reuse rule before using one again.

## Mistakes the first batch made

The tests caught the length, reuse and balance problems; a re-solve by hand
and a final review caught the rest.

- **A second solution.**
  - #18: Bath has a racecourse and Epsom was a spa town, so the racecourses
    and spa towns could swap tiles.
  - #81: "omega male" is internet slang too, so OMEGA fitted the
    internet types as well as the Greek letters.
  - #58: Minecraft has granite and basalt blocks, so those rocks fitted both
    groups.
  - #60: CLUB could be a playing card as well as a biscuit.
  - #67: SILVER is a Sonic character as well as a fox, and Tails is a fox.
- **Themes that were too loose.**
  - "African animals" let PELICAN in, so the theme became "African mammals".
  - "Foxes" let TAILS in, so it became "Kinds of fox".
  - "Panel shows" didn't fit Taskmaster, so it became "Comedy game shows".
- **Towns that are cities.** Truro, Bangor, Wakefield, Preston, Chelmsford
  (2012) and Colchester (2022) are all cities. Check city status before a
  "towns" theme, or call the theme "Places in …".
- **Facts that were wrong or had changed.**
  - Wapping is on the Overground, not the Tube.
  - Wigan is in Greater Manchester now, not Lancashire.
  - BritBox UK closed in 2024.
  - Star Fox 64 was released in the UK as Lylat Wars.
  - Spectre is a Bond film, but its theme song is "Writing's on the Wall".
  - A satsuma is a mandarin, not an orange; a lynx isn't a big cat; a monsoon
    is a season, not a storm.
  - Use the official spelling: BJÖRK, MOUSE TRAP, DOTA 2.
  - Range Rover Evoque and Velar are sold as Range Rovers, so the theme became
    "Land Rovers".
- **Words over 10 letters:** WENSLEYDALE, WESTMINSTER and FIRESTARTER.
- **A tile reused within 30 puzzles:** GREY and RING.
- **Notes about a tile that wasn't on the board.**
- **Too many groups in one field:** TV reached 41 of 90 puzzles, so five TV
  groups were swapped for sport, nature, food and internet ones. Even so,
  five fields ended at the 36 limit. Plan the next batch so no field is in
  more than 30 of 90 puzzles, and lean on internet, sport, nature and food.
- **Near-repeats.** #42 and #90 were both "ABBA songs" (#90 is now
  Eurovision winners), and #74 had SPOOK and SPOOKS on one board. The
  tests only catch exact repeats.

### Checking for a second solution

For each puzzle, after writing it:

1. For every tile, list **every** theme on the board it could belong to, not
   just the one you meant. Think like a pedant: is a pelican an African
   animal? Is Tails a fox?
2. Count the candidates for each theme. A theme with exactly four candidates
   is fixed; remove those tiles from the other lists.
3. Repeat until every group is fixed. If two themes are left sharing tiles,
   with no group able to break the tie, there are two solutions. Swap a tile
   or tighten a theme's wording.
4. Write the reasoning in `notes`, for example "BARKING is a Tube station too
   (five on the board), but Mad needs it."

Then fact-check any group whose membership could have changed since it was
true: closed services, renamed stations, boundary changes, rebranded products,
and current squads or line-ups.

## Themes already used (#1–#90)

A theme can return after 14 puzzles, but a fresh angle on a topic is usually
better than a repeat. The number is the puzzle where it appeared.

**Games (36):** MMO slang (1), Cluedo weapons (3), Mario Kart items (5),
Pokémon (6), Board games (10), Chess terms (12), Sega and Nintendo consoles
(15), World of Warcraft classes (17), Among Us (19), Classic Monopoly tokens
(24), Pokémon games (25), Mario characters (28), The Legend of Zelda (31),
Fortnite (34), Valve games (36), Card games (38), Final Fantasy VII (41),
Pokémon types (43), Pokémon anime characters (45), Street Fighter (47), Kids'
action games (49), Arcade games (52), D&D classes (55), Minecraft blocks (58),
Playing cards (60), Halo (64), Sonic characters (67), Animal Crossing (69),
Pac-Man ghosts (71), Classic board games (73), N64 games (74), Overwatch heroes
(76), RPG armour (79), Half-Life (81), 90s PC games (83), Nintendo series (90)

**Tech (36):** Programming languages (2, 73), Keyboard keys (4), Apple apps
(7), Linux commands (9), Git commands (12), Web browsers (13), 80s home
computers (15), Fonts (17), Units of data (23), Python libraries (26), Android
versions (29), Web terms (31), NASA missions (33), Bugs (36), Types of bridge
(38), Networking (39), Microsoft products (41), HTTP status codes (44), Linux
distros (48), Inside a PC (51), Land Rovers (52), Programming keywords (54),
Google products (59), Keyboard shortcuts (62), Voice assistants (64), Car
makers (66), Units (68), macOS versions (70), App banks (75), Farm machinery
(76), Computing pioneers (78), Software release channels (81), Amazon devices
and services (85), Windows versions (87), Software licences (89)

**TV and film (35):** Original Gladiators (2), Strictly dances (4), Red Dwarf
crew (5), Only Fools and Horses characters (6), Gavin & Stacey characters (10),
Peep Show characters (12), Love Island (14), Soap pubs (16), The Traitors (19),
The Chase chasers (21), The Office (UK) characters (23), Muppets (26),
Blackadder characters (28), Doctor Who (31), Gladiators (2024) (33), Rainbow
characters (35), Stranger Things (36), Bake Off (39), Teletubbies (41), The IT
Crowd (46), Top Gear (54), Comedy game shows (56), Batman villains (60), On a
film set (62), Friends (65), Star Trek (68), Bake Off presenters (72), BBC spy
dramas (74), Peaky Blinders (76), Monty Python sketches (77), Original
Gladiators events (79), Bluey (82), Ted Lasso (84), Current affairs shows (87),
Famous bears (90)

**Internet (24):** Memes (8, 63), Social media buttons (9), Internet acronyms
(16), Gen Z slang (27), Viral videos (30), Online shops (37), Apps (43),
YouTubers (47), Dating app slang (50), Viral challenges (53), Wordle spin-offs
(56), Twitter terms (58), Cryptocurrencies (60), Old social networks (65),
Emoji (69), 2000s online games (71), Email (77), Browser terms (80), Twitch
terms (81), Online verbs (83), Video call apps (85), Streaming services (86),
Reddit (87)

**Music (36):** Beatles albums (3), Britpop bands (7), Spice Girls (8), Dance
music genres (14), Gorillaz members (17), Music genres (20), Eurovision winners
(22, 90), Oasis songs (27), Prince songs (30), Record labels (32), 90s and 00s
pop groups (35), Manchester bands (37), Ed Sheeran albums (39), Musicals (40),
ABBA songs (42), Bands with numbers (44), Sheffield bands (46), UK rappers
(47), Canadian singers (51), UK music festivals (53), One-name singers (55),
Madness songs (57), The ___ (bands) (59), Coldplay songs (61), Queen songs
(63), Motown acts (65), Amy Winehouse songs (67), Spice Girls' first names
(72), Bond themes (74), Blur songs (77), Pink Floyd albums (79), Metal bands
(83), Prodigy songs (85), Famous Brians (86), Fleetwood Mac songs (88)

**Sport (29):** Pool and snooker terms (1), Golf terms (4), Football club
nicknames (7), Darts terms (9), Snooker nicknames (11), European football clubs
(13), Racecourses (18, 38), Cricket fielding positions (19), Darts nicknames
(21), Skateboard tricks (22), Golf clubs (24), Tennis terms (27), Famous
racehorses (29), Football grounds (32), Rugby positions (35), F1 world
champions (40), Famous sporting numbers (44), England 1966 (46), Class of '92
(47), Football terms (50), Winter Olympic sports (53), Boxing punches (56),
Goalkeeping (62), London football clubs (66), Dutch footballers (68), F1
circuits (70), Golf scores (88), Cricket terms (89)

**Places (35):** Tube stations (1, 57), English rivers (6), European capitals
(10), Tube lines (14), Welsh mountains (16), Spa towns (18), London boroughs
(23), Motorway services (26), Roman names of UK cities (28), Odd English
village names (30), Channel Islands (32), Scottish islands (34), Cornish towns
(40), English counties (42), Canals (48), London markets (50), Settlements
(52), Lake District lakes (55), Welsh towns (58), Seaside towns (61), Scottish
cities (63), Thames bridges (66), National parks (69), US national parks (70),
Scottish rivers (71), Indonesian islands (73), Yorkshire towns (75), Lancashire
towns (78), Scottish lochs (80), Essex towns (82), London parks (84), Mountains
(86), Dutch cities (88), London termini (90)

**Food and drink (29):** Cheeses (3, 42), Chocolate bars (5), Spices (8),
Sausages (11), Oranges (13), Pasta (15), Biscuits (18), Mints (20), Chippy fish
(22), Cocktails (24), Bread (27), Puddings (29), Crisps (34), Fortified wines
(39), Mushrooms (40), Breakfast cereals (45), Ice lollies (49), Curries (51),
Cheeseboard (57), Chocolate biscuits (60), Cakes (63), Sugars (72), Beers (77),
Full English (78), Teatime bakes (82), Pies (84), Apples (86), Spreads (89)

**Nature (28):** Birds (2, 75), Christmas greenery (5), Storms (11), Parts of a
tree (12), Planets (15), Big cats (20), Female animals (21), Gemstones (25),
Bees (29), Snakes (33), Joints (37), Trees (45, 70), Penguins (48), Birds of
prey (49), Male animals (51), Marine mammals (55), Rocks (58), Flowers (61),
African mammals (64), Baby animals (65), Kinds of fox (67), Has horns (69),
Fingers (71), Cloud types (80), Natural disasters (83), Seabirds (88)

**Wordplay (36):** ___ cake (1), Cockney rhyming slang (3), Ways to say "me
too" (6), ___bread (8), ___ switch (9), Hidden capitals (10), Sugar ___ (16),
___ time (18), Hidden fish (19), Honey___ (25), ___ Pig (28), ___chef (31),
Think it over (34), Ocean's ___ (36), ___ hop (37), Informers (43), ___stick
(50), Drill commands (54), Mad (57), ___ egg (59), ___ screen (62), Pedestrian
crossings (64), Prince ___ (66), ___ boxing (67), Christmas (72), Potions (73),
Ghosts (74), Yorkshire ___ (75), Forgiveness (76), ___ scheme (79), Borrowed
from Dutch (80), Bingo calls (82), Facial hair (84), Set alight (85), Views
(87), Last ___ (89)

**Other (36):** Dog breeds (2), NATO alphabet (4), Fabrics (7), Fireworks (11),
Cleaning products (13), Beckhams (14), Clergy (17), Car models (20), Beano
characters (21), Finding Nemo characters (22), Farm tools (23), Shoes (24),
Shades of red (25), Lab equipment (26), Named after earls (30), Airlines (32),
Santa's reindeer (33), Parts of a door (35), Virtues (38), Shades of blue (41),
Superhero surnames (42), Sewing kit (43), UK phone numbers (44), Eye colours
(45), Supermodels (46), Hats (48), Champagne bottle sizes (49), Shakespeare
plays (52), Hairstyles (53), Months (54), Peter Pan characters (56), Bedding
(59), Parts of the eye (61), Car hire (68), British painters (78), Greek
letters (81)

To print this list again after more batches:

```sh
.bin/node -e "import('./site/sorted/puzzles.js').then(({PUZZLES,FIELDS})=>{for(const f of FIELDS){const t=[];PUZZLES.forEach((p,i)=>p.groups.forEach(g=>{if(g.field===f)t.push(g.theme+' ('+(i+1)+')')}));console.log(f+' ['+t.length+']: '+t.join('; '))}})"
```

## Fresh themes for the next batch

Not used yet. Check every fact before use; some memberships change.

- **Games:**
  - Ticket to Ride, Pandemic or Carcassonne terms.
  - Catan resources (BRICK, ORE, WOOL, GRAIN, LUMBER).
  - Cluedo rooms and Monopoly squares.
  - Counter-Strike maps (DUST, INFERNO, NUKE, MIRAGE).
  - Lemmings skills, Worms weapons and Pokémon moves.
  - Esports and speedrun slang.
  - Dark Souls bosses, GTA cities and Warhammer factions.
  - Magic: The Gathering colours and dice (D4–D20).
  - Mario Kart tracks.
- **Tech:**
  - File extensions, HTTP methods and Vim commands.
  - Logic gates (AND, OR, NOT, XOR) and sorting algorithms.
  - Keyboard layouts (QWERTY, DVORAK, AZERTY, COLEMAK).
  - Products Google killed, iPod models, Nokia phones.
  - Apple chips, tech company code names, CSS properties.
  - Engine parts (PISTON, CAMSHAFT, SUMP, GASKET).
  - Cars on sale in the UK.
- **TV and film:**
  - Blue Peter, Countdown, Fawlty Towers, Thunderbirds and Grange Hill.
  - Line of Duty, The Inbetweeners and Top Gun call signs (all cut from the
    first batch to balance fields, so ready to use).
  - Crystal Maze zones, Knightmare and Fun House.
  - Saturday-morning shows (SMTV, LIVE & KICKING, GOING LIVE).
  - Father Ted, Black Mirror episodes, Dragons' Den and The Apprentice.
  - Lord of the Rings.
  - UK theatre shows (LES MIS, BLOOD BROTHERS, MAMMA MIA, THE MOUSETRAP).
- **Internet:**
  - Rickroll and friends, famous copypasta, Twitch emotes.
  - "This is fine" and other one-image memes.
  - Discord terms, Steam sales.
  - Wikipedia terms, famous viral tweets.
- **Music:**
  - Song lyrics, Now That's What I Call Music era hits.
  - UK Eurovision entries, Mercury Prize winners.
  - Glastonbury stages (PYRAMID, OTHER, WEST HOLTS).
  - Take That and Girls Aloud members.
  - Christmas number ones.
  - Arctic Monkeys and Radiohead albums.
  - UK garage acts.
- **Sport:**
  - Premier League grounds, Grand National fences (BECHER'S BROOK, THE CHAIR,
    CANAL TURN).
  - Boxing weights (FLY, BANTAM, FEATHER, WELTER).
  - Rugby terms (RUCK, MAUL, SCRUM, LINEOUT).
  - Snooker ball values, Tour de France jerseys, cricket grounds.
- **Places:**
  - Shipping forecast areas (DOGGER, FISHER, VIKING, CROMARTY).
  - Monopoly-board London (OLD KENT ROAD, MAYFAIR).
  - Welsh hills, funny UK place names, UK airports.
  - DLR and Elizabeth line stops, castles, Peak District villages.
- **Food and drink:**
  - Greggs menu, crisp flavours, Pot Noodle flavours.
  - Quality Street (GREEN TRIANGLE, PURPLE ONE, TOFFEE PENNY) and Celebrations.
  - Nando's heat levels, Haribo sweets, gins, Indian breads.
  - Sunday roast trimmings, pub snacks.
- **Nature:**
  - Deer (ROE, RED, FALLOW, MUNTJAC, SIKA), owls, butterflies, sharks.
  - Moons of Jupiter, constellations, dinosaurs.
  - Collective nouns (PARLIAMENT, MURDER).
  - Chemical symbols.
- **Wordplay:**
  - Hidden words (hidden body parts, hidden animals, hidden NATO letters).
  - Homophones and spoonerisms.
  - Anagrams of one word, and letters that make another word.
  - Things with keys, teeth or bells.
  - `King ___`, `___ man`, `Grand ___`.
- **Dutch, for the Dutch player (and gettable by everyone):**
  - Dutch footballers who played in England (VAN PERSIE, STAM, HASSELBAINK).
  - Dutch cheeses (GOUDA, EDAM, LEERDAMMER, MAASDAM).
  - Dutch painters (REMBRANDT, VERMEER, VAN GOGH, MONDRIAN).
  - Dutch DJs (TIËSTO, ARMIN, HARDWELL, AFROJACK).
  - Dutch TV formats made famous in the UK (BIG BROTHER, DEAL OR NO DEAL, THE
    VOICE, FEAR FACTOR).
  - More words English took from Dutch (WAFFLE, SNACK, SPOOK, DECOY, EASEL,
    SKETCH, BRANDY, COLESLAW).
  - Dutch snacks (BITTERBAL, KROKET, FRIKANDEL, HAGELSLAG, POFFERTJES).
- **Other:**
  - Mr Men, Wombles, Thomas the Tank Engine engines, Wallace & Gromit films.
  - Knots, paper sizes, old money slang (QUID, BOB, TANNER).
  - Roman numerals, phobias, architectural styles, poker hands.

## Adding a batch

Puzzle *n* is played on `SORTED_LAUNCH` (2026-12-21) plus *n* − 1 days, so #91
is Sunday 21 March 2027.

1. **Draft on a branch.** Write each puzzle starting from its devious group
   or its best herring, then build the other three groups around it. Write
   the notes as you go.
2. **Append to the end of `PUZZLES`**, before the closing `];`. Never reorder,
   edit or remove a puzzle that's been played, or tomorrow's, and never change
   `SORTED_LAUNCH`. CI (`tools/answers-guard.mjs --sorted`) blocks those
   changes, including the `notes` of a played puzzle. Puzzles further in the
   future can still be edited. On the very first deploy the guard also
   refuses a `SORTED_LAUNCH` before today.
3. **Run the checks:** `make test` (the puzzle rules above), and the theme
   list command above to see field counts.
4. **Re-solve every puzzle by hand** with
   [the second-solution check](#checking-for-a-second-solution), and fact-check
   anything that might have changed.
5. **Print the review list:** `make puzzles FROM=91 TO=180`. Ideally a player
   who hasn't seen the answers solves a sample cold.
6. **Commit** as "Add Sorted puzzles #91–#180" and open a pull request.
