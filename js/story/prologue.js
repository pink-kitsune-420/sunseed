// Sunseed Story Module: Prologue, Explore Flavor & Era Postcards
// Edit opening beats, Elena’s arrival letter, and Era postcards here.
(function () {
  'use strict';

  var Sunseed = (window.Sunseed = window.Sunseed || {});

  var INTRO_ENTRIES = [
    {
      speaker: 'Elena’s Letter',
      role: 'inventor',
      text: '“Sorry for vanishing on you. If you want a break from the city, the greenhouse above Smog Valley is yours to use. — Elena”'
    },
    {
      speaker: 'Lumen',
      role: 'lumen',
      text: '“It is good to meet you in person, {name}. I tried to keep the bench tidy.”'
    }
  ];


  // 12-Beat Opening: About You -> Quiet Desk & Elena -> Letter -> Bus & Path -> Glasshouse -> Lumen
  var INTRO_SCRIPT = [
    {
      id: 'intro_0',
      tag: 'About You',
      sceneImage: 'assets/prologue-2.png',
      hubIntroStage: 'sleeping',
      speaker: 'Sunseed',
      portrait: 'hub',
      role: 'narrator',
      type: 'identity',
      text: 'Before we start—what name and pronouns should the story use for you?'
    },
    {
      id: 'intro_1',
      sceneImage: 'assets/prologue-0a.png',
      hubIntroStage: 'sleeping',
      speaker: 'Late Evening',
      portrait: 'hub',
      role: 'narrator',
      text: 'Rain taps against your apartment glass. Beside a cold mug of tea, a tiny salvaged board hums quietly—an old low-power layout you’ve been tinkering with for months. You stopped posting your schematics online a long time ago. Too many strangers spoiling for a fight, and you’d rather just build in peace.'
    },
    {
      id: 'intro_2',
      sceneImage: 'assets/prologue-0a.png',
      hubIntroStage: 'sleeping',
      speaker: 'One Open Tab',
      portrait: 'radio',
      role: 'narrator',
      text: 'There’s still one chat window you never closed. Elena—brilliant with code, hopeless with a screwdriver, and the only person who ever really read your messy hardware notes.\nHer last message is still sitting at the bottom: “{name}—don’t yell at me for being up at 2am, your board layout actually worked!! Five watts. I finally posted the build notes before I could talk myself out of it. Go make tea, I’ll send you the rest tomorrow!”'
    },
    {
      id: 'intro_3',
      sceneImage: 'assets/prologue-0b.png',
      hubIntroStage: 'sleeping',
      speaker: 'Four Days',
      portrait: 'note',
      role: 'narrator',
      text: 'That was four nights ago. Her status stayed a quiet gray dot—until a thick cream envelope turned up in your mailbox, something small and brass shifting inside.',
      actionLabel: 'Open the envelope'
    },
    {
      id: 'intro_4',
      sceneImage: 'assets/prologue-0.png',
      hubIntroStage: 'sleeping',
      speaker: 'Elena’s Letter',
      portrait: 'note',
      role: 'inventor',
      letter: 'Dear {name},\n\nI’m really sorry for vanishing on you. Things got ugly fast after I posted those notes. Turns out getting a model this capable to run on five watts scared a lot of people—my old company sent lawyers, and half the internet turned into a shouting match until strangers started digging up my address.\n\nI just needed somewhere quiet until the noise dies down. Nobody knows about my grandfather’s old glasshouse up in Smog Valley, so if you want a break from the city, it’s yours for a while.',
      text: 'A small brass key wrapped in tissue slides onto the desk beside the page. Her handwriting leans forward toward the margins, written in a hurry.',
      actionLabel: 'Turn the page over'
    },
    {
      id: 'intro_5',
      sceneImage: 'assets/prologue-0.png',
      hubIntroStage: 'sleeping',
      speaker: 'Elena’s Letter · p.2',
      portrait: 'note',
      role: 'inventor',
      letter: 'I left my half-finished notebooks on the shelf—you were always better with copper and solder than I am. No pressure at all; if it’s too much, just lock up and head home.\n\nP.S. I tucked the little one under canvas in sleep mode so nobody passing the hill would bother it. Please make sure it gets some morning sun.\n\n— Elena',
      text: 'A faded green ribbon is knotted through the brass key beside your notebook.',
      choices: [
        {
          label: '“She shouldn’t have had to disappear like this.”',
          reply: [
            {
              speaker: 'Quiet Room',
              portrait: 'hub',
              sceneImage: 'assets/prologue-0.png',
              hubIntroStage: 'sleeping',
              text: 'You fold the letter along its creases and set the key on top. Whoever chased her off didn’t know a thing about her.'
            }
          ]
        },
        {
          label: '“…I’ve kept my own work hidden for the same reason.”',
          reply: [
            {
              speaker: 'Quiet Room',
              portrait: 'hub',
              sceneImage: 'assets/prologue-0.png',
              hubIntroStage: 'sleeping',
              text: 'You turn the key over in your palm. Closed tabs, unlisted folders—you already know how small the internet can make you feel.'
            }
          ]
        },
        {
          label: '“A quiet greenhouse doesn’t sound so bad right now.”',
          reply: [
            {
              speaker: 'Quiet Room',
              portrait: 'hub',
              sceneImage: 'assets/prologue-0.png',
              hubIntroStage: 'sleeping',
              text: 'You glance at your cramped desk, then out at the rain. Getting out of the city for a while feels overdue anyway.'
            }
          ]
        }
      ]
    },
    {
      id: 'intro_5b',
      sceneImage: 'assets/prologue-0.png',
      hubIntroStage: 'sleeping',
      speaker: 'Next Morning',
      portrait: 'hub',
      role: 'narrator',
      text: 'Before sunrise, you slide your notebook, your salvaged sensor board, and a small tangle of spare cables into your canvas bag. You pocket Elena’s brass key and pull the apartment door shut behind you.',
      actionLabel: 'Catch the early bus'
    },
    {
      id: 'intro_6',
      sceneImage: 'assets/prologue-1.png',
      hubIntroStage: 'sleeping',
      speaker: 'Dawn Bus',
      portrait: 'hub',
      role: 'narrator',
      text: 'Rain streaks the bus window as the city streetlights thin out. On the fold-down tray: a paper cup of tea, Elena’s letter, and a brass key tied with faded green ribbon.',
      actionLabel: 'Step off at Smog Valley'
    },
    {
      id: 'intro_7',
      sceneImage: 'assets/prologue-2.png',
      hubIntroStage: 'sleeping',
      speaker: 'Ridge Path',
      portrait: 'hub',
      role: 'narrator',
      text: 'Mist still hangs low over the old mill valley, though clover has started splitting the cracked gravel. Up the stone steps sits Elena’s arched glasshouse.',
      actionLabel: 'Unlock the door'
    },
    {
      id: 'intro_8',
      sceneImage: null,
      hubIntroStage: 'explore',
      exploreMode: true,
      speaker: 'Glasshouse',
      portrait: 'hub',
      role: 'narrator',
      text: 'The lock sticks once, then gives. Inside, the air smells of cold cedar and wet stone—and under a folded canvas cloth on the workbench, a tiny emerald light pulses.'
    },
    {
      id: 'intro_9',
      sceneImage: null,
      hubIntroStage: 'waking',
      speaker: 'Lumen',
      portrait: 'sleepy',
      role: 'lumen',
      text: 'Sunlight catches the bench. A small teal solar panel unfolds toward the window, and a dark visor blinks awake, focusing on the brass key in your hand.\n“…Wait. That’s Elena’s ribbon.”\nThe little rover stays very still, treads tucked tight.',
      choices: [
        {
          label: 'Hold out the key. “I’m {name}. She sent me.”',
          reply: [
            {
              speaker: 'Lumen',
              portrait: 'shy',
              sceneImage: null,
              hubIntroStage: 'waking',
              text: 'Its treads roll forward half an inch, then stop. “…{name}?”'
            }
          ]
        },
        {
          label: 'Set the key on the bench and pull up a stool. “Take your time—I’m {name}.”',
          reply: [
            {
              speaker: 'Lumen',
              portrait: 'shy',
              sceneImage: null,
              hubIntroStage: 'waking',
              text: 'The little emerald light on its chest softens. It inches closer to the key, then tilts its visor up toward you. “…{name}?”'
            }
          ]
        }
      ]
    },
    {
      id: 'intro_10',
      sceneImage: null,
      hubIntroStage: 'awake',
      speaker: 'Lumen',
      portrait: 'happy',
      role: 'lumen',
      text: 'The dark visor warms to a soft gold. “Oh—{name} from the notebook! Elena talked about you all the time while she was wiring me up. She’d laugh and say, ‘If {they} ever saw my soldering, I’d never hear the end of it.’”\nIt tilts its tiny panel sheepishly. “I just never expected you’d actually be here in person.”'
    },
    {
      id: 'intro_11',
      sceneImage: null,
      hubIntroStage: 'awake',
      speaker: 'Lumen',
      portrait: 'neutral',
      role: 'lumen',
      text: '“I’m Lumen, by the way.” It rolls a small, careful circle on the cedar bench and glances up at the dusty glass overhead.\n“Things got a little neglected while the door was locked—the roof panes are coated in soot, and I can’t reach the sprout trays up on the sill from down here. Set your bag down whenever you’re ready; there’s no rush.”',
      actionLabel: 'Settle in at the Workbench'
    }
  ];

  // Optional cozy inspection flavor inside the dim glasshouse (Beat 8)
  var INTRO_EXPLORE_FLAVOR = {
    mug: {
      speaker: 'Maker Bench & Tools',
      portrait: 'note',
      text: 'A chipped white mug still smells faintly of peppermint tea beside a brass wrench and two well-worn screwdrivers. Every handle is smoothed from real use.'
    },
    shelf: {
      speaker: 'Shelf & Printer Corner',
      portrait: 'note',
      text: 'Rolled blueprints, labeled capacitor trays, and seed jars line the shelf—and tucked beneath a dusty dropcloth in the corner sits the frame of an old compact 3D printer.'
    }
  };

  // Era Transition Postcards (staying rooted at Elena's greenhouse across Smog Valley's 4 districts)
  var BIOME_POSTCARDS = {
    rust_harbor: {
      image: 'assets/hub-harbor.png',
      speaker: 'Era II · Creek Locks',
      title: 'Downriver Below the Hill',
      text: 'With the mill basin breathing easier, word reaches the canal locks below Elena’s hill. Oil sheen shifts fast there—Lumen’s tide curves help local crews place straw booms ahead of each surge.'
    },
    ash_steppe: {
      image: 'assets/hub-steppe.png',
      speaker: 'Era III · Quarry Ridge',
      title: 'Above the Glasshouse',
      text: 'Rare rain rushes straight off the mined quarry slopes above Smog Valley. Lumen traces gentle contour lines from the bench so every stone terrace holds water instead of washing out.'
    },
    hollow_spire: {
      image: 'assets/hub-spire.png',
      speaker: 'Era IV · Valley Commons',
      title: 'Across the Valley Bridge',
      text: 'The old towers downtown hold exhausting summer glare, and neighbors there are weary of loud corporate AI. From Elena’s greenhouse, Lumen quietly maps shade sails, airflow, and rooftop moss boxes.'
    },
    smog_valley: {
      image: 'assets/hub-blooming.png',
      speaker: 'Season Return · Mill Basin',
      title: 'A Deeper Season',
      text: 'The whole valley remembers your open notebooks. Opening a fresh season over the mill basin with stronger seed stocks and refined notes feels like stepping into morning sun.'
    }
  };


  Sunseed.INTRO_ENTRIES = INTRO_ENTRIES;
  Sunseed.INTRO_SCRIPT = INTRO_SCRIPT;
  Sunseed.INTRO_EXPLORE_FLAVOR = INTRO_EXPLORE_FLAVOR;
  Sunseed.BIOME_POSTCARDS = BIOME_POSTCARDS;
})();
