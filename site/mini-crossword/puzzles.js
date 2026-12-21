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
    grid: ['EPIC#', 'LEGO#', 'FALCO', '#ROOF', '#LOAF'],
    across: [
      ['EPIC', 'Like The Lord of the Rings, in scale'],
      ['LEGO', 'Painful thing to step on barefoot'],
      ['FALCO', '“Rock Me Amadeus” singer'],
      ['ROOF', 'Santa’s landing strip'],
      ['LOAF', 'Meat ___, singer of “Bat Out of Hell”'],
    ],
    down: [
      ['ELF', 'Will Ferrell’s Christmas film'],
      ['PEARL', 'Treasure in an oyster'],
      ['IGLOO', 'Pingu’s home'],
      ['COCOA', 'Warm drink for a cold night'],
      ['OFF', 'How the lights must be before Santa comes'],
    ],
  },
  // #12
  {
    grid: ['#CUB#', 'HOMER', 'UMBRA', 'MERRY', '#TOY#'],
    across: [
      ['CUB', 'Baby lion'],
      ['HOMER', 'Springfield’s biggest doughnut fan'],
      ['UMBRA', 'Darkest part of a shadow'],
      ['MERRY', 'How we wish you a Christmas'],
      ['TOY', 'Something made in Santa’s workshop'],
    ],
    down: [
      ['COMET', 'Reindeer, or a shop that closed in 2012'],
      ['UMBRO', 'Maker of England kits before Nike'],
      ['BERRY', 'Red bit on the holly'],
      ['HUM', 'Sing with your mouth closed'],
      ['RAY', 'Flat fish, or a bit of sunshine'],
    ],
  },
  // #13
  {
    grid: ['##NAP', '#DOPE', 'RAMEN', 'IMAX#', 'BED##'],
    across: [
      ['NAP', 'Boxing Day sofa activity'],
      ['DOPE', 'Cool, to a 90s rapper'],
      ['RAMEN', 'Wagamama noodle soup'],
      ['IMAX', 'Really, really big screen'],
      ['BED', 'IKEA buy that needs a mattress'],
    ],
    down: [
      ['NOMAD', 'Wanderer with no fixed home'],
      ['APEX', 'Point an F1 driver aims for in a corner'],
      ['PEN', 'It’s mightier than the sword'],
      ['DAME', 'Panto role for a man in a big frock'],
      ['RIB', 'Eve was made from one'],
    ],
  },
  // #14
  {
    grid: ['#CHOW', '#HOSE', 'LANCE', 'ASDA#', 'BEAR#'],
    across: [
      ['CHOW', '___ mein, takeaway noodles'],
      ['HOSE', 'It’s banned in a very dry summer'],
      ['LANCE', 'Jousting knight’s weapon'],
      ['ASDA', 'Supermarket with a pocket-tapping advert'],
      ['BEAR', 'Paddington or Pooh'],
    ],
    down: [
      ['CHASE', 'The ___, quiz with Bradley Walsh'],
      ['HONDA', 'Maker of the Civic'],
      ['OSCAR', 'Hollywood’s golden statuette'],
      ['WEE', 'Tiny, to a Scot'],
      ['LAB', 'Andrex puppy, for short'],
    ],
  },
  // #15
  {
    grid: ['##DON', 'SCARE', 'ELVES', 'TAROT', 'TWO##'],
    across: [
      ['DON', 'Mafia boss'],
      ['SCARE', 'Halloween prankster’s aim'],
      ['ELVES', 'Legolas and Santa’s helpers'],
      ['TAROT', 'Fortune teller’s cards'],
      ['TWO', 'How many it takes to tango'],
    ],
    down: [
      ['DAVRO', 'Comedian Bobby'],
      ['OREO', 'Biscuit you twist, lick and dunk'],
      ['NEST', 'Twiggy home'],
      ['SETT', 'Badger’s home'],
      ['CLAW', 'Grabber in an arcade prize machine'],
    ],
  },
  // #16
  {
    grid: ['#SOFA', 'DECAL', 'ATARI', 'BUDGE', 'SPOON'],
    across: [
      ['SOFA', 'DFS purchase'],
      ['DECAL', 'Sticker on a skateboard or racing car'],
      ['ATARI', 'Company that made Pong'],
      ['BUDGE', 'Move along a bit'],
      ['SPOON', 'There isn’t one, in The Matrix'],
    ],
    down: [
      ['SETUP', 'Joke’s first half, before the punchline'],
      ['OCADO', 'Supermarket with vans but no shops'],
      ['FARGO', 'Snowy Coen brothers crime film'],
      ['ALIEN', '1979 film with Sigourney Weaver as Ripley'],
      ['DABS', 'Arm-over-face dance moves'],
    ],
  },
  // #17
  {
    grid: ['##ROB', '#LEIA', 'MOANA', 'MOCK#', 'OPT##'],
    across: [
      ['ROB', 'Brydon who plays Uncle Bryn'],
      ['LEIA', 'Princess with buns for hair'],
      ['MOANA', 'Disney heroine who sings “How Far I’ll Go”'],
      ['MOCK', 'Practice kind of exam'],
      ['OPT', '___ out (unsubscribe)'],
    ],
    down: [
      ['REACT', 'Add a thumbs up on WhatsApp'],
      ['OINK', 'Sound from a sty'],
      ['BAA', 'Sound from a sheep'],
      ['LOOP', 'What a GIF does, endlessly'],
      ['MMO', 'World of Warcraft’s genre (abbr.)'],
    ],
  },
  // #18
  {
    grid: ['#POD#', 'CACAO', 'ARENA', 'STACK', 'TYNE#'],
    across: [
      ['POD', 'Group of dolphins, or a case for peas'],
      ['CACAO', 'Bean that chocolate is made from'],
      ['ARENA', 'Where Gladiators do battle'],
      ['STACK', 'Pile of pancakes'],
      ['TYNE', 'River with a winking footbridge'],
    ],
    down: [
      ['PARTY', 'New Year’s Eve event'],
      ['OCEAN', 'Danny who recruits eleven for a heist'],
      ['DANCE', 'Do a tango, say'],
      ['CAST', 'Actors in a film'],
      ['OAK', 'Tree that was once an acorn'],
    ],
  },
  // #19
  {
    grid: ['#APPS', 'SPOUT', 'OPERA', 'ALTER', 'RESET'],
    across: [
      ['APPS', 'Little squares on a phone’s home screen'],
      ['SPOUT', '“Here is my handle, here is my ___”'],
      ['OPERA', 'Carmen or The Magic Flute'],
      ['ALTER', 'Change'],
      ['RESET', 'Button you hold in when the router misbehaves'],
    ],
    down: [
      ['APPLE', 'Company with a bite out of its logo'],
      ['POETS', 'Keats and Yeats'],
      ['PUREE', 'Blend until smooth'],
      ['START', 'What 1 January is to the year'],
      ['SOAR', 'Fly like an eagle'],
    ],
  },
  // #20
  {
    grid: ['##RIG', '#NORI', 'RAYON', 'OMAN#', 'EEL##'],
    across: [
      ['RIG', 'Oil platform'],
      ['NORI', 'Seaweed around a sushi roll'],
      ['RAYON', 'Silky man-made fabric'],
      ['OMAN', 'Country whose capital is Muscat'],
      ['EEL', 'Fish that’s jellied in the East End'],
    ],
    down: [
      ['ROYAL', 'Like Prince William'],
      ['IRON', '___ Man, Tony Stark’s alter ego'],
      ['GIN', 'Gordon’s or Hendrick’s'],
      ['NAME', 'What the barista writes on your cup'],
      ['ROE', 'Fish eggs'],
    ],
  },
  // #21
  {
    grid: ['##WOW', 'FARCE', 'ALOHA', 'LONER', 'LEG##'],
    across: [
      ['WOW', '“Amazing!”'],
      ['FARCE', 'Fawlty Towers, for example'],
      ['ALOHA', 'Hawaiian hello'],
      ['LONER', 'One who prefers their own company'],
      ['LEG', '501 down to zero, in darts'],
    ],
    down: [
      ['WRONG', 'Like an answer with a red cross'],
      ['OCHE', 'Line that darts players stand behind'],
      ['WEAR', 'River through Durham and Sunderland'],
      ['FALL', 'Autumn, in America'],
      ['ALOE', '___ vera, sunburn soother'],
    ],
  },
  // #22
  {
    grid: ['##FIN', '#HARP', 'PANIC', 'ARTS#', 'TEA##'],
    across: [
      ['FIN', 'The bit of the shark you see first in Jaws'],
      ['HARP', 'Instrument on a pint of Guinness'],
      ['PANIC', '“Don’t ___!” (Hitchhiker’s Guide advice)'],
      ['ARTS', 'Judo and karate are martial ones'],
      ['TEA', 'What’s served at the Mad Hatter’s party'],
    ],
    down: [
      ['FANTA', 'Fizzy orange'],
      ['IRIS', 'Coloured part of the eye'],
      ['NPC', 'Shopkeeper in a video game, say (abbr.)'],
      ['HARE', 'Tortoise’s rival'],
      ['PAT', 'Postman with a black and white cat'],
    ],
  },
  // #23
  {
    grid: ['##TOW', 'CHIVE', 'RUBEN', 'ALERT', 'BAT##'],
    across: [
      ['TOW', 'Pull a broken-down car'],
      ['CHIVE', 'Herb that tastes of mild onion'],
      ['RUBEN', '___ Dias, defender Man City signed in 2020'],
      ['ALERT', 'Wide awake'],
      ['BAT', 'Piece of willow at Lord’s'],
    ],
    down: [
      ['TIBET', 'Home of Lhasa and the north side of Everest'],
      ['OVER', 'Six balls, in cricket'],
      ['WENT', 'Headed off'],
      ['CRAB', 'Sideways walker on the beach'],
      ['HULA', '___ Hoops, crisps to wear on your fingers'],
    ],
  },
  // #24
  {
    grid: ['#LAG#', 'BELIE', 'AGILE', 'LEVEL', 'DRESS'],
    across: [
      ['LAG', 'Online gamer’s excuse'],
      ['BELIE', 'Give a false impression of'],
      ['AGILE', 'Nimble, or a way to run software projects'],
      ['LEVEL', 'World 1-1 in Super Mario Bros., say'],
      ['DRESS', 'Was it blue and black, or white and gold?'],
    ],
    down: [
      ['LEGER', 'St ___, classic horse race at Doncaster'],
      ['ALIVE', '“It’s ___!” (Frankenstein’s cry)'],
      ['GILES', 'Librarian in Buffy the Vampire Slayer'],
      ['BALD', 'Like Patrick Stewart'],
      ['EELS', '“Novocaine for the Soul” band'],
    ],
  },
  // #25
  {
    grid: ['ELK##', 'BEES#', 'BEBOP', '#KALE', '##BOA'],
    across: [
      ['ELK', 'Large deer with huge antlers'],
      ['BEES', 'Brentford FC, to their fans'],
      ['BEBOP', 'Cowboy ___, space-western anime'],
      ['KALE', 'Leafy green in a health-nut’s smoothie'],
      ['BOA', 'Feathery scarf, or a big snake'],
    ],
    down: [
      ['EBB', 'Opposite of flow'],
      ['LEEK', 'Rugby hat vegetable for a Welsh fan'],
      ['KEBAB', 'End-of-the-night order, with chilli sauce'],
      ['SOLO', 'Han in Star Wars'],
      ['PEA', 'It bothered a princess through 20 mattresses'],
    ],
  },
  // #26
  {
    grid: ['#BLUE', '#RORY', 'RIDGE', 'EDGE#', 'DEED#'],
    across: [
      ['BLUE', 'Snooker ball worth five'],
      ['RORY', 'McIlroy with a green jacket'],
      ['RIDGE', 'Long, narrow hilltop'],
      ['EDGE', 'The ___, U2’s guitarist'],
      ['DEED', 'Something good that a Scout does daily'],
    ],
    down: [
      ['BRIDE', 'The ___, sword-wielding star of Kill Bill'],
      ['LODGE', 'Center Parcs accommodation'],
      ['URGED', 'Egged on'],
      ['EYE', 'Sauron’s fiery symbol'],
      ['RED', 'Snooker ball worth one'],
    ],
  },
  // #27
  {
    grid: ['##HUB', 'DIANA', 'ROBIN', 'UNITE', 'MAT##'],
    across: [
      ['HUB', 'Centre of a wheel'],
      ['DIANA', 'Wonder Woman’s real first name'],
      ['ROBIN', 'Batman’s sidekick'],
      ['UNITE', 'Join together'],
      ['MAT', 'Yoga class essential'],
    ],
    down: [
      ['HABIT', 'Nun’s outfit, or something hard to break'],
      ['UNIT', 'Metre, litre or watt'],
      ['BANE', 'Masked Batman villain played by Tom Hardy'],
      ['DRUM', 'Cadbury’s gorilla hit one'],
      ['IONA', 'Scottish island just off Mull'],
    ],
  },
  // #28
  {
    grid: ['##DAD', '#SOLE', 'SEVEN', 'AGES#', 'WAR##'],
    across: [
      ['DAD', 'Teller of terrible jokes'],
      ['SOLE', 'Fish, part of a shoe or shipping area'],
      ['SEVEN', 'Number of colours in a rainbow'],
      ['AGES', 'A really long time'],
      ['WAR', '“The ___ of the Worlds”'],
    ],
    down: [
      ['DOVER', 'Port with white cliffs'],
      ['ALES', 'Beers from the cask'],
      ['DEN', 'Lion’s lair, or Dirty ___ of EastEnders'],
      ['SEGA', 'Company behind the Mega Drive'],
      ['SAW', 'Carpenter’s cutter'],
    ],
  },
  // #29
  {
    grid: ['#LAD#', 'PETER', 'AGONY', 'RINSE', '#TEE#'],
    across: [
      ['LAD', 'Young fella'],
      ['PETER', 'Kay who can’t get over garlic bread'],
      ['AGONY', 'Kind of aunt with a problem page'],
      ['RINSE', 'Wash cycle stage before the spin'],
      ['TEE', 'Golf ball’s perch'],
    ],
    down: [
      ['LEGIT', 'Above board, for short'],
      ['ATONE', 'Make amends'],
      ['DENSE', 'Tightly packed'],
      ['PAR', 'What a good golfer expects on each hole'],
      ['RYE', 'East Sussex town, or a dark bread'],
    ],
  },
  // #30
  {
    grid: ['##BOW', '#JAVA', 'DECAY', 'IDOL#', 'PIN##'],
    across: [
      ['BOW', 'Robin Hood’s weapon'],
      ['JAVA', 'Coffee, or a programming language'],
      ['DECAY', 'Tooth trouble'],
      ['IDOL', 'Billy who sang “White Wedding”'],
      ['PIN', 'Four digits for a cash machine'],
    ],
    down: [
      ['BACON', 'Actor Kevin with six degrees of separation'],
      ['OVAL', 'The ___, south London cricket ground'],
      ['WAY', 'Milky ___'],
      ['JEDI', 'Knight with a lightsaber'],
      ['DIP', 'Houmous or guacamole'],
    ],
  },
  // #31
  {
    grid: ['APE##', 'BERET', 'BRUCE', 'ALPHA', '##TOM'],
    across: [
      ['APE', 'Donkey Kong, for one'],
      ['BERET', 'Special Forces headgear that may be green'],
      ['BRUCE', '“Nice to see you” host Forsyth'],
      ['ALPHA', 'Omega’s opposite'],
      ['TOM', 'Cat who never catches Jerry'],
    ],
    down: [
      ['ABBA', 'Swedes with a virtual Voyage show'],
      ['PERL', 'Programming language that sounds like a gem'],
      ['ERUPT', 'Do what Vesuvius did in AD 79'],
      ['ECHO', 'Amazon speaker that houses Alexa'],
      ['TEAM', 'The A-___'],
    ],
  },
  // #32
  {
    grid: ['##ASP', 'ADDER', 'KOALA', 'IMPLY', 'NET##'],
    across: [
      ['ASP', 'Snake that did for Cleopatra'],
      ['ADDER', 'Britain’s only venomous snake'],
      ['KOALA', 'Eucalyptus muncher'],
      ['IMPLY', 'Hint at without saying'],
      ['NET', 'Middle of a tennis court'],
    ],
    down: [
      ['ADAPT', 'Turn a book into a film'],
      ['SELL', 'List on Vinted'],
      ['PRAY', 'Put your hands together'],
      ['AKIN', 'Similar (to)'],
      ['DOME', 'The O2, once: the Millennium ___'],
    ],
  },
  // #33
  {
    grid: ['ADD##', 'ROOM#', 'KOREA', '#MINI', '##SUM'],
    across: [
      ['ADD', 'Plus sign’s instruction'],
      ['ROOM', 'The ___, so-bad-it’s-good Tommy Wiseau film'],
      ['KOREA', 'BTS come from the South one'],
      ['MINI', 'The Italian Job’s getaway car'],
      ['SUM', '2 + 2, for instance'],
    ],
    down: [
      ['ARK', 'Noah’s boat'],
      ['DOOM', '1993 shooter set on the moons of Mars'],
      ['DORIS', 'Day who sang “Que Sera, Sera”'],
      ['MENU', 'It’s handed to you in a restaurant'],
      ['AIM', 'Point before you fire'],
    ],
  },
  // #34
  {
    grid: ['#FOR#', 'PANEL', 'ALIBI', 'SCOUT', 'TONS#'],
    across: [
      ['FOR', '“___ Whom the Bell Tolls”'],
      ['PANEL', 'Box in a comic strip'],
      ['ALIBI', 'Murder suspect’s proof they were elsewhere'],
      ['SCOUT', 'Young camper with a woggle'],
      ['TONS', 'Loads'],
    ],
    down: [
      ['FALCO', 'Lombardi, bird on Fox’s team in Lylat Wars'],
      ['ONION', 'It makes cooks cry'],
      ['REBUS', 'Edinburgh detective created by Ian Rankin'],
      ['PAST', 'Where the DeLorean takes Marty McFly'],
      ['LIT', 'Brilliant, in Gen Z slang'],
    ],
  },
  // #35
  {
    grid: ['##DEE', '#HOAX', 'PULSE', 'UGLY#', 'BOY##'],
    across: [
      ['DEE', 'River that runs through Chester'],
      ['HOAX', 'The BBC’s spaghetti tree story, for one'],
      ['PULSE', 'Heart rate on your smartwatch'],
      ['UGLY', '“The Good, the Bad and the ___”'],
      ['BOY', '“About a ___”, Hugh Grant film'],
    ],
    down: [
      ['DOLLY', 'Famous cloned sheep'],
      ['EASY', '___ peasy, lemon squeezy'],
      ['EXE', 'Devon river, or a Windows program’s ending'],
      ['HUGO', '___ Boss, fashion label'],
      ['PUB', 'The Queen Vic or the Rovers Return'],
    ],
  },
  // #36
  {
    grid: ['ALE##', 'SIRI#', 'HORDE', '#NOEL', '##RAM'],
    across: [
      ['ALE', 'Ginger ___, whisky mixer'],
      ['SIRI', 'Apple’s answer to Alexa'],
      ['HORDE', 'Orcs and trolls in World of Warcraft, The ___'],
      ['NOEL', 'Edmonds, Gallagher or Fielding'],
      ['RAM', 'Aries, or computer memory'],
    ],
    down: [
      ['ASH', '“Girl from Mars” band'],
      ['LION', 'Leo, or Aslan'],
      ['ERROR', '404, on the web'],
      ['IDEA', 'It’s “worth spreading” at a TED talk'],
      ['ELM', '“A Nightmare on ___ Street”'],
    ],
  },
  // #37
  {
    grid: ['##PET', '#TIDE', 'SINGE', 'INKY#', 'PAY##'],
    across: [
      ['PET', '___ Shop Boys'],
      ['TIDE', 'The moon pulls it in and out'],
      ['SINGE', 'Burn slightly'],
      ['INKY', 'Cyan Pac-Man ghost'],
      ['PAY', 'Apple ___, reason you left your wallet at home'],
    ],
    down: [
      ['PINKY', 'Pac-Man ghost, or the Brain’s partner'],
      ['EDGY', 'Cool and a bit daring'],
      ['TEE', 'Casual top, for short'],
      ['TINA', 'Turner who sang “The Best”'],
      ['SIP', 'Drink daintily'],
    ],
  },
  // #38
  {
    grid: ['#CRAM', 'NAOMI', 'ANGEL', 'POUND', 'SEED#'],
    across: [
      ['CRAM', 'Revise in a panic the night before'],
      ['NAOMI', 'Supermodel Campbell'],
      ['ANGEL', 'Buffy’s vampire boyfriend, or a type of cake'],
      ['POUND', 'Money, a weight or a type of cake'],
      ['SEED', 'A sunflower grows from one'],
    ],
    down: [
      ['CANOE', 'Boat you paddle'],
      ['ROGUE', 'Stealthy D&D class'],
      ['AMEND', 'Change, as the US Constitution'],
      ['MILD', 'Like a korma'],
      ['NAPS', 'Toddlers’ afternoon sleeps'],
    ],
  },
  // #39
  {
    grid: ['##CAT', 'BRAVE', 'RADON', 'EVENT', 'WET##'],
    across: [
      ['CAT', 'Garfield or Grumpy, for one'],
      ['BRAVE', 'Pixar film about an archer called Merida'],
      ['RADON', 'Radioactive gas found in some Cornish homes'],
      ['EVENT', 'Something in your calendar'],
      ['WET', 'Like Glastonbury in a bad year'],
    ],
    down: [
      ['CADET', 'Space ___, daydreamer'],
      ['AVON', 'Shakespeare’s local river'],
      ['TENT', 'Festival bedroom'],
      ['BREW', 'Cuppa, up north'],
      ['RAVE', 'All-night dance party with glow sticks'],
    ],
  },
  // #40
  {
    grid: ['##BAG', '#SAGE', 'EASEL', 'GRID#', 'OIL##'],
    across: [
      ['BAG', '___ for life'],
      ['SAGE', 'Herb in the stuffing, with onion'],
      ['EASEL', 'Painter’s stand, from the Dutch for “donkey”'],
      ['GRID', 'What you’re filling in right now'],
      ['OIL', 'Chip pan filler'],
    ],
    down: [
      ['BASIL', 'Fawlty, or a pizza herb'],
      ['AGED', 'Like mature cheddar'],
      ['GEL', 'It spiked every 90s boy band’s hair'],
      ['SARI', 'Dress at an Indian wedding'],
      ['EGO', 'It’s big on a show-off'],
    ],
  },
  // #41
  {
    grid: ['SET##', 'CLASS', 'ASTON', 'METRO', '##YEW'],
    across: [
      ['SET', 'Game, ___ and match'],
      ['CLASS', 'Barbarian or bard, in D&D'],
      ['ASTON', '___ Martin, Bond’s car maker'],
      ['METRO', 'Newcastle’s trains, or a free newspaper'],
      ['YEW', 'Wood used for English longbows'],
    ],
    down: [
      ['SCAM', '“Hi Mum, I’ve lost my phone” text, often'],
      ['ELSE', 'If’s partner, in code'],
      ['TATTY', 'Worn and shabby'],
      ['SORE', 'Like your legs after leg day'],
      ['SNOW', 'It might get you a day off school'],
    ],
  },
  // #42
  {
    grid: ['##BAN', '#HASH', 'PARIS', 'RIGA#', 'ORE##'],
    across: [
      ['BAN', 'Twitch moderator’s punishment'],
      ['HASH', '___ brown, fry-up extra'],
      ['PARIS', 'Where the Mona Lisa lives'],
      ['RIGA', 'Capital of Latvia'],
      ['ORE', 'Rock to smelt in Minecraft'],
    ],
    down: [
      ['BARGE', 'Flat-bottomed canal boat'],
      ['ASIA', 'Biggest continent'],
      ['NHS', 'Its staff got a clap on Thursdays (abbr.)'],
      ['HAIR', 'What Rapunzel lets down'],
      ['PRO', 'Amateur’s opposite'],
    ],
  },
  // #43
  {
    grid: ['#REEL', 'CELLO', 'ATTIC', 'BROTH', '#ONE#'],
    across: [
      ['REEL', 'Scottish dance, or an Instagram video'],
      ['CELLO', 'Yo-Yo Ma’s instrument'],
      ['ATTIC', 'Where the Christmas decorations live'],
      ['BROTH', 'Scotch ___, warming soup'],
      ['ONE', '___ Direction, Harry Styles’s old band'],
    ],
    down: [
      ['RETRO', 'Like a lava lamp or a Game Boy'],
      ['ELTON', 'John who sang “Rocket Man”'],
      ['ELITE', '1984 space trading game, or the very best'],
      ['LOCH', 'Ness or Lomond'],
      ['CAB', 'Black London taxi'],
    ],
  },
  // #44
  {
    grid: ['ACDC#', 'RHYL#', 'MILAN', '#CARE', '#KNEW'],
    across: [
      ['ACDC', '“Highway to Hell” band, without the slash'],
      ['RHYL', 'Seaside town in north Wales'],
      ['MILAN', 'Fashion city with two giant football clubs'],
      ['CARE', '___ Bears, 80s cartoon with tummy symbols'],
      ['KNEW', 'Taylor Swift’s “I ___ You Were Trouble”'],
    ],
    down: [
      ['ARM', 'Limb, or a Cambridge chip designer'],
      ['CHICK', 'Fluffy bird on an Easter card'],
      ['DYLAN', 'Thomas, the poet from Swansea'],
      ['CLARE', 'Balding who has presented Crufts'],
      ['NEW', 'With the tags still on, on eBay'],
    ],
  },
  // #45
  {
    grid: ['#BRA#', 'TROLL', 'AUDIO', 'KNEEL', 'ETON#'],
    across: [
      ['BRA', 'It has cups but no tea'],
      ['TROLL', 'Internet stirrer, or bridge dweller'],
      ['AUDIO', 'What a podcast is'],
      ['KNEEL', 'Get ready to be knighted'],
      ['ETON', '___ mess, strawberry pudding'],
    ],
    down: [
      ['BRUNT', 'Worst part, which you might bear'],
      ['RODEO', 'Bucking bronco event'],
      ['ALIEN', 'E.T., for one'],
      ['TAKE', '___ That'],
      ['LOL', 'It doesn’t mean “lots of love”, Mum'],
    ],
  },
  // #46
  {
    grid: ['##BOO', '#SOUL', 'AWARD', 'CARS#', 'END##'],
    across: [
      ['BOO', 'Toddler in Monsters, Inc.'],
      ['SOUL', 'Pixar film about a jazz pianist'],
      ['AWARD', 'Bafta or Brit'],
      ['CARS', 'Pixar film with Lightning McQueen'],
      ['END', 'The credits come after it'],
    ],
    down: [
      ['BOARD', 'It follows surf, chess or cheese'],
      ['OURS', 'Not yours or theirs'],
      ['OLD', '___ Trafford'],
      ['SWAN', '___ Lake, Tchaikovsky’s ballet'],
      ['ACE', 'Serve that nobody gets back'],
    ],
  },
  // #47
  {
    grid: ['OHMS#', 'PEAK#', 'TAROT', '#RIDE', '#TOAD'],
    across: [
      ['OHMS', 'Units of resistance'],
      ['PEAK', '___ District'],
      ['TAROT', 'Cards such as The Fool and The Tower'],
      ['RIDE', 'Nemesis at Alton Towers, for one'],
      ['TOAD', '“Our princess is in another castle!” speaker'],
    ],
    down: [
      ['OPT', 'Choose'],
      ['HEART', 'Unit of health in Zelda'],
      ['MARIO', 'Plumber who squashes Goombas'],
      ['SKODA', 'Czech car maker'],
      ['TED', 'Father ___ of Craggy Island'],
    ],
  },
  // #48
  {
    grid: ['##SPA', '#BELL', 'PEDAL', 'EBAY#', 'WON##'],
    across: [
      ['SPA', 'Hot springs resort'],
      ['BELL', 'Cyclist’s “excuse me”'],
      ['PEDAL', 'Bike part, or a guitarist’s effects box'],
      ['EBAY', 'Site for last-second bidding'],
      ['WON', 'Came first'],
    ],
    down: [
      ['SEDAN', 'Saloon car, in America'],
      ['PLAY', 'Triangle button’s job'],
      ['ALL', '“Love Actually is ___ around”'],
      ['BEBO', 'Social network where you shared the luv'],
      ['PEW', 'Church seat, or a laser sound'],
    ],
  },
  // #49
  {
    grid: ['PIT##', 'IPOD#', 'PAPAL', '#DATA', '##ZEN'],
    across: [
      ['PIT', 'Where moshers mosh'],
      ['IPOD', 'Music player with a click wheel'],
      ['PAPAL', 'Of the Pope'],
      ['DATA', 'Star Trek android'],
      ['ZEN', 'Kind of Buddhism'],
    ],
    down: [
      ['PIP', 'Hero of Great Expectations'],
      ['IPAD', 'Apple tablet'],
      ['TOPAZ', 'Gemstone, often yellow or blue'],
      ['DATE', 'Sticky fruit in a sticky toffee pudding'],
      ['LAN', 'Kind of party where gamers bring their own PCs'],
    ],
  },
  // #50
  {
    grid: ['BETA#', 'OXEN#', 'TANGO', '#COLA', '#TREK'],
    across: [
      ['BETA', 'Test version of software'],
      ['OXEN', 'They pull your wagon in The Oregon Trail'],
      ['TANGO', 'Orange drink with slapping adverts'],
      ['COLA', 'Flavour of fizzy bottle sweets'],
      ['TREK', 'Star ___'],
    ],
    down: [
      ['BOT', 'Computer-controlled player in an online match'],
      ['EXACT', 'Precise'],
      ['TENOR', 'Pavarotti, for one'],
      ['ANGLE', 'Protractor’s reading'],
      ['OAK', 'Professor who hands out Pokémon'],
    ],
  },
  // #51
  {
    grid: ['#SAD#', 'CHLOE', 'RAINY', 'ARGUE', 'BENT#'],
    across: [
      ['SAD', 'Like Eeyore'],
      ['CHLOE', '___ Kelly, scorer of England’s Euro 2022 winner'],
      ['RAINY', 'Like a typical bank holiday'],
      ['ARGUE', 'Bicker'],
      ['BENT', 'Like Uri Geller’s spoons'],
    ],
    down: [
      ['SHARE', 'Post a friend’s post, say'],
      ['ALIGN', 'Line up'],
      ['DONUT', 'Homer Simpson’s snack, as Americans spell it'],
      ['CRAB', 'Seaside catch with a line and a bucket'],
      ['EYE', 'A Cyclops has just one'],
    ],
  },
  // #52
  {
    grid: ['##PAL', '#FETA', 'JACOB', 'EDAM#', 'TEN##'],
    across: [
      ['PAL', 'Friend, or a dog food'],
      ['FETA', 'Greek salad cheese'],
      ['JACOB', 'Werewolf in Twilight'],
      ['EDAM', 'Dutch cheese that’s “made” backwards'],
      ['TEN', 'Prime Minister’s door number'],
    ],
    down: [
      ['PECAN', 'Nut in a sweet American pie'],
      ['ATOM', 'It has a nucleus and electrons'],
      ['LAB', 'Dexter’s secret hideout in the cartoon'],
      ['FADE', 'Haircut that’s shorter at the sides'],
      ['JET', '90s Gladiator Diane Youdale'],
    ],
  },
  // #53
  {
    grid: ['BOB##', 'ATLAS', 'STILT', 'HONDA', '##DIG'],
    across: [
      ['BOB', '___ the Builder'],
      ['ATLAS', 'Book of maps'],
      ['STILT', 'One of a pair for a circus giant'],
      ['HONDA', 'Japanese maker of cars and motorbikes'],
      ['DIG', 'Lemmings and archaeologists do it'],
    ],
    down: [
      ['BASH', 'Hit hard, or a party'],
      ['OTTO', 'Von Bismarck, or a palindromic boy'],
      ['BLIND', '“Love Is ___”, Netflix dating show'],
      ['ALDI', 'Home of Kevin the Carrot'],
      ['STAG', 'Male deer, or a groom’s do'],
    ],
  },
  // #54
  {
    grid: ['##CAP', 'CLONE', 'HASTE', 'INTEL', 'PEA##'],
    across: [
      ['CAP', 'Bottle top'],
      ['CLONE', 'Kind of trooper in Star Wars'],
      ['HASTE', '“More ___, less speed”'],
      ['INTEL', 'Processor maker that’s “inside” your PC'],
      ['PEA', 'One of a pod'],
    ],
    down: [
      ['COSTA', 'Coffee chain, or a bit of Spanish seaside'],
      ['ANTE', 'Poker stake you can up'],
      ['PEEL', 'Undress a banana'],
      ['CHIP', 'One of a pile in front of a poker player'],
      ['LANE', 'Bowling alley strip'],
    ],
  },
  // #55
  {
    grid: ['##DNA', '#FRET', 'ALICE', 'GEEK#', 'EAR##'],
    across: [
      ['DNA', 'Evidence in CSI'],
      ['FRET', 'Worry, or a bar on a guitar’s fingerboard'],
      ['ALICE', 'She went down the rabbit hole'],
      ['GEEK', 'Tech enthusiast'],
      ['EAR', 'Place for a hoop or a stud'],
    ],
    down: [
      ['DRIER', 'Less wet'],
      ['NECK', 'Part of a guitar or a giraffe'],
      ['ATE', 'Scoffed'],
      ['FLEA', 'Red Hot Chili Peppers bassist'],
      ['AGE', '___ of Empires, strategy game'],
    ],
  },
  // #56
  {
    grid: ['#TACT', 'BERRY', 'ASIAN', 'SCENE', 'SOLE#'],
    across: [
      ['TACT', 'Diplomat’s skill'],
      ['BERRY', 'Mary of baking fame'],
      ['ASIAN', 'Like Thai or Korean food'],
      ['SCENE', 'Part of a play'],
      ['SOLE', 'Flatfish often named after Dover'],
    ],
    down: [
      ['TESCO', 'Clubcard supermarket'],
      ['ARIEL', 'The Little Mermaid'],
      ['CRANE', 'Surname of Frasier and Niles'],
      ['TYNE', '___ and Wear'],
      ['BASS', 'Fish, or a low guitar'],
    ],
  },
  // #57
  {
    grid: ['OWN##', 'WOOD#', 'LOTUS', '#LEAH', '##SLY'],
    across: [
      ['OWN', '___ goal, embarrassing way to score'],
      ['WOOD', 'Ronnie of the Rolling Stones'],
      ['LOTUS', 'Yoga position, or a British sports car'],
      ['LEAH', '___ Williamson, England’s Euros-winning captain'],
      ['SLY', 'Stallone’s nickname'],
    ],
    down: [
      ['OWL', 'Bird with a Duolingo account'],
      ['WOOL', 'Resource from Catan’s sheep'],
      ['NOTES', 'iPhone app full of old shopping lists'],
      ['DUAL', 'Kind of carriageway'],
      ['SHY', 'Bashful'],
    ],
  },
  // #58
  {
    grid: ['##TAP', '#PISA', 'LEMON', 'EROS#', 'GUN##'],
    across: [
      ['TAP', 'Pay without a PIN'],
      ['PISA', 'Where tourists pretend to hold up a tower'],
      ['LEMON', 'Pancake Day squeeze, with sugar'],
      ['EROS', 'Nickname of Piccadilly Circus’s winged statue'],
      ['GUN', 'Nerf product'],
    ],
    down: [
      ['TIMON', 'Pumbaa’s meerkat mate'],
      ['ASOS', 'Online clothes shop'],
      ['PAN', 'What you toss a crêpe in'],
      ['PERU', 'Country Paddington came from'],
      ['LEG', 'Drumstick, on a chicken'],
    ],
  },
  // #59
  {
    grid: ['#PRUE', 'IRONY', 'MOVIE', 'POETS', '#FRY#'],
    across: [
      ['PRUE', 'Leith who took over from Mary Berry'],
      ['IRONY', 'Alanis Morissette sang about it, supposedly'],
      ['MOVIE', 'Film, to Americans'],
      ['POETS', '“Dead ___ Society”'],
      ['FRY', 'Stephen who hosted QI'],
    ],
    down: [
      ['PROOF', 'Leave dough to rise'],
      ['ROVER', 'Mars explorer, or a classic dog’s name'],
      ['UNITY', 'Togetherness, or a game engine'],
      ['EYES', '“___ Wide Shut”'],
      ['IMP', 'Little devil'],
    ],
  },
  // #60
  {
    grid: ['##CRY', '#WHOA', 'THICK', 'OINK#', 'EMO##'],
    across: [
      ['CRY', 'Justin Timberlake’s “___ Me a River”'],
      ['WHOA', 'Very Keanu Reeves thing to say'],
      ['THICK', 'Like a good milkshake'],
      ['OINK', 'Peppa’s snort'],
      ['EMO', 'My Chemical Romance’s genre'],
    ],
    down: [
      ['CHINO', 'Smart-casual trouser'],
      ['ROCK', 'It blunts scissors'],
      ['YAK', 'Hairy Tibetan pack animal'],
      ['WHIM', 'Sudden fancy'],
      ['TOE', 'It gets stubbed on the bed'],
    ],
  },
  // #61
  {
    grid: ['BBC##', 'MOON#', 'WOMEN', '#MEMO', '##TOW'],
    across: [
      ['BBC', 'Auntie (abbr.)'],
      ['MOON', 'Setting for Neil Armstrong’s small step'],
      ['WOMEN', '“Little ___”, novel about the March sisters'],
      ['MEMO', 'Note sent round the office'],
      ['TOW', 'Pull a caravan'],
    ],
    down: [
      ['BMW', 'German car maker (abbr.)'],
      ['BOOM', 'Half of Basil Brush’s catchphrase'],
      ['COMET', 'Halley’s is due back in 2061'],
      ['NEMO', 'Clownfish who needs finding'],
      ['NOW', '“___ That’s What I Call Music”'],
    ],
  },
  // #62
  {
    grid: ['##RAW', '#RENO', 'FALDO', 'OKAY#', 'REX##'],
    across: [
      ['RAW', 'Like sashimi'],
      ['RENO', 'Nevada’s “Biggest Little City in the World”'],
      ['FALDO', 'Nick with six golf majors'],
      ['OKAY', 'Fine'],
      ['REX', 'Toy Story’s nervous dinosaur'],
    ],
    down: [
      ['RELAX', 'Frankie Goes to Hollywood’s banned hit'],
      ['ANDY', 'Name on the sole of Woody’s boot'],
      ['WOO', '“___-hoo!” (Blur’s “Song 2”)'],
      ['RAKE', 'Tool to gather autumn leaves'],
      ['FOR', 'Not against'],
    ],
  },
  // #63
  {
    grid: ['#CARD', 'ELLIE', 'REIGN', 'ORBIT', 'SKID#'],
    across: [
      ['CARD', 'Valentine’s Day post'],
      ['ELLIE', 'Joel’s companion in The Last of Us'],
      ['REIGN', 'Elizabeth II’s lasted 70 years'],
      ['ORBIT', 'Go around the Earth'],
      ['SKID', 'Lose grip on a wet road'],
    ],
    down: [
      ['CLERK', 'Shop assistant, in the US'],
      ['ALIBI', '“I was at home all night”, for one'],
      ['RIGID', 'Stiff'],
      ['DENT', 'Arthur in The Hitchhiker’s Guide to the Galaxy'],
      ['EROS', 'Greek counterpart of Cupid'],
    ],
  },
  // #64
  {
    grid: ['##HAT', '#TAXI', 'BASIN', 'ACTS#', 'TOY##'],
    across: [
      ['HAT', 'Magician’s place to keep a rabbit'],
      ['TAXI', 'Uber alternative'],
      ['BASIN', 'Bathroom sink'],
      ['ACTS', 'Performs, or the Bible book after John'],
      ['TOY', 'Woody or Buzz, for example'],
    ],
    down: [
      ['HASTY', 'Rushed'],
      ['AXIS', 'X or Y, on a graph'],
      ['TIN', '___ Man, who wanted a heart in Oz'],
      ['TACO', 'Shell full of beef and salsa'],
      ['BAT', 'Animal that sleeps upside down'],
    ],
  },
  // #65
  {
    grid: ['PIT##', 'IDOL#', 'GLOOM', '#ETNA', '##HEN'],
    across: [
      ['PIT', 'F1 tyre-change stop'],
      ['IDOL', 'Pop ___, show that Will Young won'],
      ['GLOOM', 'Doom’s partner'],
      ['ETNA', 'Sicily’s volcano'],
      ['HEN', '___ do, with L-plates and sashes'],
    ],
    down: [
      ['PIG', 'Babe or Peppa'],
      ['IDLE', 'Eric of Monty Python'],
      ['TOOTH', 'It’s worth a coin to a fairy'],
      ['LONE', '“The ___ Ranger”'],
      ['MAN', 'Isle of ___, home of the TT races'],
    ],
  },
  // #66
  {
    grid: ['ASH##', 'UNION', 'TIKKA', 'OPERA', '##RAN'],
    across: [
      ['ASH', 'What’s left after a barbecue'],
      ['UNION', 'RMT or Unison, for example'],
      ['TIKKA', '___ masala, very British curry'],
      ['OPERA', 'Soap ___'],
      ['RAN', 'Did what Forrest Gump did across America'],
    ],
    down: [
      ['AUTO', 'Grand Theft ___'],
      ['SNIP', 'Small cut, or a bargain'],
      ['HIKER', 'One with walking boots and an OS map'],
      ['OKRA', 'Vegetable also called lady’s fingers'],
      ['NAAN', 'Teardrop-shaped bread from the curry house'],
    ],
  },
  // #67
  {
    grid: ['##SOB', '#LIME', 'BERET', 'OVEN#', 'GIN##'],
    across: [
      ['SOB', '___ story, X Factor staple'],
      ['LIME', 'Wedge in the neck of a Corona'],
      ['BERET', 'Prince’s was raspberry'],
      ['OVEN', 'Aga, for one'],
      ['GIN', 'Tonic’s partner'],
    ],
    down: [
      ['SIREN', 'Nee-naw maker'],
      ['OMEN', 'The ___, horror film about Damien'],
      ['BET', 'Punt on the Grand National'],
      ['LEVI', '___ Roots of Reggae Reggae Sauce'],
      ['BOG', 'Marsh, or a rude word for the loo'],
    ],
  },
  // #68
  {
    grid: ['##ROT', 'STOVE', 'ORGAN', 'FAULT', 'APE##'],
    across: [
      ['ROT', 'Go off'],
      ['STOVE', 'Camping cooker'],
      ['ORGAN', 'Heart, or a church instrument'],
      ['FAULT', 'Tennis serve that doesn’t count'],
      ['APE', 'Gibbon or gorilla'],
    ],
    down: [
      ['ROGUE', '“___ One: A Star Wars Story”'],
      ['OVAL', 'Shape of a running track'],
      ['TENT', 'It’s held up by poles and guy ropes'],
      ['SOFA', 'Central Perk’s famous seat'],
      ['TRAP', '“It’s a ___!” (Admiral Ackbar)'],
    ],
  },
  // #69
  {
    grid: ['#NAPE', '#OBOE', 'TRILL', 'ASDA#', 'BEER#'],
    across: [
      ['NAPE', 'Back of the neck'],
      ['OBOE', 'Woodwind that an orchestra tunes to'],
      ['TRILL', 'Budgie’s warble'],
      ['ASDA', 'Supermarket that sells George clothes'],
      ['BEER', 'Duff, in The Simpsons'],
    ],
    down: [
      ['NORSE', 'Like Thor and Odin'],
      ['ABIDE', '“___ with Me”, FA Cup final hymn'],
      ['POLAR', '“The ___ Express”'],
      ['EEL', 'It might be electric or conger'],
      ['TAB', 'Key above Caps Lock'],
    ],
  },
  // #70
  {
    grid: ['##NOT', '#DEMO', 'JAPAN', 'IRAN#', 'GEL##'],
    across: [
      ['NOT', '90s put-down: “Nice jumper. ___!”'],
      ['DEMO', 'Free taster of a video game'],
      ['JAPAN', 'Nintendo’s home country'],
      ['IRAN', 'Country once known as Persia'],
      ['GEL', 'Get on well as a team'],
    ],
    down: [
      ['NEPAL', 'Country whose flag isn’t a rectangle'],
      ['OMAN', 'Neighbour of Yemen and the UAE'],
      ['TON', 'Cricketer’s hundred'],
      ['DARE', 'Alternative to truth'],
      ['JIG', 'Lively folk dance'],
    ],
  },
  // #71
  {
    grid: ['##PEN', 'SCONE', 'TOKYO', 'OCEAN', 'WAR##'],
    across: [
      ['PEN', 'Bic, for example'],
      ['SCONE', 'Jam first or cream first?'],
      ['TOKYO', 'Olympic host city in 2021'],
      ['OCEAN', 'Billy who sang “Red Light Spells Danger”'],
      ['WAR', 'Peace’s partner, for Tolstoy'],
    ],
    down: [
      ['POKER', 'Texas hold ’em, for example'],
      ['ENYA', '“Orinoco Flow” singer'],
      ['NEON', 'Gas in bright signs'],
      ['STOW', '___-on-the-Wold, Cotswolds town'],
      ['COCA', '___-Cola'],
    ],
  },
  // #72
  {
    grid: ['##ELO', '#LEIA', 'JUROR', 'AKIN#', 'WEE##'],
    across: [
      ['ELO', '“Mr. Blue Sky” band (abbr.)'],
      ['LEIA', 'Carrie Fisher’s Star Wars role'],
      ['JUROR', 'One of “12 Angry Men”'],
      ['AKIN', 'Related (to)'],
      ['WEE', 'Small, in Glasgow'],
    ],
    down: [
      ['EERIE', 'Spooky'],
      ['LION', 'Oz character who needs courage'],
      ['OAR', 'Boat Race blade'],
      ['LUKE', 'Skywalker, or darts star Littler'],
      ['JAW', 'It drops when you’re amazed'],
    ],
  },
  // #73
  {
    grid: ['AND##', 'REEL#', 'CIVIL', '#LOKI', '##NET'],
    across: [
      ['AND', 'Ant ___ Dec'],
      ['REEL', 'Angler’s line winder'],
      ['CIVIL', '“Captain America: ___ War”'],
      ['LOKI', 'Marvel trickster played by Tom Hiddleston'],
      ['NET', 'Back of the goal'],
    ],
    down: [
      ['ARC', 'Part of a circle, or a story’s shape'],
      ['NEIL', 'Buchanan of Art Attack'],
      ['DEVON', 'County that puts the cream on first'],
      ['LIKE', 'Tap the heart, on Instagram'],
      ['LIT', 'How birthday cake candles should be'],
    ],
  },
  // #74
  {
    grid: ['##FLU', '#MOOR', 'BARON', 'RUCK#', 'ALE##'],
    across: [
      ['FLU', 'Winter jab’s target'],
      ['MOOR', 'Heathcliff’s stomping ground'],
      ['BARON', 'The Red ___, First World War flying ace'],
      ['RUCK', 'Rugby scrap with the ball on the ground'],
      ['ALE', 'Pale or brown pint'],
    ],
    down: [
      ['FORCE', '“May the ___ be with you”'],
      ['LOOK', '“Made you ___!”'],
      ['URN', 'Tiny trophy for the Ashes'],
      ['MAUL', '6 Across, but with the ball off the ground'],
      ['BRA', 'Sports ___, gym kit'],
    ],
  },
  // #75
  {
    grid: ['POT##', 'EARL#', 'GROAN', '#SUMO', '##TED'],
    across: [
      ['POT', 'Sink a snooker ball'],
      ['EARL', '___ Grey, tea with bergamot'],
      ['GROAN', 'Response to a dad joke'],
      ['SUMO', 'Wrestling for Japanese heavyweights'],
      ['TED', 'Lasso, coach of AFC Richmond'],
    ],
    down: [
      ['PEG', 'Clothes line clip'],
      ['OARS', 'Rowing boat’s pair'],
      ['TROUT', 'Fish that may be rainbow or brown'],
      ['LAME', 'Weak, as an excuse'],
      ['NOD', 'Silent yes'],
    ],
  },
  // #76
  {
    grid: ['##MMO', '#BOIL', 'BLOND', 'AUDI#', 'DRY##'],
    across: [
      ['MMO', 'RuneScape’s genre (abbr.)'],
      ['BOIL', 'Reach 100 degrees, in the kettle'],
      ['BLOND', 'Like Daniel Craig’s Bond'],
      ['AUDI', 'Car maker with four rings'],
      ['DRY', 'Like Ryvita, or British humour'],
    ],
    down: [
      ['MOODY', 'Like a teenager at 7am'],
      ['MINI', 'Small British car now made by BMW'],
      ['OLD', '___ Spice, manly aftershave'],
      ['BLUR', '“Parklife” band'],
      ['BAD', '“Breaking ___”'],
    ],
  },
  // #77
  {
    grid: ['##OPT', 'IGLOO', 'DRILL', 'LEVEL', 'EYE##'],
    across: [
      ['OPT', '___ in (tick the box)'],
      ['IGLOO', 'House made of snow blocks'],
      ['DRILL', 'DIY tool, or a style of rap'],
      ['LEVEL', 'DIY tool with a bubble in it'],
      ['EYE', '“___ of the Tiger”'],
    ],
    down: [
      ['OLIVE', 'Martini garnish'],
      ['POLE', 'Best starting spot in F1'],
      ['TOLL', 'Dartford Crossing charge'],
      ['IDLE', 'Doing nothing'],
      ['GREY', 'Christian with fifty shades'],
    ],
  },
  // #78
  {
    grid: ['RIM##', 'OPAL#', 'WALES', '#DEEP', '##SKY'],
    across: [
      ['RIM', 'Edge of a glass'],
      ['OPAL', 'Milky gemstone from Australia'],
      ['WALES', 'St David’s country'],
      ['DEEP', 'Adele’s “Rolling in the ___”'],
      ['SKY', 'It’s the limit, they say'],
    ],
    down: [
      ['ROW', 'Argue, or use oars'],
      ['IPAD', 'Tablet that keeps toddlers quiet'],
      ['MALES', 'Bucks, bulls and stags'],
      ['LEEK', 'National vegetable worn on 1 March'],
      ['SPY', 'James Bond or Jason Bourne'],
    ],
  },
  // #79
  {
    grid: ['#AMMO', '#ROAR', 'WRITE', 'EAST#', 'BYTE#'],
    across: [
      ['AMMO', 'Pick-up in a shooter'],
      ['ROAR', 'Katy Perry hit, or a big cat’s noise'],
      ['WRITE', 'Do an author’s job'],
      ['EAST', 'Right, on a map'],
      ['BYTE', 'Eight bits'],
    ],
    down: [
      ['ARRAY', 'List of values, in code'],
      ['MOIST', 'Like good cake, though many hate the word'],
      ['MATTE', 'Not glossy'],
      ['ORE', 'Catan resource you need for a city'],
      ['WEB', 'Tim Berners-Lee’s World Wide invention'],
    ],
  },
  // #80
  {
    grid: ['##MAP', '#DELI', 'AISLE', 'COSY#', 'TRY##'],
    across: [
      ['MAP', 'Dora the Explorer’s singing guide'],
      ['DELI', 'Place for pastrami on rye'],
      ['AISLE', 'Supermarket walkway'],
      ['COSY', 'Teapot’s woolly jumper'],
      ['TRY', '“Do. Or do not. There is no ___.” (Yoda)'],
    ],
    down: [
      ['MESSY', 'Like a teenager’s bedroom'],
      ['ALLY', '___ Pally, home of the darts'],
      ['PIE', 'Half-time snack at the football'],
      ['DIOR', 'Christian of French fashion'],
      ['ACT', 'One of five in Hamlet'],
    ],
  },
  // #81
  {
    grid: ['ODD##', 'REED#', 'BACON', '#ROPE', '##YEW'],
    across: [
      ['ODD', 'Like one, three and five'],
      ['REED', 'Clarinet player’s vibrating sliver'],
      ['BACON', 'The B in a BLT'],
      ['ROPE', 'Only Cluedo weapon that isn’t metal'],
      ['YEW', 'Tree often found in churchyards'],
    ],
    down: [
      ['ORB', 'Round thing the King held at his coronation'],
      ['DEAR', 'Letter opener?'],
      ['DECOY', 'Fake duck, probably from the Dutch for “the cage”'],
      ['DOPE', 'Slang for “great”, from the Dutch for “sauce”'],
      ['NEW', 'Old’s opposite'],
    ],
  },
  // #82
  {
    grid: ['##MOP', '#JADE', 'MANIA', 'AVON#', 'TAR##'],
    across: [
      ['MOP', 'Bucket’s partner'],
      ['JADE', 'Green stone carved in China'],
      ['MANIA', 'It follows Beatle and Wrestle'],
      ['AVON', '“Ding dong!” make-up brand'],
      ['TAR', 'Sticky stuff on roads'],
    ],
    down: [
      ['MANOR', 'Croft ___, Lara’s pad'],
      ['ODIN', 'One-eyed Norse god'],
      ['PEA', 'Green thing hiding in a pod'],
      ['JAVA', 'Minecraft’s original edition'],
      ['MAT', 'Welcome ___'],
    ],
  },
  // #83
  {
    grid: ['ARM##', 'ROOM#', 'TOTAL', '#KITE', '##FED'],
    across: [
      ['ARM', 'What you twist to persuade someone'],
      ['ROOM', '___ 101, where pet hates go'],
      ['TOTAL', '“___ Wipeout”, show with big red balls'],
      ['KITE', 'It needs wind and a string'],
      ['FED', 'FBI agent, for short'],
    ],
    down: [
      ['ART', 'Tate Modern is full of it'],
      ['ROOK', 'Chess piece shaped like a castle'],
      ['MOTIF', 'Repeating pattern'],
      ['MATE', 'Check’s follow-up in chess'],
      ['LED', '___ Zeppelin'],
    ],
  },
  // #84
  {
    grid: ['##HUG', 'STYLE', 'ARENA', 'LUNAR', 'TEA##'],
    across: [
      ['HUG', 'Mother’s Day squeeze'],
      ['STYLE', '“Gangnam ___”'],
      ['ARENA', 'Wembley’s indoor venue'],
      ['LUNAR', 'Of the moon'],
      ['TEA', 'Drink to go with Mum’s breakfast in bed'],
    ],
    down: [
      ['HYENA', 'Shenzi, Banzai or Ed in The Lion King'],
      ['ULNA', 'Forearm bone'],
      ['GEAR', 'Top ___'],
      ['SALT', 'Vinegar’s partner at the chippy'],
      ['TRUE', 'Spandau Ballet’s only UK number one'],
    ],
  },
  // #85
  {
    grid: ['##GAS', '#LEGO', 'LINEN', 'ACID#', 'BEE##'],
    across: [
      ['GAS', 'Helium or neon'],
      ['LEGO', 'Danish bricks'],
      ['LINEN', 'Summer fabric that creases instantly'],
      ['ACID', 'It turns litmus paper red'],
      ['BEE', 'Stripy pollinator'],
    ],
    down: [
      ['GENIE', 'Aladdin’s blue friend'],
      ['AGED', 'Like fine wine in the cellar'],
      ['SON', 'Luke, to Darth Vader'],
      ['LICE', 'Nits, once they’ve hatched'],
      ['LAB', 'Place for test tubes and Bunsen burners'],
    ],
  },
  // #86
  {
    grid: ['#ORC#', 'SCOLD', 'TABOO', 'EDICT', 'MONK#'],
    across: [
      ['ORC', 'Foot soldier of Mordor'],
      ['SCOLD', 'Tell off'],
      ['TABOO', 'Party game of words you mustn’t say'],
      ['EDICT', 'Royal order'],
      ['MONK', 'D&D class that fights bare-handed'],
    ],
    down: [
      ['OCADO', 'Grocer that delivers M&S food'],
      ['ROBIN', 'Bird on a Christmas card'],
      ['CLOCK', 'Countdown’s 30-second timer'],
      ['STEM', 'Science, tech and maths subjects (abbr.)'],
      ['DOT', 'Cotton of EastEnders'],
    ],
  },
  // #87
  {
    grid: ['#SARI', '#CROC', 'PARSE', 'ALOE#', 'NEWS#'],
    across: [
      ['SARI', 'Garment made from one long length of cloth'],
      ['CROC', 'Captain Hook’s ticking enemy, or a rubber shoe'],
      ['PARSE', 'Make sense of code, as a compiler does'],
      ['ALOE', 'Plant in your after-sun'],
      ['NEWS', 'Bulletin at six and ten'],
    ],
    down: [
      ['SCALE', 'Do, re, mi and so on'],
      ['ARROW', 'Cursor’s shape'],
      ['ROSES', 'Guns N’ ___'],
      ['ICE', '“Rocks”, in a drink'],
      ['PAN', 'Boy who never grew up'],
    ],
  },
  // #88
  {
    grid: ['#BASS', 'FIGHT', 'AKIRA', 'CELEB', 'TREK#'],
    across: [
      ['BASS', 'What it’s “all about”, for Meghan Trainor'],
      ['FIGHT', 'Kind of club you do not talk about'],
      ['AKIRA', '1988 anime film with a red motorbike'],
      ['CELEB', 'ITV jungle camper, for short'],
      ['TREK', 'Long, hard walk'],
    ],
    down: [
      ['BIKER', 'One in leathers on a Harley'],
      ['AGILE', 'Like a gymnast or a cat'],
      ['SHREK', 'Ogre with a swamp'],
      ['STAB', '___ in the dark (wild guess)'],
      ['FACT', 'Fiction’s opposite'],
    ],
  },
  // #89
  {
    grid: ['##EVA', '#PLAN', 'HABIT', 'ICON#', 'PEW##'],
    across: [
      ['EVA', 'Longoria of Desperate Housewives'],
      ['PLAN', 'The A-Team’s leader loves it when one comes together'],
      ['HABIT', 'Nail-biting, for one'],
      ['ICON', 'Picture on your desktop'],
      ['PEW', 'Wedding guest’s seat'],
    ],
    down: [
      ['ELBOW', '“One Day Like This” band'],
      ['VAIN', 'Carly Simon’s “You’re So ___”'],
      ['ANT', 'Tiny worker in a colony'],
      ['PACE', 'Minutes per kilometre, on Strava'],
      ['HIP', '___ hop'],
    ],
  },
  // #90
  {
    grid: ['#FAST', 'SALTY', 'ELTON', 'ADELE', 'LORE#'],
    across: [
      ['FAST', '“___ & Furious”'],
      ['SALTY', 'Like the sea, or a sore loser online'],
      ['ELTON', 'John with the outrageous glasses'],
      ['ADELE', '“Someone Like You” singer'],
      ['LORE', 'Backstory in a fantasy game'],
    ],
    down: [
      ['FALDO', 'Sir Nick of golf'],
      ['ALTER', '___ ego'],
      ['STOLE', 'Nicked'],
      ['TYNE', 'River under Newcastle’s bridges'],
      ['SEAL', '“Kiss from a Rose” singer'],
    ],
  },
  // #91
  {
    grid: ['##RID', '#MOON', 'SAUNA', 'ULNA#', 'MID##'],
    across: [
      ['RID', 'Get ___ of'],
      ['MOON', 'Sailor ___, anime heroine'],
      ['SAUNA', 'Hot Finnish room'],
      ['ULNA', 'Bone next to the radius'],
      ['MID', 'So-so, in Gen Z slang'],
    ],
    down: [
      ['ROUND', 'Like a circle'],
      ['IONA', 'Island abbey off Mull'],
      ['DNA', 'What an ancestry kit tests'],
      ['MALI', 'Timbuktu’s country'],
      ['SUM', 'Total'],
    ],
  },
  // #92
  {
    grid: ['##FEZ', 'ADORE', 'BAYOU', 'BLESS', 'AIR##'],
    across: [
      ['FEZ', 'Tommy Cooper’s hat'],
      ['ADORE', 'Love to bits'],
      ['BAYOU', 'Louisiana swamp'],
      ['BLESS', '“___ you!” (sneeze response)'],
      ['AIR', 'Nike ___ Max'],
    ],
    down: [
      ['FOYER', 'Theatre’s entrance hall'],
      ['EROS', 'Greek god of love'],
      ['ZEUS', 'Boss of Mount Olympus'],
      ['ABBA', '“Dancing Queen” group'],
      ['DALI', 'Painter of melting clocks'],
    ],
  },
  // #93
  {
    grid: ['SIGMA', 'CORAL', 'ATARI', 'RANGE', '##TEN'],
    across: [
      ['SIGMA', 'Greek letter, or a kind of “male” in memes'],
      ['CORAL', 'The Great Barrier Reef is made of it'],
      ['ATARI', 'Maker of the 2600 console'],
      ['RANGE', '___ Rover'],
      ['TEN', 'Top score from a Strictly judge'],
    ],
    down: [
      ['SCAR', 'Simba’s wicked uncle'],
      ['IOTA', 'Greek letter, or a tiny amount'],
      ['GRANT', 'Phil Mitchell’s brother'],
      ['MARGE', 'Simpson with tall blue hair'],
      ['ALIEN', 'Mulder’s quarry in The X-Files'],
    ],
  },
  // #94
  {
    grid: ['##SPA', '#SHOT', 'SNAKE', 'EIRE#', 'APP##'],
    across: [
      ['SPA', 'Weekend away with massages'],
      ['SHOT', 'Measure of espresso'],
      ['SNAKE', 'Creature St Patrick is said to have banished'],
      ['EIRE', 'Ireland, on its stamps'],
      ['APP', 'TikTok or Tinder'],
    ],
    down: [
      ['SHARP', 'ZZ Top’s “___ Dressed Man”'],
      ['POKE', 'Old Facebook nudge'],
      ['ATE', 'Polished off'],
      ['SNIP', 'Sound from a barber’s scissors'],
      ['SEA', 'What Ireland’s ferries cross'],
    ],
  },
  // #95
  {
    grid: ['TESTS', 'EXPEL', 'SALSA', 'SMACK', '##TOE'],
    across: [
      ['TESTS', 'Five-day cricket matches'],
      ['EXPEL', 'Kick out of school'],
      ['SALSA', 'Dance, or a dip'],
      ['SMACK', '___ bang in the middle'],
      ['TOE', 'Tic-tac-___'],
    ],
    down: [
      ['TESS', 'Daly who used to host Strictly'],
      ['EXAM', 'GCSE, for one'],
      ['SPLAT', '“___ the Rat”, school fête game'],
      ['TESCO', '“Every little helps” shop'],
      ['SLAKE', 'Quench, as a thirst'],
    ],
  },
  // #96
  {
    grid: ['APE##', 'PERIL', 'PANDA', 'STILT', '##EYE'],
    across: [
      ['APE', 'Copy, or an orangutan'],
      ['PERIL', 'Danger'],
      ['PANDA', 'Animal on the WWF logo'],
      ['STILT', 'Wading bird with very long legs'],
      ['EYE', 'A 7 Across has a black patch around it'],
    ],
    down: [
      ['APPS', 'Things on a smartphone'],
      ['PEAT', 'It makes Islay whisky smoky'],
      ['ERNIE', 'Bert’s flatmate, or the Premium Bonds picker'],
      ['IDLY', 'Without much purpose'],
      ['LATE', 'Like the White Rabbit'],
    ],
  },
  // #97
  {
    grid: ['EGG##', 'RAID#', 'APRIL', '#ETNA', '##HEY'],
    across: [
      ['EGG', 'Creme ___'],
      ['RAID', 'Big group event in World of Warcraft'],
      ['APRIL', 'Month that starts with pranks'],
      ['ETNA', 'Europe’s highest active volcano'],
      ['HEY', '“___ Jude”'],
    ],
    down: [
      ['ERA', 'Taylor Swift’s 1989, for example'],
      ['GAPE', 'Stare with your mouth open'],
      ['GIRTH', 'Distance around'],
      ['DINE', '“Come ___ with Me”'],
      ['LAY', 'Do a hen’s job'],
    ],
  },
];
