# Writing Sorted puzzles

A guide for writing the next batch of Sorted puzzles: what a puzzle needs, the
red herring patterns that work, the mistakes the first batch made, every theme
used so far, and fresh themes to draw on. The publishing rules (append-only,
the CI guard) are in [setup.md](setup.md#sorted-puzzles); the original design
is in [the Sorted spec](superpowers/specs/2026-12-21-sorted-design.md).

The first batch is puzzles #1–#97, played from Monday 14 December 2026 to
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

Puzzles live in `site/sorted/puzzles/`, a file per month, one entry per day, groups in level
order:

```js
  // #98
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
| **A fifth candidate, forced by a full group.** One theme has five candidates on the board, but another group needs one of them. | #64: BARKING is a Tube station, but "Mad" (BONKERS, LOOPY, POTTY, BARKING) needs it. |
| **Many candidates for one theme.** Several groups each lend a tile to the same obvious theme. | #69: CUT, SAVE and PRINT are keyboard shortcuts too, but the film set, goalkeeping and `___ screen` each need theirs. |
| **A chain of forced moves.** Each herring is forced by the next group, so solving one unlocks the rest. | #71: the voice assistants need CORTANA, so Halo needs WARTHOG, so African mammals need ZEBRA, so ZEBRA isn't a crossing. |
| **One word, two fields.** A word that's a real member of two unrelated categories. | #55: FEDORA (hat or Linux), PANAMA (hat or canal), GENTOO (penguin or Linux). |
| **A blank that catches other groups' words.** The devious `___ X` group could take tiles from a plain group. | #96: LAST OVER and THE LAST LEG work for "Last ___", but cricket needs OVER and LEG. |
| **A theme that echoes another group.** Two groups that sound related. | #64: Madness songs on the same board as words for "mad". |
| **A tile that sounds like another theme.** No second solution, just a false trail. | #92: FIRE STICK (an Amazon device) next to "Set alight". |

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
  - #25: Bath has a racecourse and Epsom was a spa town, so the racecourses
    and spa towns could swap tiles.
  - #88: "omega male" is internet slang too, so OMEGA fitted the
    internet types as well as the Greek letters.
  - #65: Minecraft has granite and basalt blocks, so those rocks fitted both
    groups.
  - #67: CLUB could be a playing card as well as a biscuit.
  - #74: SILVER is a Sonic character as well as a fox, and Tails is a fox.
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
- **The same kind of devious group every day.** The first draft of #1–#7 had
  six `___ X` groups in seven puzzles, against about one in eight in the rest
  of the batch. Mix in hidden words, homophones and lateral links.
- **Too many groups in one field:** TV reached 41 puzzles, so five TV
  groups were swapped for sport, nature, food and internet ones. Even so,
  four fields ended at the limit of 38. Plan the next batch so no field is in
  more than 30 of 90 puzzles, and lean on internet, sport, nature and food.
- **Near-repeats.** #49 and #97 were both "ABBA songs" (#97 is now
  Eurovision winners), and #81 had SPOOK and SPOOKS on one board. The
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

## Themes already used (#1–#97)

A theme can return after 14 puzzles, but a fresh angle on a topic is usually
better than a repeat. The number is the puzzle where it appeared.

**Games (38):** D&D monsters (3), Lemmings skills (4), MMO slang (8), Cluedo
weapons (10), Mario Kart items (12), Pokémon (13), Board games (17), Chess
terms (19), Sega and Nintendo consoles (22), World of Warcraft classes (24),
Among Us (26), Classic Monopoly tokens (31), Pokémon games (32), Mario
characters (35), The Legend of Zelda (38), Fortnite (41), Valve games (43),
Card games (45), Final Fantasy VII (48), Pokémon types (50), Pokémon anime
characters (52), Street Fighter (54), Kids' action games (56), Arcade games
(59), D&D classes (62), Minecraft blocks (65), Playing cards (67), Halo (71),
Sonic characters (74), Animal Crossing (76), Pac-Man ghosts (78), Classic
board games (80), N64 games (81), Overwatch heroes (83), RPG armour (86),
Half-Life (88), 90s PC games (90), Nintendo series (97)

**Tech (38):** iPod models (1), UK mobile networks, past and present (7),
Programming languages (9, 80), Keyboard keys (11), Apple apps (14), Linux
commands (16), Git commands (19), Web browsers (20), 80s home computers (22),
Fonts (24), Units of data (30), Python libraries (33), Android versions (36),
Web terms (38), NASA missions (40), Bugs (43), Types of bridge (45),
Networking (46), Microsoft products (48), HTTP status codes (51), Linux
distros (55), Inside a PC (58), Land Rovers (59), Programming keywords (61),
Google products (66), Keyboard shortcuts (69), Voice assistants (71), Car
makers (73), Units (75), macOS versions (77), App banks (82), Farm machinery
(83), Computing pioneers (85), Software release channels (88), Amazon devices
and services (92), Windows versions (94), Software licences (96)

**TV and film (37):** Thomas the Tank Engine's friends (2), Crystal Maze zones
(6), Original Gladiators (9), Strictly dances (11), Red Dwarf crew (12), Only
Fools and Horses characters (13), Gavin & Stacey characters (17), Peep Show
characters (19), Love Island (21), Soap pubs (23), The Traitors (26), The
Chase chasers (28), The Office (UK) characters (30), Muppets (33), Blackadder
characters (35), Doctor Who (38), Gladiators (2024) (40), Rainbow characters
(42), Stranger Things (43), Bake Off (46), Teletubbies (48), The IT Crowd
(53), Top Gear (61), Comedy game shows (63), Batman villains (67), On a film
set (69), Friends (72), Star Trek (75), Bake Off presenters (79), BBC spy
dramas (81), Peaky Blinders (83), Monty Python sketches (84), Original
Gladiators events (86), Bluey (89), Ted Lasso (91), Current affairs shows
(94), Famous bears (97)

**Internet (26):** On a web forum (3), Discord terms (5), Memes (15, 70),
Social media buttons (16), Internet acronyms (23), Gen Z slang (34), Viral
videos (37), Online shops (44), Apps (50), YouTubers (54), Dating app slang
(57), Viral challenges (60), Wordle spin-offs (63), Twitter terms (65),
Cryptocurrencies (67), Old social networks (72), Emoji (76), 2000s online
games (78), Email (84), Browser terms (87), Twitch terms (88), Online verbs
(90), Video call apps (92), Streaming services (93), Reddit (94)

**Music (38):** Musical instruments (4), Famous Franks (6), Beatles albums
(10), Britpop bands (14), Spice Girls (15), Dance music genres (21), Gorillaz
members (24), Music genres (27), Eurovision winners (29, 97), Oasis songs
(34), Prince songs (37), Record labels (39), 90s and 00s pop groups (42),
Manchester bands (44), Ed Sheeran albums (46), Musicals (47), ABBA songs (49),
Bands with numbers (51), Sheffield bands (53), UK rappers (54), Canadian
singers (58), UK music festivals (60), One-name singers (62), Madness songs
(64), The ___ (bands) (66), Coldplay songs (68), Queen songs (70), Motown acts
(72), Amy Winehouse songs (74), Spice Girls' first names (79), Bond themes
(81), Blur songs (84), Pink Floyd albums (86), Metal bands (90), Prodigy songs
(92), Famous Brians (93), Fleetwood Mac songs (95)

**Sport (31):** Boxing weights (1), Basketball terms (4), Pool and snooker
terms (8), Golf terms (11), Football club nicknames (14), Darts terms (16),
Snooker nicknames (18), European football clubs (20), Racecourses (25, 45),
Cricket fielding positions (26), Darts nicknames (28), Skateboard tricks (29),
Golf clubs (31), Tennis terms (34), Famous racehorses (36), Football grounds
(39), Rugby positions (42), F1 world champions (47), Famous sporting numbers
(51), England 1966 (53), Class of '92 (54), Football terms (57), Winter
Olympic sports (60), Boxing punches (63), Goalkeeping (69), London football
clubs (73), Dutch footballers (75), F1 circuits (77), Golf scores (95),
Cricket terms (96)

**Places (36):** Shipping forecast areas (2), Tube stations (8, 64), English
rivers (13), European capitals (17), Tube lines (21), Welsh mountains (23),
Spa towns (25), London boroughs (30), Motorway services (33), Roman names of
UK cities (35), Odd English village names (37), Channel Islands (39), Scottish
islands (41), Cornish towns (47), English counties (49), Canals (55), London
markets (57), Settlements (59), Lake District lakes (62), Welsh towns (65),
Seaside towns (68), Scottish cities (70), Thames bridges (73), National parks
(76), US national parks (77), Scottish rivers (78), Indonesian islands (80),
Yorkshire towns (82), Lancashire towns (85), Scottish lochs (87), Essex towns
(89), London parks (91), Mountains (93), Dutch cities (95), London termini
(97)

**Food and drink (32):** Sunday roast trimmings (1), Beans (6), Dairy (7),
Cheeses (10, 49), Chocolate bars (12), Spices (15), Sausages (18), Oranges
(20), Pasta (22), Biscuits (25), Mints (27), Chippy fish (29), Cocktails (31),
Bread (34), Puddings (36), Crisps (41), Fortified wines (46), Mushrooms (47),
Breakfast cereals (52), Ice lollies (56), Curries (58), Cheeseboard (64),
Chocolate biscuits (67), Cakes (70), Sugars (79), Beers (84), Full English
(85), Teatime bakes (89), Pies (91), Apples (93), Spreads (96)

**Nature (31):** Sharks (2), Deer (5), Teeth (7), Birds (9, 82), Christmas
greenery (12), Storms (18), Parts of a tree (19), Planets (22), Big cats (27),
Female animals (28), Gemstones (32), Bees (36), Snakes (40), Joints (44),
Trees (52, 77), Penguins (55), Birds of prey (56), Male animals (58), Marine
mammals (62), Rocks (65), Flowers (68), African mammals (71), Baby animals
(72), Kinds of fox (74), Has horns (76), Fingers (78), Cloud types (87),
Natural disasters (90), Seabirds (95)

**Wordplay (43):** Tiny (1), King ___ (2), Things with a needle (3), Grand ___
(4), Little ___ (5), Sound like body parts (6), Hidden numbers (7), ___ cake
(8), Cockney rhyming slang (10), Ways to say "me too" (13), ___bread (15), ___
switch (16), Hidden capitals (17), Sugar ___ (23), ___ time (25), Hidden fish
(26), Honey___ (32), ___ Pig (35), ___chef (38), Think it over (41), Ocean's
___ (43), ___ hop (44), Informers (50), ___stick (57), Drill commands (61),
Mad (64), ___ egg (66), ___ screen (69), Pedestrian crossings (71), Prince ___
(73), ___ boxing (74), Christmas (79), Potions (80), Ghosts (81), Yorkshire
___ (82), Forgiveness (83), ___ scheme (86), Borrowed from Dutch (87), Bingo
calls (89), Facial hair (91), Set alight (92), Views (94), Last ___ (96)

**Other (38):** Mr Men (3), Hospitality jobs (5), Dog breeds (9), NATO
alphabet (11), Fabrics (14), Fireworks (18), Cleaning products (20), Beckhams
(21), Clergy (24), Car models (27), Beano characters (28), Finding Nemo
characters (29), Farm tools (30), Shoes (31), Shades of red (32), Lab
equipment (33), Named after earls (37), Airlines (39), Santa's reindeer (40),
Parts of a door (42), Virtues (45), Shades of blue (48), Superhero surnames
(49), Sewing kit (50), UK phone numbers (51), Eye colours (52), Supermodels
(53), Hats (55), Champagne bottle sizes (56), Shakespeare plays (59),
Hairstyles (60), Months (61), Peter Pan characters (63), Bedding (66), Parts
of the eye (68), Car hire (75), British painters (85), Greek letters (88)

To print this list again after more batches:

```sh
.bin/node -e "import('./tools/puzzles/lists.mjs').then(async({sortedPuzzles,FIELDS})=>{const PUZZLES=await sortedPuzzles();for(const f of FIELDS){const t=[];PUZZLES.forEach((p,i)=>p.groups.forEach(g=>{if(g.field===f)t.push(g.theme+' ('+(i+1)+')')}));console.log(f+' ['+t.length+']: '+t.join('; '))}})"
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

Puzzle *n* is played on `SORTED_LAUNCH` (2026-12-14) plus *n* − 1 days, so #98
is Sunday 21 March 2027.

1. **Draft on a branch.** Write each puzzle starting from its devious group
   or its best herring, then build the other three groups around it. Write
   the notes as you go.
2. **Append to the month's file** in `site/sorted/puzzles/`, before the closing
   `];`, starting a new file for each new month, and move `SORTED_LAST` in
   `site/sorted/schedule.js` to the last day. Never reorder,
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
5. **Print the review list:** `make puzzles FROM=98 TO=187`. Ideally a player
   who hasn't seen the answers solves a sample cold.
6. **Commit** as "Add Sorted puzzles #98–#187" and open a pull request.
