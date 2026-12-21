// Sorted's schedule: puzzle n is PUZZLES[n - 1], counted from SORTED_LAUNCH.
//
// After launch this list is append-only. Never remove, reorder or change a
// puzzle that has been played; CI checks this (tools/answers-guard.mjs).
// Every puzzle is written by hand: see "Content rules" in
// docs/superpowers/specs/2026-12-21-sorted-design.md. `notes` names the red
// herrings and why each can only go where it is; the game doesn't show it.
//
// It imports nothing, so CI can load an old copy of it on its own.

// The UK date of puzzle #1. Never change it: it would renumber every puzzle.
export const SORTED_LAUNCH = '2026-12-14';

export const FIELDS = ['games', 'tech', 'tv', 'internet', 'music', 'sport', 'places', 'food', 'nature', 'wordplay', 'other'];

export const PUZZLES = [
  // #1
  {
    groups: [
      { level: 1, field: 'food', theme: 'Sunday roast trimmings', tiles: ['GRAVY', 'STUFFING', 'PARSNIPS', 'CRACKLING'] },
      { level: 2, field: 'tech', theme: 'iPod models', tiles: ['NANO', 'SHUFFLE', 'CLASSIC', 'MINI'] },
      { level: 3, field: 'sport', theme: 'Boxing weights', tiles: ['FLY', 'BANTAM', 'FEATHER', 'WELTER'] },
      { level: 4, field: 'wordplay', theme: 'Tiny', tiles: ['WEE', 'PETITE', 'TEENY', 'MICRO'] },
    ],
    notes: 'NANO and MINI mean tiny too, and a BANTAM is a small chicken (seven on the board), but the iPods and the boxing weights have only four each and need them. MICRO sounds like tech. BANTAM and FEATHER hint at poultry for the roast.',
  },
  // #2
  {
    groups: [
      { level: 1, field: 'nature', theme: 'Sharks', tiles: ['TIGER', 'NURSE', 'HAMMERHEAD', 'BASKING'] },
      { level: 2, field: 'tv', theme: 'Thomas the Tank Engine\'s friends', tiles: ['PERCY', 'GORDON', 'JAMES', 'HENRY'] },
      { level: 3, field: 'places', theme: 'Shipping forecast areas', tiles: ['DOGGER', 'VIKING', 'CROMARTY', 'LUNDY'] },
      { level: 4, field: 'wordplay', theme: 'King ___', tiles: ['PRAWN', 'KONG', 'LEAR', 'FISHER'] },
    ],
    notes: 'King JAMES and King HENRY work too, but the engines have only four and need both. FISHER is a shipping forecast area (five on the board), but King needs it for KINGFISHER. TIGER pulls towards PRAWN, and a King Tiger is a tank, but the sharks have only four.',
  },
  // #3
  {
    groups: [
      { level: 1, field: 'other', theme: 'Mr Men', tiles: ['BUMP', 'TICKLE', 'GREEDY', 'NOSEY'] },
      { level: 2, field: 'internet', theme: 'On a web forum', tiles: ['THREAD', 'TROLL', 'LURKER', 'MODERATOR'] },
      { level: 3, field: 'games', theme: 'D&D monsters', tiles: ['GOBLIN', 'OGRE', 'BEHOLDER', 'MIMIC'] },
      { level: 4, field: 'wordplay', theme: 'Things with a needle', tiles: ['COMPASS', 'PINE TREE', 'TURNTABLE', 'SYRINGE'] },
    ],
    notes: 'You BUMP a forum thread and a TROLL is a D&D monster (five on the board for each), but the Mr Men need BUMP, so the forum needs TROLL. THREAD goes with a needle but doesn\'t have one. NOSEY sounds like a LURKER, and GREEDY like a GOBLIN.',
  },
  // #4
  {
    groups: [
      { level: 1, field: 'music', theme: 'Musical instruments', tiles: ['PIANO', 'HARP', 'CELLO', 'BANJO'] },
      { level: 2, field: 'sport', theme: 'Basketball terms', tiles: ['DUNK', 'LAY-UP', 'REBOUND', 'DRIBBLE'] },
      { level: 3, field: 'games', theme: 'Lemmings skills', tiles: ['CLIMBER', 'DIGGER', 'FLOATER', 'BASHER'] },
      { level: 4, field: 'wordplay', theme: 'Grand ___', tiles: ['SLAM', 'CANYON', 'DESIGNS', 'PRIX'] },
    ],
    notes: 'Grand PIANO works too (five on the board), but the instruments have only four. SLAM goes with DUNK and a FLOATER is a basketball shot (six on the board), but Grand needs SLAM and Lemmings needs FLOATER.',
  },
  // #5
  {
    groups: [
      { level: 1, field: 'other', theme: 'Hospitality jobs', tiles: ['WAITER', 'HOST', 'BARISTA', 'SOMMELIER'] },
      { level: 2, field: 'internet', theme: 'Discord terms', tiles: ['SERVER', 'CHANNEL', 'ROLE', 'NITRO'] },
      { level: 3, field: 'nature', theme: 'Deer', tiles: ['ROE', 'FALLOW', 'MUNTJAC', 'SIKA'] },
      { level: 4, field: 'wordplay', theme: 'Little ___', tiles: ['MIX', 'WOMEN', 'BRITAIN', 'CHEF'] },
    ],
    notes: 'CHEF and SERVER are hospitality jobs too (six on the board), but Discord has only four with SERVER, and Little needs CHEF for the roadside restaurant. ROE is also fish eggs, which pulls it towards the kitchen, and CHANNEL hints at television with Little BRITAIN.',
  },
  // #6
  {
    groups: [
      { level: 1, field: 'food', theme: 'Beans', tiles: ['RUNNER', 'BROAD', 'KIDNEY', 'PINTO'] },
      { level: 2, field: 'tv', theme: 'Crystal Maze zones', tiles: ['AZTEC', 'MEDIEVAL', 'FUTURISTIC', 'INDUSTRIAL'] },
      { level: 3, field: 'music', theme: 'Famous Franks', tiles: ['OCEAN', 'SINATRA', 'BRUNO', 'LAMPARD'] },
      { level: 4, field: 'wordplay', theme: 'Sound like body parts', tiles: ['MUSSEL', 'HARE', 'WASTE', 'HEAL'] },
    ],
    notes: 'OCEAN is a Crystal Maze zone too (five on the board), but the Franks have only four. The last group sounds like muscle, hair, waist and heel. KIDNEY is a body part, but it doesn\'t sound like another one and the beans need it. MUSSEL and HARE look like animals, a RUNNER sounds as fast as a HARE, and INDUSTRIAL pulls towards WASTE.',
  },
  // #7
  {
    groups: [
      { level: 1, field: 'food', theme: 'Dairy', tiles: ['BUTTER', 'CREAM', 'YOGHURT', 'KEFIR'] },
      { level: 2, field: 'tech', theme: 'UK mobile networks, past and present', tiles: ['O2', 'THREE', 'VODAFONE', 'GIFFGAFF'] },
      { level: 3, field: 'nature', theme: 'Teeth', tiles: ['MILK', 'WISDOM', 'MOLAR', 'INCISOR'] },
      { level: 4, field: 'wordplay', theme: 'Hidden numbers', tiles: ['KITTEN', 'CANINE', 'NETWORK', 'FREIGHT'] },
    ],
    notes: 'A chain: vodafONE hides a number, but the mobile networks need it, so the hidden numbers are kitTEN, caNINE, neTWOrk and frEIGHT. That takes CANINE from the teeth, so they need MILK, which leaves the dairy with four. THREE is a number but isn\'t hidden, NETWORK sounds like a phone company, and KITTEN goes with CANINE, CREAM and MILK.',
  },
  // #8
  {
    groups: [
      { level: 1, field: 'places', theme: 'Tube stations', tiles: ['TEMPLE', 'OVAL', 'MONUMENT', 'BANK'] },
      { level: 2, field: 'games', theme: 'MMO slang', tiles: ['TANK', 'AGGRO', 'RAID', 'WIPE'] },
      { level: 3, field: 'sport', theme: 'Pool and snooker terms', tiles: ['BREAK', 'KISS', 'PLANT', 'RACK'] },
      { level: 4, field: 'wordplay', theme: '___ cake', tiles: ['ANGEL', 'POUND', 'CUP', 'FISH'] },
    ],
    notes: 'ANGEL is a Tube station too, but only ANGEL makes a fourth cake, so BANK goes to the Tube. BANK is also a pool shot. KISS is a band; PLANT is what you do with the bomb in Counter-Strike.',
  },
  // #9
  {
    groups: [
      { level: 1, field: 'other', theme: 'Dog breeds', tiles: ['BOXER', 'POINTER', 'PUG', 'WHIPPET'] },
      { level: 2, field: 'tech', theme: 'Programming languages', tiles: ['PYTHON', 'RUST', 'RUBY', 'JAVA'] },
      { level: 3, field: 'nature', theme: 'Birds', tiles: ['SWIFT', 'KITE', 'ROBIN', 'WREN'] },
      { level: 4, field: 'tv', theme: 'Original Gladiators', tiles: ['WOLF', 'COBRA', 'RHINO', 'LIGHTNING'] },
    ],
    notes: 'SWIFT is a programming language too (five on the board), but the birds need it. POINTER sounds like programming. PYTHON and COBRA are both snakes; ROBIN is a sidekick.',
  },
  // #10
  {
    groups: [
      { level: 1, field: 'food', theme: 'Cheeses', tiles: ['BRIE', 'STILTON', 'CHEDDAR', 'FETA'] },
      { level: 2, field: 'games', theme: 'Cluedo weapons', tiles: ['DAGGER', 'ROPE', 'SPANNER', 'LEAD PIPING'] },
      { level: 3, field: 'music', theme: 'Beatles albums', tiles: ['HELP!', 'ABBEY ROAD', 'RUBBER SOUL', 'REVOLVER'] },
      { level: 4, field: 'wordplay', theme: 'Cockney rhyming slang', tiles: ['BARNET', 'PORKIES', 'BUTCHERS', 'PLATES'] },
    ],
    notes: 'REVOLVER is a Cluedo weapon too (five on the board), but the Beatles need it. CHEDDAR is slang for money, which pulls it towards the slang group.',
  },
  // #11
  {
    groups: [
      { level: 1, field: 'tv', theme: 'Strictly dances', tiles: ['WALTZ', 'SAMBA', 'JIVE', 'RUMBA'] },
      { level: 2, field: 'sport', theme: 'Golf terms', tiles: ['EAGLE', 'BOGEY', 'CHIP', 'DRIVER'] },
      { level: 3, field: 'other', theme: 'NATO alphabet', tiles: ['TANGO', 'OSCAR', 'ECHO', 'HOTEL'] },
      { level: 4, field: 'tech', theme: 'Keyboard keys', tiles: ['ESCAPE', 'HOME', 'TAB', 'END'] },
    ],
    notes: 'TANGO is a Strictly dance too, but the NATO alphabet has no other fourth. CHIP and DRIVER sound like tech; ECHO is an Amazon speaker.',
  },
  // #12
  {
    groups: [
      { level: 1, field: 'food', theme: 'Chocolate bars', tiles: ['TWIRL', 'WISPA', 'BOOST', 'CRUNCHIE'] },
      { level: 2, field: 'nature', theme: 'Christmas greenery', tiles: ['IVY', 'MISTLETOE', 'POINSETTIA', 'HOLLY'] },
      { level: 3, field: 'games', theme: 'Mario Kart items', tiles: ['BANANA', 'MUSHROOM', 'BLUE SHELL', 'STAR'] },
      { level: 4, field: 'tv', theme: 'Red Dwarf crew', tiles: ['LISTER', 'RIMMER', 'KRYTEN', 'CAT'] },
    ],
    notes: 'HOLLY is the Red Dwarf computer, but the greenery needs her. STAR is a chocolate bar too; BOOST sounds like Mario Kart. Plays on Christmas Day.',
  },
  // #13
  {
    groups: [
      { level: 1, field: 'games', theme: 'Pokémon', tiles: ['PIKACHU', 'SNORLAX', 'EEVEE', 'ONIX'] },
      { level: 2, field: 'tv', theme: 'Only Fools and Horses characters', tiles: ['RODNEY', 'BOYCIE', 'DENZIL', 'TRIGGER'] },
      { level: 3, field: 'places', theme: 'English rivers', tiles: ['TRENT', 'SEVERN', 'WEAR', 'AVON'] },
      { level: 4, field: 'wordplay', theme: 'Ways to say "me too"', tiles: ['LIKEWISE', 'SAME HERE', 'SNAP', 'DITTO'] },
    ],
    notes: 'DITTO is a Pokémon too (five on the board), but "me too" has only three others. SNAP is a card game; TRIGGER sounds like a gun; AVON is a cosmetics brand and WEAR a verb.',
  },
  // #14
  {
    groups: [
      { level: 1, field: 'sport', theme: 'Football club nicknames', tiles: ['TOFFEES', 'HAMMERS', 'MAGPIES', 'CHERRIES'] },
      { level: 2, field: 'tech', theme: 'Apple apps', tiles: ['SAFARI', 'PAGES', 'KEYNOTE', 'NUMBERS'] },
      { level: 3, field: 'music', theme: 'Britpop bands', tiles: ['BLUR', 'PULP', 'OASIS', 'CAST'] },
      { level: 4, field: 'other', theme: 'Fabrics', tiles: ['TWEED', 'DENIM', 'VELVET', 'SUEDE'] },
    ],
    notes: 'SUEDE is a Britpop band too (five on the board), but the fabrics need it, so CAST is the fourth band. VELVET (Underground) also sounds musical; TOFFEES and CHERRIES look like food.',
  },
  // #15
  {
    groups: [
      { level: 1, field: 'music', theme: 'Spice Girls', tiles: ['SCARY', 'SPORTY', 'BABY', 'POSH'] },
      { level: 2, field: 'internet', theme: 'Memes', tiles: ['RICKROLL', 'DOGE', 'PLANKING', 'NYAN CAT'] },
      { level: 3, field: 'food', theme: 'Spices', tiles: ['NUTMEG', 'CUMIN', 'PAPRIKA', 'SAFFRON'] },
      { level: 4, field: 'wordplay', theme: '___bread', tiles: ['SHORT', 'CORN', 'SODA', 'GINGER'] },
    ],
    notes: 'GINGER fits the Spice Girls, the spices and ___bread, but only ___bread lacks a fourth. NUTMEG is a football trick; CORN was a viral video.',
  },
  // #16
  {
    groups: [
      { level: 1, field: 'sport', theme: 'Darts terms', tiles: ['OCHE', 'TREBLE', 'BULL', 'ARROWS'] },
      { level: 2, field: 'internet', theme: 'Social media buttons', tiles: ['LIKE', 'SHARE', 'FOLLOW', 'BLOCK'] },
      { level: 3, field: 'tech', theme: 'Linux commands', tiles: ['GREP', 'SUDO', 'PING', 'TOUCH'] },
      { level: 4, field: 'wordplay', theme: '___ switch', tiles: ['KILL', 'LIGHT', 'NINTENDO', 'DIMMER'] },
    ],
    notes: 'KILL is a Linux command too (five on the board), but ___ switch needs it. ARROWS are keyboard keys; NINTENDO pulls towards games.',
  },
  // #17
  {
    groups: [
      { level: 1, field: 'places', theme: 'European capitals', tiles: ['OSLO', 'LISBON', 'VIENNA', 'SOFIA'] },
      { level: 2, field: 'games', theme: 'Board games', tiles: ['CATAN', 'AZUL', 'WINGSPAN', 'JAIPUR'] },
      { level: 3, field: 'tv', theme: 'Gavin & Stacey characters', tiles: ['NESSA', 'SMITHY', 'BRYN', 'DORIS'] },
      { level: 4, field: 'wordplay', theme: 'Hidden capitals', tiles: ['FRIGATE', 'HIBERNATE', 'COMPARISON', 'PROMENADE'] },
    ],
    notes: 'JAIPUR is a city but not a European capital. The hidden capitals are fRIGAte, hiBERNate, comPARISon and pROMEnade. SOFIA could be a character name.',
  },
  // #18
  {
    groups: [
      { level: 1, field: 'other', theme: 'Fireworks', tiles: ['SPARKLER', 'ROMAN CANDLE', 'CATHERINE WHEEL', 'ROCKET'] },
      { level: 2, field: 'nature', theme: 'Storms', tiles: ['TORNADO', 'CYCLONE', 'TYPHOON', 'BLIZZARD'] },
      { level: 3, field: 'food', theme: 'Sausages', tiles: ['BANGER', 'CHIPOLATA', 'SAVELOY', 'CUMBERLAND'] },
      { level: 4, field: 'sport', theme: 'Snooker nicknames', tiles: ['NUGGET', 'MAGICIAN', 'WHIRLWIND', 'HURRICANE'] },
    ],
    notes: 'ROCKET (O\'Sullivan) is a snooker nickname too, and BANGER a firework, but the sausages need BANGER, so the fireworks need ROCKET. WHIRLWIND and HURRICANE look like storms, but once ROCKET goes to the fireworks, the snooker nicknames need them both. Plays on New Year\'s Eve.',
  },
  // #19
  {
    groups: [
      { level: 1, field: 'nature', theme: 'Parts of a tree', tiles: ['TRUNK', 'BARK', 'TWIG', 'BRANCH'] },
      { level: 2, field: 'tv', theme: 'Peep Show characters', tiles: ['SUPER HANS', 'JEZ', 'DOBBY', 'JOHNSON'] },
      { level: 3, field: 'games', theme: 'Chess terms', tiles: ['CHECK', 'CASTLE', 'GAMBIT', 'FORK'] },
      { level: 4, field: 'tech', theme: 'Git commands', tiles: ['COMMIT', 'PUSH', 'MERGE', 'STASH'] },
    ],
    notes: 'BRANCH is a Git command too (five on the board), but the tree needs it. FORK sounds like GitHub and PUSH like a pawn move; DOBBY is also a Harry Potter elf.',
  },
  // #20
  {
    groups: [
      { level: 1, field: 'tech', theme: 'Web browsers', tiles: ['CHROME', 'EDGE', 'OPERA', 'FIREFOX'] },
      { level: 2, field: 'food', theme: 'Oranges', tiles: ['NAVEL', 'BLOOD', 'JAFFA', 'BITTER'] },
      { level: 3, field: 'other', theme: 'Cleaning products', tiles: ['CIF', 'DETTOL', 'HARPIC', 'FLASH'] },
      { level: 4, field: 'sport', theme: 'European football clubs', tiles: ['PORTO', 'LAZIO', 'VALENCIA', 'AJAX'] },
    ],
    notes: 'AJAX is a cleaner (and a web technique), and VALENCIA an orange, but the clubs need both. FLASH sounds like old web tech.',
  },
  // #21
  {
    groups: [
      { level: 1, field: 'places', theme: 'Tube lines', tiles: ['CENTRAL', 'JUBILEE', 'BAKERLOO', 'PICCADILLY'] },
      { level: 2, field: 'music', theme: 'Dance music genres', tiles: ['GARAGE', 'JUNGLE', 'GRIME', 'TECHNO'] },
      { level: 3, field: 'tv', theme: 'Love Island', tiles: ['VILLA', 'BOMBSHELL', 'RECOUPLING', 'CASA AMOR'] },
      { level: 4, field: 'other', theme: 'Beckhams', tiles: ['ROMEO', 'CRUZ', 'HARPER', 'VICTORIA'] },
    ],
    notes: 'VICTORIA is a Tube line too (five on the board), but the Beckhams need her. JUNGLE is also where I\'m a Celebrity happens; ROMEO is in the NATO alphabet.',
  },
  // #22
  {
    groups: [
      { level: 1, field: 'nature', theme: 'Planets', tiles: ['MARS', 'VENUS', 'NEPTUNE', 'MERCURY'] },
      { level: 2, field: 'food', theme: 'Pasta', tiles: ['PENNE', 'FUSILLI', 'ORZO', 'RIGATONI'] },
      { level: 3, field: 'games', theme: 'Sega and Nintendo consoles', tiles: ['MEGA DRIVE', 'DREAMCAST', 'GAMECUBE', 'SATURN'] },
      { level: 4, field: 'tech', theme: '80s home computers', tiles: ['SPECTRUM', 'AMIGA', 'ACORN', 'AMSTRAD'] },
    ],
    notes: 'SATURN is a planet too (five on the board), but the consoles need it. MARS is a chocolate bar and MERCURY a singer; ACORN looks like nature.',
  },
  // #23
  {
    groups: [
      { level: 1, field: 'tv', theme: 'Soap pubs', tiles: ['QUEEN VIC', 'ROVERS RETURN', 'WOOLPACK', 'DOG IN THE POND'] },
      { level: 2, field: 'internet', theme: 'Internet acronyms', tiles: ['TLDR', 'AMA', 'ELI5', 'IMHO'] },
      { level: 3, field: 'places', theme: 'Welsh mountains', tiles: ['PEN Y FAN', 'TRYFAN', 'CADER IDRIS', 'SUGAR LOAF'] },
      { level: 4, field: 'wordplay', theme: 'Sugar ___', tiles: ['RUSH', 'CANE', 'DADDY', 'LUMP'] },
    ],
    notes: 'SUGAR LOAF looks as if it belongs with Sugar ___, but it is a Welsh mountain and the Sugar ___ group already has four. RUSH is a band; QUEEN VIC sounds royal.',
  },
  // #24
  {
    groups: [
      { level: 1, field: 'games', theme: 'World of Warcraft classes', tiles: ['PALADIN', 'WARLOCK', 'MAGE', 'ROGUE'] },
      { level: 2, field: 'other', theme: 'Clergy', tiles: ['VICAR', 'BISHOP', 'DEACON', 'PRIEST'] },
      { level: 3, field: 'music', theme: 'Gorillaz members', tiles: ['2-D', 'MURDOC', 'NOODLE', 'RUSSEL'] },
      { level: 4, field: 'tech', theme: 'Fonts', tiles: ['ARIAL', 'COMIC SANS', 'HELVETICA', 'CALIBRI'] },
    ],
    notes: 'PRIEST is a WoW class too (five on the board), but the clergy need it. BISHOP is a chess piece; NOODLE looks like food.',
  },
  // #25
  {
    groups: [
      { level: 1, field: 'food', theme: 'Biscuits', tiles: ['HOBNOB', 'BOURBON', 'GARIBALDI', 'NICE'] },
      { level: 2, field: 'sport', theme: 'Racecourses', tiles: ['AINTREE', 'GOODWOOD', 'ASCOT', 'CHELTENHAM'] },
      { level: 3, field: 'places', theme: 'Spa towns', tiles: ['HARROGATE', 'BUXTON', 'LEAMINGTON', 'DROITWICH'] },
      { level: 4, field: 'wordplay', theme: '___ time', tiles: ['BED', 'HALF', 'PRIME', 'BATH'] },
    ],
    notes: 'BATH is a spa city and has a racecourse, and CHELTENHAM is a spa town too, but ___ time has only four and needs BATH, so the racecourses need CHELTENHAM. NICE is a city; BOURBON a whiskey.',
  },
  // #26
  {
    groups: [
      { level: 1, field: 'tv', theme: 'The Traitors', tiles: ['FAITHFUL', 'BANISHED', 'ROUND TABLE', 'MURDER'] },
      { level: 2, field: 'games', theme: 'Among Us', tiles: ['IMPOSTOR', 'VENT', 'CREWMATE', 'SUS'] },
      { level: 3, field: 'sport', theme: 'Cricket fielding positions', tiles: ['SLIP', 'GULLY', 'COVER', 'SILLY POINT'] },
      { level: 4, field: 'wordplay', theme: 'Hidden fish', tiles: ['BASSOON', 'SOLEMN', 'SCARPER', 'SHAKE'] },
    ],
    notes: 'The Traitors and Among Us blur: MURDER and IMPOSTOR fit both in spirit, but each group has exactly its four. Hidden fish: BASSoon, SOLEmn, sCARPer, sHAKE. COVER and SLIP sound like they could be anything.',
  },
  // #27
  {
    groups: [
      { level: 1, field: 'nature', theme: 'Big cats', tiles: ['CHEETAH', 'LEOPARD', 'JAGUAR', 'PUMA'] },
      { level: 2, field: 'music', theme: 'Music genres', tiles: ['BLUES', 'SOUL', 'FOLK', 'JAZZ'] },
      { level: 3, field: 'food', theme: 'Mints', tiles: ['TIC TAC', 'TREBOR', 'SMINTS', 'POLO'] },
      { level: 4, field: 'other', theme: 'Car models', tiles: ['CORSA', 'QASHQAI', 'CIVIC', 'JUKE'] },
    ],
    notes: 'PUMA, JAZZ and POLO (and SOUL) are all car models too, but the cats, genres and mints each need theirs, which leaves CORSA, QASHQAI, CIVIC and JUKE. JAGUAR is a car maker, not a model.',
  },
  // #28
  {
    groups: [
      { level: 1, field: 'nature', theme: 'Female animals', tiles: ['EWE', 'MARE', 'SOW', 'VIXEN'] },
      { level: 2, field: 'tv', theme: 'The Chase chasers', tiles: ['BEAST', 'GOVERNESS', 'SINNERMAN', 'DARK DESTROYER'] },
      { level: 3, field: 'other', theme: 'Beano characters', tiles: ['GNASHER', 'MINNIE', 'WALTER', 'PLUG'] },
      { level: 4, field: 'sport', theme: 'Darts nicknames', tiles: ['SNAKEBITE', 'POWER', 'NUKE', 'BULLY BOY'] },
    ],
    notes: 'VIXEN is a chaser too (five on the board), but the female animals need her. SNAKEBITE is a drink; MINNIE is a mouse.',
  },
  // #29
  {
    groups: [
      { level: 1, field: 'food', theme: 'Chippy fish', tiles: ['COD', 'HADDOCK', 'PLAICE', 'ROCK'] },
      { level: 2, field: 'other', theme: 'Finding Nemo characters', tiles: ['DORY', 'MARLIN', 'BRUCE', 'CRUSH'] },
      { level: 3, field: 'sport', theme: 'Skateboard tricks', tiles: ['OLLIE', 'KICKFLIP', 'GRIND', 'MANUAL'] },
      { level: 4, field: 'music', theme: 'Eurovision winners', tiles: ['ABBA', 'LORDI', 'LOREEN', 'NEMO'] },
    ],
    notes: 'NEMO fits Finding Nemo too (five on the board), but the 2024 Eurovision winner is needed there. MARLIN is a fish, ROCK a genre, GRIND an MMO verb.',
  },
  // #30
  {
    groups: [
      { level: 1, field: 'tv', theme: 'The Office (UK) characters', tiles: ['TIM', 'GARETH', 'DAWN', 'KEITH'] },
      { level: 2, field: 'places', theme: 'London boroughs', tiles: ['HACKNEY', 'CAMDEN', 'LAMBETH', 'BRENT'] },
      { level: 3, field: 'other', theme: 'Farm tools', tiles: ['RAKE', 'HOE', 'SCYTHE', 'HARROW'] },
      { level: 4, field: 'tech', theme: 'Units of data', tiles: ['BIT', 'BYTE', 'NIBBLE', 'WORD'] },
    ],
    notes: 'BRENT is the Office boss, but the boroughs need him; HARROW is a borough too, but the farm tools need it. NIBBLE and BYTE sound like food.',
  },
  // #31
  {
    groups: [
      { level: 1, field: 'food', theme: 'Cocktails', tiles: ['MOJITO', 'NEGRONI', 'MARTINI', 'SIDECAR'] },
      { level: 2, field: 'other', theme: 'Shoes', tiles: ['BROGUE', 'LOAFER', 'SANDAL', 'CLOG'] },
      { level: 3, field: 'sport', theme: 'Golf clubs', tiles: ['PUTTER', 'WEDGE', 'WOOD', 'IRON'] },
      { level: 4, field: 'games', theme: 'Classic Monopoly tokens', tiles: ['TOP HAT', 'THIMBLE', 'DOG', 'BOOT'] },
    ],
    notes: 'IRON is a Monopoly token too (five on the board), but the golf clubs need it. BOOT is a shoe, but the shoes have four. SIDECAR sounds like a vehicle.',
  },
  // #32
  {
    groups: [
      { level: 1, field: 'nature', theme: 'Gemstones', tiles: ['OPAL', 'TOPAZ', 'AMETHYST', 'JADE'] },
      { level: 2, field: 'other', theme: 'Shades of red', tiles: ['CRIMSON', 'MAROON', 'CLARET', 'SCARLET'] },
      { level: 3, field: 'wordplay', theme: 'Honey___', tiles: ['COMB', 'BEE', 'POT', 'TRAP'] },
      { level: 4, field: 'games', theme: 'Pokémon games', tiles: ['SAPPHIRE', 'PEARL', 'CRYSTAL', 'MOON'] },
    ],
    notes: 'SAPPHIRE and PEARL look like gemstones and SCARLET is a Pokémon game too, but the reds need SCARLET, which leaves the Pokémon games needing SAPPHIRE and PEARL. MOON makes honeymoon, but Honey___ has four.',
  },
  // #33
  {
    groups: [
      { level: 1, field: 'tv', theme: 'Muppets', tiles: ['KERMIT', 'GONZO', 'FOZZIE', 'ANIMAL'] },
      { level: 2, field: 'other', theme: 'Lab equipment', tiles: ['PIPETTE', 'TEST TUBE', 'BUNSEN', 'BEAKER'] },
      { level: 3, field: 'places', theme: 'Motorway services', tiles: ['TEBAY', 'FLEET', 'WATFORD GAP', 'SOUTH MIMMS'] },
      { level: 4, field: 'tech', theme: 'Python libraries', tiles: ['NUMPY', 'DJANGO', 'PANDAS', 'FLASK'] },
    ],
    notes: 'BEAKER and BUNSEN are Muppets too, and FLASK is lab kit, but Python needs FLASK, so the lab needs BEAKER and BUNSEN, which leaves four Muppets. PANDAS are animals; FLEET sounds naval.',
  },
  // #34
  {
    groups: [
      { level: 1, field: 'music', theme: 'Oasis songs', tiles: ['WONDERWALL', 'SUPERSONIC', 'LIVE FOREVER', 'WHATEVER'] },
      { level: 2, field: 'food', theme: 'Bread', tiles: ['NAAN', 'BRIOCHE', 'CIABATTA', 'BAP'] },
      { level: 3, field: 'internet', theme: 'Gen Z slang', tiles: ['RIZZ', 'DELULU', 'NO CAP', 'MID'] },
      { level: 4, field: 'sport', theme: 'Tennis terms', tiles: ['ACE', 'DEUCE', 'LET', 'BAGEL'] },
    ],
    notes: 'BAGEL is bread, but in tennis it is a 6–0 set, and tennis has no other fourth. WHATEVER sounds like slang but is an Oasis song.',
  },
  // #35
  {
    groups: [
      { level: 1, field: 'games', theme: 'Mario characters', tiles: ['LUIGI', 'YOSHI', 'WARIO', 'BOWSER'] },
      { level: 2, field: 'tv', theme: 'Blackadder characters', tiles: ['BALDRICK', 'MELCHETT', 'QUEENIE', 'DARLING'] },
      { level: 3, field: 'places', theme: 'Roman names of UK cities', tiles: ['EBORACUM', 'DEVA', 'LINDUM', 'LONDINIUM'] },
      { level: 4, field: 'wordplay', theme: '___ Pig', tiles: ['GUINEA', 'PEPPA', 'SUCKLING', 'PERCY'] },
    ],
    notes: 'PERCY is in Blackadder too (five on the board), but ___ Pig needs him. DARLING sounds like an endearment; DEVA could be anything.',
  },
  // #36
  {
    groups: [
      { level: 1, field: 'food', theme: 'Puddings', tiles: ['TRIFLE', 'PAVLOVA', 'ETON MESS', 'CRUMBLE'] },
      { level: 2, field: 'nature', theme: 'Bees', tiles: ['DRONE', 'QUEEN', 'WORKER', 'HIVE'] },
      { level: 3, field: 'sport', theme: 'Famous racehorses', tiles: ['RED RUM', 'ARKLE', 'DESERT ORCHID', 'FRANKEL'] },
      { level: 4, field: 'tech', theme: 'Android versions', tiles: ['KITKAT', 'NOUGAT', 'OREO', 'ECLAIR'] },
    ],
    notes: 'ECLAIR looks like a pudding, but Android needs it. DRONE sounds like tech; QUEEN is a band; KITKAT and OREO look like snacks.',
  },
  // #37
  {
    groups: [
      { level: 1, field: 'internet', theme: 'Viral videos', tiles: ['GANGNAM STYLE', 'HARLEM SHAKE', 'KEYBOARD CAT', 'CHOCOLATE RAIN'] },
      { level: 2, field: 'places', theme: 'Odd English village names', tiles: ['WETWANG', 'NETHER WALLOP', 'GREAT SNORING', 'CHEW MAGNA'] },
      { level: 3, field: 'music', theme: 'Prince songs', tiles: ['PURPLE RAIN', 'RASPBERRY BERET', 'CREAM', 'WHEN DOVES CRY'] },
      { level: 4, field: 'other', theme: 'Named after earls', tiles: ['SANDWICH', 'CARDIGAN', 'GREY', 'DERBY'] },
    ],
    notes: 'SANDWICH is a town in Kent too, but the earls need it. CHOCOLATE RAIN sounds like PURPLE RAIN; DERBY is a horse race.',
  },
  // #38
  {
    groups: [
      { level: 1, field: 'tv', theme: 'Doctor Who', tiles: ['TARDIS', 'DALEK', 'CYBERMAN', 'SONTARAN'] },
      { level: 2, field: 'tech', theme: 'Web terms', tiles: ['COOKIE', 'CACHE', 'PROXY', 'LINK'] },
      { level: 3, field: 'games', theme: 'The Legend of Zelda', tiles: ['GANON', 'EPONA', 'HYRULE', 'TRIFORCE'] },
      { level: 4, field: 'wordplay', theme: '___chef', tiles: ['SOUS', 'PASTRY', 'HEAD', 'MASTER'] },
    ],
    notes: 'LINK is the Zelda hero, but the web terms need him; MASTER is a Doctor Who villain, but ___chef needs it. COOKIE looks like food.',
  },
  // #39
  {
    groups: [
      { level: 1, field: 'sport', theme: 'Football grounds', tiles: ['ANFIELD', 'OLD TRAFFORD', 'VILLA PARK', 'GOODISON'] },
      { level: 2, field: 'other', theme: 'Airlines', tiles: ['RYANAIR', 'EASYJET', 'QANTAS', 'EMIRATES'] },
      { level: 3, field: 'places', theme: 'Channel Islands', tiles: ['JERSEY', 'GUERNSEY', 'SARK', 'ALDERNEY'] },
      { level: 4, field: 'music', theme: 'Record labels', tiles: ['PARLOPHONE', 'MOTOWN', 'CREATION', 'VIRGIN'] },
    ],
    notes: 'EMIRATES is a football ground too, but the grounds have four. VIRGIN is an airline, but the labels need it. JERSEY sounds like a football shirt.',
  },
  // #40
  {
    groups: [
      { level: 1, field: 'nature', theme: 'Snakes', tiles: ['ADDER', 'MAMBA', 'ANACONDA', 'VIPER'] },
      { level: 2, field: 'other', theme: 'Santa\'s reindeer', tiles: ['DASHER', 'PRANCER', 'BLITZEN', 'COMET'] },
      { level: 3, field: 'tech', theme: 'NASA missions', tiles: ['APOLLO', 'GEMINI', 'ARTEMIS', 'VOYAGER'] },
      { level: 4, field: 'tv', theme: 'Gladiators (2024)', tiles: ['FURY', 'LEGEND', 'GIANT', 'STEEL'] },
    ],
    notes: 'VIPER, COMET and APOLLO are all 2024 Gladiators too, but the snakes, reindeer and NASA each need theirs. GEMINI is also Google\'s AI.',
  },
  // #41
  {
    groups: [
      { level: 1, field: 'food', theme: 'Crisps', tiles: ['SKIPS', 'QUAVERS', 'WOTSITS', 'FRAZZLES'] },
      { level: 2, field: 'games', theme: 'Fortnite', tiles: ['BATTLE BUS', 'LLAMA', 'VICTORY ROYALE', 'FLOSS'] },
      { level: 3, field: 'places', theme: 'Scottish islands', tiles: ['SKYE', 'ISLAY', 'ARRAN', 'IONA'] },
      { level: 4, field: 'wordplay', theme: 'Think it over', tiles: ['PONDER', 'MUSE', 'BROOD', 'MULL'] },
    ],
    notes: 'MULL is a Scottish island too (five on the board), but "think it over" needs it. LLAMA is an animal and FLOSS a dental product.',
  },
  // #42
  {
    groups: [
      { level: 1, field: 'music', theme: '90s and 00s pop groups', tiles: ['STEPS', 'WESTLIFE', 'BUSTED', 'SUGABABES'] },
      { level: 2, field: 'tv', theme: 'Rainbow characters', tiles: ['ZIPPY', 'GEORGE', 'BUNGLE', 'GEOFFREY'] },
      { level: 3, field: 'other', theme: 'Parts of a door', tiles: ['HINGE', 'HANDLE', 'KNOCKER', 'LOCK'] },
      { level: 4, field: 'sport', theme: 'Rugby positions', tiles: ['HOOKER', 'PROP', 'FLANKER', 'WING'] },
    ],
    notes: 'LOCK is a rugby position too (five on the board), but the door needs it. STEPS could lead up to a door.',
  },
  // #43
  {
    groups: [
      { level: 1, field: 'tv', theme: 'Stranger Things', tiles: ['DUSTIN', 'HOPPER', 'DEMOGORGON', 'UPSIDE DOWN'] },
      { level: 2, field: 'games', theme: 'Valve games', tiles: ['PORTAL', 'HALF-LIFE', 'DOTA 2', 'DEADLOCK'] },
      { level: 3, field: 'wordplay', theme: 'Ocean\'s ___', tiles: ['EIGHT', 'TWELVE', 'THIRTEEN', 'ELEVEN'] },
      { level: 4, field: 'tech', theme: 'Bugs', tiles: ['MEMORY LEAK', 'RACE CONDITION', 'SEGFAULT', 'OFF BY ONE'] },
    ],
    notes: 'ELEVEN is a Stranger Things character too (five on the board), but Ocean\'s needs her. DEADLOCK is a classic bug too, but the Valve games have only four candidates and need it.',
  },
  // #44
  {
    groups: [
      { level: 1, field: 'nature', theme: 'Joints', tiles: ['KNEE', 'WRIST', 'ANKLE', 'ELBOW'] },
      { level: 2, field: 'internet', theme: 'Online shops', tiles: ['ETSY', 'EBAY', 'ASOS', 'AMAZON'] },
      { level: 3, field: 'music', theme: 'Manchester bands', tiles: ['STONE ROSES', 'JOY DIVISION', 'HAPPY MONDAYS', 'JAMES'] },
      { level: 4, field: 'wordplay', theme: '___ hop', tiles: ['BUNNY', 'BELL', 'LINDY', 'HIP'] },
    ],
    notes: 'ELBOW is a Manchester band too, and HIP a joint, but ___ hop needs HIP, so the joints need ELBOW, which leaves JAMES as the band. AMAZON is a river.',
  },
  // #45
  {
    groups: [
      { level: 1, field: 'games', theme: 'Card games', tiles: ['POKER', 'RUMMY', 'WHIST', 'CRIBBAGE'] },
      { level: 2, field: 'other', theme: 'Virtues', tiles: ['CHARITY', 'HOPE', 'FAITH', 'PATIENCE'] },
      { level: 3, field: 'tech', theme: 'Types of bridge', tiles: ['SUSPENSION', 'SWING', 'CANTILEVER', 'PONTOON'] },
      { level: 4, field: 'sport', theme: 'Racecourses', tiles: ['KEMPTON', 'SANDOWN', 'HAYDOCK', 'NEWMARKET'] },
    ],
    notes: 'PATIENCE, PONTOON and NEWMARKET are all card games too (seven on the board), but the virtues, bridges and racecourses each need theirs.',
  },
  // #46
  {
    groups: [
      { level: 1, field: 'tv', theme: 'Bake Off', tiles: ['SOGGY BOTTOM', 'SIGNATURE', 'STAR BAKER', 'TECHNICAL'] },
      { level: 2, field: 'food', theme: 'Fortified wines', tiles: ['SHERRY', 'MADEIRA', 'MARSALA', 'PORT'] },
      { level: 3, field: 'tech', theme: 'Networking', tiles: ['PACKET', 'FIREWALL', 'ROUTER', 'HANDSHAKE'] },
      { level: 4, field: 'music', theme: 'Ed Sheeran albums', tiles: ['DIVIDE', 'MULTIPLY', 'EQUALS', 'SUBTRACT'] },
    ],
    notes: 'HANDSHAKE is a Hollywood Bake Off moment, and PORT a networking word, but Bake Off has four and the wines need PORT. TECHNICAL sounds like tech.',
  },
  // #47
  {
    groups: [
      { level: 1, field: 'places', theme: 'Cornish towns', tiles: ['ST IVES', 'PADSTOW', 'NEWQUAY', 'FALMOUTH'] },
      { level: 2, field: 'food', theme: 'Mushrooms', tiles: ['PORTOBELLO', 'OYSTER', 'SHIITAKE', 'ENOKI'] },
      { level: 3, field: 'music', theme: 'Musicals', tiles: ['WICKED', 'CATS', 'MATILDA', 'HAMILTON'] },
      { level: 4, field: 'sport', theme: 'F1 world champions', tiles: ['SENNA', 'PROST', 'MANSELL', 'BUTTON'] },
    ],
    notes: 'HAMILTON is an F1 champion too (five on the board), but the musicals need it. BUTTON is a mushroom, but the mushrooms have four. PORTOBELLO is a London road; OYSTER a Tube card.',
  },
  // #48
  {
    groups: [
      { level: 1, field: 'tv', theme: 'Teletubbies', tiles: ['TINKY WINKY', 'DIPSY', 'LAA-LAA', 'PO'] },
      { level: 2, field: 'other', theme: 'Shades of blue', tiles: ['NAVY', 'TEAL', 'CYAN', 'COBALT'] },
      { level: 3, field: 'tech', theme: 'Microsoft products', tiles: ['TEAMS', 'EXCEL', 'OUTLOOK', 'AZURE'] },
      { level: 4, field: 'games', theme: 'Final Fantasy VII', tiles: ['TIFA', 'AERITH', 'SEPHIROTH', 'CLOUD'] },
    ],
    notes: 'AZURE is a shade of blue too (five on the board), but Microsoft needs it. CLOUD sounds like a Microsoft service; PO is a river.',
  },
  // #49
  {
    groups: [
      { level: 1, field: 'places', theme: 'English counties', tiles: ['ESSEX', 'DORSET', 'SUFFOLK', 'KENT'] },
      { level: 2, field: 'food', theme: 'Cheeses', tiles: ['STILTON', 'CAERPHILLY', 'CHESHIRE', 'LANCASHIRE'] },
      { level: 3, field: 'music', theme: 'ABBA songs', tiles: ['WATERLOO', 'MAMMA MIA', 'SOS', 'FERNANDO'] },
      { level: 4, field: 'other', theme: 'Superhero surnames', tiles: ['WAYNE', 'PARKER', 'STARK', 'BANNER'] },
    ],
    notes: 'CHESHIRE and LANCASHIRE are counties too, and KENT is Superman\'s surname, but the cheeses need both counties, so the counties need KENT. WATERLOO is a station.',
  },
  // #50
  {
    groups: [
      { level: 1, field: 'internet', theme: 'Apps', tiles: ['SNAPCHAT', 'TIKTOK', 'REDDIT', 'DISCORD'] },
      { level: 2, field: 'other', theme: 'Sewing kit', tiles: ['NEEDLE', 'BOBBIN', 'PIN', 'THREADS'] },
      { level: 3, field: 'games', theme: 'Pokémon types', tiles: ['PSYCHIC', 'DRAGON', 'FAIRY', 'GHOST'] },
      { level: 4, field: 'wordplay', theme: 'Informers', tiles: ['RAT', 'NARK', 'SNITCH', 'GRASS'] },
    ],
    notes: 'THREADS is an app and GRASS a Pokémon type, but the sewing kit and informers each need theirs. SNITCH is also from Quidditch; PIN sounds tech.',
  },
  // #51
  {
    groups: [
      { level: 1, field: 'other', theme: 'UK phone numbers', tiles: ['999', '111', '112', '101'] },
      { level: 2, field: 'tech', theme: 'HTTP status codes', tiles: ['404', '500', '418', '403'] },
      { level: 3, field: 'music', theme: 'Bands with numbers', tiles: ['UB40', 'EAST 17', 'SUM 41', 'BLINK-182'] },
      { level: 4, field: 'sport', theme: 'Famous sporting numbers', tiles: ['180', '147', '1966', '9.58'] },
    ],
    notes: '101 is an HTTP status too (Switching Protocols), but the codes have four. 180 sits next to BLINK-182; 1966 could be a phone number.',
  },
  // #52
  {
    groups: [
      { level: 1, field: 'food', theme: 'Breakfast cereals', tiles: ['WEETABIX', 'SHREDDIES', 'CHEERIOS', 'FROSTIES'] },
      { level: 2, field: 'nature', theme: 'Trees', tiles: ['OAK', 'BIRCH', 'WILLOW', 'YEW'] },
      { level: 3, field: 'other', theme: 'Eye colours', tiles: ['GREEN', 'BROWN', 'AMBER', 'HAZEL'] },
      { level: 4, field: 'games', theme: 'Pokémon anime characters', tiles: ['MISTY', 'BROCK', 'JESSIE', 'ASH'] },
    ],
    notes: 'ASH and HAZEL are trees too (six on the board), but the Pokémon and eye colours each need theirs. CHEERIOS is a goodbye; AMBER a traffic light.',
  },
  // #53
  {
    groups: [
      { level: 1, field: 'tv', theme: 'The IT Crowd', tiles: ['ROY', 'JEN', 'DOUGLAS', 'DENHOLM'] },
      { level: 2, field: 'other', theme: 'Supermodels', tiles: ['CAMPBELL', 'CRAWFORD', 'SCHIFFER', 'MOSS'] },
      { level: 3, field: 'music', theme: 'Sheffield bands', tiles: ['ARCTIC MONKEYS', 'HUMAN LEAGUE', 'DEF LEPPARD', 'ABC'] },
      { level: 4, field: 'sport', theme: 'England 1966', tiles: ['HURST', 'STILES', 'MOORE', 'BANKS'] },
    ],
    notes: 'MOSS is in The IT Crowd too (five on the board), but the supermodels need her. BANKS (Tyra) is a supermodel, but they have four.',
  },
  // #54
  {
    groups: [
      { level: 1, field: 'internet', theme: 'YouTubers', tiles: ['KSI', 'ZOELLA', 'PEWDIEPIE', 'MRBEAST'] },
      { level: 2, field: 'music', theme: 'UK rappers', tiles: ['STORMZY', 'SKEPTA', 'AITCH', 'DAVE'] },
      { level: 3, field: 'games', theme: 'Street Fighter', tiles: ['RYU', 'BLANKA', 'ZANGIEF', 'GUILE'] },
      { level: 4, field: 'sport', theme: 'Class of \'92', tiles: ['SCHOLES', 'NEVILLE', 'BUTT', 'GIGGS'] },
    ],
    notes: 'GIGGS is a UK rapper too (five on the board), but the Class of \'92 needs Ryan. KSI raps too, but the YouTubers need him. DAVE is also a TV channel; GUILE a word for cunning.',
  },
  // #55
  {
    groups: [
      { level: 1, field: 'other', theme: 'Hats', tiles: ['TRILBY', 'BOWLER', 'STETSON', 'BEANIE'] },
      { level: 2, field: 'nature', theme: 'Penguins', tiles: ['EMPEROR', 'ADELIE', 'CHINSTRAP', 'MACARONI'] },
      { level: 3, field: 'places', theme: 'Canals', tiles: ['SUEZ', 'KIEL', 'CORINTH', 'PANAMA'] },
      { level: 4, field: 'tech', theme: 'Linux distros', tiles: ['UBUNTU', 'DEBIAN', 'FEDORA', 'GENTOO'] },
    ],
    notes: 'FEDORA and PANAMA are hats and GENTOO is a penguin, but the hats and penguins have four each, while Linux and the canals need them. MACARONI looks like pasta; BOWLER is a cricketer.',
  },
  // #56
  {
    groups: [
      { level: 1, field: 'food', theme: 'Ice lollies', tiles: ['FAB', 'CALIPPO', 'SOLERO', 'FEAST'] },
      { level: 2, field: 'games', theme: 'Kids\' action games', tiles: ['OPERATION', 'MOUSE TRAP', 'BUCKAROO', 'TWISTER'] },
      { level: 3, field: 'nature', theme: 'Birds of prey', tiles: ['KESTREL', 'HARRIER', 'OSPREY', 'BUZZARD'] },
      { level: 4, field: 'other', theme: 'Champagne bottle sizes', tiles: ['JEROBOAM', 'METHUSELAH', 'BALTHAZAR', 'MAGNUM'] },
    ],
    notes: 'TWISTER and MAGNUM are ice lollies too (six on the board), but the games and the bottles each need theirs. HARRIER and OSPREY are military aircraft too.',
  },
  // #57
  {
    groups: [
      { level: 1, field: 'sport', theme: 'Football terms', tiles: ['OFFSIDE', 'HAT-TRICK', 'VAR', 'PENALTY'] },
      { level: 2, field: 'internet', theme: 'Dating app slang', tiles: ['GHOSTING', 'LOVE BOMBING', 'SWIPE', 'CATFISH'] },
      { level: 3, field: 'wordplay', theme: '___stick', tiles: ['JOY', 'LIP', 'CHOP', 'MATCH'] },
      { level: 4, field: 'places', theme: 'London markets', tiles: ['BOROUGH', 'BRICK LANE', 'COLUMBIA ROAD', 'SMITHFIELD'] },
    ],
    notes: 'MATCH sounds like football and dating apps, but ___stick needs it. CATFISH is a fish; BOROUGH sounds like a council.',
  },
  // #58
  {
    groups: [
      { level: 1, field: 'nature', theme: 'Male animals', tiles: ['BOAR', 'STAG', 'GANDER', 'COB'] },
      { level: 2, field: 'tech', theme: 'Inside a PC', tiles: ['CPU', 'GPU', 'SSD', 'RAM'] },
      { level: 3, field: 'food', theme: 'Curries', tiles: ['KORMA', 'BALTI', 'JALFREZI', 'VINDALOO'] },
      { level: 4, field: 'music', theme: 'Canadian singers', tiles: ['BIEBER', 'SHANIA', 'ALANIS', 'DRAKE'] },
    ],
    notes: 'RAM and DRAKE are male animals too (six on the board), but the PC and the Canadians each need theirs. VINDALOO is also a football song.',
  },
  // #59
  {
    groups: [
      { level: 1, field: 'games', theme: 'Arcade games', tiles: ['PAC-MAN', 'FROGGER', 'GALAGA', 'ASTEROIDS'] },
      { level: 2, field: 'other', theme: 'Shakespeare plays', tiles: ['MACBETH', 'OTHELLO', 'CORIOLANUS', 'KING LEAR'] },
      { level: 3, field: 'places', theme: 'Settlements', tiles: ['VILLAGE', 'TOWN', 'CITY', 'HAMLET'] },
      { level: 4, field: 'tech', theme: 'Land Rovers', tiles: ['DISCOVERY', 'EVOQUE', 'VELAR', 'DEFENDER'] },
    ],
    notes: 'DEFENDER is an arcade game and HAMLET a Shakespeare play, but those groups have four, so the Land Rovers and settlements need them. OTHELLO is a board game.',
  },
  // #60
  {
    groups: [
      { level: 1, field: 'other', theme: 'Hairstyles', tiles: ['MULLET', 'QUIFF', 'BOB', 'FRINGE'] },
      { level: 2, field: 'sport', theme: 'Winter Olympic sports', tiles: ['LUGE', 'SKELETON', 'BIATHLON', 'CURLING'] },
      { level: 3, field: 'music', theme: 'UK music festivals', tiles: ['READING', 'LATITUDE', 'WIRELESS', 'DOWNLOAD'] },
      { level: 4, field: 'internet', theme: 'Viral challenges', tiles: ['ICE BUCKET', 'MANNEQUIN', 'BOTTLE FLIP', 'TEN YEAR'] },
    ],
    notes: 'FRINGE is a festival too (five on the board), but the hairstyles need it. CURLING sounds like hair; DOWNLOAD and WIRELESS sound like tech.',
  },
  // #61
  {
    groups: [
      { level: 1, field: 'other', theme: 'Months', tiles: ['JUNE', 'AUGUST', 'APRIL', 'JULY'] },
      { level: 2, field: 'tv', theme: 'Top Gear', tiles: ['CLARKSON', 'HAMMOND', 'STIG', 'MAY'] },
      { level: 3, field: 'tech', theme: 'Programming keywords', tiles: ['WHILE', 'RETURN', 'CATCH', 'VOID'] },
      { level: 4, field: 'wordplay', theme: 'Drill commands', tiles: ['HALT', 'AT EASE', 'ATTENTION', 'MARCH'] },
    ],
    notes: 'MAY and MARCH are months too (six on the board), but Top Gear and the drill commands each need theirs. HALT sounds like a programming word.',
  },
  // #62
  {
    groups: [
      { level: 1, field: 'music', theme: 'One-name singers', tiles: ['ADELE', 'DIDO', 'BJÖRK', 'MOBY'] },
      { level: 2, field: 'nature', theme: 'Marine mammals', tiles: ['WALRUS', 'DOLPHIN', 'MANATEE', 'SEAL'] },
      { level: 3, field: 'places', theme: 'Lake District lakes', tiles: ['WINDERMERE', 'ULLSWATER', 'CONISTON', 'GRASMERE'] },
      { level: 4, field: 'games', theme: 'D&D classes', tiles: ['BARD', 'CLERIC', 'RANGER', 'BARBARIAN'] },
    ],
    notes: 'SEAL is a one-name singer too (five on the board), but the marine mammals need him. MOBY sounds like a whale; RANGER like a football club.',
  },
  // #63
  {
    groups: [
      { level: 1, field: 'tv', theme: 'Comedy game shows', tiles: ['QI', 'WILTY', 'TASKMASTER', '8 OUT OF 10 CATS'] },
      { level: 2, field: 'other', theme: 'Peter Pan characters', tiles: ['SMEE', 'WENDY', 'TINKER BELL', 'NANA'] },
      { level: 3, field: 'sport', theme: 'Boxing punches', tiles: ['JAB', 'UPPERCUT', 'CROSS', 'HOOK'] },
      { level: 4, field: 'internet', theme: 'Wordle spin-offs', tiles: ['QUORDLE', 'HEARDLE', 'NERDLE', 'WORLDLE'] },
    ],
    notes: 'HOOK is a Peter Pan character too (five on the board), but the punches need it. CROSS also sounds like football.',
  },
  // #64
  {
    groups: [
      { level: 1, field: 'food', theme: 'Cheeseboard', tiles: ['CHUTNEY', 'GRAPES', 'CELERY', 'CRACKERS'] },
      { level: 2, field: 'places', theme: 'Tube stations', tiles: ['CHALK FARM', 'MILE END', 'PIMLICO', 'MOORGATE'] },
      { level: 3, field: 'music', theme: 'Madness songs', tiles: ['OUR HOUSE', 'BAGGY TROUSERS', 'ONE STEP BEYOND', 'HOUSE OF FUN'] },
      { level: 4, field: 'wordplay', theme: 'Mad', tiles: ['BONKERS', 'LOOPY', 'POTTY', 'BARKING'] },
    ],
    notes: 'BARKING is a Tube station too (five on the board), but "mad" needs it. CRACKERS means mad too, but the cheeseboard needs it. Madness the band sits next to the mad words.',
  },
  // #65
  {
    groups: [
      { level: 1, field: 'nature', theme: 'Rocks', tiles: ['PUMICE', 'SLATE', 'MARBLE', 'SHALE'] },
      { level: 2, field: 'internet', theme: 'Twitter terms', tiles: ['FAIL WHALE', 'BLUE TICK', 'HASHTAG', 'RETWEET'] },
      { level: 3, field: 'places', theme: 'Welsh towns', tiles: ['BALA', 'TENBY', 'CONWY', 'FLINT'] },
      { level: 4, field: 'games', theme: 'Minecraft blocks', tiles: ['REDSTONE', 'GLOWSTONE', 'OBSIDIAN', 'BEDROCK'] },
    ],
    notes: 'OBSIDIAN, BEDROCK and FLINT are all rocks too (seven on the board), but the rocks have four, so Minecraft and the Welsh towns take theirs.',
  },
  // #66
  {
    groups: [
      { level: 1, field: 'other', theme: 'Bedding', tiles: ['DUVET', 'PILLOW', 'VALANCE', 'THROW'] },
      { level: 2, field: 'music', theme: 'The ___ (bands)', tiles: ['KILLERS', 'STROKES', 'CURE', 'SPECIALS'] },
      { level: 3, field: 'tech', theme: 'Google products', tiles: ['MAPS', 'GMAIL', 'PIXEL', 'SHEETS'] },
      { level: 4, field: 'wordplay', theme: '___ egg', tiles: ['SCOTCH', 'EASTER', 'CREME', 'NEST'] },
    ],
    notes: 'SHEETS is bedding too (five on the board), but Google needs it. NEST is a Google product too, but Google has four, so it makes a nest egg. SPECIALS sounds like a menu.',
  },
  // #67
  {
    groups: [
      { level: 1, field: 'food', theme: 'Chocolate biscuits', tiles: ['BLUE RIBAND', 'BREAKAWAY', 'TAXI', 'PENGUIN'] },
      { level: 2, field: 'games', theme: 'Playing cards', tiles: ['ACE', 'JACK', 'KING', 'JOKER'] },
      { level: 3, field: 'internet', theme: 'Cryptocurrencies', tiles: ['BITCOIN', 'ETHEREUM', 'DOGECOIN', 'SOLANA'] },
      { level: 4, field: 'tv', theme: 'Batman villains', tiles: ['RIDDLER', 'BANE', 'CATWOMAN', 'SCARECROW'] },
    ],
    notes: 'JOKER and PENGUIN are Batman villains too (six on the board), but the cards need JOKER and the biscuits need PENGUIN.',
  },
  // #68
  {
    groups: [
      { level: 1, field: 'nature', theme: 'Flowers', tiles: ['TULIP', 'DAFFODIL', 'BLUEBELL', 'POPPY'] },
      { level: 2, field: 'places', theme: 'Seaside towns', tiles: ['MARGATE', 'WHITBY', 'SKEGNESS', 'CROMER'] },
      { level: 3, field: 'other', theme: 'Parts of the eye', tiles: ['PUPIL', 'RETINA', 'CORNEA', 'IRIS'] },
      { level: 4, field: 'music', theme: 'Coldplay songs', tiles: ['YELLOW', 'CLOCKS', 'FIX YOU', 'PARADISE'] },
    ],
    notes: 'IRIS is a flower too (five on the board), but the eye needs it. YELLOW sounds like a daffodil and PARADISE like a seaside town.',
  },
  // #69
  {
    groups: [
      { level: 1, field: 'tech', theme: 'Keyboard shortcuts', tiles: ['COPY', 'PASTE', 'UNDO', 'REDO'] },
      { level: 2, field: 'tv', theme: 'On a film set', tiles: ['ACTION', 'WRAP', 'ROLL', 'CUT'] },
      { level: 3, field: 'sport', theme: 'Goalkeeping', tiles: ['PARRY', 'PUNCH', 'CLAIM', 'SAVE'] },
      { level: 4, field: 'wordplay', theme: '___ screen', tiles: ['SPLIT', 'SMOKE', 'SUN', 'PRINT'] },
    ],
    notes: 'CUT, SAVE and PRINT are all keyboard shortcuts too (seven on the board), but the film set, goalkeeping and ___ screen each need theirs.',
  },
  // #70
  {
    groups: [
      { level: 1, field: 'places', theme: 'Scottish cities', tiles: ['GLASGOW', 'STIRLING', 'INVERNESS', 'PERTH'] },
      { level: 2, field: 'food', theme: 'Cakes', tiles: ['BATTENBERG', 'SIMNEL', 'LARDY', 'DUNDEE'] },
      { level: 3, field: 'music', theme: 'Queen songs', tiles: ['RADIO GA GA', 'KILLER QUEEN', 'UNDER PRESSURE', 'FLASH'] },
      { level: 4, field: 'internet', theme: 'Memes', tiles: ['STONKS', 'GALAXY BRAIN', 'BIG CHUNGUS', 'TROLLFACE'] },
    ],
    notes: 'DUNDEE is a Scottish city too (five on the board), but the cakes need it. PERTH is also in Australia; FLASH is a superhero.',
  },
  // #71
  {
    groups: [
      { level: 1, field: 'nature', theme: 'African mammals', tiles: ['HIPPO', 'GIRAFFE', 'MEERKAT', 'ZEBRA'] },
      { level: 2, field: 'tech', theme: 'Voice assistants', tiles: ['SIRI', 'ALEXA', 'BIXBY', 'CORTANA'] },
      { level: 3, field: 'games', theme: 'Halo', tiles: ['MASTER CHIEF', 'ARBITER', 'SPARTAN', 'WARTHOG'] },
      { level: 4, field: 'wordplay', theme: 'Pedestrian crossings', tiles: ['PELICAN', 'PUFFIN', 'TOUCAN', 'PEGASUS'] },
    ],
    notes: 'CORTANA is from Halo too, and WARTHOG and ZEBRA are African animals, but the assistants need CORTANA, Halo needs WARTHOG and the animals need ZEBRA, so the crossings are the other four.',
  },
  // #72
  {
    groups: [
      { level: 1, field: 'tv', theme: 'Friends', tiles: ['RACHEL', 'MONICA', 'PHOEBE', 'CHANDLER'] },
      { level: 2, field: 'nature', theme: 'Baby animals', tiles: ['CUB', 'FOAL', 'CYGNET', 'JOEY'] },
      { level: 3, field: 'music', theme: 'Motown acts', tiles: ['SUPREMES', 'FOUR TOPS', 'COMMODORES', 'MIRACLES'] },
      { level: 4, field: 'internet', theme: 'Old social networks', tiles: ['VINE', 'BEBO', 'MYSPACE', 'FRIENDS REUNITED'] },
    ],
    notes: 'JOEY is in Friends too (five on the board), but the baby animals need him. FRIENDS REUNITED sounds like the show; VINE is a plant.',
  },
  // #73
  {
    groups: [
      { level: 1, field: 'sport', theme: 'London football clubs', tiles: ['FULHAM', 'BRENTFORD', 'MILLWALL', 'CHELSEA'] },
      { level: 2, field: 'tech', theme: 'Car makers', tiles: ['SKODA', 'KIA', 'SEAT', 'VAUXHALL'] },
      { level: 3, field: 'wordplay', theme: 'Prince ___', tiles: ['CHARMING', 'HARRY', 'PHILIP', 'ALBERT'] },
      { level: 4, field: 'places', theme: 'Thames bridges', tiles: ['LAMBETH', 'SOUTHWARK', 'BATTERSEA', 'TOWER'] },
    ],
    notes: 'CHELSEA, VAUXHALL and ALBERT are all Thames bridges too (seven on the board), but the clubs, car makers and princes each need theirs.',
  },
  // #74
  {
    groups: [
      { level: 1, field: 'games', theme: 'Sonic characters', tiles: ['SONIC', 'KNUCKLES', 'ROBOTNIK', 'TAILS'] },
      { level: 2, field: 'nature', theme: 'Kinds of fox', tiles: ['ARCTIC', 'FENNEC', 'RED', 'GREY'] },
      { level: 3, field: 'music', theme: 'Amy Winehouse songs', tiles: ['REHAB', 'VALERIE', 'BACK TO BLACK', 'STRONGER THAN ME'] },
      { level: 4, field: 'wordplay', theme: '___ boxing', tiles: ['KICK', 'THAI', 'CHESS', 'SHADOW'] },
    ],
    notes: 'SHADOW is a Sonic character too (five on the board), but ___ boxing needs him. TAILS is a fox, but not a kind of fox, and Sonic needs him.',
  },
  // #75
  {
    groups: [
      { level: 1, field: 'tech', theme: 'Units', tiles: ['WATT', 'VOLT', 'JOULE', 'KELVIN'] },
      { level: 2, field: 'tv', theme: 'Star Trek', tiles: ['SPOCK', 'PICARD', 'WORF', 'ENTERPRISE'] },
      { level: 3, field: 'sport', theme: 'Dutch footballers', tiles: ['CRUYFF', 'BERGKAMP', 'VAN DIJK', 'ROBBEN'] },
      { level: 4, field: 'other', theme: 'Car hire', tiles: ['AVIS', 'SIXT', 'EUROPCAR', 'HERTZ'] },
    ],
    notes: 'HERTZ is a unit too and ENTERPRISE a car hire firm (five candidates each), but Star Trek has only four and needs ENTERPRISE, so car hire needs HERTZ.',
  },
  // #76
  {
    groups: [
      { level: 1, field: 'places', theme: 'National parks', tiles: ['DARTMOOR', 'EXMOOR', 'NEW FOREST', 'CAIRNGORMS'] },
      { level: 2, field: 'internet', theme: 'Emoji', tiles: ['FACEPALM', 'SHRUG', 'SKULL', 'EGGPLANT'] },
      { level: 3, field: 'games', theme: 'Animal Crossing', tiles: ['TOM NOOK', 'ISABELLE', 'BLATHERS', 'CELESTE'] },
      { level: 4, field: 'nature', theme: 'Has horns', tiles: ['VIKING', 'GOAT', 'DEVIL', 'UNICORN'] },
    ],
    notes: 'GOAT, DEVIL and UNICORN are all emoji too (seven on the board), but the emoji group already has four. VIKING horns are a myth, but the look is the point.',
  },
  // #77
  {
    groups: [
      { level: 1, field: 'sport', theme: 'F1 circuits', tiles: ['MONZA', 'SPA', 'IMOLA', 'SUZUKA'] },
      { level: 2, field: 'nature', theme: 'Trees', tiles: ['REDWOOD', 'BAOBAB', 'MONKEY PUZZLE', 'SEQUOIA'] },
      { level: 3, field: 'places', theme: 'US national parks', tiles: ['ZION', 'DENALI', 'EVERGLADES', 'YOSEMITE'] },
      { level: 4, field: 'tech', theme: 'macOS versions', tiles: ['MOJAVE', 'CATALINA', 'VENTURA', 'SONOMA'] },
    ],
    notes: 'SEQUOIA and YOSEMITE are macOS versions too, and SEQUOIA and REDWOOD are national parks, but macOS has four, so the parks need YOSEMITE and the trees need SEQUOIA and REDWOOD. SONOMA has a racetrack too, but the circuits are F1 ones.',
  },
  // #78
  {
    groups: [
      { level: 1, field: 'nature', theme: 'Fingers', tiles: ['THUMB', 'INDEX', 'MIDDLE', 'LITTLE'] },
      { level: 2, field: 'places', theme: 'Scottish rivers', tiles: ['TAY', 'SPEY', 'FORTH', 'TWEED'] },
      { level: 3, field: 'internet', theme: '2000s online games', tiles: ['RUNESCAPE', 'HABBO', 'NEOPETS', 'CLUB PENGUIN'] },
      { level: 4, field: 'games', theme: 'Pac-Man ghosts', tiles: ['BLINKY', 'INKY', 'PINKY', 'CLYDE'] },
    ],
    notes: 'PINKY is another name for the little finger and CLYDE a Scottish river, but the fingers and rivers have four each, and Pac-Man needs both.',
  },
  // #79
  {
    groups: [
      { level: 1, field: 'food', theme: 'Sugars', tiles: ['CASTER', 'ICING', 'DEMERARA', 'MUSCOVADO'] },
      { level: 2, field: 'wordplay', theme: 'Christmas', tiles: ['YULE', 'XMAS', 'YULETIDE', 'NOEL'] },
      { level: 3, field: 'music', theme: 'Spice Girls\' first names', tiles: ['GERI', 'EMMA', 'VICTORIA', 'MEL'] },
      { level: 4, field: 'tv', theme: 'Bake Off presenters', tiles: ['SANDI', 'MATT', 'ALISON', 'SUE'] },
    ],
    notes: 'NOEL and MEL have both presented Bake Off too (six on the board), but Christmas needs NOEL and the Spice Girls need MEL.',
  },
  // #80
  {
    groups: [
      { level: 1, field: 'games', theme: 'Classic board games', tiles: ['DRAUGHTS', 'BACKGAMMON', 'LUDO', 'GO'] },
      { level: 2, field: 'places', theme: 'Indonesian islands', tiles: ['BALI', 'SUMATRA', 'LOMBOK', 'JAVA'] },
      { level: 3, field: 'wordplay', theme: 'Potions', tiles: ['TONIC', 'PHILTRE', 'BREW', 'ELIXIR'] },
      { level: 4, field: 'tech', theme: 'Programming languages', tiles: ['KOTLIN', 'HASKELL', 'LUA', 'DART'] },
    ],
    notes: 'GO, JAVA and ELIXIR are all programming languages too (seven on the board), but the board games, islands and potions each need theirs.',
  },
  // #81
  {
    groups: [
      { level: 1, field: 'music', theme: 'Bond themes', tiles: ['SKYFALL', 'GOLDFINGER', 'LIVE AND LET DIE', 'NO TIME TO DIE'] },
      { level: 2, field: 'tv', theme: 'BBC spy dramas', tiles: ['SPOOKS', 'KILLING EVE', 'BODYGUARD', 'THE CAPTURE'] },
      { level: 3, field: 'wordplay', theme: 'Ghosts', tiles: ['PHANTOM', 'WRAITH', 'SHADE', 'SPECTRE'] },
      { level: 4, field: 'games', theme: 'N64 games', tiles: ['BLAST CORPS', 'PILOTWINGS', 'WAVE RACE', 'GOLDENEYE'] },
    ],
    notes: 'SPECTRE is a Bond film and GOLDENEYE a Bond theme too, but the ghosts and N64 need them. SPOOKS sounds like ghosts, but the spy dramas need it.',
  },
  // #82
  {
    groups: [
      { level: 1, field: 'nature', theme: 'Birds', tiles: ['JAY', 'ROOK', 'FINCH', 'WREN'] },
      { level: 2, field: 'wordplay', theme: 'Yorkshire ___', tiles: ['PUDDING', 'TERRIER', 'TEA', 'DALES'] },
      { level: 3, field: 'tech', theme: 'App banks', tiles: ['MONZO', 'REVOLUT', 'CHASE', 'STARLING'] },
      { level: 4, field: 'places', theme: 'Yorkshire towns', tiles: ['SKIPTON', 'BARNSLEY', 'SELBY', 'HALIFAX'] },
    ],
    notes: 'STARLING is a bird too (five on the board), but the app banks need it. HALIFAX is a bank, but the app banks have four. ROOK is a chess piece.',
  },
  // #83
  {
    groups: [
      { level: 1, field: 'tv', theme: 'Peaky Blinders', tiles: ['TOMMY', 'ARTHUR', 'POLLY', 'GRACE'] },
      { level: 2, field: 'tech', theme: 'Farm machinery', tiles: ['COMBINE', 'TRACTOR', 'BALER', 'REAPER'] },
      { level: 3, field: 'games', theme: 'Overwatch heroes', tiles: ['TRACER', 'GENJI', 'ZARYA', 'JUNKRAT'] },
      { level: 4, field: 'wordplay', theme: 'Forgiveness', tiles: ['CLEMENCY', 'LENIENCY', 'PARDON', 'MERCY'] },
    ],
    notes: 'MERCY and REAPER are Overwatch heroes too (six on the board), but forgiveness and the farm need them. GRACE fits forgiveness, but Peaky Blinders needs her.',
  },
  // #84
  {
    groups: [
      { level: 1, field: 'food', theme: 'Beers', tiles: ['LAGER', 'STOUT', 'PORTER', 'BITTER'] },
      { level: 2, field: 'music', theme: 'Blur songs', tiles: ['SONG 2', 'PARKLIFE', 'COUNTRY HOUSE', 'BEETLEBUM'] },
      { level: 3, field: 'internet', theme: 'Email', tiles: ['SUBJECT', 'INBOX', 'BCC', 'DRAFT'] },
      { level: 4, field: 'tv', theme: 'Monty Python sketches', tiles: ['DEAD PARROT', 'SILLY WALKS', 'LUMBERJACK', 'SPAM'] },
    ],
    notes: 'SPAM belongs in an inbox and DRAFT is a beer, but the beers have four and Monty Python needs SPAM, so email needs DRAFT.',
  },
  // #85
  {
    groups: [
      { level: 1, field: 'food', theme: 'Full English', tiles: ['EGGS', 'TOAST', 'HASH BROWN', 'BACON'] },
      { level: 2, field: 'places', theme: 'Lancashire towns', tiles: ['BURNLEY', 'BLACKBURN', 'CLITHEROE', 'CHORLEY'] },
      { level: 3, field: 'other', theme: 'British painters', tiles: ['HOCKNEY', 'TURNER', 'CONSTABLE', 'FREUD'] },
      { level: 4, field: 'tech', theme: 'Computing pioneers', tiles: ['TURING', 'LOVELACE', 'BABBAGE', 'HOPPER'] },
    ],
    notes: 'BACON is a British painter too, and HOPPER a painter, but the breakfast needs BACON and the pioneers need Grace Hopper. CONSTABLE is a police rank; FREUD a psychologist.',
  },
  // #86
  {
    groups: [
      { level: 1, field: 'wordplay', theme: '___ scheme', tiles: ['PONZI', 'COLOUR', 'RHYME', 'PYRAMID'] },
      { level: 2, field: 'games', theme: 'RPG armour', tiles: ['HELM', 'GREAVES', 'CHAINMAIL', 'GAUNTLET'] },
      { level: 3, field: 'music', theme: 'Pink Floyd albums', tiles: ['ANIMALS', 'MEDDLE', 'UMMAGUMMA', 'THE WALL'] },
      { level: 4, field: 'tv', theme: 'Original Gladiators events', tiles: ['HANG TOUGH', 'DUEL', 'ELIMINATOR', 'POWERBALL'] },
    ],
    notes: 'PYRAMID, GAUNTLET and THE WALL were all Gladiators events too (seven on the board), but the schemes, armour and Pink Floyd each need theirs.',
  },
  // #87
  {
    groups: [
      { level: 1, field: 'places', theme: 'Scottish lochs', tiles: ['NESS', 'LOMOND', 'KATRINE', 'AWE'] },
      { level: 2, field: 'internet', theme: 'Browser terms', tiles: ['CACHE', 'TAB', 'HISTORY', 'BOOKMARK'] },
      { level: 3, field: 'nature', theme: 'Cloud types', tiles: ['CUMULUS', 'CIRRUS', 'STRATUS', 'LENTICULAR'] },
      { level: 4, field: 'wordplay', theme: 'Borrowed from Dutch', tiles: ['YACHT', 'SKIPPER', 'BOSS', 'COOKIE'] },
    ],
    notes: 'COOKIE is a browser term too (five on the board), but it comes from the Dutch koekje and the Dutch group has only four. CACHE is borrowed too, but from French. YACHT and SKIPPER look like a sailing group on a loch.',
  },
  // #88
  {
    groups: [
      { level: 1, field: 'other', theme: 'Greek letters', tiles: ['GAMMA', 'OMEGA', 'EPSILON', 'DELTA'] },
      { level: 2, field: 'internet', theme: 'Twitch terms', tiles: ['EMOTE', 'RAID', 'CLIP', 'VOD'] },
      { level: 3, field: 'games', theme: 'Half-Life', tiles: ['CROWBAR', 'HEADCRAB', 'BLACK MESA', 'LAMBDA'] },
      { level: 4, field: 'tech', theme: 'Software release channels', tiles: ['NIGHTLY', 'CANARY', 'STABLE', 'BETA'] },
    ],
    notes: 'BETA and LAMBDA are Greek letters too (six on the board), but the release channels have only four and need BETA, and Half-Life needs LAMBDA. CANARY is a bird; RAID is an MMO term.',
  },
  // #89
  {
    groups: [
      { level: 1, field: 'food', theme: 'Teatime bakes', tiles: ['CRUMPET', 'CROISSANT', 'SCONE', 'MUFFIN'] },
      { level: 2, field: 'places', theme: 'Essex towns', tiles: ['BASILDON', 'BRAINTREE', 'CLACTON', 'HARLOW'] },
      { level: 3, field: 'wordplay', theme: 'Bingo calls', tiles: ['LEGS ELEVEN', 'KELLY\'S EYE', 'TWO LITTLE DUCKS', 'CLICKETY CLICK'] },
      { level: 4, field: 'tv', theme: 'Bluey', tiles: ['BLUEY', 'BANDIT', 'CHILLI', 'BINGO'] },
    ],
    notes: 'MUFFIN is in Bluey too (five on the board), but the bakes need her. BINGO looks as if it belongs with the bingo calls, but they have four. CHILLI looks like food.',
  },
  // #90
  {
    groups: [
      { level: 1, field: 'nature', theme: 'Natural disasters', tiles: ['FLOOD', 'TSUNAMI', 'AVALANCHE', 'QUAKE'] },
      { level: 2, field: 'games', theme: '90s PC games', tiles: ['DOOM', 'MYST', 'LEMMINGS', 'WORMS'] },
      { level: 3, field: 'music', theme: 'Metal bands', tiles: ['SLAYER', 'MEGADETH', 'ANTHRAX', 'PANTERA'] },
      { level: 4, field: 'internet', theme: 'Online verbs', tiles: ['LURK', 'TROLL', 'STAN', 'VIBE'] },
    ],
    notes: 'QUAKE is a 90s PC game too (five on the board), but the disasters need it. DOOM sounds like a disaster; ANTHRAX like one too; TROLL is a creature.',
  },
  // #91
  {
    groups: [
      { level: 1, field: 'food', theme: 'Pies', tiles: ['SHEPHERD\'S', 'COTTAGE', 'FISH', 'STEAK AND KIDNEY'] },
      { level: 2, field: 'wordplay', theme: 'Facial hair', tiles: ['GOATEE', 'MOUSTACHE', 'STUBBLE', 'BEARD'] },
      { level: 3, field: 'tv', theme: 'Ted Lasso', tiles: ['KEELEY', 'REBECCA', 'NATE', 'ROY'] },
      { level: 4, field: 'places', theme: 'London parks', tiles: ['HYDE', 'GREENWICH', 'HOLLAND', 'RICHMOND'] },
    ],
    notes: 'BEARD (the coach) and RICHMOND (the club) are from Ted Lasso too, but Ted Lasso has four, so they are facial hair and a park. HOLLAND sounds like a country.',
  },
  // #92
  {
    groups: [
      { level: 1, field: 'internet', theme: 'Video call apps', tiles: ['ZOOM', 'SKYPE', 'TEAMS', 'FACETIME'] },
      { level: 2, field: 'music', theme: 'Prodigy songs', tiles: ['POISON', 'BREATHE', 'OUT OF SPACE', 'VOODOO PEOPLE'] },
      { level: 3, field: 'tech', theme: 'Amazon devices and services', tiles: ['ECHO', 'FIRE STICK', 'PRIME', 'RING'] },
      { level: 4, field: 'wordplay', theme: 'Set alight', tiles: ['SPARK', 'IGNITE', 'TORCH', 'KINDLE'] },
    ],
    notes: 'KINDLE is an Amazon device too (five on the board), but "set alight" needs it. FIRE STICK sounds like a way to light one.',
  },
  // #93
  {
    groups: [
      { level: 1, field: 'internet', theme: 'Streaming services', tiles: ['NETFLIX', 'MUBI', 'ITVX', 'NOW'] },
      { level: 2, field: 'food', theme: 'Apples', tiles: ['GALA', 'BRAEBURN', 'BRAMLEY', 'GRANNY SMITH'] },
      { level: 3, field: 'places', theme: 'Mountains', tiles: ['EVEREST', 'K2', 'BEN NEVIS', 'FUJI'] },
      { level: 4, field: 'music', theme: 'Famous Brians', tiles: ['BLESSED', 'ENO', 'MAY', 'COX'] },
    ],
    notes: 'FUJI and COX are apples too (six on the board), but the mountains and the Brians need them. GALA sounds like an event.',
  },
  // #94
  {
    groups: [
      { level: 1, field: 'tv', theme: 'Current affairs shows', tiles: ['NEWSNIGHT', 'QUESTION TIME', 'DISPATCHES', 'PANORAMA'] },
      { level: 2, field: 'internet', theme: 'Reddit', tiles: ['SUBREDDIT', 'UPVOTE', 'KARMA', 'AMA'] },
      { level: 3, field: 'wordplay', theme: 'Views', tiles: ['PROSPECT', 'SCENE', 'OUTLOOK', 'VISTA'] },
      { level: 4, field: 'tech', theme: 'Windows versions', tiles: ['ME', 'XP', '95', '7'] },
    ],
    notes: 'PANORAMA is a view too and VISTA a Windows version, but the shows need PANORAMA, so the views need VISTA. OUTLOOK is Microsoft too.',
  },
  // #95
  {
    groups: [
      { level: 1, field: 'nature', theme: 'Seabirds', tiles: ['GANNET', 'CORMORANT', 'KITTIWAKE', 'FULMAR'] },
      { level: 2, field: 'places', theme: 'Dutch cities', tiles: ['UTRECHT', 'LEIDEN', 'DELFT', 'HAARLEM'] },
      { level: 3, field: 'music', theme: 'Fleetwood Mac songs', tiles: ['DREAMS', 'RHIANNON', 'EVERYWHERE', 'THE CHAIN'] },
      { level: 4, field: 'sport', theme: 'Golf scores', tiles: ['BIRDIE', 'EAGLE', 'CONDOR', 'ALBATROSS'] },
    ],
    notes: 'ALBATROSS is a seabird and a Fleetwood Mac hit too, and EAGLE and CONDOR are birds, but the golf scores have only four candidates and need all of them.',
  },
  // #96
  {
    groups: [
      { level: 1, field: 'food', theme: 'Spreads', tiles: ['MARMITE', 'NUTELLA', 'LEMON CURD', 'JAM'] },
      { level: 2, field: 'tech', theme: 'Software licences', tiles: ['MIT', 'GPL', 'APACHE', 'BSD'] },
      { level: 3, field: 'sport', theme: 'Cricket terms', tiles: ['OVER', 'LEG', 'DUCK', 'MAIDEN'] },
      { level: 4, field: 'wordplay', theme: 'Last ___', tiles: ['SUPPER', 'RESORT', 'ORDERS', 'WILL'] },
    ],
    notes: 'LAST OVER and THE LAST LEG work too (six candidates), but cricket has only four, so Last ___ takes the rest. APACHE is a helicopter; JAM a band.',
  },
  // #97
  {
    groups: [
      { level: 1, field: 'tv', theme: 'Famous bears', tiles: ['RUPERT', 'BALOO', 'YOGI', 'POOH'] },
      { level: 2, field: 'games', theme: 'Nintendo series', tiles: ['METROID', 'PIKMIN', 'SPLATOON', 'KIRBY'] },
      { level: 3, field: 'music', theme: 'Eurovision winners', tiles: ['WATERLOO', 'ARCADE', 'EUPHORIA', 'TATTOO'] },
      { level: 4, field: 'places', theme: 'London termini', tiles: ['EUSTON', 'KING\'S CROSS', 'MARYLEBONE', 'PADDINGTON'] },
    ],
    notes: 'PADDINGTON is a famous bear too and WATERLOO a London terminus, but the Eurovision winners have only four and need WATERLOO, so the termini need PADDINGTON. ARCADE won for the Netherlands in 2019 and sounds like games.',
  },
];
