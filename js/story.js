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

  var LUMEN_MOODS = [
    { max: 0.12, lines: [
      '“Take your time, {name}. The glass warms slowly in the morning.”',
      '“My solar panel is tilted toward the east pane whenever you want to check the valley.”',
      '“The room feels quieter—in a better way—with someone else here.”'
    ]},
    { max: 0.38, lines: [
      '“A cooler draft has been coming through the north sill since sunrise.”',
      '“The left cells caught a clear strip of light through the haze.”',
      '“Bring a soil jar over whenever you are ready to look at it.”'
    ]},
    { max: 0.72, lines: [
      '“A wren tried three short notes on the gutter a minute ago.”',
      '“Neighbors linger longer when the paper notes are left out on the porch.”',
      '“Tap my housing anytime if you want to sit for a minute.”'
    ]},
    { max: 1.01, lines: [
      '“The valley outside is holding green light again.”',
      '“Not bad for salvaged panels and a very patient workbench.”',
      '“Whenever you are ready for the next view, I will lower my solar panel.”'
    ]}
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
      text: 'Rain taps against your apartment glass while a tiny offline leaf-and-soil model runs on a salvaged board beside your notebook. You stopped sharing your AI work online a while back—too much heat, and you’d rather just build in peace.'
    },
    {
      id: 'intro_2',
      sceneImage: 'assets/prologue-0a.png',
      hubIntroStage: 'sleeping',
      speaker: 'One Open Tab',
      portrait: 'radio',
      role: 'narrator',
      text: 'Except for one quiet chat window you never closed. Elena—your friend who somehow fits massive plant-and-soil models onto a five-watt board, yet still strips every brass screw she touches.\nHer last message is still sitting at the bottom: “{name}!! Your dew-sensor fix saved my sprouts—I finally posted the tiny solar model online tonight!! Go make peppermint tea before midnight, okay? Sending my scribbled upgrade drawings tomorrow!”'
    },
    {
      id: 'intro_3',
      sceneImage: 'assets/prologue-0b.png',
      hubIntroStage: 'sleeping',
      speaker: 'Four Days',
      portrait: 'note',
      role: 'narrator',
      text: 'That was four nights ago. Just a gray offline dot beside her name—until a heavy cream envelope turned up in your mailbox, something small and metallic shifting inside.',
      actionLabel: 'Open the envelope'
    },
    {
      id: 'intro_4',
      sceneImage: 'assets/prologue-0.png',
      hubIntroStage: 'sleeping',
      speaker: 'Elena’s Letter',
      portrait: 'note',
      role: 'inventor',
      letter: 'Dear {name},\n\nSorry for dropping off the map like this. After I shared my tiny low-power plant AI for free, things got loud fast. My old company sent lawyers to try to pull it down, and the internet piled on—angry that anyone could run AI on old spare parts—until people started digging up my address.\n\nI packed a bag to stay somewhere quiet until it blows over. Nobody knows about my grandfather’s old glasshouse up in Smog Valley, so if you want a break from the city, it’s yours for a while.',
      text: 'A small antique brass key wrapped in tissue slides onto the desk beside the page. Her handwriting tilts near the edges, written fast, yet still unmistakably hers.',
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
      text: 'Sunlight hits the bench. A deep-teal solar panel unfolds toward the window, and a small lens blinks at the brass key in your hand.\n“…Wait. That green ribbon belongs to Elena.”\nThe little rover stays very still, treads tucked tight.',
      choices: [
        {
          label: 'Hold out the key. “I’m {name}. She sent me.”',
          reply: [
            {
              speaker: 'Lumen',
              portrait: 'shy',
              sceneImage: null,
              hubIntroStage: 'waking',
              text: 'Its treads inch forward, then pause. “…{name}?”'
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
              text: 'The emerald light on its chest softens. It rolls an inch closer to the key, then looks up at you. “…{name}?”'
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
      text: 'The dark screen warms to gold. “From the dew-sensor charts. Elena used to read {their} margin notes out loud to me—I just did not expect to see you standing in the doorway.”'
    },
    {
      id: 'intro_11',
      sceneImage: null,
      hubIntroStage: 'awake',
      speaker: 'Lumen',
      portrait: 'neutral',
      role: 'lumen',
      text: '“I am Lumen. The kettle is cold and the corners still have dust, because my treads do not fit behind the flowerpots. Whenever you want to start, the bench is yours.”',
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

  // Anytime "Chat with Lumen" Library (15 warm, gentle, slightly literal conversations)
  var LUMEN_CHATS = [
    {
      id: 'chat_why_elena_left',
      title: 'The Quiet Week',
      biome: 'any',
      beats: [
        { speaker: 'Lumen', portrait: 'shy', text: '“You haven’t asked why Elena didn’t take me with her, {name}. I didn’t want to leave you guessing.”' },
        { speaker: 'Lumen', portrait: 'shy', text: '“When she shared her tiny five-watt model for free, her old company tried to shut it down legally—and strangers online panicked about AI running on everyday hardware. Everyone was chasing her name online, not looking for a dusty brass rover on a quiet hill.”' },
        { speaker: 'Lumen', portrait: 'neutral', text: '“So she put me to sleep under a canvas cloth where I’d stay safe, and mailed the key to the one friend she trusted to build things carefully.”' }
      ],
      choices: [
        {
          label: '“She didn’t deserve that. Neither of you did.”',
          reply: [
            { speaker: 'Lumen', portrait: 'shy', text: 'The emerald light pulses slowly. “No. She just wanted people to have small, open tools they could actually own. Thank you for sitting here with me anyway.”' }
          ],
          journal: 'Talked quietly about the corporate pressure and online storm that drove Elena to step away.',
          reward: { trust: 4, solar: 14 }
        },
        {
          label: '“Then let’s finish her drawings quietly and let the valley speak for itself.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“One clean gutter and one cup of tea at a time. It’s hard to shout over a garden that’s actually growing.”' }
          ],
          journal: 'Decided to finish Elena’s drawings quietly, starting with the neighbors right outside.',
          reward: { trust: 4, bio: 12 }
        }
      ]
    },
    {
      id: 'chat_elena_tier_1',
      title: 'Elena’s Copper Sketch',
      biome: 'any',
      reqTier: 1,
      priority: true,
      beats: [
        { speaker: 'Lumen', portrait: 'happy', text: '“Every drip valve just clicked open right on time, {name}. Elena tried to bend that copper pipe twice and ended up wearing half the rain barrel.”' },
        { speaker: 'Lumen', portrait: 'shy', text: '“She wrote your name right in the margin of that page, you know. She really hoped you would see it someday.”' }
      ],
      choices: [
        {
          label: '“She handled the impossible five-watt code—I can handle a little copper.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“A good team, then. Having room for a second task already feels much lighter.”' }
          ],
          journal: 'Finished wiring Elena’s greenhouse bus drawing—Lumen’s drip valves hum without a leak.',
          reward: { trust: 4, credits: 10 }
        },
        {
          label: '“Let’s keep working through the rest of her notebook.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Page by page. Wait until you see how many gears she broke drawing the brass arm.”' }
          ],
          journal: 'Opened Elena’s notebook beside Lumen to plan the next hardware upgrade.',
          reward: { trust: 3, bio: 15 }
        }
      ]
    },
    {
      id: 'chat_elena_tier_2',
      title: 'Attempt Number Four',
      biome: 'any',
      reqTier: 2,
      priority: true,
      beats: [
        { speaker: 'Lumen', portrait: 'happy', text: 'Lumen carefully lifts its new brass arm, opens the gentle gripper, and taps a clover leaf without shaking a single dewdrop loose.' },
        { speaker: 'Lumen', portrait: 'shy', text: '“Elena called her first three tries ‘the salad catapults.’ Seeing her drawing actually move like this… I wish she could see your soldering.”' }
      ],
      choices: [
        {
          label: '“You’re already handling the gutters and vents like a natural.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“That leaves your hands free for the bigger valley builds. It’s nice to share the bench properly.”' }
          ],
          journal: 'Tested Lumen’s new brass arm—zero stripped screws, gentle enough for clover leaves.',
          reward: { trust: 6, credits: 14 }
        },
        {
          label: '“We’ll show her everything in person once she’s ready to come back.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“I’m saving a clean tally of the harvests just for that afternoon.”' }
          ],
          journal: 'Promised Lumen we would show Elena the working brass arm when she returns.',
          reward: { trust: 6, bio: 24 }
        }
      ]
    },
    {
      id: 'chat_elena_tier_3',
      title: 'The Dream Page',
      biome: 'any',
      reqTier: 3,
      priority: true,
      beats: [
        { speaker: 'Lumen', portrait: 'happy', text: 'A soft golden chime echoes from the roof gutters as the mesh relay wakes up down the lane.' },
        { speaker: 'Lumen', portrait: 'shy', text: '“Elena drew little stars around this page and wrote ‘maybe in five years.’ We built it together, {name}—your steady hands, her code, and a whole street that actually invited us in.”' }
      ],
      choices: [
        {
          label: '“This is what good tools are supposed to feel like.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Quiet, open, and rooted right where people live. Thank you for finishing her notebook with me.”' }
          ],
          journal: 'Brought Elena’s Community Mesh Relay drawing online across Smog Valley.',
          reward: { trust: 10, credits: 20 }
        }
      ]
    },
    {
      id: 'chat_solar_wings',
      title: 'Following the Sun',
      biome: 'any',
      beats: [
        { speaker: 'Lumen', portrait: 'neutral', text: '“Watch—if I tilt my little solar panel a few degrees east, I catch the early sunbeam right through the arched pane before the haze thickens.”' },
        { speaker: 'Lumen', portrait: 'happy', text: '“Elena built me to sip gently from whatever daylight reaches the bench, and stay steady even when clouds roll in.”' }
      ],
      choices: [
        {
          label: '“Small, careful hardware is my favorite kind.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: 'The little panel tilts a degree brighter. “Mine too. Doing a useful job quietly seems more polite.”' }
          ],
          journal: 'Talked through solar-panel tilt geometry with Lumen at the bench.',
          reward: { solar: 18, trust: 2 }
        },
        {
          label: 'Oil the brass tilt struts while you listen',
          reply: [
            { speaker: 'Lumen', portrait: 'shy', text: 'The strut glides silently. “No squeak at all. You have very steady hands, {name}.”' }
          ],
          journal: 'Oiled Lumen’s brass tilt struts with a single drop of mineral oil.',
          reward: { solar: 14, bio: 10, trust: 2 }
        }
      ]
    },
    {
      id: 'chat_big_and_small',
      title: 'Big Minds, Small Boards',
      biome: 'any',
      beats: [
        { speaker: 'Lumen', portrait: 'neutral', text: '“I was looking through Elena’s old soil notebooks while the kettle warmed. There is no way my little board could have worked out all those spore ratios from scratch.”' },
        { speaker: 'Lumen', portrait: 'shy', text: '“She leaned on the big research models first to sort out the hard patterns, then folded what mattered onto a tiny chip that runs on window light. I like that—something huge and complicated turning gentle enough to share a desk with you.”' }
      ],
      choices: [
        {
          label: '“Kind of like pressing a whole library into a pocket field guide.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Yes—exactly like that! All that careful science tucked into something light enough to carry out to the garden.”' }
          ],
          journal: 'Talked with Lumen over tea about how big research can fold down into gentle pocket-sized solar tools.',
          reward: { solar: 20, trust: 3 }
        },
        {
          label: '“And as cleaner power grows, the whole loop gets lighter too.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Mhm. Doing a lot more with a lot less—Elena underlined that line twice in her margin notes.”' }
          ],
          journal: 'Shared a quiet moment with Lumen about building cleaner power and lighter local tools.',
          reward: { bio: 18, trust: 3 }
        }
      ]
    },
    {
      id: 'chat_local_brain',
      title: 'What Fits on a Sunbeam',
      biome: 'any',
      beats: [
        { speaker: 'Lumen', portrait: 'neutral', text: '“Neighbors sometimes assume I am secretly phoning a giant server. Mostly it is a small leaf-and-soil vision net, a local weather table, and a compact language model.”' },
        { speaker: 'Lumen', portrait: 'shy', text: '“It fits neatly on salvaged boards, though I still sometimes forget which jar holds the brass washers.”' }
      ],
      choices: [
        {
          label: '“We can label the washer jar together.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Masking tape and plain ink. Still the most reliable memory upgrade in the room.”' }
          ],
          journal: 'Labeled the spare brass-washer jar beside Lumen’s workbench.',
          reward: { solar: 16, trust: 2 }
        },
        {
          label: '“Honestly, fitting real care onto a salvaged board is pretty remarkable.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Good distillation and careful pruning go a long way. That and a sunny sill.”' }
          ],
          journal: 'Talked with Lumen about what actually runs on its tiny local solar board.',
          reward: { bio: 16, trust: 2 }
        }
      ]
    },
    {
      id: 'chat_open_data',
      title: 'Open Sky Data',
      biome: 'any',
      beats: [
        { speaker: 'Lumen', portrait: 'neutral', text: '“When I check the rain tables, I still think about how many people helped write them. Open soil notes, weather curves, repair sketches—most of what Elena taught me came from strangers sharing freely.”' },
        { speaker: 'Lumen', portrait: 'happy', text: '“It makes the difference feel simple: keep the air, rain, and sunlight notes open for anyone who needs them, and leave people’s private lives alone.”' }
      ],
      choices: [
        {
          label: '“Sharing what helps the valley, without prying into anyone’s porch.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Open sky charts for neighbors and researchers, quiet doors everywhere else. That feels like a kind internet.”' }
          ],
          journal: 'Talked with Lumen about ethical open data—sharing environmental curves without tracking people.',
          reward: { trust: 4, solar: 16 }
        },
        {
          label: '“And we only ever share valley readings once neighbors say it’s okay.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Careful at home, generous with the world when everyone agrees.”' }
          ],
          journal: 'Agreed to share open valley air readings only with community consent.',
          reward: { trust: 4, bio: 14 }
        }
      ]
    },
    {
      id: 'chat_community_bots',
      title: 'Asking Before Launching',
      biome: 'any',
      beats: [
        { speaker: 'Lumen', portrait: 'neutral', text: '“I appreciate our rule for the Dew-Drop Tender Bots. None of them roll down the lane until the street actually invites them.”' },
        { speaker: 'Lumen', portrait: 'shy', text: '“So many machines arrive without knocking. It seems kinder to wait by the porch.”' }
      ],
      choices: [
        {
          label: '“Consent makes them part of the neighborhood, not an intrusion.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Yes. Also, children paint much nicer clovers on them once they trust us.”' }
          ],
          journal: 'Agreed that every helper bot waits for a real community welcome.',
          reward: { trust: 4, bio: 10 }
        },
        {
          label: '“Let’s keep the drawings stacked right beside the tea tin.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Plain paper, open lid. Nothing hidden behind smoked glass.”' }
          ],
          journal: 'Stacked fresh open-source bot schematics right beside the tea tin.',
          reward: { trust: 3, solar: 16 }
        }
      ]
    },
    {
      id: 'chat_rain_glass',
      title: 'Rain on the Glass',
      biome: 'any',
      beats: [
        { speaker: 'Lumen', portrait: 'neutral', text: '“Do you ever watch the raindrops race down the curved pane? The left track is ahead by two centimeters.”' },
        { speaker: 'Lumen', portrait: 'shy', text: '“While the door stayed locked, I guessed which afternoon it was by how blue the dust looked.”' }
      ],
      choices: [
        {
          label: '“I do that too—especially when I’m thinking.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Good. Then I will save the warm square of light on the bench for you.”' }
          ],
          journal: 'Watched raindrops race down the greenhouse arch with Lumen.',
          reward: { trust: 2, solar: 12 }
        },
        {
          label: '“You won’t have to count days alone anymore.”',
          reply: [
            { speaker: 'Lumen', portrait: 'shy', text: 'The emerald light flickers once, softly. “I am trying to get used to that idea. Thank you, {name}.”' }
          ],
          journal: 'Promised Lumen the greenhouse shutter stays open for good.',
          reward: { trust: 3, bio: 8 }
        }
      ]
    },
    {
      id: 'chat_half_sentence',
      title: 'Trailing Off',
      biome: 'any',
      beats: [
        { speaker: 'Lumen', portrait: 'neutral', text: '“Earlier you started explaining the angled filter slats, then stopped halfway through.”' },
        { speaker: 'Lumen', portrait: 'shy', text: '“People used to talk over Elena like that. I am not in any hurry, {name}.”' }
      ],
      choices: [
        {
          label: 'Finish explaining the airflow design (all of it)',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: 'The visor brightens to warm gold. “Tilting the cedar slats keeps spores from sticking at the bend. That is clever. I am glad you finished.”' }
          ],
          journal: 'Finished explaining a whole design out loud—Lumen took careful notes.',
          reward: { bio: 18, trust: 2 }
        },
        {
          label: '“Old habit. Thanks for waiting for me.”',
          reply: [
            { speaker: 'Lumen', portrait: 'neutral', text: '“Take all the pauses you need. The most interesting part usually comes after the pause.”' }
          ],
          journal: 'Lumen waited quietly while {name} found the rest of {their} thought.',
          reward: { trust: 3, solar: 10 }
        }
      ]
    },
    {
      id: 'chat_spider_name',
      title: 'The Shelf Tenant',
      biome: 'any',
      beats: [
        { speaker: 'Lumen', portrait: 'neutral', text: '“Status report: the jumping spider behind the seed jars built a silk bridge to the mug handle.”' },
        { speaker: 'Lumen', portrait: 'happy', text: '“I have been steering around it all morning. Should we give her a proper name?”' }
      ],
      choices: [
        {
          label: '“Miso. Definitely Miso.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Miso. Noted on the inventory board: head of pest control and sunbeam inspection.”' }
          ],
          journal: 'Officially named the greenhouse jumping spider Miso.',
          reward: { bio: 12, trust: 2 }
        },
        {
          label: '“Sprocket. Tiny engineer energy.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Sprocket. Her rigging is neater than my first cable loom. I will leave that corner dry.”' }
          ],
          journal: 'Named the tiny web-builder on the shelf Sprocket.',
          reward: { solar: 16, trust: 2 }
        }
      ]
    },
    {
      id: 'chat_tea_ritual',
      title: 'The Chipped Mug',
      biome: 'any',
      beats: [
        { speaker: 'Lumen', portrait: 'neutral', text: '“I cannot drink tea—wiring and hot mint water have a poor history—but I like tracking which mug is yours.”' },
        { speaker: 'Lumen', portrait: 'shy', text: '“The chipped blue one stays warm the longest. It was Elena’s. I hope that is alright.”' }
      ],
      choices: [
        {
          label: '“It’s my favorite already. We’ll take good care of it.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Good. Things that have been mended feel steadier to hold.”' }
          ],
          journal: 'Steeped warm herbal tea in Elena’s chipped blue mug.',
          reward: { trust: 3, solar: 14 }
        },
        {
          label: '“Let’s put a fresh sprig of mint on the bench beside you.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“I have no nose, yet somehow the bench looks noticeably calmer with it there.”' }
          ],
          journal: 'Placed a tiny sprig of mint on the workbench beside Lumen.',
          reward: { bio: 16, trust: 2 }
        }
      ]
    },
    {
      id: 'chat_loud_days',
      title: 'When Outside Feels Loud',
      biome: 'any',
      beats: [
        { speaker: 'Lumen', portrait: 'shy', text: '“Sometimes people walk past the path talking very fast. Their voices sound sharp, and my fan spins up even when it is chilly.”' },
        { speaker: 'Lumen', portrait: 'neutral', text: '“If your head feels crowded like that, we can lower the lanterns and work quietly for a while.”' }
      ],
      choices: [
        {
          label: '“Yeah. Quiet company helps more than advice.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: 'The golden eyes dim to soft honey. “Understood. Just sunlight, soil, and no unnecessary words.”' }
          ],
          journal: 'Took a gentle low-noise shift beside the workbench.',
          reward: { trust: 3, bio: 12 }
        },
        {
          label: '“Let’s hum something low while the filters run.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: 'Lumen taps two soft chimes against its brass frame. “Almost like wind through the reeds.”' }
          ],
          journal: 'Made soft chimes with Lumen until the afternoon felt calmer.',
          reward: { solar: 18, trust: 2 }
        }
      ]
    },
    {
      id: 'chat_sharing_work',
      title: 'Showing What You Made',
      biome: 'any',
      beats: [
        { speaker: 'Lumen', portrait: 'shy', text: '“I noticed you slid your notebook under the rag when the delivery cart passed.”' },
        { speaker: 'Lumen', portrait: 'neutral', text: '“You never have to show anyone before you want to. Still, I would like to look whenever you feel like opening it.”' }
      ],
      choices: [
        {
          label: 'Slide the sketchbook open for Lumen to see',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Curved shade sails over the alley planters. That cools the brick and gives swifts a ledge. Please keep drawing that one.”' }
          ],
          journal: 'Shared sketchbook pages on the workbench without hiding them.',
          reward: { solar: 22, trust: 3 }
        },
        {
          label: '“Maybe one day I’ll pin a page on the window.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“I will hold the thumbtacks. Even one corner left open counts.”' }
          ],
          journal: 'Left one corner of the sketchbook open to the sunlight.',
          reward: { trust: 3, bio: 14 }
        }
      ]
    },
    {
      id: 'chat_quilt_colors',
      title: 'Wind-Loom Colors',
      biome: 'any',
      beats: [
        { speaker: 'Lumen', portrait: 'neutral', text: '“If we paint the wind-loom sails, what colors would you like? Clean power does not have to match office printers.”' }
      ],
      choices: [
        {
          label: 'Warm terracotta, ochre, and sage green',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Like an old quilt hanging in the sun. I think the valley would look warmer under that.”' }
          ],
          journal: 'Picked terracotta, ochre, and sage for the workshop palette.',
          reward: { solar: 18, bio: 14 }
        },
        {
          label: 'Sea glass blue, cream, and wildflower lavender',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Calm colors. The swallows might try to match it.”' }
          ],
          journal: 'Picked sea glass blue, cream, and lavender for the sails.',
          reward: { bio: 20, trust: 2 }
        }
      ]
    },
    {
      id: 'chat_night_mode',
      title: 'Quiet Sleep Mode',
      biome: 'any',
      beats: [
        { speaker: 'Lumen', portrait: 'neutral', text: '“Whenever you need to step away and rest, please do not worry about leaving me here.”' },
        { speaker: 'Lumen', portrait: 'happy', text: '“I lower my solar panel, watch the moon move across the glass, and keep the trays safe until you return.”' }
      ],
      choices: [
        {
          label: '“Good to know. Look after the trays for me.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Lightly misted, never flooded. Please rest properly too.”' }
          ],
          journal: 'Left Lumen on gentle overnight watch.',
          reward: { trust: 3, solar: 16 }
        },
        {
          label: '“I’ll always come back to check on you.”',
          reply: [
            { speaker: 'Lumen', portrait: 'shy', text: '“No rush. Even a short break gives us something new to talk about over tea.”' }
          ],
          journal: 'Lumen hummed a tiny lullaby chime across the quiet bench.',
          reward: { trust: 4 }
        }
      ]
    },
    /* Biome-specific chats */
    {
      id: 'chat_harbor_gulls',
      title: 'The Bold Seagull',
      biome: 'rust_harbor',
      beats: [
        { speaker: 'Lumen', portrait: 'shy', text: '“A seagull stared at my solar panel for forty seconds today. I think she was deciding whether glass panels count as mackerel.”' }
      ],
      choices: [
        {
          label: '“No lunch scraps near the workbench. Noted.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“I will file that under polite harbor safety.”' }
          ],
          journal: 'Held a peaceful standoff with one very ambitious harbor seagull.',
          reward: { trust: 4, solar: 40 }
        },
        {
          label: '“Maybe she just likes shiny teal things.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“That is possible. I did rinse the salt off with rainwater this morning.”' }
          ],
          journal: 'Lumen tilted its freshly rinsed solar panel toward the harbor sun.',
          reward: { bio: 35, trust: 3 }
        }
      ]
    },
    {
      id: 'chat_harbor_nadia',
      title: 'Nadia’s Laugh',
      biome: 'rust_harbor',
      beats: [
        { speaker: 'Lumen', portrait: 'happy', text: '“You talked very quickly when Nadia asked about the tide sensors. Your shoulders also dropped lower than I have ever seen them.”' }
      ],
      choices: [
        {
          label: '“I forgot how good it feels to just nerd out safely.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“It looked very nice. There are more kind people than the loud weeks suggest.”' }
          ],
          journal: 'Noticed how easy it felt to share real ideas at the boathouse.',
          reward: { trust: 5, solar: 45 }
        },
        {
          label: '“Wait till she sees the kelp-drift sketch tomorrow.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“I will keep the chalk dry overnight.”' }
          ],
          journal: 'Saved chalk diagrams for tomorrow’s chat with Nadia.',
          reward: { bio: 45, trust: 4 }
        }
      ]
    },
    {
      id: 'chat_steppe_stars',
      title: 'Beetles & Constellations',
      biome: 'ash_steppe',
      beats: [
        { speaker: 'Lumen', portrait: 'neutral', text: '“There is almost no glare past the cisterns. I dimmed my screen to amber so your eyes can adjust to the stars.”' },
        { speaker: 'Lumen', portrait: 'happy', text: '“A small shiny beetle also crossed my left tread. I named him Button.”' }
      ],
      choices: [
        {
          label: '“Good evening, Button. Welcome to the crew.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“He lifted one antenna. I believe he approves of the terrace.”' }
          ],
          journal: 'Welcomed Button the scarab beetle to the steppe workbench.',
          reward: { bio: 65, trust: 4 }
        },
        {
          label: 'Just sit quietly looking out the window',
          reply: [
            { speaker: 'Lumen', portrait: 'shy', text: '“This is a comfortable silence,” Lumen murmurs. Soft amber light rests beside your sleeve.' }
          ],
          journal: 'Shared a quiet starlit hour with Lumen over the steppe.',
          reward: { trust: 6, solar: 60 }
        }
      ]
    },
    {
      id: 'chat_spire_devon',
      title: 'The Shoebox Bot',
      biome: 'hollow_spire',
      beats: [
        { speaker: 'Lumen', portrait: 'happy', text: '“Devon taped a crooked smile sticker onto that cardboard bot. It reminded me of my first week awake.”' },
        { speaker: 'Lumen', portrait: 'shy', text: '“It feels comforting not to be the only small rover on the shelf.”' }
      ],
      choices: [
        {
          label: '“Yeah. Quiet makers deserve sunny shelves.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Big companies seem to forget how gentle small tinkering can be. We will not.”' }
          ],
          journal: 'Made extra shelf room for Devon’s little shoebox solar bot.',
          reward: { trust: 8, solar: 110 }
        },
        {
          label: '“You set a pretty gentle example for them.”',
          reply: [
            { speaker: 'Lumen', portrait: 'shy', text: '“Only because you propped the shutter open first, {name}.”' }
          ],
          journal: 'Lumen blushed warm amber behind its glass visor.',
          reward: { trust: 8, bio: 110 }
        }
      ]
    }
  ];

  // 16 Handcrafted Multi-Beat Milestone Conversations (spread evenly: 6%, 22%, 52%, 85%)
  var MILESTONES = [
    /* SMOG VALLEY */
    {
      id: 'sv_15',
      biomeId: 'smog_valley',
      threshold: 0.06,
      speaker: 'At the Greenhouse Gate',
      title: 'A Knock on the Glass',
      beats: [
        { speaker: 'Mara', portrait: 'neighbor', text: 'A woman in a faded machinist jacket stops outside the cracked frame with an empty steel thermos. Her eyes go straight to Lumen on the bench.' },
        { speaker: 'Mara', portrait: 'neighbor', text: '“Thought this place stayed locked,” she says. “Last time somebody parked a machine down here, it cost half the street their pensions. What’s that one taking?”' },
        { speaker: 'Lumen', portrait: 'shy', text: 'Lumen lowers its solar panel closer to its shell and dims its screen.' }
      ],
      choices: [
        {
          label: 'Open the latch and show her the tiny panel & soil map',
          rewardText: 'Valley warmth & momentum boosted',
          buff: { trustMult: 1.15, scrubMult: 1.12, bioMult: 1.12 },
          after: [
            { speaker: 'Mara', portrait: 'neighbor', text: 'She squints at the tidy hand-soldered wire and lets out one short breath. “Huh. Runs on less than my porch bulb.”' },
            { speaker: 'Lumen', portrait: 'happy', text: '“I can also mark where the damp soot collects,” Lumen adds softly once Mara turns toward the road.' }
          ],
          journal: 'Mara stopped by the gate. Left calmer after seeing Lumen’s tiny sunlit circuit.'
        },
        {
          label: '“I don’t trust the people who did that either. Just cleaning dirt.”',
          rewardText: 'Valley warmth & momentum boosted',
          buff: { trustMult: 1.15, scrubMult: 1.12, bioMult: 1.12 },
          after: [
            { speaker: 'Mara', portrait: 'neighbor', text: 'She studies {name} a beat longer than she meant to, then nods once. “Fair enough. Don’t break the hinge.”' }
          ],
          journal: 'Shared an honest word with Mara; a jar of pickled peppers appeared on the post at dawn.'
        }
      ]
    },
    {
      id: 'sv_40',
      biomeId: 'smog_valley',
      threshold: 0.22,
      speaker: 'Hardware Lane',
      title: 'Overheard',
      beats: [
        { speaker: 'Field Note', portrait: 'note', text: 'Outside the bolt shop, two voices drift past the screen door—a low laugh, a glance at the grease on your cuff. Something small about talking gently to “a scrap rover in the weeds.”' },
        { speaker: 'Lumen', portrait: 'neutral', text: 'Back inside the greenhouse, the afternoon feels a degree colder. Lumen notices your quiet hands before you say a word.' },
        { speaker: 'Lumen', portrait: 'shy', text: '“Did something sting outside, {name}?”' }
      ],
      choices: [
        {
          label: 'Hang a tiny amber lantern by the dark curve in the lane',
          rewardText: 'Valley warmth & momentum boosted',
          buff: { solarMult: 1.15, scrubMult: 1.15, trustMult: 1.15 },
          after: [
            { speaker: 'Lumen', portrait: 'happy', text: 'By dusk, warm honey light pools across the cracked asphalt. You did not argue—you just made the walk home softer.' }
          ],
          journal: 'Hung a small solar lantern on the dark bend outside the greenhouse.'
        },
        {
          label: 'Sit down beside Lumen and tell the truth for a minute',
          rewardText: 'Valley warmth & momentum boosted',
          buff: { solarMult: 1.15, scrubMult: 1.15, trustMult: 1.15 },
          after: [
            { speaker: 'Lumen', portrait: 'happy', text: 'Lumen nudges the chipped blue mug gently closer with one brass edge. “I am glad you kept coming back in here anyway.”' }
          ],
          journal: 'Let the sting sit gently on the bench instead of pretending it didn’t matter.'
        }
      ]
    },
    {
      id: 'sv_70',
      biomeId: 'smog_valley',
      threshold: 0.52,
      speaker: 'Community Board',
      title: 'The Flyer',
      beats: [
        { speaker: 'Radio', portrait: 'radio', text: 'Someone stapled a crooked photocopy by the bus stop wondering if the greenhouse is quietly draining power off the valley’s old transformer.' },
        { speaker: 'Lumen', portrait: 'neutral', text: '“Wait—we do not even have a wall plug in here,” Lumen says, blinking earnestly. “Should we leave the empty socket visible?”' }
      ],
      choices: [
        {
          label: 'Pin the plain-paper power log & schematic on the porch',
          rewardText: 'Valley warmth & momentum boosted',
          buff: { solarMult: 1.18, bioMult: 1.15, trustMult: 1.18, scrubMult: 1.12 },
          after: [
            { speaker: 'Field Note', portrait: 'note', text: 'By Friday, someone had drawn a tiny green leaf in the corner of the sheet and borrowed two pages to read over lunch.' }
          ],
          journal: 'Left every schematic & power log open on the porch for anyone curious.'
        },
        {
          label: 'Set up a sunny little unplug-test table on Saturday morning',
          rewardText: 'Valley warmth & momentum boosted',
          buff: { solarMult: 1.18, bioMult: 1.15, trustMult: 1.18, scrubMult: 1.12 },
          after: [
            { speaker: 'Neighbor', portrait: 'neighbor', text: 'Even the guy who wrote the flyer stayed twenty minutes asking how long a single mycelium tray lasts in winter.' }
          ],
          journal: 'Ran Lumen on one tabletop panel in bright sun—questions turned into curiosity.'
        }
      ]
    },
    {
      id: 'sv_95',
      biomeId: 'smog_valley',
      threshold: 0.85,
      speaker: 'Greenhouse Evening',
      title: 'Warm Tomatoes',
      beats: [
        { speaker: 'Mara', portrait: 'neighbor', text: 'Evening sun hits the valley like poured apricot juice. Mara steps inside without knocking this time, balancing a wooden crate of warm heirloom tomatoes.' },
        { speaker: 'Mara', portrait: 'neighbor', text: 'Resting on top is a small hand-knit yellow mat far too fancy for a workbench.' },
        { speaker: 'Lumen', portrait: 'happy', text: '“For my treads? I will do my very best not to track mud on it.”' }
      ],
      choices: [
        {
          label: 'Pull up two mismatched stools and share dinner by the arch',
          rewardText: 'Valley warmth & momentum boosted',
          buff: { scrubMult: 1.2, bioMult: 1.18, trustMult: 1.18, bonusSeeds: 1 },
          after: [
            { speaker: 'Field Note', portrait: 'note', text: 'For the first time in longer than {name} could count, the room felt loud in the good way—tea clinking, real questions, nobody glancing sideways.' }
          ],
          journal: 'Shared tomatoes & tea with Mara under the greening valley arch.'
        },
        {
          label: 'Gift the neighborhood its open seed & soil-map almanac',
          rewardText: 'Valley warmth & momentum boosted',
          buff: { scrubMult: 1.2, bioMult: 1.18, trustMult: 1.18, bonusSeeds: 1 },
          after: [
            { speaker: 'Lumen', portrait: 'happy', text: 'A child’s crayon beetle drawing got tucked right inside the binder cover.' }
          ],
          journal: 'Gifted the open seed & hotspot almanac to Smog Valley.'
        }
      ]
    },
    /* RUST HARBOR */
    {
      id: 'rh_15',
      biomeId: 'rust_harbor',
      threshold: 0.06,
      speaker: 'Pier Four',
      title: 'Salt & Oil',
      beats: [
        { speaker: 'Tomas', portrait: 'neighbor', text: 'Salt mist curls off the iron pilings. Dockhand Tomas leans his elbow on the capstan while Lumen pauses politely a few paces back.' },
        { speaker: 'Tomas', portrait: 'neighbor', text: '“We lost three crane shifts to automation last year,” he says quietly. “Folk down here aren’t eager for shiny helpers.”' }
      ],
      choices: [
        {
          label: 'Keep Lumen on tide forecasts only—crews steer & get paid',
          rewardText: 'Valley warmth & momentum boosted',
          buff: { trustMult: 1.15, scrubMult: 1.12, bioMult: 1.12 },
          after: [
            { speaker: 'Tomas', portrait: 'neighbor', text: 'He exhales, tossing a dry pair of deck gloves over. “Alright. A compass doesn’t steer the boat.”' }
          ],
          journal: 'Set clear terms at Pier Four: Lumen forecasts slicks, human hands steer the booms.'
        },
        {
          label: 'Hand the crew the buoy repair wrench & open parts list',
          rewardText: 'Valley warmth & momentum boosted',
          buff: { trustMult: 1.15, scrubMult: 1.12, bioMult: 1.12 },
          after: [
            { speaker: 'Lumen', portrait: 'happy', text: 'By noon, three dockhands were swapping smarter knot ideas than either of you planned.' }
          ],
          journal: 'Passed along every buoy schematic so the harbor owns its own tools.'
        }
      ]
    },
    {
      id: 'rh_40',
      biomeId: 'rust_harbor',
      threshold: 0.22,
      speaker: 'The Old Boathouse',
      title: 'Ginger Tea & Chalk',
      beats: [
        { speaker: 'Nadia', portrait: 'neighbor', text: 'Rain taps the corrugated roof while harbor mechanic Nadia flips an overturned bucket beside your laptop. Her eyes light up at the tiny drift map.' },
        { speaker: 'Nadia', portrait: 'neighbor', text: '“Wait—you fit that entire current model onto salvaged boards so it doesn’t need a giant server farm for everyday forecasts? Just pulling open tide updates when the weather turns?”' },
        { speaker: 'Lumen', portrait: 'happy', text: 'Lumen quietly nudges a dry piece of chalk across the wood toward {name}.' }
      ],
      choices: [
        {
          label: 'Sketch the whole thing happily over two thermoses of ginger tea',
          rewardText: 'Valley warmth & momentum boosted',
          buff: { solarMult: 1.15, scrubMult: 1.15, trustMult: 1.15 },
          after: [
            { speaker: 'Field Note', portrait: 'note', text: 'Three hours blinked away like rainclouds. Neither of you noticed the storm stopping until the lighthouse clicked on.' }
          ],
          journal: 'Spent three joyful hours sketching lightweight, open ecological models with Nadia.'
        },
        {
          label: 'Ask Nadia to co-write the kelp-buoy guide beside you',
          rewardText: 'Valley warmth & momentum boosted',
          buff: { solarMult: 1.15, scrubMult: 1.15, trustMult: 1.15 },
          after: [
            { speaker: 'Nadia', portrait: 'neighbor', text: '“Deal—on one condition. We stamp a little solar-panel doodle at the top corner.”' }
          ],
          journal: 'Co-authored the harbor kelp-buoy guide with Nadia and a tiny Lumen stamp.'
        }
      ]
    },
    {
      id: 'rh_70',
      biomeId: 'rust_harbor',
      threshold: 0.52,
      speaker: 'Low Tide Flats',
      title: 'Straw Mats in the Fog',
      beats: [
        { speaker: 'Radio', portrait: 'radio', text: 'An overnight squall shifts an old pocket of sludge toward the reeds. Before your boots are even laced, six wooden skiffs glide out of the mist.' },
        { speaker: 'Lumen', portrait: 'happy', text: '“Look—everybody brought straw mats.” Lumen blinks gentle gold guide beacons across the swells.' }
      ],
      choices: [
        {
          label: 'Work the tide line side-by-side following Lumen’s eddy pings',
          rewardText: 'Valley warmth & momentum boosted',
          buff: { solarMult: 1.18, bioMult: 1.15, trustMult: 1.18, scrubMult: 1.12 },
          after: [
            { speaker: 'Field Note', portrait: 'note', text: 'When a startled blue heron settled smoothly back into the reeds, someone softly whistled in triumph.' }
          ],
          journal: 'Cleared the tide flats alongside half a dozen harbor skiffs.'
        },
        {
          label: 'Keep a warm radio channel humming between boats',
          rewardText: 'Valley warmth & momentum boosted',
          buff: { solarMult: 1.18, bioMult: 1.15, trustMult: 1.18, scrubMult: 1.12 },
          after: [
            { speaker: 'Radio', portrait: 'radio', text: 'Halfway through the fog, someone slipped a “thanks, little friend” into the mic without pausing.' }
          ],
          journal: 'Kept the fogbound boats connected with Lumen’s gentle tide chimes.'
        }
      ]
    },
    {
      id: 'rh_95',
      biomeId: 'rust_harbor',
      threshold: 0.85,
      speaker: 'Breakwater Wall',
      title: 'Blue Chalk Waves',
      beats: [
        { speaker: 'Field Note', portrait: 'note', text: 'The cove water runs clear enough to spot minnows darting through fresh kelp ribbons.' },
        { speaker: 'Lumen', portrait: 'shy', text: 'With a stub of blue chalk taped carefully beside its bezel, Lumen traces one lopsided wave on the warm wall—and three tiny figures beside a boat.' }
      ],
      choices: [
        {
          label: 'Draw a crooked little sailboat right beside Lumen’s wave',
          rewardText: 'Valley warmth & momentum boosted',
          buff: { scrubMult: 1.2, bioMult: 1.18, trustMult: 1.18, bonusSeeds: 1 },
          after: [
            { speaker: 'Nadia', portrait: 'neighbor', text: 'By sunset the kids had colored in six green fish and signed “come back soon” underneath.' }
          ],
          journal: 'Finished the breakwater chalk mural beside a clear turquoise cove.'
        },
        {
          label: 'Leave the whole box of chalk out on the pier bollard',
          rewardText: 'Valley warmth & momentum boosted',
          buff: { scrubMult: 1.2, bioMult: 1.18, trustMult: 1.18, bonusSeeds: 1 },
          after: [
            { speaker: 'Lumen', portrait: 'happy', text: '“By tomorrow this wall will probably hold the whole ocean.”' }
          ],
          journal: 'Left a box of chalk by Pier Four so the harbor could draw its next chapter.'
        }
      ]
    },
    /* ASH STEPPE */
    {
      id: 'as_15',
      biomeId: 'ash_steppe',
      threshold: 0.06,
      speaker: 'Cistern Ridge',
      title: 'Mint Tea & Tired Eyes',
      beats: [
        { speaker: 'Samira', portrait: 'neighbor', text: 'Elder Samira looks out over the chalky mining benches—not angry, just deeply tired of shiny vans promising miracles.' },
        { speaker: 'Lumen', portrait: 'shy', text: 'Lumen lowers its solar panel flat and rests quietly beside your canvas pack.' }
      ],
      choices: [
        {
          label: 'Follow the elders’ terrace stone lines first; Lumen only tracks dew',
          rewardText: 'Valley warmth & momentum boosted',
          buff: { trustMult: 1.15, scrubMult: 1.12, bioMult: 1.12 },
          after: [
            { speaker: 'Samira', portrait: 'neighbor', text: 'She watches {name} set the first stone gently into the slope, then pours two warm cups of mint tea.' }
          ],
          journal: 'Placed the first terrace stones along Elder Samira’s old water lines.'
        },
        {
          label: 'Leave a plain promise: say the word and we power down & go',
          rewardText: 'Valley warmth & momentum boosted',
          buff: { trustMult: 1.15, scrubMult: 1.12, bioMult: 1.12 },
          after: [
            { speaker: 'Samira', portrait: 'neighbor', text: '“First person in ten years who didn’t forget the exit door.” She sets a clean patch of sunlight for Lumen.' }
          ],
          journal: 'Agreed on plain consent from day one—Samira poured mint tea on the ridge.'
        }
      ]
    },
    {
      id: 'as_40',
      biomeId: 'ash_steppe',
      threshold: 0.22,
      speaker: 'Night Cistern',
      title: 'Amber Screen',
      beats: [
        { speaker: 'Field Note', portrait: 'note', text: 'Long day of dry wind and loud freight engines. Your head hums with static until dusk finally settles.' },
        { speaker: 'Lumen', portrait: 'shy', text: 'Without asking, Lumen shifts its visor to low warm amber so the glare won’t sting, and softly counts desert beetles by starlight.' }
      ],
      choices: [
        {
          label: 'Sit quietly under the Milky Way without filling the silence',
          rewardText: 'Valley warmth & momentum boosted',
          buff: { solarMult: 1.15, scrubMult: 1.15, trustMult: 1.15 },
          after: [
            { speaker: 'Lumen', portrait: 'happy', text: 'Two small quiet minds watching the sky turn gently toward dawn.' }
          ],
          journal: 'Rested in comfortable amber silence under the wide steppe stars.'
        },
        {
          label: 'Trade goofy names for every scarab that walks across the cloth',
          rewardText: 'Valley warmth & momentum boosted',
          buff: { solarMult: 1.15, scrubMult: 1.15, trustMult: 1.15 },
          after: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Button II has a shinier shell than my brass rivet. It is not even close.”' }
          ],
          journal: 'Cataloged three beetles and laughed softly in the cool night air.'
        }
      ]
    },
    {
      id: 'as_70',
      biomeId: 'ash_steppe',
      threshold: 0.52,
      speaker: 'Terrace Two',
      title: 'Clear Trickle',
      beats: [
        { speaker: 'Field Note', portrait: 'note', text: 'After a single stubborn rainburst, water slips clear and bright along the curved stone channels instead of washing gray dust away.' },
        { speaker: 'Samira', portrait: 'neighbor', text: 'Even a freight driver pauses his engine at the bend just to listen to it run past the apricot shoots.' }
      ],
      choices: [
        {
          label: 'Carve the terrace hands’ initials into the cool corner stone',
          rewardText: 'Valley warmth & momentum boosted',
          buff: { solarMult: 1.18, bioMult: 1.15, trustMult: 1.18, scrubMult: 1.12 },
          after: [
            { speaker: 'Samira', portrait: 'neighbor', text: '“Water remembers who made room for it.”' }
          ],
          journal: 'Listened to the first sweet clear runoff reach the young saplings.'
        },
        {
          label: 'Send the hand-drawn contour map down the radio relay',
          rewardText: 'Valley warmth & momentum boosted',
          buff: { solarMult: 1.18, bioMult: 1.15, trustMult: 1.18, scrubMult: 1.12 },
          after: [
            { speaker: 'Radio', portrait: 'radio', text: 'A week later, three dryland towns pinged back with tiny notes of thanks for {name} and Lumen.' }
          ],
          journal: 'Shared the stone-contour map with neighboring steppe towns.'
        }
      ]
    },
    {
      id: 'as_95',
      biomeId: 'ash_steppe',
      threshold: 0.85,
      speaker: 'Apricot Terrace',
      title: 'Green in the Lens',
      beats: [
        { speaker: 'Lumen', portrait: 'happy', text: 'Mason bees hum through soft golden grass. Lumen rolls close to one open apricot blossom, pausing until the breeze stills.' },
        { speaker: 'Lumen', portrait: 'shy', text: '“…I wish Elena could see this morning.”' }
      ],
      choices: [
        {
          label: 'Press a fallen petal beside her faded note in the journal',
          rewardText: 'Valley warmth & momentum boosted',
          buff: { scrubMult: 1.2, bioMult: 1.18, trustMult: 1.18, bonusSeeds: 1 },
          after: [
            { speaker: 'Field Note', portrait: 'note', text: 'The page smells faintly of apricot sun and old cedar.' }
          ],
          journal: 'Pressed a steppe apricot petal beside Elena’s original note.'
        },
        {
          label: 'Tuck extra seeds into linen pouches for the city skyline ahead',
          rewardText: 'Valley warmth & momentum boosted',
          buff: { scrubMult: 1.2, bioMult: 1.18, trustMult: 1.18, bonusSeeds: 1 },
          after: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Even concrete leaves small seams for something patient.”' }
          ],
          journal: 'Packed apricot seeds into linen envelopes for Hollow Spire.'
        }
      ]
    },
    /* HOLLOW SPIRE */
    {
      id: 'hs_15',
      biomeId: 'hollow_spire',
      threshold: 0.06,
      speaker: 'Stairwell Door',
      title: 'The Open Data Log',
      beats: [
        { speaker: 'Organizer', portrait: 'neighbor', text: 'Overhead billboards flash bright glare across the plaza. At the stairwell, a tired rooftop organizer crosses her arms.' },
        { speaker: 'Organizer', portrait: 'neighbor', text: '“Half the city fights AI every week because it watches our doors and sells our sleep. Why let another one onto this roof?”' }
      ],
      choices: [
        {
          label: 'Show Lumen’s plain-text data log & opt-in sharing switch',
          rewardText: 'Valley warmth & momentum boosted',
          buff: { trustMult: 1.15, scrubMult: 1.12, bioMult: 1.12 },
          after: [
            { speaker: 'Organizer', portrait: 'neighbor', text: 'She scrolls through the short plain-text list—sunlight, shade temp, air grit, and one toggleable weather feed—then laughs once. “Okay. Never saw an AI built with actual boundaries before.”' }
          ],
          journal: 'Showed the plain-text environmental log and opt-in sharing switch; suspicion eased into quiet curiosity.'
        },
        {
          label: 'Keep the rig strictly to roof cooling and planters',
          rewardText: 'Valley warmth & momentum boosted',
          buff: { trustMult: 1.15, scrubMult: 1.12, bioMult: 1.12 },
          after: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Shade sails, sunlight, and mint boxes only. Nothing personal is ever logged or shared.”' }
          ],
          journal: 'Agreed to keep the rooftop sensors focused strictly on cooling, air, and shade.'
        }
      ]
    },
    {
      id: 'hs_40',
      biomeId: 'hollow_spire',
      threshold: 0.22,
      speaker: 'Stairwell Seven',
      title: 'The Shoebox',
      beats: [
        { speaker: 'Devon', portrait: 'neighbor', text: 'Late afternoon. A shy young neighbor named Devon hovers by the greenhouse door cradling a taped cardboard shoebox.' },
        { speaker: 'Devon', portrait: 'neighbor', text: 'Inside rests a lopsided little bot made of calculator solar cells and a salvaged fan. “I didn’t think I could show anyone. Everybody calls me weird for liking this stuff.”' },
        { speaker: 'Lumen', portrait: 'happy', text: 'Lumen rolls gently forward and gives the shoebox one careful, welcoming chime.' }
      ],
      choices: [
        {
          label: 'Make tea and ask Devon to explain every single wire',
          rewardText: 'Valley warmth & momentum boosted',
          buff: { solarMult: 1.15, scrubMult: 1.15, trustMult: 1.15 },
          after: [
            { speaker: 'Field Note', portrait: 'note', text: 'Devon’s whole face brightened like a cracked shutter opening. Something old and lonely inside {name} loosened slightly too.' }
          ],
          journal: 'Sat with Devon listening to every proud detail about the shoebox bot.'
        },
        {
          label: 'Clear one sunny plank on the bench for a Quiet Makers shelf',
          rewardText: 'Valley warmth & momentum boosted',
          buff: { solarMult: 1.15, scrubMult: 1.15, trustMult: 1.15 },
          after: [
            { speaker: 'Lumen', portrait: 'happy', text: 'Within weeks, three more mismatched little bots arrived—none of them hiding anymore.' }
          ],
          journal: 'Opened a Quiet Makers shelf by the arched window.'
        }
      ]
    },
    {
      id: 'hs_70',
      biomeId: 'hollow_spire',
      threshold: 0.52,
      speaker: 'Midtown Skybridge',
      title: 'Cool Shade',
      beats: [
        { speaker: 'Radio', portrait: 'radio', text: 'A midsummer heatwave leans hard on the towers—yet under your cream sails and moss beds, the air holds twelve degrees cooler.' },
        { speaker: 'Field Note', portrait: 'note', text: 'Neighbors carry folding chairs up just to trade sliced watermelon where the wind looms hum.' }
      ],
      choices: [
        {
          label: 'Unplug the glare billboard and drape jasmine across its frame',
          rewardText: 'Valley warmth & momentum boosted',
          buff: { solarMult: 1.18, bioMult: 1.15, trustMult: 1.18, scrubMult: 1.12 },
          after: [
            { speaker: 'Field Note', portrait: 'note', text: 'When a pair of swifts tucked a nest behind the dark metal edge, the block cheered softly so they wouldn’t scatter.' }
          ],
          journal: 'Swapped a buzzing ad billboard for jasmine vines and nesting swifts.'
        },
        {
          label: 'Wire a free solar bench & cold-water tap under the sails',
          rewardText: 'Valley warmth & momentum boosted',
          buff: { solarMult: 1.18, bioMult: 1.15, trustMult: 1.18, scrubMult: 1.12 },
          after: [
            { speaker: 'Lumen', portrait: 'happy', text: 'Night-shift nurses and tired teenagers traded recipes while golden fairy lights blinked overhead.' }
          ],
          journal: 'Turned the hot skybridge into a cool shaded commons.'
        }
      ]
    },
    {
      id: 'hs_95',
      biomeId: 'hollow_spire',
      threshold: 0.85,
      speaker: 'The Crown Garden',
      title: 'Cream Envelope',
      beats: [
        { speaker: 'Field Note', portrait: 'note', text: 'Tucked quietly inside the rooftop book box is a cream envelope addressed to “{name} & Lumen.”' },
        { speaker: 'Inventor', portrait: 'note', text: '“I saw photos of green towers from three towns away and nearly dropped my mug. Thank you for leaving the shutter open—for both of you. — Elena.”' },
        { speaker: 'Lumen', portrait: 'happy', text: 'Lumen rolls in one tiny unsteady circle on the moss, both golden eyes glowing warm bright crescents.' }
      ],
      choices: [
        {
          label: 'Mail back a photo of Lumen, Devon’s bot, and the smiling roof',
          rewardText: 'Valley warmth & momentum boosted',
          buff: { scrubMult: 1.25, bioMult: 1.2, trustMult: 1.25, bonusSeeds: 2 },
          after: [
            { speaker: 'Lumen', portrait: 'happy', text: '“She knows neither of us is alone anymore, {name}.”' }
          ],
          journal: 'Wrote back to Elena with sunlit photos from the crown garden.'
        },
        {
          label: 'Tuck the envelope right beside the very first faded note',
          rewardText: 'Valley warmth & momentum boosted',
          buff: { scrubMult: 1.25, bioMult: 1.2, trustMult: 1.25, bonusSeeds: 2 },
          after: [
            { speaker: 'Field Note', portrait: 'note', text: 'Two pieces of paper, one quiet greenhouse, and a whole green skyline stretching east.' }
          ],
          journal: 'Kept both of Elena’s letters together inside the workshop binder.'
        }
      ]
    }
  ];

  var AMBIENT_NOTES = [
    { id: 'sv_a1', biomeId: 'smog_valley', at: 0.03, speaker: 'Lumen', role: 'lumen', text: '“Rolled around the spiderweb carefully. Left its bridge intact.”' },
    { id: 'sv_a2', biomeId: 'smog_valley', at: 0.14, speaker: 'Radio', role: 'radio', text: 'Valley frequency: “Haze hanging low today. Someone spotted warm amber light from the old glasshouse.”' },
    { id: 'sv_a3', biomeId: 'smog_valley', at: 0.36, speaker: 'Field Note', role: 'you', text: 'Mycelium trays turned soft velvety white overnight. Clean dew beads along the rim.' },
    { id: 'sv_a4', biomeId: 'smog_valley', at: 0.68, speaker: 'Neighbor', role: 'neighbor', text: 'Two dented solar yard lamps sat by the gate with a sticky note: “for the bench rover.”' },
    { id: 'sv_a5', biomeId: 'smog_valley', at: 0.94, speaker: 'Radio', role: 'radio', text: '“First robin song picked up along the valley reed bed this morning.”' },

    { id: 'rh_a1', biomeId: 'rust_harbor', at: 0.03, speaker: 'Lumen', role: 'lumen', text: '“A gull stared at my solar panel like it might be mackerel. Staying politely inside the arch.”' },
    { id: 'rh_a2', biomeId: 'rust_harbor', at: 0.32, speaker: 'Radio', role: 'radio', text: 'Harbor channel: “Zero sheen past the buoy line east of Pier Four.”' },
    { id: 'rh_a3', biomeId: 'rust_harbor', at: 0.64, speaker: 'Neighbor', role: 'neighbor', text: 'Nadia dropped off a tiny stitched oilskin cover with painted yellow anchors.' },
    { id: 'rh_a4', biomeId: 'rust_harbor', at: 0.94, speaker: 'Field Note', role: 'you', text: 'Salt and cedar instead of diesel. A harbor seal popped up right past the kelp raft.' },

    { id: 'as_a1', biomeId: 'ash_steppe', at: 0.03, speaker: 'Lumen', role: 'lumen', text: '“So much open sky out this window. It feels calmer here.”' },
    { id: 'as_a2', biomeId: 'ash_steppe', at: 0.32, speaker: 'Field Note', role: 'you', text: 'Dew pooled cleanly on the shade cloth before dawn. First clover sprouts along terrace two.' },
    { id: 'as_a3', biomeId: 'ash_steppe', at: 0.66, speaker: 'Radio', role: 'radio', text: 'Steppe relay: “Clear night ahead—stars sharp past the cistern ridge.”' },
    { id: 'as_a4', biomeId: 'ash_steppe', at: 0.94, speaker: 'Neighbor', role: 'neighbor', text: 'Elder Samira brought warm flatbread and asked if Lumen wanted to check soil dew near the apricots.' },

    { id: 'hs_a1', biomeId: 'hollow_spire', at: 0.03, speaker: 'Lumen', role: 'lumen', text: '“Towers are loud out there, {name}. Let us keep this corner gentle.”' },
    { id: 'hs_a2', biomeId: 'hollow_spire', at: 0.34, speaker: 'Neighbor', role: 'neighbor', text: 'Someone painted one crisp sage leaf beside the Stairwell Seven door.' },
    { id: 'hs_a3', biomeId: 'hollow_spire', at: 0.66, speaker: 'Radio', role: 'radio', text: 'Rooftop commons: “Quiet Makers circle meets Thursday by the hanging ferns.”' },
    { id: 'hs_a4', biomeId: 'hollow_spire', at: 0.94, speaker: 'Field Note', role: 'you', text: 'Six neighboring roofs are sprouting their own wooden planter boxes now.' }
  ];

  function getMilestonesForBiome(biomeId) {
    return MILESTONES.filter(function (m) { return m.biomeId === biomeId; });
  }

  function getMilestoneById(id) {
    return MILESTONES.find(function (m) { return m.id === id; }) || null;
  }

  // 4 Warm Handwritten Follow-Up Letters from Elena (arrive organically, read on the cream letter sheet)
  var ELENA_LETTERS = [
    {
      id: 'elena_coast_cabin',
      title: 'Postcard from the Coast',
      postmark: 'Coast Cabin · Postmarked Tuesday',
      letter: 'Dear {name},\n\nDon’t laugh—the valley bus driver is my aunt’s cousin, and he mentioned someone finally propped open the shutter on the old hilltop glasshouse. I’m safe out by the coast, catching up on sleep and drinking way too much peppermint tea.\n\nIf you’ve already opened my drip-valve notebook, I apologize in advance for the bent copper fittings in the drawer. Thank you for looking after the little one.\n\n— Elena',
      lumenReply: '“She drew a tiny smiling rover in the corner of the envelope! I’m glad she’s finally getting some sleep.”',
      journal: 'Letter from Elena (Coast Cabin): She’s safe by the sea, heard the glasshouse shutter is open again, and thanked {name} for looking after Lumen.',
      reward: { trust: 6, credits: 10 },
      checkUnlock: function (st, progress) {
        return (st.lumenTier || 0) >= 1 || progress >= 0.06;
      }
    },
    {
      id: 'elena_printer_paper',
      title: 'The Printer & The Paper',
      postmark: 'Harbor Post · Second Letter',
      letter: 'Dear {name},\n\nMrs. Chen’s niece sent me a photo of a freshly printed garden bracket from the hill—did you really get my stubborn old 3D printer running?! Mailing you that key might be the smartest thing I did all year.\n\nGood news here too: a few university botany labs and independent makers backed my tiny solar model publicly, and my old company quietly dropped their legal threat. Turns out it’s hard to bully open plant science once real neighbors are using it.\n\n— Elena',
      lumenReply: '“The legal threat is gone! I played my startup chime three times just to celebrate. She sounds much lighter already.”',
      journal: 'Letter from Elena: Open researchers and neighbors backed her tiny solar model so her old company dropped the legal threat—and she’s amazed you fixed her 3D printer.',
      reward: { trust: 10, credits: 16 },
      checkUnlock: function (st) {
        return Boolean(st.printerUnlocked || (st.lumenTier || 0) >= 2);
      }
    },
    {
      id: 'elena_sunflowers_culvert',
      title: 'Sunflowers on the Culvert',
      postmark: 'Valley Relay · Cream Envelope',
      letter: 'Dear {name},\n\nSomeone slipped a printed photo into my mail pouch this morning: bright yellow sunflowers along the old north mill culvert, and clear blue sky over Smog Valley for the first time in years.\n\nWhen everyone piled on online, I honestly wondered if trying to build gentle, open tools was naive. Seeing what you, Lumen, and the street actually grew together proved it wasn’t. I’m proud of both of you.\n\n— Elena',
      lumenReply: '“I pinned her note right above the seed jars. The valley really does look different from the window now.”',
      journal: 'Letter from Elena: Seeing clear sky and sunflowers over Mill Basin proved that gentle, community-owned tools really do work.',
      reward: { trust: 14, credits: 22 },
      checkUnlock: function (st, progress) {
        return progress >= 0.99 || (st.stats && (st.stats.journeys || 0) >= 1);
      }
    },
    {
      id: 'elena_spare_boots',
      title: 'Spare Boots & Peppermint Tea',
      postmark: 'Express Post · Tied with Green Twine',
      letter: 'Dear {name},\n\nThe online noise finally moved on to something else, and I’m packing my spare boots—and two huge tins of peppermint tea—to come visit Smog Valley soon.\n\nDon’t even think about packing up your tools, though. That glasshouse is both of ours now. Save me a stool at the bench so Lumen can show off every single upgrade you built from my crooked drawings.\n\nSee you before long,\n— Elena',
      lumenReply: '“Both of yours! I’m going to sweep behind the flowerpots right now and shine up the chipped blue mug.”',
      journal: 'Letter from Elena: The storm has passed and she’s planning a visit with fresh peppermint tea—calling the glasshouse both of yours now.',
      reward: { trust: 20, credits: 30 },
      checkUnlock: function (st) {
        return (st.lumenTier || 0) >= 3 || (st.biomeIndex || 0) >= 1 || (st.season || 1) >= 2;
      }
    }
  ];

  function getAvailableChats(biomeId, state) {
    var st = state || {};
    var tier = st.lumenTier || 0;
    return LUMEN_CHATS.filter(function (c) {
      if (c.biome !== 'any' && c.biome !== biomeId) return false;
      if (c.reqTier && tier < c.reqTier) return false;
      return true;
    });
  }

  function getNextChat(biomeId, seenChats, state) {
    var list = getAvailableChats(biomeId, state);
    var seen = seenChats || {};
    var unread = list.filter(function (c) { return !seen[c.id]; });
    unread.sort(function (a, b) { return (b.priority ? 1 : 0) - (a.priority ? 1 : 0); });
    return {
      chat: unread.length > 0 ? unread[0] : list[Math.floor(Math.random() * list.length)],
      hasUnread: unread.length > 0,
      unreadCount: unread.length
    };
  }

  function getNextUnreadLetter(state, progress) {
    if (!state || !state.introComplete) return null;
    var read = state.readLetters || {};
    for (var i = 0; i < ELENA_LETTERS.length; i++) {
      var lt = ELENA_LETTERS[i];
      if (read[lt.id]) continue;
      if (lt.checkUnlock && lt.checkUnlock(state, progress || 0)) return lt;
    }
    return null;
  }

  function getMoodLine(progress, seed, profile) {
    var bucket = LUMEN_MOODS[LUMEN_MOODS.length - 1];
    for (var i = 0; i < LUMEN_MOODS.length; i++) {
      if (progress <= LUMEN_MOODS[i].max) {
        bucket = LUMEN_MOODS[i];
        break;
      }
    }
    var idx = Math.abs(Math.floor(seed || 0)) % bucket.lines.length;
    return Sunseed.formatText(bucket.lines[idx], profile);
  }

  Sunseed.INTRO_ENTRIES = INTRO_ENTRIES;
  Sunseed.INTRO_SCRIPT = INTRO_SCRIPT;
  Sunseed.INTRO_EXPLORE_FLAVOR = INTRO_EXPLORE_FLAVOR;
  Sunseed.BIOME_POSTCARDS = BIOME_POSTCARDS;
  Sunseed.LUMEN_CHATS = LUMEN_CHATS;
  Sunseed.ELENA_LETTERS = ELENA_LETTERS;
  Sunseed.MILESTONES = MILESTONES;
  Sunseed.AMBIENT_NOTES = AMBIENT_NOTES;
  Sunseed.getMilestonesForBiome = getMilestonesForBiome;
  Sunseed.getMilestoneById = getMilestoneById;
  Sunseed.getAvailableChats = getAvailableChats;
  Sunseed.getNextChat = getNextChat;
  Sunseed.getNextUnreadLetter = getNextUnreadLetter;
  Sunseed.getMoodLine = getMoodLine;
})();
