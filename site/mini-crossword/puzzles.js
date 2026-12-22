// Mini Crossword's schedule: puzzle n is PUZZLES[n - 1], counted from
// CROSSWORD_LAUNCH.
//
// After launch this list is append-only. Never remove, reorder or change a
// puzzle that has been played; CI checks this (tools/answers-guard.mjs).
// Every clue is written by hand: see docs/crossword-puzzle-guide.md.
//
// In a grid, # is a black square. Clues are in number order, each with its
// answer, which must match the grid (tests/crossword-puzzles.test.mjs).
//
// It imports nothing, so CI can load an old copy of it on its own.

// The UK date of puzzle #1. Never change it: it would renumber every puzzle.
export const CROSSWORD_LAUNCH = '2026-12-14';

export const PUZZLES = [
  // #1
  {
    grid: ['##SOB', '#TUTU', 'DIETS', 'UNDO#', 'EYE##'],
    across: [
      ['SOB', 'What many of us did at the end of Toy Story 3'],
      ['TUTU', 'Frothy skirt for a ballerina'],
      ['DIETS', 'Plans that start Monday and end at the biscuit tin'],
      ['UNDO', 'Ctrl+Z'],
      ['EYE', 'London ___, big wheel on the South Bank'],
    ],
    down: [
      ['SUEDE', 'Britpop band behind “Animal Nitrate”'],
      ['OTTO', '3 Down driver in The Simpsons'],
      ['BUS', 'You wait ages, then three come at once'],
      ['TINY', 'Like the Borrowers'],
      ['DUE', 'Expected, as a train or a baby'],
    ],
  },
  // #2
  {
    grid: ['ACT##', 'DART#', 'DREAD', '#DALI', '##TEE'],
    across: [
      ['ACT', 'Play a part'],
      ['DART', 'Missile for Luke Littler'],
      ['DREAD', 'Sunday night feeling'],
      ['DALI', 'Surrealist who designed the Chupa Chups logo'],
      ['TEE', 'Little peg on the golf course'],
    ],
    down: [
      ['ADD', 'Pop into your online basket'],
      ['CARD', 'You leave it behind the bar to start a tab'],
      ['TREAT', 'Trick’s alternative'],
      ['TALE', 'It’s “as old as time” in Beauty and the Beast'],
      ['DIE', 'It might have 20 sides in D&D'],
    ],
  },
  // #3
  {
    grid: ['##CAP', 'BILBO', 'ADELE', 'BERET', 'YAK##'],
    across: [
      ['CAP', 'England footballer’s reward for each match'],
      ['BILBO', 'Hobbit who found the One Ring'],
      ['ADELE', 'Singer who names albums after her age'],
      ['BERET', 'Frank Spencer’s headgear'],
      ['YAK', 'Shaggy ox of the Himalayas'],
    ],
    down: [
      ['CLERK', 'Office worker, like Bob Cratchit'],
      ['ABLE', 'Having the skills'],
      ['POET', 'Wordsworth or Simon Armitage'],
      ['BABY', 'Britney’s “...___ One More Time”'],
      ['IDEA', 'Light bulb moment'],
    ],
  },
  // #4
  {
    grid: ['##SPA', '#STUN', 'BEAST', 'RASH#', 'ASH##'],
    across: [
      ['SPA', 'Place to spend all day in a fluffy robe'],
      ['STUN', '“Set phasers to ___”'],
      ['BEAST', 'Belle’s love interest'],
      ['RASH', 'Reckless, or itchy'],
      ['ASH', 'Pokémon trainer from Pallet Town'],
    ],
    down: [
      ['STASH', 'Put changes aside in Git, or a secret hoard'],
      ['PUSH', 'Send your commits to the server'],
      ['ANT', 'Dec’s partner'],
      ['SEAS', 'There are said to be seven'],
      ['BRA', 'It might be underwired'],
    ],
  },
  // #5
  {
    grid: ['#WEB#', 'SHARD', 'WAGER', 'ALLEY', 'NEED#'],
    across: [
      ['WEB', 'Spider’s home page?'],
      ['SHARD', 'The ___, London’s tallest building'],
      ['WAGER', 'A fiver on the favourite, say'],
      ['ALLEY', 'Where bowlers hope for a strike'],
      ['NEED', 'Can’t do without'],
    ],
    down: [
      ['WHALE', 'Moby Dick, for one'],
      ['EAGLE', 'Two under par on a hole'],
      ['BREED', 'Pug or poodle, for example'],
      ['SWAN', 'Ugly duckling, eventually'],
      ['DRY', '___ January'],
    ],
  },
  // #6
  {
    grid: ['##NHS', '#TAIL', 'TACKY', 'ACHE#', 'BOO##'],
    across: [
      ['NHS', 'It turned 75 in 2023 (abbr.)'],
      ['TAIL', 'Donkey’s missing part in a party game'],
      ['TACKY', 'Like a plastic flamingo on the lawn'],
      ['ACHE', 'Gym-goer’s next-day complaint'],
      ['BOO', 'Shy ghost in the Mario games'],
    ],
    down: [
      ['NACHO', 'Cheesy chip at the cinema'],
      ['HIKE', 'Long walk up Scafell Pike, say'],
      ['SLY', 'Like a fox'],
      ['TACO', 'Folded Mexican snack'],
      ['TAB', 'One of the 50 open in your browser'],
    ],
  },
  // #7
  {
    grid: ['AMP##', 'PALS#', 'PRUNE', '#STOW', '##OWE'],
    across: [
      ['AMP', 'It goes up to 11 in This Is Spinal Tap'],
      ['PALS', 'Mates'],
      ['PRUNE', 'Plum that’s past it'],
      ['STOW', 'Put in the overhead locker'],
      ['OWE', 'Be in debt'],
    ],
    down: [
      ['APP', 'Monzo or Strava, for example'],
      ['MARS', 'Planet or chocolate bar'],
      ['PLUTO', 'It stopped being a planet in 2006'],
      ['SNOW', 'Jon who knows nothing in Game of Thrones'],
      ['EWE', 'Mother of a lamb'],
    ],
  },
  // #8
  {
    grid: ['##ALE', '#PLEA', 'SOLAR', 'UPON#', 'NEW##'],
    across: [
      ['ALE', 'CAMRA campaigns for the real kind'],
      ['PLEA', 'Guilty or not guilty'],
      ['SOLAR', 'Kind of panel on the roof'],
      ['UPON', 'Stratford-___-Avon'],
      ['NEW', 'York or Zealand’s first half'],
    ],
    down: [
      ['ALLOW', 'Permit, as cookies'],
      ['LEAN', 'Do what the Tower of Pisa does'],
      ['EAR', 'Van Gogh famously cut his'],
      ['POPE', 'Leo XIV, for one'],
      ['SUN', 'It’s barely up on the shortest day'],
    ],
  },
  // #9
  {
    grid: ['BOT##', 'IPOD#', 'TAPIR', '#LAVA', '##ZEN'],
    across: [
      ['BOT', 'Fake account on social media'],
      ['IPOD', 'It put “1,000 songs in your pocket”'],
      ['TAPIR', 'Pig-like animal with a short trunk'],
      ['LAVA', '“The floor is ___!” (living-room game)'],
      ['ZEN', 'Calm, like a raked gravel garden'],
    ],
    down: [
      ['BIT', 'A one or a zero'],
      ['OPAL', 'Starburst used to be ___ Fruits'],
      ['TOPAZ', 'November’s yellow birthstone'],
      ['DIVE', 'Tom Daley speciality'],
      ['RAN', 'Did a marathon'],
    ],
  },
  // #10
  {
    grid: ['##VHS', '#LOOK', 'DOLLY', 'NAVY#', 'ADO##'],
    across: [
      ['VHS', 'Format that saw off Betamax'],
      ['LOOK', '“Don’t ___ Back in Anger”'],
      ['DOLLY', 'Parton who sang “Jolene”'],
      ['NAVY', 'Dark blue, or the senior service'],
      ['ADO', '“Much ___ About Nothing”'],
    ],
    down: [
      ['VOLVO', 'Swedish car maker'],
      ['HOLY', '“___ guacamole!”'],
      ['SKY', 'Broadcaster with a dish'],
      ['LOAD', 'What goes into the washing machine'],
      ['DNA', 'Its shape is a double helix'],
    ],
  },
  // #11
  {
    grid: ['###PIE', '##POST', 'SPELLS', 'TURKEY', 'ARIA##', 'GEL###'],
    across: [
      ['PIE', 'It’s left out tonight for a man in red'],
      ['POST', 'Job for a reindeer? No, for a mail carrier'],
      ['SPELLS', 'Works for witches, or for good typists'],
      ['TURKEY', 'Big bird that crosses Europe and Asia?'],
      ['ARIA', 'Song that’s all about one singer'],
      ['GEL', 'Get on well, or keep your hair in place'],
    ],
    down: [
      ['POLKA', 'Dance that’s seen on spotty dresses'],
      ['ISLE', 'Man, for example?'],
      ['ETSY', 'Where crafty people shop online'],
      ['PERIL', 'Serious danger'],
      ['STAG', 'Party animal, before a wedding'],
      ['PURE', '100%, like the driven snow'],
    ],
  },
  // #12
  {
    grid: ['ARC###', 'COAL##', 'DARING', 'CROMER', '##LIME', '###TOY'],
    across: [
      ['ARC', 'Curved path of a rainbow'],
      ['COAL', 'Black mark against a naughty child’s stocking?'],
      ['DARING', 'Like the young man on the flying trapeze'],
      ['CROMER', 'Norfolk resort that’s known for its crabs'],
      ['LIME', 'Green party garnish?'],
      ['TOY', 'Something Santa’s workshop turns out'],
    ],
    down: [
      ['ACDC', 'Band with a current hit?'],
      ['ROAR', 'The pride of the pride'],
      ['CAROL', 'Singer’s number at the door'],
      ['LIMIT', 'The sky, proverbially'],
      ['NEMO', 'Little clownfish who took some finding'],
      ['GREY', 'Like an elephant, or an area with no clear rules'],
    ],
  },
  // #13
  {
    grid: ['###DAB', '#SNORE', '#MOVED', 'TOKEN#', 'AKIRA#', 'PEA###'],
    across: [
      ['DAB', 'Pat gently, or a flatfish'],
      ['SNORE', 'Sound asleep?'],
      ['MOVED', 'Changed address, or touched'],
      ['TOKEN', 'Gift that’s good for books'],
      ['AKIRA', 'Anime classic set in Neo-Tokyo'],
      ['PEA', 'Princess’s bedtime complaint'],
    ],
    down: [
      ['DOVER', 'Port with a white-faced welcome'],
      ['ARENA', 'Where gladiators had a big fight'],
      ['BED', 'It’s made in the morning, but never sold'],
      ['SMOKE', 'It’s a sign that there’s fire'],
      ['NOKIA', 'Snake charmer of the 1990s?'],
      ['TAP', 'Dance that might need a plumber'],
    ],
  },
  // #14
  {
    grid: ['###APE', '#APPLE', '#MORAL', 'BISON#', 'AGENT#', 'NOD###'],
    across: [
      ['APE', 'Mimic with no tail'],
      ['APPLE', 'It landed Newton with a big idea'],
      ['MORAL', 'The point of Aesop’s stories'],
      ['BISON', 'Burly beast that isn’t quite a buffalo'],
      ['AGENT', '007, or a footballer’s negotiator'],
      ['NOD', 'Silent yes'],
    ],
    down: [
      ['APRON', 'Cook’s cover'],
      ['PLANT', 'Spy who needs watering?'],
      ['EEL', 'Slippery customer in pie and mash shops'],
      ['AMIGO', 'Friend from Madrid'],
      ['POSED', 'Asked, as a question, or stood for a photo'],
      ['BAN', 'Bar'],
    ],
  },
  // #15
  {
    grid: ['###ROW', '##RUDE', 'AMELIE', 'LEGEND', 'TOAD##', 'OWL###'],
    across: [
      ['ROW', 'Argue, or go by boat'],
      ['RUDE', 'Like someone who pushes in'],
      ['AMELIE', 'Audrey Tautou film set in Montmartre'],
      ['LEGEND', 'The key to a map, or King Arthur'],
      ['TOAD', 'Badger and Ratty’s reckless driver friend'],
      ['OWL', 'Night flier that brings Harry’s post'],
    ],
    down: [
      ['RULED', 'Like lined paper, or a former king'],
      ['ODIN', 'Father of Thor'],
      ['WEED', 'Plant that nobody planted'],
      ['REGAL', 'Fit for a king'],
      ['ALTO', 'Choir voice that’s lower than soprano'],
      ['MEOW', 'Persian greeting?'],
    ],
  },
  // #16
  {
    grid: ['KOHL##', 'IKEA##', 'TRIPS#', '#ASTON', '##TOFU', '##SPAN'],
    across: [
      ['KOHL', 'It’s drawn around the eyes'],
      ['IKEA', 'Where Billy the bookcase was brought up'],
      ['TRIPS', 'Falls that you might book in advance'],
      ['ASTON', 'Martin’s partner in the garage'],
      ['TOFU', 'Curd that’s often stir-fried'],
      ['SPAN', 'Distance across a bridge'],
    ],
    down: [
      ['KIT', 'What a team wears, or a baby fox'],
      ['OKRA', 'Lady’s fingers in a curry'],
      ['HEISTS', 'Jobs for Ocean’s Eleven'],
      ['LAPTOP', 'Portable computer, or where a cat sits'],
      ['SOFA', 'Seat for more than one potato?'],
      ['NUN', 'Woman of habit'],
    ],
  },
  // #17
  {
    grid: ['GYM###', 'NOOB##', 'ADVERT', 'TAILOR', '##ELLA', '###ELM'],
    across: [
      ['GYM', 'Where to find dumbbells and bright sparks'],
      ['NOOB', 'Clueless new player, to a gamer'],
      ['ADVERT', 'Break filler on ITV'],
      ['TAILOR', 'One who’ll follow suit?'],
      ['ELLA', '“___ Enchanted”, Anne Hathaway film'],
      ['ELM', 'Tree on a nightmare street'],
    ],
    down: [
      ['GNAT', 'Tiny biter'],
      ['YODA', 'Small green teacher, he is'],
      ['MOVIE', 'Picture with thousands of frames'],
      ['BELLE', 'Beauty who fell for a Beast'],
      ['ROLL', 'Bread that you do with dice'],
      ['TRAM', 'Car on rails in Blackpool'],
    ],
  },
  // #18
  {
    grid: ['##CRAB', '##HARE', '#DANCE', 'SONGS#', 'ONCE##', 'BEER##'],
    across: [
      ['CRAB', 'Side-stepping seafood'],
      ['HARE', 'Fast loser in a famous race'],
      ['DANCE', 'What to do at a disco'],
      ['SONGS', 'Album contents'],
      ['ONCE', 'Start of many a fairy tale'],
      ['BEER', 'Bitter, perhaps'],
    ],
    down: [
      ['CHANCE', 'Monopoly card that’s next to luck'],
      ['RANGER', 'Yogi’s adversary in the park'],
      ['ARCS', 'Bits of circles, or long story lines'],
      ['BEE', 'Queen’s subject in stripes'],
      ['DONE', 'Finished, like this year very nearly'],
      ['SOB', 'Cry'],
    ],
  },
  // #19
  {
    grid: ['###RAW', '#OPERA', '#DUSTY', 'POLES#', 'RUSTY#', 'ORE###'],
    across: [
      ['RAW', 'Like sushi, or a hangover-beating egg'],
      ['OPERA', 'Work that isn’t over till the fat lady sings'],
      ['DUSTY', 'Springfield who sang “Son of a Preacher Man”'],
      ['POLES', 'Warsaw natives who are far apart?'],
      ['RUSTY', 'In need of practice, or of WD-40'],
      ['ORE', 'Miner’s find'],
    ],
    down: [
      ['RESET', 'Turn over a new leaf, digitally'],
      ['ARTSY', 'Creative, in a slightly showy manner'],
      ['WAY', 'Milky ___'],
      ['ODOUR', 'Something that gets up your nose'],
      ['PULSE', 'Beat that comes from a lentil'],
      ['PRO', 'Not an amateur'],
    ],
  },
  // #20
  {
    grid: ['###LEG', '#ALIBI', '#DEVON', 'RAMEN#', 'AGONY#', 'MEN###'],
    across: [
      ['LEG', 'Stage of a relay, or what’s worn in tights'],
      ['ALIBI', '“I was elsewhere” story'],
      ['DEVON', 'Where the cream goes on before the jam'],
      ['RAMEN', 'Noodles that Naruto can’t resist'],
      ['AGONY', 'Aunt’s speciality'],
      ['MEN', 'Pieces for the board, or the lads'],
    ],
    down: [
      ['LIVEN', 'Perk (up)'],
      ['EBONY', 'Black keys, to go with ivory'],
      ['GIN', 'Mother’s ruin'],
      ['ADAGE', 'Old saying'],
      ['LEMON', 'Bitter fruit that turns up in a dud car?'],
      ['RAM', 'Male sheep, or computer memory'],
    ],
  },
  // #21
  {
    grid: ['MASS##', 'OCHE##', 'PIECE#', '#DARTS', '##RENO', '##STAY'],
    across: [
      ['MASS', 'Service that’s measured in kilograms'],
      ['OCHE', 'Line that Luke Littler never crosses'],
      ['PIECE', 'Bit of cake'],
      ['DARTS', 'Arrows that are aimed at a bull'],
      ['RENO', 'Nevada city that sounds like a French car'],
      ['STAY', '“Sit!” follow-up'],
    ],
    down: [
      ['MOP', 'Floor show equipment?'],
      ['ACID', 'The opposite of alkali'],
      ['SHEARS', 'Cutters for a hedge or a sheep'],
      ['SECRET', 'It’s hard to keep one'],
      ['ETNA', 'Sicilian with a fiery temper'],
      ['SOY', 'Sauce for sushi'],
    ],
  },
  // #22
  {
    grid: ['###JOB', '#FRODO', 'BRANDS', 'EASELS', 'TIPSY#', 'SLY###'],
    across: [
      ['JOB', 'Patient man with work to do'],
      ['FRODO', 'Baggins who had a ring to get rid of'],
      ['BRANDS', 'Names that are burnt on to cattle'],
      ['EASELS', 'They support artists'],
      ['TIPSY', 'Slightly the worse for wine'],
      ['SLY', 'Like Reynard'],
    ],
    down: [
      ['JONES', 'Tom, Indiana or Bridget'],
      ['ODDLY', 'In a strange way'],
      ['BOSS', 'Last enemy on the level, or at the office'],
      ['FRAIL', 'Weak'],
      ['RASPY', 'Hoarse'],
      ['BETS', 'They’re off when everything changes'],
    ],
  },
  // #23
  {
    grid: ['##SPIN', '##PACE', '#PINOT', 'TURIN#', 'OMAN##', 'MALI##'],
    across: [
      ['SPIN', 'Politician’s turn?'],
      ['PACE', 'Speed of a fast bowler'],
      ['PINOT', 'Grape that goes before noir or grigio'],
      ['TURIN', 'City of the shroud and Juventus'],
      ['OMAN', 'Muscat’s country'],
      ['MALI', 'Timbuktu’s country'],
    ],
    down: [
      ['SPIRAL', 'Shape of a snail’s shell'],
      ['PANINI', 'Toasted sandwich, or football stickers'],
      ['ICON', 'Saintly picture that you double-click'],
      ['NET', 'The internet, for short, or a goal’s back'],
      ['PUMA', 'Big cat with a trainer business'],
      ['TOM', 'Jerry’s pursuer'],
    ],
  },
  // #24
  {
    grid: ['###CAR', '#IRONY', '#MERGE', 'NADAL#', 'AGILE#', 'BED###'],
    across: [
      ['CAR', 'Bonnet wearer?'],
      ['IRONY', '“It’s like rain on your wedding day”, or is it?'],
      ['MERGE', 'Join up, like lanes or Git branches'],
      ['NADAL', 'Clay court king from Mallorca'],
      ['AGILE', 'Nimble way to run a software team'],
      ['BED', 'Where flowers lie down'],
    ],
    down: [
      ['CORAL', 'Reef builder'],
      ['ANGLE', 'What a protractor measures, or go fishing'],
      ['RYE', 'Bread or whisky'],
      ['IMAGE', 'Picture'],
      ['REDID', 'Gave another coat, say'],
      ['NAB', 'Catch'],
    ],
  },
  // #25
  {
    grid: ['##COST', '#TASTE', '#ONION', 'SNARL#', 'INDIE#', 'PEAS##'],
    across: [
      ['COST', 'Price'],
      ['TASTE', 'Sense that no one can account for'],
      ['ONION', 'Vegetable that’s worth crying over'],
      ['SNARL', 'Growl with teeth'],
      ['INDIE', 'Like Arctic Monkeys’ rock, and small labels'],
      ['PEAS', 'They’re mushy next to fish and chips'],
    ],
    down: [
      ['CANADA', 'Country with a leaf on its flag'],
      ['OSIRIS', 'Egyptian god of the underworld'],
      ['STOLE', 'Shawl that was pinched?'],
      ['TEN', 'Downing Street number'],
      ['TONNE', 'Metric heavyweight'],
      ['SIP', 'Take your tea slowly'],
    ],
  },
  // #26
  {
    grid: ['##THAW', '##HOSE', '#CANOE', 'JAMES#', 'AGES##', 'BEST##'],
    across: [
      ['THAW', 'Morse actor John, or what a snowman fears'],
      ['HOSE', 'Garden sprayer that’s banned in a drought'],
      ['CANOE', 'Craft that needs a paddle'],
      ['JAMES', 'Bond, or a peach-loving boy'],
      ['AGES', 'What it feels like when you’re on hold'],
      ['BEST', 'George who came first?'],
    ],
    down: [
      ['THAMES', 'Runner through London'],
      ['HONEST', 'Like Abe'],
      ['ASOS', 'Online shop for clothes'],
      ['WEE', 'Small, in Scotland'],
      ['CAGE', 'Nicolas behind bars?'],
      ['JAB', 'Quick punch, or a trip to the nurse'],
    ],
  },
  // #27
  {
    grid: ['##THOR', '##HERO', '#BRACE', 'FLORA#', 'AUNT##', 'BEES##'],
    across: [
      ['THOR', 'Hammer man of Asgard'],
      ['HERO', 'Sandwich that saves the day?'],
      ['BRACE', 'Two goals, or teeth straightener'],
      ['FLORA', 'Fauna’s partner that’s spread on toast'],
      ['AUNT', 'Bertie Wooster’s fearsome Agatha, for one'],
      ['BEES', 'They make honey while the sun shines'],
    ],
    down: [
      ['THRONE', 'Seat in a game on HBO'],
      ['HEARTS', 'Edinburgh side with a red suit?'],
      ['ORCA', 'Black and white killer'],
      ['ROE', 'Fish eggs, or a small deer'],
      ['BLUE', 'Sad, or like the Smurfs'],
      ['FAB', 'Like the Beatles’ four'],
    ],
  },
  // #28
  {
    grid: ['###DAD', '##SOLE', 'ELEVEN', 'LATEST', 'SPUR##', 'ASP###'],
    across: [
      ['DAD', 'Teller of bad jokes'],
      ['SOLE', 'Fish that’s underfoot'],
      ['ELEVEN', 'Cricket team, or one who loves Eggos'],
      ['LATEST', 'Most up to date'],
      ['SPUR', 'Tottenham player with a kick'],
      ['ASP', 'Cleopatra’s killer'],
    ],
    down: [
      ['DOVER', 'Kent port that sees off the ferries'],
      ['ALES', 'Real drinks for CAMRA members'],
      ['DENT', 'Arthur with a bump in his car?'],
      ['SETUP', 'Start of a joke, or a frame job'],
      ['ELSA', 'She let it go'],
      ['LAPS', 'They vanish when you stand up'],
    ],
  },
  // #29
  {
    grid: ['APPS##', 'RORY##', 'MOANS#', '#LITHE', '##SAIL', '##EXPO'],
    across: [
      ['APPS', 'Phone fillers'],
      ['RORY', 'Golfer McIlroy'],
      ['MOANS', 'Complains'],
      ['LITHE', 'Bendy, as a yoga teacher'],
      ['SAIL', 'Travel under a sheet?'],
      ['EXPO', 'Big trade show'],
    ],
    down: [
      ['ARM', 'Limb that goes up one sleeve'],
      ['POOL', 'Game with pockets, or somewhere to swim'],
      ['PRAISE', '“Well done!”'],
      ['SYNTAX', 'Kind of error that annoys a compiler'],
      ['SHIP', 'Vessel, or what fans do with a couple'],
      ['ELO', 'Mr Blue Sky’s band'],
    ],
  },
  // #30
  {
    grid: ['###MOB', '##JAVA', 'FLUTES', 'LINENS', 'ACTS##', 'TEA###'],
    across: [
      ['MOB', 'Flash gathering'],
      ['JAVA', 'Coffee that programmers write'],
      ['FLUTES', 'Slim glasses that are blown'],
      ['LINENS', 'Bed sheets and tablecloths'],
      ['ACTS', 'Bible book that comes in a play'],
      ['TEA', 'Builder’s brew'],
    ],
    down: [
      ['MATES', 'Chums, to a sailor'],
      ['OVEN', 'Bun’s place, for a mum-to-be'],
      ['BASS', 'Low guitar, or a fish'],
      ['JUNTA', 'Generals in charge'],
      ['FLAT', 'Out of tune, or out of fizz'],
      ['LICE', 'Heady company at primary school'],
    ],
  },
  // #31
  {
    grid: ['BLUR##', 'BONO##', 'CORNY#', '#TENOR', '##AIDE', '##LEAD'],
    across: [
      ['BLUR', 'Out-of-focus band behind “Parklife”'],
      ['BONO', 'Edge’s frontman'],
      ['CORNY', 'Like a cracker joke'],
      ['TENOR', 'Pavarotti’s note?'],
      ['AIDE', 'Politician’s helper'],
      ['LEAD', 'Be in front, on a dog walk?'],
    ],
    down: [
      ['BBC', '“Auntie”'],
      ['LOOT', 'Pirate’s takings'],
      ['UNREAL', 'Too good to be true, like Fortnite’s Engine'],
      ['RONNIE', 'Corbett or Barker'],
      ['YODA', '“Do or do not” Jedi'],
      ['RED', 'Stop light'],
    ],
  },
  // #32
  {
    grid: ['###RAT', '#CHINO', '#RANGE', 'DENSE#', 'ADDER#', 'BOY###'],
    across: [
      ['RAT', 'Rodent that deserts a sinking ship'],
      ['CHINO', 'Smart-casual trouser'],
      ['RANGE', 'Mountains, or a posh cooker'],
      ['DENSE', 'Thick'],
      ['ADDER', 'Snake that’s good at sums?'],
      ['BOY', 'A ___ Named Sue'],
    ],
    down: [
      ['RINSE', 'Dentist’s instruction before you spit'],
      ['ANGER', 'Red emotion in Inside Out'],
      ['TOE', 'Sock’s first hole, usually'],
      ['CREDO', 'Statement of faith'],
      ['HANDY', 'Useful, like a glove?'],
      ['DAB', '2010s dance move with an elbow to the face'],
    ],
  },
  // #33
  {
    grid: ['###PAN', '##HALO', 'SPONGE', 'PORTAL', 'UNDO##', 'DYE###'],
    across: [
      ['PAN', 'Boy who never grew up, or a bad review'],
      ['HALO', 'Ring for an angel, or for Master Chief'],
      ['SPONGE', 'Victoria, for one'],
      ['PORTAL', 'Game where “the cake is a lie”'],
      ['UNDO', 'Ctrl+Z’s job'],
      ['DYE', 'Colour that sounds fatal?'],
    ],
    down: [
      ['PANTO', 'It’s behind you! And it’s just finished'],
      ['ALGA', 'Bit of pond life'],
      ['NOEL', 'Fielding a question in the Bake Off tent?'],
      ['HORDE', 'Alliance’s foes in World of Warcraft'],
      ['SPUD', 'King Edward, perhaps'],
      ['PONY', '£25, or a small mount'],
    ],
  },
  // #34
  {
    grid: ['##SAGA', '##WRIT', '#MORSE', 'BERET#', 'ENDS##', 'DUST##'],
    across: [
      ['SAGA', 'Viking’s story, or cruises for the over-50s'],
      ['WRIT', 'Legal order'],
      ['MORSE', 'Inspector who’s dotty and dashing?'],
      ['BERET', 'Onion seller’s topper'],
      ['ENDS', 'Finishes'],
      ['DUST', 'Another one bites it, for Queen'],
    ],
    down: [
      ['SWORDS', 'They’re mightier in fights than pens'],
      ['ARREST', 'Book without reading?'],
      ['GIST', 'The general idea'],
      ['ATE', 'Put away'],
      ['MENU', 'List that you order from'],
      ['BED', 'Double or twin'],
    ],
  },
  // #35
  {
    grid: ['##ABLE', '##SEAL', '#SCARF', 'TWERK#', 'WAND##', 'OPTS##'],
    across: [
      ['ABLE', 'Like a seaman who’s up to it'],
      ['SEAL', 'Close, or an animal that claps'],
      ['SCARF', 'Neck warmer that you could eat fast'],
      ['TWERK', 'What Miley did at the 2013 VMAs'],
      ['WAND', '“It chooses the wizard”'],
      ['OPTS', 'Chooses'],
    ],
    down: [
      ['ASCENT', 'Climb that sounds like a whiff'],
      ['BEARDS', 'Growths for Gandalf and Dumbledore'],
      ['LARK', 'Early riser who’s up for a bit of fun'],
      ['ELF', 'Buddy in a Will Ferrell film'],
      ['SWAP', 'Trade'],
      ['TWO', 'Company, before a crowd gathers'],
    ],
  },
  // #36
  {
    grid: ['ALL###', 'SLICK#', 'HAVEN#', '#MELEE', '#ASLAN', '###ODD'],
    across: [
      ['ALL', 'Everything'],
      ['SLICK', 'Smooth, or an oil spill'],
      ['HAVEN', 'Safe place'],
      ['MELEE', 'Up close and personal, to a gamer'],
      ['ASLAN', 'The lion behind the wardrobe'],
      ['ODD', 'Like one, three and five'],
    ],
    down: [
      ['ASH', 'What’s left after the fire, or a tree'],
      ['LLAMA', 'Andean spitter'],
      ['LIVES', 'Nine, for a cat'],
      ['CELLO', 'Big fiddle that’s played sitting down'],
      ['KNEAD', 'Do what a baker or a happy cat does'],
      ['END', 'Final part'],
    ],
  },
  // #37
  {
    grid: ['EBB###', 'WRIST#', 'EARTH#', '#STEEL', '#SHAME', '###KEG'],
    across: [
      ['EBB', 'Go out with the tide'],
      ['WRIST', 'Watch this!'],
      ['EARTH', 'Third rock from the Sun'],
      ['STEEL', 'Sheffield metal'],
      ['SHAME', '“___ on you!”'],
      ['KEG', 'Barrel of beer'],
    ],
    down: [
      ['EWE', 'Female that sounds like you'],
      ['BRASS', 'Section of the band with a cheeky side?'],
      ['BIRTH', 'Labour’s delivery'],
      ['STEAK', 'Meat that Dracula can’t bear to hear of?'],
      ['THEME', 'Park type at Alton Towers'],
      ['LEG', 'It goes with “break” for actors'],
    ],
  },
  // #38
  {
    grid: ['HOGS##', 'AURA##', 'TREND#', '#SEDAN', '##NATO', '##SLED'],
    across: [
      ['HOGS', 'Takes all of'],
      ['AURA', 'Glow around a mystic'],
      ['TREND', 'It’s hot on social media'],
      ['SEDAN', 'American saloon, or a chair with bearers'],
      ['NATO', 'Its alphabet starts Alfa, Bravo'],
      ['SLED', 'Husky’s burden'],
    ],
    down: [
      ['HAT', 'Bowler, for example'],
      ['OURS', 'Belonging to you and me'],
      ['GREENS', 'Cabbages for golfers?'],
      ['SANDAL', 'Roman’s footwear'],
      ['DATE', 'Fruit with whom you have dinner'],
      ['NOD', 'Land of sleep'],
    ],
  },
  // #39
  {
    grid: ['##TOES', '##RUDE', '#MANGA', 'DANCE#', 'ONCE##', 'TEES##'],
    across: [
      ['TOES', 'Little piggies'],
      ['RUDE', 'Like some gestures'],
      ['MANGA', 'Japanese comics, read right to left'],
      ['DANCE', 'Strictly speaking, it’s judged on Saturdays'],
      ['ONCE', '“___ upon a time”'],
      ['TEES', 'Pegs for a round, or a river in the north-east'],
    ],
    down: [
      ['TRANCE', 'Hypnotist’s state, with a beat from Ibiza'],
      ['OUNCES', 'Sixteen make a pound'],
      ['EDGE', 'U2 guitarist who’s always on the brink'],
      ['SEA', 'Where the waves come from'],
      ['MANE', 'Lion’s hairdo'],
      ['DOT', 'What you do to an i before you cross a t'],
    ],
  },
  // #40
  {
    grid: ['##SAGE', '##TRAM', '#RATIO', 'CUMIN#', 'ALPS##', 'TEST##'],
    across: [
      ['SAGE', 'Wise partner for onion'],
      ['TRAM', 'Edinburgh runner on rails'],
      ['RATIO', 'Two to one, for instance'],
      ['CUMIN', 'Spice that might be heard at the door'],
      ['ALPS', 'Peaks for the pistes'],
      ['TEST', 'Five-day match'],
    ],
    down: [
      ['STAMPS', 'Penny Black and others'],
      ['ARTIST', 'One who’s drawn to work'],
      ['GAIN', 'What there’s none of without pain'],
      ['EMO', 'Black-fringed music fan'],
      ['RULE', 'Be king, or a line in the book'],
      ['CAT', 'Schrödinger’s boxed pet'],
    ],
  },
  // #41
  {
    grid: ['##MINI', '##ICON', '#BRIAN', 'PORCH#', 'IDOL##', 'TYRE##'],
    across: [
      ['MINI', 'Cooper’s small car'],
      ['ICON', 'Little picture on your desktop'],
      ['BRIAN', 'Snail on the Magic Roundabout'],
      ['PORCH', 'Where a parcel might wait for you'],
      ['IDOL', 'One who’s worshipped, or a pop talent contest'],
      ['TYRE', 'It goes flat, but not out of tune'],
    ],
    down: [
      ['MIRROR', 'It’s cracked from side to side in Agatha Christie'],
      ['ICICLE', 'Cold hanger-on'],
      ['NOAH', 'He saw the animals in, two by two'],
      ['INN', 'It was full on the first Christmas'],
      ['BODY', 'It’s in the library in a whodunnit'],
      ['PIT', 'Stop here for new wheels'],
    ],
  },
  // #42
  {
    grid: ['###SOW', '##MASH', 'CHILLI', 'RANSOM', 'ELSA##', 'WOK###'],
    across: [
      ['SOW', 'Plant a female pig?'],
      ['MASH', 'Bangers’ partner'],
      ['CHILLI', 'Hot stuff'],
      ['RANSOM', 'Kidnapper’s demand'],
      ['ELSA', 'Lioness who was born free'],
      ['WOK', 'Pan that’s made for a stir'],
    ],
    down: [
      ['SALSA', 'Dance with nachos?'],
      ['OSLO', 'Where the Nobel Peace Prize is handed over'],
      ['WHIM', 'Sudden fancy'],
      ['MINSK', 'Capital of Belarus'],
      ['CREW', 'Cabin staff'],
      ['HALO', 'It shows you’re an angel'],
    ],
  },
  // #43
  {
    grid: ['###OIL', '##ACRE', 'TARTAN', 'ALIENS', 'POET##', 'EEL###'],
    across: [
      ['OIL', 'It’s in paintings and salad dressing'],
      ['ACRE', 'Field measurement'],
      ['TARTAN', 'Pattern for the clan'],
      ['ALIENS', 'Xenomorph sequel with Sigourney Weaver'],
      ['POET', 'Burns, on his big night'],
      ['EEL', 'Long fish that’s often jellied'],
    ],
    down: [
      ['OCTET', 'Double quartet'],
      ['IRAN', 'Tehran’s country'],
      ['LENS', 'Camera’s eye'],
      ['ARIEL', 'Mermaid who does the washing?'],
      ['TAPE', 'It’s red at the office, and sticky at home'],
      ['ALOE', 'Vera’s first name?'],
    ],
  },
  // #44
  {
    grid: ['###GIN', '##MUSE', 'SHELLS', 'OUTLET', 'ALAS##', 'PAL###'],
    across: [
      ['GIN', 'Card game with a tonic?'],
      ['MUSE', 'Think about an artist’s inspiration'],
      ['SHELLS', 'She sells them on the seashore'],
      ['OUTLET', 'Socket, or a place for cut-price clothes'],
      ['ALAS', '“___, poor Yorick!”'],
      ['PAL', 'Chum'],
    ],
    down: [
      ['GULLS', 'Chip thieves by the sea'],
      ['ISLE', 'Wight, for one'],
      ['NEST', 'Bird’s home'],
      ['METAL', 'Iron Maiden’s kind of music'],
      ['SOAP', 'EastEnders, or its cleaning product?'],
      ['HULA', 'Hoop dance'],
    ],
  },
  // #45
  {
    grid: ['##STEP', '##TUBE', '#CARAT', 'FAIRY#', 'OGRE##', 'REST##'],
    across: [
      ['STEP', 'Dance move, or a unit on your Fitbit'],
      ['TUBE', 'London’s underground movement'],
      ['CARAT', 'Measure that’s good as gold'],
      ['FAIRY', 'Godmother with a wand'],
      ['OGRE', 'Shrek, by birth'],
      ['REST', 'Snooker player’s support, or a lie-down'],
    ],
    down: [
      ['STAIRS', 'Daleks used to be stopped by them'],
      ['TURRET', 'Small tower with a big gun'],
      ['EBAY', 'Site with sore buys?'],
      ['PET', 'Favourite animal'],
      ['CAGE', 'Bird’s cell'],
      ['FOR', 'Not against'],
    ],
  },
  // #46
  {
    grid: ['##SOLO', '##CROW', '#PEDAL', 'WANED#', 'EVER##', 'TESS##'],
    across: [
      ['SOLO', 'Han’s on his own'],
      ['CROW', 'Boast like a bird'],
      ['PEDAL', 'Pushy part of a bike'],
      ['WANED', 'Got smaller, like the moon'],
      ['EVER', '“Happily ___ after”'],
      ['TESS', 'Hardy woman of the d’Urbervilles'],
    ],
    down: [
      ['SCENES', 'Parts of plays'],
      ['ORDERS', '“Two pints, please” and the like'],
      ['LOAD', 'Washing machine’s fill'],
      ['OWL', 'Pussycat’s shipmate'],
      ['PAVE', 'Lay slabs'],
      ['WET', 'Like many a bank holiday'],
    ],
  },
  // #47
  {
    grid: ['##PODS', '#MARIO', '#ASIAN', 'ALTER#', 'STONY#', 'KART##'],
    across: [
      ['PODS', 'Homes for peas and whales'],
      ['MARIO', 'Plumber who’s a super hero'],
      ['ASIAN', 'Like Thai or Indian food'],
      ['ALTER', 'Change, but not in church'],
      ['STONY', 'Kind of silence that’s hard'],
      ['KART', 'Vehicle that could be hit by a banana'],
    ],
    down: [
      ['PASTOR', 'Shepherd of a church flock'],
      ['ORIENT', 'Leyton’s team'],
      ['DIARY', 'Where Bridget Jones put it all down'],
      ['SON', 'Boy'],
      ['MALTA', 'Island awarded the George Cross'],
      ['ASK', 'Pop the question'],
    ],
  },
  // #48
  {
    grid: ['###RUM', '##BEBO', 'BRIBES', 'RISERS', 'IDOL##', 'MEN###'],
    across: [
      ['RUM', 'Odd drink for a pirate?'],
      ['BEBO', 'Social network of the late 2000s'],
      ['BRIBES', 'Sweeteners that leave a bad taste'],
      ['RISERS', 'Early ones are up at dawn'],
      ['IDOL', 'Billy who sang “White Wedding”'],
      ['MEN', '“It’s Raining ___”'],
    ],
    down: [
      ['REBEL', 'One without a cause, for James Dean'],
      ['UBER', 'Car that comes when you tap'],
      ['MOSS', 'Kate with green cover?'],
      ['BISON', 'American herd animal that’s heard in a farewell?'],
      ['BRIM', 'Edge of a hat'],
      ['RIDE', 'Take a turn at the fair'],
    ],
  },
  // #49
  {
    grid: ['ASP###', 'PLUMP#', 'PAPAL#', '#SPLAT', '#HYENA', '###SKI'],
    across: [
      ['ASP', 'Snake in a pyramid scheme?'],
      ['PLUMP', 'Pleasingly round'],
      ['PAPAL', 'Like a bull from the Vatican'],
      ['SPLAT', 'Sound of a dropped trifle'],
      ['HYENA', 'One who laughs last after the lions eat'],
      ['SKI', 'Go downhill fast'],
    ],
    down: [
      ['APP', 'Tinder, for one'],
      ['SLASH', 'Cut from Guns N’ Roses?'],
      ['PUPPY', 'Young barker'],
      ['MALES', 'Bucks, bulls and boars'],
      ['PLANK', 'Hold it at the gym, or walk it on deck'],
      ['TAI', '___ chi'],
    ],
  },
  // #50
  {
    grid: ['###TAP', '##LUNA', 'STARTS', 'LADIES', 'OXEN##', 'BIN###'],
    across: [
      ['TAP', 'It might run in the kitchen'],
      ['LUNA', 'Lovegood of Ravenclaw'],
      ['STARTS', 'Gets going'],
      ['LADIES', 'Gents’ neighbours'],
      ['OXEN', 'They’re under the yoke'],
      ['BIN', 'Throw out'],
    ],
    down: [
      ['TURIN', 'Where Cinquecentos come from'],
      ['ANTE', 'Stake in a poker game'],
      ['PASS', '“I don’t know”, on Mastermind'],
      ['LADEN', 'Weighed down with shopping'],
      ['SLOB', 'Untidy type'],
      ['TAXI', 'Hail this in the street'],
    ],
  },
  // #51
  {
    grid: ['##CRIB', '##RUDE', '#GUILD', 'RAINY#', 'ELSE##', 'FEED##'],
    across: [
      ['CRIB', 'Cot, or cheat'],
      ['RUDE', 'Like a rhyming hand signal'],
      ['GUILD', 'Party of players in an MMO'],
      ['RAINY', 'Like the day you save for'],
      ['ELSE', 'Someone ___'],
      ['FEED', 'Endless scroll of posts'],
    ],
    down: [
      ['CRUISE', 'Tom’s holiday at sea?'],
      ['RUINED', 'Like Pompeii, or a dropped cake'],
      ['IDLY', 'How to twiddle your thumbs'],
      ['BED', 'Kind of rock, or a place to sleep'],
      ['GALE', 'Dorothy who was blown to Oz'],
      ['REF', 'Official with a whistle'],
    ],
  },
  // #52
  {
    grid: ['##BREW', '##REDO', '#BONGO', 'IRONY#', 'TIME##', 'VEST##'],
    across: [
      ['BREW', 'Cup of tea, up north'],
      ['REDO', 'Undo’s opposite'],
      ['BONGO', 'Small drum'],
      ['IRONY', 'Like metal, or like a fire station burning down'],
      ['TIME', 'It flies when you’re having fun'],
      ['VEST', 'Bruce Willis’s top in Die Hard'],
    ],
    down: [
      ['BROOMS', 'Sweepers that fly at Hogwarts'],
      ['RENNET', 'Milk’s big setter for a cheesemaker'],
      ['EDGY', 'Nervous, or daringly cool'],
      ['WOO', 'Try to win a heart'],
      ['BRIE', 'Soft character on a cracker'],
      ['ITV', 'Channel with a Saturday night takeaway'],
    ],
  },
  // #53
  {
    grid: ['###BOT', '##HATE', 'SPORTS', 'TANGOS', 'AIDE##', 'BRA###'],
    across: [
      ['BOT', 'Automatic chatter'],
      ['HATE', 'Love’s opposite'],
      ['SPORTS', 'Day of egg and spoon races'],
      ['TANGOS', 'They each take two'],
      ['AIDE', 'Assistant'],
      ['BRA', 'Supporter of women'],
    ],
    down: [
      ['BARGE', 'Push past on the canal?'],
      ['OTTO', 'Eight, in Italy'],
      ['TESS', 'Daly on the dance floor'],
      ['HONDA', 'Civic maker'],
      ['STAB', 'Quick attempt with a dagger?'],
      ['PAIR', 'Two of a kind'],
    ],
  },
  // #54
  {
    grid: ['###PEA', '#SCRAP', '#CHOSE', 'MOUSE#', 'INTEL#', 'DEE###'],
    across: [
      ['PEA', 'Shooter’s ammunition'],
      ['SCRAP', 'Tiny piece, or a playground fight'],
      ['CHOSE', 'Picked'],
      ['MOUSE', 'It has a ball in an old computer'],
      ['INTEL', 'Inside information from a chip maker?'],
      ['DEE', 'Jack who grumbles for a living'],
    ],
    down: [
      ['PROSE', 'It’s not verse, but it’s not worse'],
      ['EASEL', 'Bob Ross’s stand'],
      ['APE', 'King Kong, or copy'],
      ['SCONE', 'Tea-time treat you can say two ways'],
      ['CHUTE', 'Slide for the laundry'],
      ['MID', 'In the middle of, to Gen Z just average'],
    ],
  },
  // #55
  {
    grid: ['###APP', '##PLEA', 'STAIRS', 'CIRCUS', 'ANTE##', 'MAY###'],
    across: [
      ['APP', 'Something for the phone, or a starter'],
      ['PLEA', '“Guilty!”, for one'],
      ['STAIRS', 'Flight without a plane'],
      ['CIRCUS', 'Piccadilly entertainment with clowns?'],
      ['ANTE', 'Up this to raise the stakes'],
      ['MAY', 'Month that has permission?'],
    ],
    down: [
      ['ALICE', 'She fell for a rabbit'],
      ['PERU', 'Paddington’s “darkest” place'],
      ['PASS', 'Skip, as a turn'],
      ['PARTY', 'Labour, or a do'],
      ['SCAM', '“You’ve won a prize!” email, most likely'],
      ['TINA', 'Turner who was simply the best'],
    ],
  },
  // #56
  {
    grid: ['TAP###', 'ARENA#', 'RIDERS', 'TEAPOT', '#LLAMA', '###LAG'],
    across: [
      ['TAP', 'Hot or cold runner'],
      ['ARENA', 'Where the band plays, if they’re big'],
      ['RIDERS', 'Jockeys, or a rock star’s demands'],
      ['TEAPOT', 'It’s short and stout, with a handle and a spout'],
      ['LLAMA', 'Alpaca’s bigger cousin'],
      ['LAG', 'Delay that online gamers dread'],
    ],
    down: [
      ['TART', 'Bakewell, for example'],
      ['ARIEL', 'Shakespearean spirit with a clean sheet?'],
      ['PEDAL', 'Go for a spin'],
      ['NEPAL', 'Where to find the top of the world'],
      ['AROMA', 'Something in the air at a bakery'],
      ['STAG', 'Bambi, once he’s grown up'],
    ],
  },
  // #57
  {
    grid: ['ACT###', 'ROOST#', 'MARCH#', '#SCARF', '#THREE', '###EWE'],
    across: [
      ['ACT', 'Do something on stage'],
      ['ROOST', 'Chickens come home to do it'],
      ['MARCH', 'Month for a soldier’s walk?'],
      ['SCARF', 'The Fourth Doctor’s very long accessory'],
      ['THREE', 'Number of blind mice'],
      ['EWE', 'Flock member'],
    ],
    down: [
      ['ARM', 'It’s up your sleeve'],
      ['COAST', 'Go downhill without pedalling by the sea?'],
      ['TORCH', 'Light that’s carried to the Olympics'],
      ['SCARE', 'Boo!'],
      ['THREW', 'Tossed'],
      ['FEE', 'Charge'],
    ],
  },
  // #58
  {
    grid: ['##CLAP', '#FRAME', '#REBUT', 'ROPES#', 'ADELE#', 'TOSS##'],
    across: [
      ['CLAP', 'Give a hand'],
      ['FRAME', 'Set up, like a picture'],
      ['REBUT', 'Prove wrong'],
      ['ROPES', 'What a new starter has to learn'],
      ['ADELE', '“Hello” singer'],
      ['TOSS', 'Pancake Day throw'],
    ],
    down: [
      ['CREPES', 'They’re thin, French and flat'],
      ['LABELS', 'Tags'],
      ['AMUSE', 'Tickle'],
      ['PET', 'Budgie or bunny'],
      ['FRODO', 'Hobbit with a precious burden'],
      ['RAT', 'Splinter, to the Teenage Mutant Ninja Turtles'],
    ],
  },
  // #59
  {
    grid: ['###DEE', '#SMEAR', '#CONGA', 'DEVIL#', 'ANIME#', 'BEE###'],
    across: [
      ['DEE', 'Elizabethan magician John'],
      ['SMEAR', 'Smudge'],
      ['CONGA', 'Line that gets longer at a party'],
      ['DEVIL', 'Handsome horned one?'],
      ['ANIME', 'Studio Ghibli’s art'],
      ['BEE', 'One with a hive mind'],
    ],
    down: [
      ['DENIM', 'Jean’s material'],
      ['EAGLE', 'Bird on the Moon in 1969'],
      ['ERA', 'Victorian or Edwardian, say'],
      ['SCENE', 'What an embarrassing diner makes'],
      ['MOVIE', 'Oscar’s quarry'],
      ['DAB', '___ hand'],
    ],
  },
  // #60
  {
    grid: ['AMP###', 'BASS##', 'BRANDS', 'ASLEEP', '##MALI', '###KIN'],
    across: [
      ['AMP', 'It makes a guitar louder'],
      ['BASS', 'It’s all about this, for Meghan Trainor'],
      ['BRANDS', 'Heinz and Hovis'],
      ['ASLEEP', 'Out for the night?'],
      ['MALI', 'African country in “normality”'],
      ['KIN', 'Family'],
    ],
    down: [
      ['ABBA', 'Waterloo winners'],
      ['MARS', 'War god who’s next to Earth'],
      ['PSALM', 'Sacred song, such as “The Lord’s my shepherd”'],
      ['SNEAK', 'Tell tales, or tiptoe'],
      ['DELI', 'Counter for olives and ham'],
      ['SPIN', 'What a washing machine or a DJ’s record does'],
    ],
  },
  // #61
  {
    grid: ['##SPOT', '##PAVE', '#TEPEE', 'SOLAR#', 'UGLY##', 'NASA##'],
    across: [
      ['SPOT', 'Notice a pimple'],
      ['PAVE', 'Make the way, as for others'],
      ['TEPEE', 'Pointed tent on the Plains'],
      ['SOLAR', 'Like panels that work best in summer'],
      ['UGLY', 'Like a duckling, at first'],
      ['NASA', 'It has a lot of space'],
    ],
    down: [
      ['SPELLS', 'Is right in the bee, or bewitches?'],
      ['PAPAYA', 'Fruit that starts with father'],
      ['OVER', 'Six balls'],
      ['TEE', 'Shirt that holds a golf ball?'],
      ['TOGA', 'Party wear for Romans'],
      ['SUN', 'Star that’s out all day'],
    ],
  },
  // #62
  {
    grid: ['##PUTT', '#SONAR', '#LOWLY', 'PADRE#', 'ATLAS#', 'WEEP##'],
    across: [
      ['PUTT', 'Short drive on the green?'],
      ['SONAR', 'Submarine’s sound system'],
      ['LOWLY', 'Humble'],
      ['PADRE', 'Army chaplain'],
      ['ATLAS', 'Titan who’s full of maps'],
      ['WEEP', 'Shed tears, like a willow'],
    ],
    down: [
      ['POODLE', 'Dog with a pompom cut'],
      ['UNWRAP', 'Open a present'],
      ['TALES', 'Canterbury collection'],
      ['TRY', 'Five points at Twickenham, so have a go'],
      ['SLATE', 'Criticise a roof tile?'],
      ['PAW', '___ Patrol'],
    ],
  },
  // #63
  {
    grid: ['###RAP', '##POSE', 'EDISON', 'RECESS', 'OAKS##', 'SLY###'],
    across: [
      ['RAP', 'Knock out a few rhymes?'],
      ['POSE', 'Strike one for the camera'],
      ['EDISON', 'Bright spark behind the light bulb'],
      ['RECESS', 'Alcove, or an MP’s holiday'],
      ['OAKS', 'Acorns grow into them'],
      ['SLY', 'Foxy'],
    ],
    down: [
      ['ROSES', 'A dozen red ones, today'],
      ['ASOS', 'E-tailer that started “As Seen On Screen”'],
      ['PENS', 'They could be ballpoint'],
      ['PICKY', 'Fussy'],
      ['EROS', 'Archer who aims for the heart'],
      ['DEAL', 'What Noel Edmonds’ banker wanted'],
    ],
  },
  // #64
  {
    grid: ['##TRAM', '##ROBE', 'STILLS', 'NAPLES', 'AXLE##', 'PIER##'],
    across: [
      ['TRAM', 'Metrolink vehicle'],
      ['ROBE', 'Judge’s cover'],
      ['STILLS', 'Whisky makers’ pots, or single frames'],
      ['NAPLES', 'See it and die, they say'],
      ['AXLE', 'It has a wheel at each end'],
      ['PIER', 'Seaside walk that goes nowhere'],
    ],
    down: [
      ['TRIPLE', 'Best kind of 20 for a darts player'],
      ['ROLLER', 'Coaster’s start, or a painter’s tool'],
      ['ABLE', 'Up to the job'],
      ['MESS', 'State of a teenager’s room, or an Eton pudding'],
      ['SNAP', 'Card game that needs quick hands'],
      ['TAXI', 'Black cab'],
    ],
  },
  // #65
  {
    grid: ['KNOB##', 'IONA##', 'DRILL#', '#MOLAR', '##NODE', '##STYX'],
    across: [
      ['KNOB', 'Of butter, or on the door'],
      ['IONA', 'Holy island off Mull'],
      ['DRILL', 'Army exercise that’s boring?'],
      ['MOLAR', 'Tooth at the back'],
      ['NODE', 'Point on a network'],
      ['STYX', 'River you need a coin to cross'],
    ],
    down: [
      ['KID', 'Young goat, or joke'],
      ['NORM', 'What’s usual, for a regular in Cheers'],
      ['ONIONS', 'They have layers, like ogres'],
      ['BALLOT', 'Vote that goes in a box'],
      ['LADY', 'She’s with the Tramp'],
      ['REX', 'Tyrannosaurus’s surname'],
    ],
  },
  // #66
  {
    grid: ['##SAND', '##ARIA', '#SMELL', 'ATONE#', 'LISA##', 'ERAS##'],
    across: [
      ['SAND', 'Castle material'],
      ['ARIA', 'Diva’s number'],
      ['SMELL', 'Sense that a cold takes away'],
      ['ATONE', 'Make amends'],
      ['LISA', 'Simpson who plays the sax'],
      ['ERAS', 'Taylor Swift’s tour through the ages'],
    ],
    down: [
      ['SAMOSA', 'Three-cornered snack'],
      ['ARENAS', 'O2 and others'],
      ['NILE', 'It flows through Cairo'],
      ['DAL', 'Lentils for dipping your naan'],
      ['STIR', 'Prison for a spoon?'],
      ['ALE', 'Pale drink'],
    ],
  },
  // #67
  {
    grid: ['ODD###', 'FREAK#', 'FELLA#', '#SHIRT', '#SIGMA', '###NAP'],
    across: [
      ['ODD', 'Like the sock left over from the wash'],
      ['FREAK', '___ out, as Chic sang'],
      ['FELLA', 'Chap'],
      ['SHIRT', 'You can lose it at the bookies'],
      ['SIGMA', 'Greek character who adds up'],
      ['NAP', 'Forty winks'],
    ],
    down: [
      ['OFF', 'Sour, like milk'],
      ['DRESS', 'Go out in this, or just put clothes on'],
      ['DELHI', 'Capital that’s New'],
      ['ALIGN', 'Put in a line'],
      ['KARMA', 'What goes around comes around'],
      ['TAP', 'Contactless payment'],
    ],
  },
  // #68
  {
    grid: ['###RIB', '##BONE', 'SPRUCE', 'COUGAR', 'ANTE##', 'RYE###'],
    across: [
      ['RIB', 'Spare part for a barbecue?'],
      ['BONE', 'Dog’s buried treasure'],
      ['SPRUCE', 'Smart Christmas tree?'],
      ['COUGAR', 'Mountain lion'],
      ['ANTE', 'Pay to be dealt in'],
      ['RYE', 'Where Salinger’s catcher was'],
    ],
    down: [
      ['ROUGE', 'Moulin’s colour'],
      ['INCA', 'Machu Picchu builder'],
      ['BEER', 'Drinks from Munich’s steins'],
      ['BRUTE', 'Et tu, big bully?'],
      ['SCAR', 'Lion who left his mark on Simba'],
      ['PONY', 'Tail on a hairdo'],
    ],
  },
  // #69
  {
    grid: ['##OSLO', '##THOR', '#STAGE', 'REEDS#', 'OGRE##', 'BASS##'],
    across: [
      ['OSLO', 'Munch’s “Scream” is heard here'],
      ['THOR', 'God who gets a day each week'],
      ['STAGE', 'All the world’s one'],
      ['REEDS', 'Clarinet parts from the water’s edge'],
      ['OGRE', 'Fairy tale brute'],
      ['BASS', 'Trombone’s clef'],
    ],
    down: [
      ['OTTERS', 'They hold hands when they sleep'],
      ['SHADES', 'There were fifty of Grey'],
      ['LOGS', 'Trees in the fire, or the server’s records'],
      ['ORE', 'Rock with a vein'],
      ['SEGA', 'Sonic’s creator'],
      ['ROB', 'Take from the rich, like Robin Hood'],
    ],
  },
  // #70
  {
    grid: ['SPA###', 'ARCS##', 'KARATE', 'EYELID', '##SANG', '###DAY'],
    across: [
      ['SPA', 'Belgian resort with a Grand Prix'],
      ['ARCS', 'Rainbows, for example'],
      ['KARATE', 'The Kid’s sport'],
      ['EYELID', 'Bat it without flinching?'],
      ['SANG', 'Performed on The Voice'],
      ['DAY', 'It’s seized by optimists'],
    ],
    down: [
      ['SAKE', 'Rice wine'],
      ['PRAY', 'Put your hands together'],
      ['ACRES', 'They make up a farm'],
      ['SALAD', 'Caesar’s first course?'],
      ['TINA', 'Fey who wrote Mean Girls'],
      ['EDGY', 'On pins and needles'],
    ],
  },
  // #71
  {
    grid: ['##ASDA', '##PAIR', '#TRICK', 'PRONE#', 'AUNT##', 'TESS##'],
    across: [
      ['ASDA', 'Green grocer?'],
      ['PAIR', 'Two peas in a pod, or a modest poker hand'],
      ['TRICK', 'Rabbit out of a hat, for one'],
      ['PRONE', 'Lying face down, and likely to'],
      ['AUNT', 'Relative that sounds like an insect to Americans'],
      ['TESS', 'Hardy heroine'],
    ],
    down: [
      ['APRONS', 'Bake Off uniforms'],
      ['SAINTS', 'George, Andrew, David and Patrick'],
      ['DICE', 'Settlers of Catan’s random element'],
      ['ARK', 'Noah’s floating zoo'],
      ['TRUE', 'Not false'],
      ['PAT', 'Postman with a black and white cat'],
    ],
  },
  // #72
  {
    grid: ['###WIG', '##WADE', 'PRISON', 'RIPPLE', 'AGES##', 'MAD###'],
    across: [
      ['WIG', 'Hairpiece for a barrister'],
      ['WADE', 'Walk where it’s wet'],
      ['PRISON', 'Porridge place'],
      ['RIPPLE', 'Small wave, or raspberry in ice cream'],
      ['AGES', 'Bronze and Iron'],
      ['MAD', 'Like a hatter'],
    ],
    down: [
      ['WASPS', 'Picnic pests in stripes'],
      ['IDOL', 'Golden thing that Indy swaps for a bag of sand'],
      ['GENE', 'Kelly in a family’s DNA?'],
      ['WIPED', 'Cleaned the board'],
      ['PRAM', 'New arrival’s transport'],
      ['RIGA', 'Capital of Latvia'],
    ],
  },
  // #73
  {
    grid: ['LID###', 'ADULT#', 'DOVER#', '#LEMUR', '#STORE', '###NOD'],
    across: [
      ['LID', 'It keeps your box shut'],
      ['ADULT', 'Grown-up'],
      ['DOVER', 'Matthew Arnold’s beach'],
      ['LEMUR', 'King Julien, in Madagascar'],
      ['STORE', 'Shop, or keep for later'],
      ['NOD', 'Agree without a word'],
    ],
    down: [
      ['LAD', 'Young fella'],
      ['IDOLS', 'Stars with fans'],
      ['DUVET', 'Cover for a night’s work?'],
      ['LEMON', 'Drizzle in a cake'],
      ['TRURO', 'Cornwall’s cathedral city'],
      ['RED', 'Embarrassed, or a left-winger'],
    ],
  },
  // #74
  {
    grid: ['###VET', '##RAVE', 'AMELIE', 'LABELS', 'DUET##', 'ILL###'],
    across: [
      ['VET', 'Check over a pet’s doctor?'],
      ['RAVE', 'Party with glow sticks, or talk wildly'],
      ['AMELIE', 'French film heroine who steals a garden gnome'],
      ['LABELS', 'Record companies, or sticky things'],
      ['DUET', 'Song for Elton and Kiki'],
      ['ILL', 'Under the weather'],
    ],
    down: [
      ['VALET', 'Jeeves, or a car cleaner'],
      ['EVIL', '“Live” turned back by a baddie'],
      ['TEES', 'Conference shirts for the developers'],
      ['REBEL', 'Fighter against the Empire'],
      ['ALDI', 'Home of Kevin the Carrot'],
      ['MAUL', 'Rugby pile-up that’s on its feet'],
    ],
  },
  // #75
  {
    grid: ['###MUM', '##TUNA', 'CRISIS', 'RIGHTS', 'ASHY##', 'BET###'],
    across: [
      ['MUM', 'She’s the word?'],
      ['TUNA', 'Fish in a jacket potato'],
      ['CRISIS', 'It might strike at midlife'],
      ['RIGHTS', 'They’re human, and opposite lefts'],
      ['ASHY', 'Like the bottom of the grate'],
      ['BET', 'Lynch behind the bar at the Rovers'],
    ],
    down: [
      ['MUSHY', 'Like chip shop peas'],
      ['UNIT', 'Kitchen cupboard, or part of the army'],
      ['MASS', 'Church service with weight'],
      ['TIGHT', 'Like a drum, or a miser'],
      ['CRAB', 'Nipper at the seaside'],
      ['RISE', 'Get up, or get more pay'],
    ],
  },
  // #76
  {
    grid: ['###BOA', '##BLUR', 'ARREST', 'BEASTS', 'BINS##', 'AND###'],
    across: [
      ['BOA', 'Feathery scarf that could squeeze you'],
      ['BLUR', 'They beat Oasis to number one in 1995'],
      ['ARREST', 'What a cardiologist or a copper might deal with'],
      ['BEASTS', 'Newt Scamander’s are fantastic'],
      ['BINS', 'They go out weekly'],
      ['AND', 'Ampersand'],
    ],
    down: [
      ['BLESS', '“___ you!”, said after a sneeze'],
      ['OUST', 'Force from power'],
      ['ARTS', 'Martial skills?'],
      ['BRAND', 'Nike, for one'],
      ['ABBA', 'Group whose name reads the same backwards'],
      ['REIN', 'It’s held by a rider'],
    ],
  },
  // #77
  {
    grid: ['###LIE', '#SPITE', '#CANAL', 'EASEL#', 'ARTSY#', 'TEA###'],
    across: [
      ['LIE', 'Porky, or stretch out'],
      ['SPITE', '“Cut off your nose to ___ your face”'],
      ['CANAL', 'Water for a slow boat'],
      ['EASEL', 'It stands before the painter'],
      ['ARTSY', 'Like a hipster in a beret'],
      ['TEA', 'High meal'],
    ],
    down: [
      ['LINES', 'Actors learn them, naughty pupils write them'],
      ['ITALY', 'Boot in the Mediterranean'],
      ['EEL', 'Moray, perhaps'],
      ['SCARE', 'What a haunted house should do'],
      ['PASTA', 'Bows, shells and tubes on a plate'],
      ['EAT', 'Have a bite'],
    ],
  },
  // #78
  {
    grid: ['###WAR', '##PAGE', 'SCALES', 'HONEST', 'OATS##', 'ELO###'],
    across: [
      ['WAR', '“What is it good for? Absolutely nothing!”'],
      ['PAGE', 'Leaf side, or Led Zeppelin’s Jimmy'],
      ['SCALES', 'Dragon’s armour, or a pianist’s practice'],
      ['HONEST', '“___ to goodness!”'],
      ['OATS', 'Wild ones are sown, others are porridge'],
      ['ELO', 'Jeff Lynne’s band'],
    ],
    down: [
      ['WALES', 'Its team play under a dragon'],
      ['AGES', 'Gets on, year by year'],
      ['REST', 'Musical silence, or put your feet up'],
      ['PANTO', 'Dame’s place'],
      ['SHOE', 'Old woman’s home in the nursery rhyme'],
      ['COAL', 'Mine output'],
    ],
  },
  // #79
  {
    grid: ['COP###', 'AVID##', 'REPEAT', 'TREBLE', '##SUDS', '###GIT'],
    across: [
      ['COP', 'Bobby'],
      ['AVID', 'Keen'],
      ['REPEAT', 'Dave’s usual programme?'],
      ['TREBLE', 'Three times the choirboy'],
      ['SUDS', 'Bubbles in the bath'],
      ['GIT', 'It keeps track of your changes, you fool'],
    ],
    down: [
      ['CART', 'Horse follower, normally'],
      ['OVER', 'Finished, or what bowlers bowl'],
      ['PIPES', 'Mario’s way to get around'],
      ['DEBUG', 'Remove the moth from the code?'],
      ['ALDI', 'Shop with a middle aisle'],
      ['TEST', 'Trial run'],
    ],
  },
  // #80
  {
    grid: ['##SPAM', '##POLE', '#MILAN', 'PARIS#', 'UNIT##', 'BYTE##'],
    across: [
      ['SPAM', 'Unwanted meat in your inbox?'],
      ['POLE', 'Best place to start a Grand Prix'],
      ['MILAN', 'Inter’s home, and AC’s'],
      ['PARIS', 'Hilton in France?'],
      ['UNIT', 'Metre or minute'],
      ['BYTE', 'It’s eight bits, and sounds like a mouthful'],
    ],
    down: [
      ['SPIRIT', 'Ghost, or something stronger than wine'],
      ['POLITE', 'Well mannered'],
      ['ALAS', 'Sadly'],
      ['MEN', 'They were Behaving Badly on 1990s TV'],
      ['MANY', 'Lots'],
      ['PUB', 'The Queen Vic or the Woolpack'],
    ],
  },
  // #81
  {
    grid: ['##CALL', '##OREO', '#RURAL', 'BORED#', 'OPTS##', 'WEST##'],
    across: [
      ['CALL', 'Ring'],
      ['OREO', 'Black and white dunker'],
      ['RURAL', 'Like Ambridge or Emmerdale'],
      ['BORED', 'Drilled with nothing to do?'],
      ['OPTS', 'Goes (for)'],
      ['WEST', 'Where the Sun goes down'],
    ],
    down: [
      ['COURTS', 'Places for judges or tennis players'],
      ['ARREST', 'Nick'],
      ['LEAD', 'Pipe in the study with Mrs Peacock?'],
      ['LOL', 'Texter’s chuckle'],
      ['ROPE', 'Weapon for Colonel Mustard'],
      ['BOW', 'Bend at the front of a ship'],
    ],
  },
  // #82
  {
    grid: ['###TIE', '#STUNG', '#CONGO', 'PATIO#', 'ELECT#', 'GEM###'],
    across: [
      ['TIE', 'Draw something round your neck'],
      ['STUNG', 'Hurt by a bee'],
      ['CONGO', 'African river'],
      ['PATIO', 'Place for a barbecue'],
      ['ELECT', 'Vote in'],
      ['GEM', 'Ruby or emerald'],
    ],
    down: [
      ['TUNIC', 'Roman soldier’s top'],
      ['INGOT', 'Gold bar'],
      ['EGO', 'It gets massaged by flattery'],
      ['SCALE', 'Climb with a fish’s skin?'],
      ['TOTEM', 'Pole that’s carved'],
      ['PEG', 'Washing line clip'],
    ],
  },
  // #83
  {
    grid: ['###PAD', '#SCORE', '#WOKEN', 'LIVEN#', 'OPERA#', 'WET###'],
    across: [
      ['PAD', 'Frog’s seat, or a bachelor’s flat'],
      ['SCORE', 'Twenty goals?'],
      ['WOKEN', 'Up, thanks to the alarm'],
      ['LIVEN', 'Make more fun, with “up”'],
      ['OPERA', 'Phantom’s haunt'],
      ['WET', 'Just washed'],
    ],
    down: [
      ['POKER', 'Game that stirs up the fire?'],
      ['ARENA', 'Wembley, or another gig venue'],
      ['DEN', 'Dragons’ place on TV'],
      ['SWIPE', 'Pinch, or go left or right on Tinder'],
      ['COVET', 'What not to do with your neighbour’s ox'],
      ['LOW', 'Down, or sound like cattle'],
    ],
  },
  // #84
  {
    grid: ['###TON', '##LOVE', 'FLOWER', 'LEGEND', 'OVAL##', 'PIN###'],
    across: [
      ['TON', 'Hundred for a batter'],
      ['LOVE', 'Nothing on the tennis court, and all you need'],
      ['FLOWER', 'One might be given to Mum today'],
      ['LEGEND', 'Zelda’s story'],
      ['OVAL', 'Cricket ground that’s egg-shaped'],
      ['PIN', 'You need the right one at the cash machine'],
    ],
    down: [
      ['TOWEL', 'Sunbed saver by the hotel pool'],
      ['OVEN', 'Hot spot in the kitchen'],
      ['NERD', 'One who corrects your Star Trek facts'],
      ['LOGAN', 'Wolverine’s name, or a kind of berry'],
      ['FLOP', 'Failure that’s a high jumper’s success?'],
      ['LEVI', 'Strauss in blue'],
    ],
  },
  // #85
  {
    grid: ['###DAB', '#AMUSE', '#GENIE', 'CIRCA#', 'ALIEN#', 'BET###'],
    across: [
      ['DAB', 'Small amount'],
      ['AMUSE', 'Make a queen smile, unlike Victoria?'],
      ['GENIE', 'Wish granter who’s cooped up'],
      ['CIRCA', 'About, before a date'],
      ['ALIEN', 'ET, for one'],
      ['BET', 'Flutter'],
    ],
    down: [
      ['DUNCE', 'Pointed hat wearer at the back of the class'],
      ['ASIAN', 'Like Everest'],
      ['BEE', 'Maya, or a letter by the sound of it'],
      ['AGILE', 'Quick on one’s feet'],
      ['MERIT', 'Deserve a school award'],
      ['CAB', 'Lift for which you pay'],
    ],
  },
  // #86
  {
    grid: ['ELF###', 'DIOR##', 'INCOME', 'TEAPOT', '##LENS', '###SKY'],
    across: [
      ['ELF', 'Legolas, for one'],
      ['DIOR', 'Christian who worked with models'],
      ['INCOME', 'It’s taxed when it arrives'],
      ['TEAPOT', 'Dormouse’s bed at the Mad Hatter’s party'],
      ['LENS', 'It’s in a pair of glasses'],
      ['SKY', 'It’s the limit, and a TV company'],
    ],
    down: [
      ['EDIT', 'Cut a film'],
      ['LINE', 'Queue'],
      ['FOCAL', 'Like a point that’s central'],
      ['ROPES', 'They surround a boxer'],
      ['MONK', 'Brother in arms, in Dungeons & Dragons'],
      ['ETSY', 'Marketplace for hand-knitted gifts'],
    ],
  },
  // #87
  {
    grid: ['##STEP', '##HATE', '#ARROW', 'ALIGN#', 'ROME##', 'KEPT##'],
    across: [
      ['STEP', '“One small ___ for man”'],
      ['HATE', 'Can’t stand'],
      ['ARROW', 'Shaft from Robin Hood'],
      ['ALIGN', 'Bring into line'],
      ['ROME', 'It wasn’t built in a day'],
      ['KEPT', 'Held on to'],
    ],
    down: [
      ['SHRIMP', 'Little person on the barbie?'],
      ['TARGET', 'What an archer aims to do?'],
      ['ETON', 'School for many a prime minister'],
      ['PEW', 'Church bench, or a smelly reaction'],
      ['ALOE', 'Plant that’s good for sunburn'],
      ['ARK', 'Covenant holder that Indiana Jones raided'],
    ],
  },
  // #88
  {
    grid: ['##FROG', '##LAME', '#TIDAL', 'TURIN#', 'OTTO##', 'PUSS##'],
    across: [
      ['FROG', 'Prince before a kiss'],
      ['LAME', 'Like a feeble excuse'],
      ['TIDAL', 'Like a wave, or a rival to Spotify'],
      ['TURIN', 'Italian Job city'],
      ['OTTO', 'Bismarck, or a Simpsons bus driver'],
      ['PUSS', 'Cat who’s known for his boots'],
    ],
    down: [
      ['FLIRTS', 'Winks and giggles, perhaps'],
      ['RADIOS', 'They get The Archers'],
      ['OMAN', 'Country that’s hidden in “woman”'],
      ['GEL', 'Set, like some nail polish'],
      ['TUTU', 'Swan Lake outfit, or an archbishop'],
      ['TOP', 'Spinner that’s number one'],
    ],
  },
  // #89
  {
    grid: ['###FLY', '##FLEA', 'STREAM', 'TRACKS', 'OINK##', 'WOK###'],
    across: [
      ['FLY', 'Trouser opening for an insect?'],
      ['FLEA', 'Red Hot Chili Peppers’ bassist, or a jumper'],
      ['STREAM', 'Watch online by the brook'],
      ['TRACKS', 'They’re on an album, or behind an animal'],
      ['OINK', 'Remark from Peppa’s family'],
      ['WOK', 'Stir-fry pan'],
    ],
    down: [
      ['FLECK', 'Speck'],
      ['LEAK', 'It’s spilled by a pipe, or a whistleblower'],
      ['YAMS', 'Tropical tubers'],
      ['FRANK', 'Honest sort who’s Sinatra or Skinner'],
      ['STOW', 'Pack away'],
      ['TRIO', 'Three in a band'],
    ],
  },
  // #90
  {
    grid: ['##BULB', '##ENYA', '#DRIFT', 'PILOT#', 'ODIN##', 'TONS##'],
    across: [
      ['BULB', 'It can grow in the garden or glow in the lamp'],
      ['ENYA', '“Orinoco Flow” singer'],
      ['DRIFT', 'What snow, or Fast and Furious drivers, can do'],
      ['PILOT', 'First episode in the cockpit?'],
      ['ODIN', 'He traded an eye for wisdom'],
      ['TONS', 'Loads'],
    ],
    down: [
      ['BERLIN', 'Its wall came down in 1989'],
      ['UNIONS', 'They strike when workers aren’t happy'],
      ['LYFT', 'American rival to Uber'],
      ['BAT', 'Flier that you might swing at a ball'],
      ['DIDO', '“White Flag” singer who was Queen of Carthage'],
      ['POT', 'Sink a ball, or a plant holder'],
    ],
  },
  // #91
  {
    grid: ['###CAN', '#SHAPE', '#TEMPT', 'MODEL#', 'ANGLE#', 'TEE###'],
    across: [
      ['CAN', 'Is able to hold beans'],
      ['SHAPE', 'Circle, for example'],
      ['TEMPT', 'Lead astray, as the serpent did Eve'],
      ['MODEL', 'Catwalk star who’s made from a kit?'],
      ['ANGLE', 'It’s right at 90 degrees'],
      ['TEE', 'Golfer’s starting point'],
    ],
    down: [
      ['CAMEL', 'Desert ship'],
      ['APPLE', 'Pie filling'],
      ['NET', 'What a goalkeeper stands in front of'],
      ['STONE', 'Fourteen pounds, or Mick Jagger'],
      ['HEDGE', 'Garden wall that needs a trim'],
      ['MAT', 'Yoga student’s place'],
    ],
  },
  // #92
  {
    grid: ['##CRIB', '##HERA', '#TITAN', 'CUMIN#', 'UBER##', 'BASE##'],
    across: [
      ['CRIB', 'Christmas scene, or copy someone’s homework'],
      ['HERA', 'Wife of Zeus'],
      ['TITAN', 'Saturn’s largest moon'],
      ['CUMIN', 'It’s ground for a curry'],
      ['UBER', 'App that gets you home from the pub'],
      ['BASE', 'Camp at the bottom of Everest'],
    ],
    down: [
      ['CHIMES', 'Big Ben’s bongs'],
      ['RETIRE', 'Stop work, or go to bed'],
      ['IRAN', 'Country that admits to having fled?'],
      ['BAN', 'Forbid'],
      ['TUBA', 'Biggest noise in the brass'],
      ['CUB', 'Young Scout, or young lion'],
    ],
  },
  // #93
  {
    grid: ['ARCS##', 'SOLO##', 'OSIRIS', 'SYMBOL', '##BETA', '##STAB'],
    across: [
      ['ARCS', 'Paths of thrown balls'],
      ['SOLO', 'Without a partner'],
      ['OSIRIS', 'Husband of Isis'],
      ['SYMBOL', 'Prince changed his name to one'],
      ['BETA', 'Version that’s still being tested'],
      ['STAB', '“Have a ___ at it”'],
    ],
    down: [
      ['ASOS', 'Fashion site for twenty-somethings'],
      ['ROSY', 'Pink-cheeked'],
      ['CLIMBS', 'Goes up'],
      ['SORBET', 'Icy palate cleanser'],
      ['IOTA', 'Tiny bit of Greek'],
      ['SLAB', 'Piece of pavement, or a lot of cake'],
    ],
  },
  // #94
  {
    grid: ['##IDEA', '##PAIL', '#SHIRE', 'ATONE#', 'PINT##', 'PREY##'],
    across: [
      ['IDEA', 'Bulb over a cartoon head'],
      ['PAIL', 'Jack and Jill’s vessel'],
      ['SHIRE', 'Horse that’s at home with hobbits'],
      ['ATONE', 'Make up for one’s sins'],
      ['PINT', 'Guinness measure'],
      ['PREY', 'Hunter’s dinner'],
    ],
    down: [
      ['IPHONE', 'Apple with no pips, but plenty of rings'],
      ['DAINTY', 'Small and delicate'],
      ['EIRE', 'Name on Irish stamps'],
      ['ALE', 'Drink that’s real, or ginger'],
      ['STIR', 'Cause a fuss with a teaspoon'],
      ['APP', 'It’s downloaded from a store'],
    ],
  },
  // #95
  {
    grid: ['##LAMP', '#MELEE', '#ASIAN', 'ONSET#', 'AGONY#', 'TONS##'],
    across: [
      ['LAMP', 'Aladdin’s lucky find'],
      ['MELEE', 'Confused fight'],
      ['ASIAN', 'From Tokyo or Mumbai'],
      ['ONSET', 'Beginning'],
      ['AGONY', 'Extreme pain'],
      ['TONS', 'Centuries at the crease'],
    ],
    down: [
      ['LESSON', 'Period in school'],
      ['ALIENS', 'Little green men'],
      ['MEATY', 'Like a sausage, but not a veggie one'],
      ['PEN', 'It’s full of ink, or pigs'],
      ['MANGO', 'Lassi flavour'],
      ['OAT', 'Barista’s alternative milk'],
    ],
  },
  // #96
  {
    grid: ['ABBA##', 'PEAS##', 'EAGLE#', '#REEDS', '##LEGO', '##SPEW'],
    across: [
      ['ABBA', '“Mamma Mia” group'],
      ['PEAS', 'The Princess only needed one'],
      ['EAGLE', 'Dan Dare’s comic'],
      ['REEDS', 'They grow beside a lake'],
      ['LEGO', 'Awful thing to step on barefoot'],
      ['SPEW', 'Gush, or Hermione’s campaign for house-elves'],
    ],
    down: [
      ['APE', 'Orangutan or gorilla'],
      ['BEAR', 'Paddington, or put up with'],
      ['BAGELS', 'Rolls with a hole'],
      ['ASLEEP', 'In the land of Nod'],
      ['EDGE', 'Border, or Microsoft’s browser'],
      ['SOW', 'Scatter seed'],
    ],
  },
  // #97
  {
    grid: ['###WON', '##DAME', 'SCALES', 'ORIENT', 'BOSS##', 'SPY###'],
    across: [
      ['WON', 'Came first'],
      ['DAME', 'Judi’s title, or a panto part'],
      ['SCALES', 'They tell you what you weigh'],
      ['ORIENT', 'Express on which a murder happened'],
      ['BOSS', 'Springsteen, to his fans'],
      ['SPY', '“I ___ with my little eye”'],
    ],
    down: [
      ['WALES', 'William’s principality'],
      ['OMEN', 'Black cat, to some'],
      ['NEST', 'It’s made by a bird, or for a set of tables'],
      ['DAISY', 'Chain link in the garden'],
      ['SOBS', 'Has a good weep'],
      ['CROP', 'Farmer’s harvest, or trim a photo'],
    ],
  },
];
