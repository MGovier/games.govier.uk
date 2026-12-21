// Sorted's schedule: puzzle n is PUZZLES[n - 1], counted from SORTED_LAUNCH.
//
// After launch this list is append-only. Never remove, reorder or change a
// puzzle that has been played; CI checks this (tools/answers-guard.mjs).
// Every puzzle is written by hand: see "Content rules" in
// docs/superpowers/specs/2026-12-21-sorted-design.md. `notes` names the red
// herrings and why each can only go where it is; the game doesn't show it.
//
// It imports nothing, so CI can load an old copy of it on its own.

// Puzzle #1. Set in the change that first goes live; never change it.
export const SORTED_LAUNCH = '2026-12-21';

export const FIELDS = ['games', 'tech', 'tv', 'internet', 'music', 'sport', 'places', 'food', 'nature', 'wordplay', 'other'];

export const PUZZLES = [
  // #1
  {
    groups: [
      { level: 1, field: 'places', theme: 'Tube stations', tiles: ['TEMPLE', 'OVAL', 'MONUMENT', 'BANK'] },
      { level: 2, field: 'games', theme: 'MMO slang', tiles: ['TANK', 'AGGRO', 'RAID', 'WIPE'] },
      { level: 3, field: 'sport', theme: 'Pool and snooker terms', tiles: ['BREAK', 'KISS', 'PLANT', 'RACK'] },
      { level: 4, field: 'wordplay', theme: '___ cake', tiles: ['ANGEL', 'POUND', 'CUP', 'FISH'] },
    ],
    notes: 'ANGEL is a Tube station too, but only ANGEL makes a fourth cake, so BANK goes to the Tube. BANK is also a pool shot. KISS is a band; PLANT is what you do with the bomb in Counter-Strike.',
  },
  // #2
  {
    groups: [
      { level: 1, field: 'other', theme: 'Dog breeds', tiles: ['BOXER', 'POINTER', 'PUG', 'WHIPPET'] },
      { level: 2, field: 'tech', theme: 'Programming languages', tiles: ['PYTHON', 'RUST', 'RUBY', 'JAVA'] },
      { level: 3, field: 'nature', theme: 'Birds', tiles: ['SWIFT', 'KITE', 'ROBIN', 'WREN'] },
      { level: 4, field: 'tv', theme: 'Original Gladiators', tiles: ['WOLF', 'COBRA', 'RHINO', 'LIGHTNING'] },
    ],
    notes: 'SWIFT is a programming language too (five on the board), but the birds need it. POINTER sounds like programming. PYTHON and COBRA are both snakes; ROBIN is a sidekick.',
  },
  // #3
  {
    groups: [
      { level: 1, field: 'food', theme: 'Cheeses', tiles: ['BRIE', 'STILTON', 'CHEDDAR', 'FETA'] },
      { level: 2, field: 'games', theme: 'Cluedo weapons', tiles: ['DAGGER', 'ROPE', 'SPANNER', 'LEAD PIPING'] },
      { level: 3, field: 'music', theme: 'Beatles albums', tiles: ['HELP!', 'ABBEY ROAD', 'RUBBER SOUL', 'REVOLVER'] },
      { level: 4, field: 'wordplay', theme: 'Cockney rhyming slang', tiles: ['BARNET', 'PORKIES', 'BUTCHERS', 'PLATES'] },
    ],
    notes: 'REVOLVER is a Cluedo weapon too (five on the board), but the Beatles need it. CHEDDAR is slang for money, which pulls it towards the slang group.',
  },
  // #4
  {
    groups: [
      { level: 1, field: 'tv', theme: 'Strictly dances', tiles: ['WALTZ', 'SAMBA', 'JIVE', 'RUMBA'] },
      { level: 2, field: 'sport', theme: 'Golf terms', tiles: ['EAGLE', 'BOGEY', 'CHIP', 'DRIVER'] },
      { level: 3, field: 'other', theme: 'NATO alphabet', tiles: ['TANGO', 'OSCAR', 'ECHO', 'HOTEL'] },
      { level: 4, field: 'tech', theme: 'Keyboard keys', tiles: ['ESCAPE', 'HOME', 'TAB', 'END'] },
    ],
    notes: 'TANGO is a Strictly dance too, but the NATO alphabet has no other fourth. CHIP and DRIVER sound like tech; ECHO is an Amazon speaker.',
  },
  // #5
  {
    groups: [
      { level: 1, field: 'food', theme: 'Chocolate bars', tiles: ['TWIRL', 'WISPA', 'BOOST', 'CRUNCHIE'] },
      { level: 2, field: 'nature', theme: 'Christmas greenery', tiles: ['IVY', 'MISTLETOE', 'POINSETTIA', 'HOLLY'] },
      { level: 3, field: 'games', theme: 'Mario Kart items', tiles: ['BANANA', 'MUSHROOM', 'BLUE SHELL', 'STAR'] },
      { level: 4, field: 'tv', theme: 'Red Dwarf crew', tiles: ['LISTER', 'RIMMER', 'KRYTEN', 'CAT'] },
    ],
    notes: 'HOLLY is the Red Dwarf computer, but the greenery needs her. STAR is a chocolate bar too; BOOST sounds like Mario Kart. Plays on Christmas Day.',
  },
  // #6
  {
    groups: [
      { level: 1, field: 'games', theme: 'Pokémon', tiles: ['PIKACHU', 'SNORLAX', 'EEVEE', 'ONIX'] },
      { level: 2, field: 'tv', theme: 'Only Fools and Horses characters', tiles: ['RODNEY', 'BOYCIE', 'DENZIL', 'TRIGGER'] },
      { level: 3, field: 'places', theme: 'English rivers', tiles: ['TRENT', 'SEVERN', 'WEAR', 'AVON'] },
      { level: 4, field: 'wordplay', theme: 'Ways to say "me too"', tiles: ['LIKEWISE', 'SAME HERE', 'SNAP', 'DITTO'] },
    ],
    notes: 'DITTO is a Pokémon too (five on the board), but "me too" has only three others. SNAP is a card game; TRIGGER sounds like a gun; AVON is a cosmetics brand and WEAR a verb.',
  },
  // #7
  {
    groups: [
      { level: 1, field: 'sport', theme: 'Football club nicknames', tiles: ['TOFFEES', 'HAMMERS', 'MAGPIES', 'CHERRIES'] },
      { level: 2, field: 'tech', theme: 'Apple apps', tiles: ['SAFARI', 'PAGES', 'KEYNOTE', 'NUMBERS'] },
      { level: 3, field: 'music', theme: 'Britpop bands', tiles: ['BLUR', 'PULP', 'OASIS', 'CAST'] },
      { level: 4, field: 'other', theme: 'Fabrics', tiles: ['TWEED', 'DENIM', 'VELVET', 'SUEDE'] },
    ],
    notes: 'SUEDE is a Britpop band too (five on the board), but the fabrics need it, so CAST is the fourth band. VELVET (Underground) also sounds musical; TOFFEES and CHERRIES look like food.',
  },
  // #8
  {
    groups: [
      { level: 1, field: 'music', theme: 'Spice Girls', tiles: ['SCARY', 'SPORTY', 'BABY', 'POSH'] },
      { level: 2, field: 'internet', theme: 'Memes', tiles: ['RICKROLL', 'DOGE', 'PLANKING', 'NYAN CAT'] },
      { level: 3, field: 'food', theme: 'Spices', tiles: ['NUTMEG', 'CUMIN', 'PAPRIKA', 'SAFFRON'] },
      { level: 4, field: 'wordplay', theme: '___bread', tiles: ['SHORT', 'CORN', 'SODA', 'GINGER'] },
    ],
    notes: 'GINGER fits the Spice Girls, the spices and ___bread, but only ___bread lacks a fourth. NUTMEG is a football trick; CORN was a viral video.',
  },
  // #9
  {
    groups: [
      { level: 1, field: 'sport', theme: 'Darts terms', tiles: ['OCHE', 'TREBLE', 'BULL', 'ARROWS'] },
      { level: 2, field: 'internet', theme: 'Social media buttons', tiles: ['LIKE', 'SHARE', 'FOLLOW', 'BLOCK'] },
      { level: 3, field: 'tech', theme: 'Linux commands', tiles: ['GREP', 'SUDO', 'PING', 'TOUCH'] },
      { level: 4, field: 'wordplay', theme: '___ switch', tiles: ['KILL', 'LIGHT', 'NINTENDO', 'DIMMER'] },
    ],
    notes: 'KILL is a Linux command too (five on the board), but ___ switch needs it. ARROWS are keyboard keys; NINTENDO pulls towards games.',
  },
  // #10
  {
    groups: [
      { level: 1, field: 'places', theme: 'European capitals', tiles: ['OSLO', 'LISBON', 'VIENNA', 'SOFIA'] },
      { level: 2, field: 'games', theme: 'Board games', tiles: ['CATAN', 'AZUL', 'WINGSPAN', 'JAIPUR'] },
      { level: 3, field: 'tv', theme: 'Gavin & Stacey characters', tiles: ['NESSA', 'SMITHY', 'BRYN', 'DORIS'] },
      { level: 4, field: 'wordplay', theme: 'Hidden capitals', tiles: ['FRIGATE', 'HIBERNATE', 'COMPARISON', 'PROMENADE'] },
    ],
    notes: 'JAIPUR is a city but not a European capital. The hidden capitals are fRIGAte, hiBERNate, comPARISon and pROMEnade. SOFIA could be a character name.',
  },
  // #11
  {
    groups: [
      { level: 1, field: 'other', theme: 'Fireworks', tiles: ['SPARKLER', 'ROMAN CANDLE', 'CATHERINE WHEEL', 'ROCKET'] },
      { level: 2, field: 'nature', theme: 'Storms', tiles: ['TORNADO', 'CYCLONE', 'TYPHOON', 'MONSOON'] },
      { level: 3, field: 'food', theme: 'Sausages', tiles: ['BANGER', 'CHIPOLATA', 'SAVELOY', 'CUMBERLAND'] },
      { level: 4, field: 'sport', theme: 'Snooker nicknames', tiles: ['NUGGET', 'MAGICIAN', 'WHIRLWIND', 'HURRICANE'] },
    ],
    notes: 'ROCKET (O\'Sullivan) is a snooker nickname too, and BANGER a firework, but the sausages need BANGER, so the fireworks need ROCKET. WHIRLWIND and HURRICANE look like storms, but the storms have four. Plays on New Year\'s Eve.',
  },
  // #12
  {
    groups: [
      { level: 1, field: 'nature', theme: 'Parts of a tree', tiles: ['TRUNK', 'BARK', 'TWIG', 'BRANCH'] },
      { level: 2, field: 'tv', theme: 'Peep Show characters', tiles: ['SUPER HANS', 'JEZ', 'DOBBY', 'JOHNSON'] },
      { level: 3, field: 'games', theme: 'Chess terms', tiles: ['CHECK', 'CASTLE', 'GAMBIT', 'FORK'] },
      { level: 4, field: 'tech', theme: 'Git commands', tiles: ['COMMIT', 'PUSH', 'MERGE', 'STASH'] },
    ],
    notes: 'BRANCH is a Git command too (five on the board), but the tree needs it. FORK sounds like GitHub and PUSH like a pawn move; DOBBY is also a Harry Potter elf.',
  },
  // #13
  {
    groups: [
      { level: 1, field: 'tech', theme: 'Web browsers', tiles: ['CHROME', 'EDGE', 'OPERA', 'FIREFOX'] },
      { level: 2, field: 'food', theme: 'Oranges', tiles: ['NAVEL', 'BLOOD', 'JAFFA', 'SATSUMA'] },
      { level: 3, field: 'other', theme: 'Cleaning products', tiles: ['CIF', 'DETTOL', 'HARPIC', 'FLASH'] },
      { level: 4, field: 'sport', theme: 'European football clubs', tiles: ['PORTO', 'LAZIO', 'VALENCIA', 'AJAX'] },
    ],
    notes: 'AJAX is a cleaner (and a web technique), and VALENCIA an orange, but the clubs need both. FLASH sounds like old web tech.',
  },
  // #14
  {
    groups: [
      { level: 1, field: 'places', theme: 'Tube lines', tiles: ['CENTRAL', 'JUBILEE', 'BAKERLOO', 'PICCADILLY'] },
      { level: 2, field: 'music', theme: 'Dance music genres', tiles: ['GARAGE', 'JUNGLE', 'GRIME', 'TECHNO'] },
      { level: 3, field: 'tv', theme: 'Love Island', tiles: ['VILLA', 'BOMBSHELL', 'RECOUPLING', 'CASA AMOR'] },
      { level: 4, field: 'other', theme: 'Beckhams', tiles: ['ROMEO', 'CRUZ', 'HARPER', 'VICTORIA'] },
    ],
    notes: 'VICTORIA is a Tube line too (five on the board), but the Beckhams need her. JUNGLE is also where I\'m a Celebrity happens; ROMEO is in the NATO alphabet.',
  },
  // #15
  {
    groups: [
      { level: 1, field: 'nature', theme: 'Planets', tiles: ['MARS', 'VENUS', 'NEPTUNE', 'MERCURY'] },
      { level: 2, field: 'food', theme: 'Pasta', tiles: ['PENNE', 'FUSILLI', 'ORZO', 'RIGATONI'] },
      { level: 3, field: 'games', theme: 'Sega and Nintendo consoles', tiles: ['MEGA DRIVE', 'DREAMCAST', 'GAMECUBE', 'SATURN'] },
      { level: 4, field: 'tech', theme: '80s home computers', tiles: ['SPECTRUM', 'AMIGA', 'ACORN', 'AMSTRAD'] },
    ],
    notes: 'SATURN is a planet too (five on the board), but the consoles need it. MARS is a chocolate bar and MERCURY a singer; ACORN looks like nature.',
  },
  // #16
  {
    groups: [
      { level: 1, field: 'tv', theme: 'Soap pubs', tiles: ['QUEEN VIC', 'ROVERS RETURN', 'WOOLPACK', 'DOG IN THE POND'] },
      { level: 2, field: 'internet', theme: 'Internet acronyms', tiles: ['TLDR', 'AMA', 'ELI5', 'IMHO'] },
      { level: 3, field: 'places', theme: 'Welsh mountains', tiles: ['PEN Y FAN', 'TRYFAN', 'CADER IDRIS', 'SUGAR LOAF'] },
      { level: 4, field: 'wordplay', theme: 'Sugar ___', tiles: ['RUSH', 'CANE', 'DADDY', 'LUMP'] },
    ],
    notes: 'SUGAR LOAF looks as if it belongs with Sugar ___, but it is a Welsh mountain and the Sugar ___ group already has four. RUSH is a band; QUEEN VIC sounds royal.',
  },
  // #17
  {
    groups: [
      { level: 1, field: 'games', theme: 'World of Warcraft classes', tiles: ['PALADIN', 'WARLOCK', 'MAGE', 'ROGUE'] },
      { level: 2, field: 'other', theme: 'Clergy', tiles: ['VICAR', 'BISHOP', 'DEACON', 'PRIEST'] },
      { level: 3, field: 'music', theme: 'Gorillaz members', tiles: ['2-D', 'MURDOC', 'NOODLE', 'RUSSEL'] },
      { level: 4, field: 'tech', theme: 'Fonts', tiles: ['ARIAL', 'COMIC SANS', 'HELVETICA', 'CALIBRI'] },
    ],
    notes: 'PRIEST is a WoW class too (five on the board), but the clergy need it. BISHOP is a chess piece; NOODLE looks like food.',
  },
  // #18
  {
    groups: [
      { level: 1, field: 'food', theme: 'Biscuits', tiles: ['HOBNOB', 'BOURBON', 'GARIBALDI', 'NICE'] },
      { level: 2, field: 'sport', theme: 'Racecourses', tiles: ['AINTREE', 'EPSOM', 'ASCOT', 'CHELTENHAM'] },
      { level: 3, field: 'places', theme: 'Spa towns', tiles: ['HARROGATE', 'BUXTON', 'LEAMINGTON', 'BATH'] },
      { level: 4, field: 'wordplay', theme: '___ time', tiles: ['BED', 'HALF', 'OVER', 'PRIME'] },
    ],
    notes: 'CHELTENHAM is a spa town too (five on the board), but the racecourses need it. BATH makes bath time, but ___ time already has four. NICE is a city; BOURBON a whiskey.',
  },
  // #19
  {
    groups: [
      { level: 1, field: 'tv', theme: 'The Traitors', tiles: ['FAITHFUL', 'BANISHED', 'ROUND TABLE', 'MURDER'] },
      { level: 2, field: 'games', theme: 'Among Us', tiles: ['IMPOSTOR', 'VENT', 'CREWMATE', 'SUS'] },
      { level: 3, field: 'sport', theme: 'Cricket fielding positions', tiles: ['SLIP', 'GULLY', 'COVER', 'SILLY POINT'] },
      { level: 4, field: 'wordplay', theme: 'Hidden fish', tiles: ['BASSOON', 'SOLEMN', 'SCARPER', 'SHAKE'] },
    ],
    notes: 'The Traitors and Among Us blur: MURDER and IMPOSTOR fit both in spirit, but each group has exactly its four. Hidden fish: BASSoon, SOLEmn, sCARPer, sHAKE. COVER and SLIP sound like they could be anything.',
  },
  // #20
  {
    groups: [
      { level: 1, field: 'nature', theme: 'Big cats', tiles: ['CHEETAH', 'LEOPARD', 'LYNX', 'PUMA'] },
      { level: 2, field: 'music', theme: 'Music genres', tiles: ['BLUES', 'SOUL', 'FOLK', 'JAZZ'] },
      { level: 3, field: 'food', theme: 'Mints', tiles: ['TIC TAC', 'TREBOR', 'SMINTS', 'POLO'] },
      { level: 4, field: 'other', theme: 'Car models', tiles: ['CORSA', 'QASHQAI', 'CIVIC', 'JUKE'] },
    ],
    notes: 'PUMA, JAZZ and POLO (and SOUL) are all car models too, but the cats, genres and mints each need theirs, which leaves CORSA, QASHQAI, CIVIC and JUKE. LYNX is a deodorant.',
  },
  // #21
  {
    groups: [
      { level: 1, field: 'nature', theme: 'Female animals', tiles: ['EWE', 'MARE', 'SOW', 'VIXEN'] },
      { level: 2, field: 'tv', theme: 'The Chase chasers', tiles: ['BEAST', 'GOVERNESS', 'SINNERMAN', 'DARK DESTROYER'] },
      { level: 3, field: 'other', theme: 'Beano characters', tiles: ['GNASHER', 'MINNIE', 'WALTER', 'PLUG'] },
      { level: 4, field: 'sport', theme: 'Darts nicknames', tiles: ['SNAKEBITE', 'POWER', 'NUKE', 'BULLY BOY'] },
    ],
    notes: 'VIXEN is a chaser too (five on the board), but the female animals need her. SNAKEBITE is a drink; MINNIE is a mouse.',
  },
  // #22
  {
    groups: [
      { level: 1, field: 'food', theme: 'Chippy fish', tiles: ['COD', 'HADDOCK', 'PLAICE', 'ROCK'] },
      { level: 2, field: 'other', theme: 'Finding Nemo characters', tiles: ['DORY', 'MARLIN', 'BRUCE', 'CRUSH'] },
      { level: 3, field: 'sport', theme: 'Skateboard tricks', tiles: ['OLLIE', 'KICKFLIP', 'GRIND', 'MANUAL'] },
      { level: 4, field: 'music', theme: 'Eurovision winners', tiles: ['ABBA', 'LORDI', 'LOREEN', 'NEMO'] },
    ],
    notes: 'NEMO fits Finding Nemo too (five on the board), but the 2024 Eurovision winner is needed there. MARLIN is a fish, ROCK a genre, GRIND an MMO verb.',
  },
  // #23
  {
    groups: [
      { level: 1, field: 'tv', theme: 'The Office (UK) characters', tiles: ['TIM', 'GARETH', 'DAWN', 'KEITH'] },
      { level: 2, field: 'places', theme: 'London boroughs', tiles: ['HACKNEY', 'CAMDEN', 'LAMBETH', 'BRENT'] },
      { level: 3, field: 'other', theme: 'Farm tools', tiles: ['RAKE', 'HOE', 'SCYTHE', 'HARROW'] },
      { level: 4, field: 'tech', theme: 'Units of data', tiles: ['BIT', 'BYTE', 'NIBBLE', 'WORD'] },
    ],
    notes: 'BRENT is the Office boss, but the boroughs need him; HARROW is a borough too, but the farm tools need it. NIBBLE and BYTE sound like food.',
  },
  // #24
  {
    groups: [
      { level: 1, field: 'food', theme: 'Cocktails', tiles: ['MOJITO', 'NEGRONI', 'MARTINI', 'SIDECAR'] },
      { level: 2, field: 'other', theme: 'Shoes', tiles: ['BROGUE', 'LOAFER', 'SANDAL', 'CLOG'] },
      { level: 3, field: 'sport', theme: 'Golf clubs', tiles: ['PUTTER', 'WEDGE', 'WOOD', 'IRON'] },
      { level: 4, field: 'games', theme: 'Monopoly tokens', tiles: ['TOP HAT', 'THIMBLE', 'DOG', 'BOOT'] },
    ],
    notes: 'IRON is a Monopoly token too (five on the board), but the golf clubs need it. BOOT is a shoe, but the shoes have four. SIDECAR sounds like a vehicle.',
  },
];
