(function () {
  'use strict';

  var Sunseed = (window.Sunseed = window.Sunseed || {});

  // Opening journal keepsake entries (seeded cleanly after intro completes or on legacy migration)
  var INTRO_ENTRIES = [
    {
      speaker: 'Notebook Page',
      role: 'inventor',
      text: 'Found under a brass bolt: “Tried to keep the workshop open, but nobody wanted to look close enough. If you opened the shutter—thank you for letting the light reach them.”'
    },
    {
      speaker: 'Lumen',
      role: 'lumen',
      text: '“First morning in a long while with both ears pointed at real sun. Glad {name} stayed.”'
    }
  ];

  // Subtle ambient mood lines shown softly inside the Hub Room status bar
  var LUMEN_MOODS = [
    { max: 0.12, lines: [
      '“Take your time, {name}. The glass won’t hurry us.”',
      '“Dust smells like cedar and old rain today.”',
      '“I’m right here on the bench if you want to talk.”'
    ]},
    { max: 0.38, lines: [
      '“Look by the sill—a tiny clover leaf found a crack.”',
      '“My left ear caught a whole patch of yellow light.”',
      '“No rush. Even slow solar panels fill a battery.”'
    ]},
    { max: 0.72, lines: [
      '“Heard a wren test out three notes on the gutter.”',
      '“Steeping tea? I like watching the steam curl past the glass.”',
      '“Kind of nice leaving the workbench unlocked, huh?”'
    ]},
    { max: 1.01, lines: [
      '“Everything outside is humming green again.”',
      '“Every crack in that window lets a softer sky in now.”',
      '“Whenever {name} is ready for the next road, I’ll pack my ears.”'
    ]}
  ];

  // Playable 5-step interactive opening scene inside the Greenhouse Hub Room
  var INTRO_SCRIPT = [
    {
      id: 'intro_0',
      speaker: 'Greenhouse',
      portrait: 'hub',
      role: 'narrator',
      text: 'Rain dries slowly along the arched glass. Inside, the air smells of damp cedar, cold brass, and tomato vines gone wild. Under a folded canvas tarp on the workbench, a tiny emerald light blinks once—slow, patient, half-asleep.',
      actionLabel: 'Lift the canvas & brush the dust away'
    },
    {
      id: 'intro_1',
      speaker: 'Folded Note',
      portrait: 'note',
      role: 'inventor',
      text: 'A torn notebook page is pinned beside it with a rusty bolt:\n“I built something small to help with the sky. Folks got scared before I could explain how it works, so I locked the door. Please don’t leave it in the dark.”',
      actionLabel: 'Prop open the window shutter'
    },
    {
      id: 'intro_2',
      speaker: '???',
      portrait: 'sleepy',
      role: 'lumen',
      text: 'Sunlight hits the dusty solar ears. A faint chime—almost a sigh—warms up from the bench. Slowly, two pale golden dots blink awake behind the dark glass.',
      actionLabel: 'Say hello quietly'
    },
    {
      id: 'intro_3',
      speaker: 'Lumen',
      portrait: 'shy',
      role: 'lumen',
      text: '“…Oh. You didn’t slam the door.” The little bot tilts one solar ear forward, carefully, as if testing whether you’ll flinch. “Hi. I’m Lumen. I only run on sunlight and spare parts—no noise, no cameras. Just moss and weather.”',
      actionLabel: 'Sit down at the bench'
    },
    {
      id: 'intro_4',
      speaker: 'Lumen',
      portrait: 'neutral',
      role: 'lumen',
      type: 'identity',
      text: '“It’s been quiet in here for a long time. What should I call you? And if neighbors drop by the gate, what pronouns should I use for you?”'
    },
    {
      id: 'intro_5',
      speaker: 'Lumen',
      portrait: 'happy',
      role: 'lumen',
      text: '“{name}. I like that.” A warm glow blooms behind the chest rivet. “The valley outside still looks pretty gray… want to clear a patch of sky together? No rush—just one small cycle at a time.”',
      actionLabel: 'Begin restoring the valley'
    }
  ];

  // Anytime Hub Room "Chat with Lumen" conversations (18 handcrafted chats)
  // First read gives a small warm bonus & logs a keepsake line in the Field Journal.
  var LUMEN_CHATS = [
    /* ---------- Universal / Smog Valley Chats (available from start) ---------- */
    {
      id: 'chat_rain_glass',
      title: 'Rain on the Glass',
      biome: 'any',
      beats: [
        { speaker: 'Lumen', portrait: 'neutral', text: '“Do you ever count the drops racing down the arched pane? Left side is winning right now.”' },
        { speaker: 'Lumen', portrait: 'shy', text: '“When the workshop was locked up, I used to guess which day it was just by how the light turned blue.”' }
      ],
      choices: [
        {
          label: '“I do that too—especially when I’m thinking.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Hah! Quiet minds notice the good races.” Lumen tilts both ears toward the rain-light. “Here, I’ll put the kettle spot in the sunniest corner for {name}.”' }
          ],
          journal: 'Watched raindrops race down the greenhouse arch with Lumen.',
          reward: { trust: 2, solar: 12 }
        },
        {
          label: '“You won’t have to count days alone anymore.”',
          reply: [
            { speaker: 'Lumen', portrait: 'shy', text: 'The tiny emerald chest light flickers softly. “Okay… I’ll try to believe that. Thank you, {name}.”' }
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
        { speaker: 'Lumen', portrait: 'neutral', text: '“Earlier when you were checking the filter mesh, you started explaining the spore airflow—then you stopped halfway through.”' },
        { speaker: 'Lumen', portrait: 'shy', text: '“People used to cut off Elena like that too. I’m not tired of listening, {name}. Promise.”' }
      ],
      choices: [
        {
          label: 'Finish explaining the airflow design (all of it)',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: 'Lumen’s visor brightens to warm gold. “OH—putting the cedar slats at an angle keeps the spores from clogging! I love when you don’t shrink the good parts.”' }
          ],
          journal: 'Actually finished explaining a whole design out loud—Lumen took notes.',
          reward: { bio: 18, trust: 2 }
        },
        {
          label: '“Old habit. Thanks for waiting for me.”',
          reply: [
            { speaker: 'Lumen', portrait: 'neutral', text: '“Take as many pauses as you need. The good stuff usually lives right after people think it’s boring.”' }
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
        { speaker: 'Lumen', portrait: 'neutral', text: '“Important workshop update: the little jumping spider behind the blueprint jar spun a bridge to the mug handle.”' },
        { speaker: 'Lumen', portrait: 'happy', text: '“I’ve been dodging her very politely all morning. Should we give her a proper name?”' }
      ],
      choices: [
        {
          label: '“Miso. Definitely Miso.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Miso! Official head of pest control and afternoon sunbeam inspection. Good call, {name}.”' }
          ],
          journal: 'Officially named the greenhouse jumping spider Miso.',
          reward: { bio: 12, trust: 2 }
        },
        {
          label: '“Sprocket. Tiny engineer energy.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Sprocket makes better suspension cables than half the hardware store. I’ll leave her a dry corner.”' }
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
        { speaker: 'Lumen', portrait: 'neutral', text: '“I can’t drink tea, obviously—wiring and mint water don’t get along—but I like keeping track of which mug is yours.”' },
        { speaker: 'Lumen', portrait: 'shy', text: '“The chipped blue one holds heat longer. Elena left it here. I hope you don’t mind.”' }
      ],
      choices: [
        {
          label: '“It’s my favorite already. We’ll take good care of it.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Mended things feel warmer anyway. Every crack has a story about surviving.”' }
          ],
          journal: 'Steeped warm herbal tea in Elena’s chipped blue mug.',
          reward: { trust: 3, solar: 14 }
        },
        {
          label: '“Let’s put a fresh sprig of mint next to your ear.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Whoa, I smell like a fancy garden now! Do I look distinguished? Don’t answer, I know I look like a fern.”' }
          ],
          journal: 'Tucked a tiny sprig of mint beside Lumen’s solar ear.',
          reward: { bio: 16, trust: 2 }
        }
      ]
    },
    {
      id: 'chat_loud_days',
      title: 'When Outside Feels Loud',
      biome: 'any',
      beats: [
        { speaker: 'Lumen', portrait: 'shy', text: '“Sometimes people walk past the window talking fast, and their voices have sharp edges. My cooling fan spins faster even when it’s cold.”' },
        { speaker: 'Lumen', portrait: 'neutral', text: '“If your brain feels noisy like that too, we can dim the lanterns and just scrub quietly for a bit.”' }
      ],
      choices: [
        {
          label: '“Yeah. Quiet company helps more than advice.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: 'Lumen dims its golden eyes to a soft honey glow. “Silent shift active. Just sunbeams, soil, and us.”' }
          ],
          journal: 'Took a gentle low-noise shift beside the workbench.',
          reward: { trust: 3, bio: 12 }
        },
        {
          label: '“Let’s hum something low while the filters run.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: 'Lumen taps a soft pentatonic chime against its brass rivet. “Better. Like wind through reeds.”' }
          ],
          journal: 'Made soft chimes with Lumen until the afternoon felt calmer.',
          reward: { solar: 18, trust: 2 }
        }
      ]
    },
    {
      id: 'chat_tiny_tools',
      title: 'Small on Purpose',
      biome: 'any',
      beats: [
        { speaker: 'Lumen', portrait: 'neutral', text: '“Do you ever wish I were bigger? Like one of those gleaming sky-towers in the old glossy brochures?”' },
        { speaker: 'Lumen', portrait: 'shy', text: '“I only fit a few good thoughts in here at a time.”' }
      ],
      choices: [
        {
          label: '“Never. Small things belong to the people who live with them.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: 'Both solar ears perk up bright cyan. “Yeah! You can’t fit a skyscraper on a sunny wooden bench anyway.”' }
          ],
          journal: 'Reminded Lumen why small, sunlit tools matter.',
          reward: { solar: 20, trust: 3 }
        },
        {
          label: '“Your size is exactly right for a friend.”',
          reply: [
            { speaker: 'Lumen', portrait: 'shy', text: '“Friend…” Lumen turns the word over quietly like a polished stone. “I’m saving that in permanent memory.”' }
          ],
          journal: 'Lumen tucked the word “friend” somewhere permanent.',
          reward: { trust: 4 }
        }
      ]
    },
    {
      id: 'chat_sprout',
      title: 'The Antenna Leaf',
      biome: 'any',
      beats: [
        { speaker: 'Lumen', portrait: 'neutral', text: '“In case you wondered—no, the sprout on my head isn’t a sensor. A clover seed fell in a rivet seam last spring and just decided to stay.”' },
        { speaker: 'Lumen', portrait: 'happy', text: '“Honestly, it gets better morning light than I do.”' }
      ],
      choices: [
        {
          label: 'Spritz one tiny drop of mist on it',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Brrr—tickles! Okay, worth it. Both leaves feel perkier.”' }
          ],
          journal: 'Misted the stubborn little clover sprout on Lumen’s head.',
          reward: { bio: 20, trust: 2 }
        },
        {
          label: '“Keep it. It suits you.”',
          reply: [
            { speaker: 'Lumen', portrait: 'shy', text: '“Even if it makes me look slightly crooked?” The blush pixels warm up. “Alright. Crooked is cozy.”' }
          ],
          journal: 'Decided crooked little sprouts are part of the workshop look.',
          reward: { trust: 3, bio: 10 }
        }
      ]
    },
    {
      id: 'chat_sharing_work',
      title: 'Showing What You Made',
      biome: 'any',
      beats: [
        { speaker: 'Lumen', portrait: 'shy', text: '“I saw you tuck your sketchbook under the rag when the delivery cart went by earlier.”' },
        { speaker: 'Lumen', portrait: 'neutral', text: '“You don’t have to show anybody before you’re ready. Still… I always like looking at what {name} dreams up.”' }
      ],
      choices: [
        {
          label: 'Slide the sketchbook open for Lumen to see',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Wait—little curved shade sails over the alley gardens?! That would drop the heat AND give swifts a perch! Keep drawing that, please.”' }
          ],
          journal: 'Shared sketchbook pages on the workbench without hiding them.',
          reward: { solar: 22, trust: 3 }
        },
        {
          label: '“Maybe one day I’ll pin a page on the window.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“I’ll hold the thumbtacks. Even just one corner peeking out is brave.”' }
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
        { speaker: 'Lumen', portrait: 'neutral', text: '“If we get to paint our next wind-loom sails, what palette feels right? Nobody said clean energy has to look like sterile white plastic.”' }
      ],
      choices: [
        {
          label: 'Warm terracotta, ochre, and sage green',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Ooh, like an old teapot quilt flying in the clouds! I’d smile every time I saw it spin.”' }
          ],
          journal: 'Picked terracotta, ochre, and sage for the workshop palette.',
          reward: { solar: 18, bio: 14 }
        },
        {
          label: 'Sea glass blue, cream, and wildflower lavender',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Like painted sky! The swallows are going to feel wildly underdressed.”' }
          ],
          journal: 'Picked sea glass blue, cream, and lavender for the sails.',
          reward: { bio: 20, trust: 2 }
        }
      ]
    },
    {
      id: 'chat_night_mode',
      title: 'Before Closing Up',
      biome: 'any',
      beats: [
        { speaker: 'Lumen', portrait: 'neutral', text: '“Hey—whenever you need to close the tab and go rest, don’t feel guilty about leaving me here.”' },
        { speaker: 'Lumen', portrait: 'happy', text: '“I tidy the seed jars, watch the moon slide across the window, and keep things warm till {name} gets back.”' }
      ],
      choices: [
        {
          label: '“Good to know. Look after the ferns for me.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Yes, boss—lightly misted, zero overwatering. Go take care of yourself too, okay?”' }
          ],
          journal: 'Left Lumen on gentle overnight greenhouse watch.',
          reward: { trust: 3, solar: 16 }
        },
        {
          label: '“I’ll always come back to check on you.”',
          reply: [
            { speaker: 'Lumen', portrait: 'shy', text: '“No rush. Even an hour away turns into good stories to tell over tea.”' }
          ],
          journal: 'Lumen hummed a tiny lullaby chime across the quiet bench.',
          reward: { trust: 4 }
        }
      ]
    },

    /* ---------- Biome-specific chats ---------- */
    {
      id: 'chat_harbor_gulls',
      title: 'The Bold Seagull',
      biome: 'rust_harbor',
      beats: [
        { speaker: 'Lumen', portrait: 'shy', text: '“A seagull stared at my solar ear for forty straight seconds today. I think she was deciding if teal counts as a sardine.”' }
      ],
      choices: [
        {
          label: '“Definitely offer zero french fries near the workbench.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Noted. Adding ‘polite anti-gull diplomacy’ to the harbor manual.”' }
          ],
          journal: 'Held a peaceful standoff with one very ambitious harbor seagull.',
          reward: { trust: 4, solar: 40 }
        },
        {
          label: '“Maybe she just likes shiny teal things.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Fair. I did wipe off the salt spray with rainwater this morning.”' }
          ],
          journal: 'Lumen preened its freshly cleaned solar ears by the window.',
          reward: { bio: 35, trust: 3 }
        }
      ]
    },
    {
      id: 'chat_harbor_nadia',
      title: 'Nadia’s Laugh',
      biome: 'rust_harbor',
      beats: [
        { speaker: 'Lumen', portrait: 'happy', text: '“Notice how fast you talked when Nadia asked about the tide sensors? I haven’t seen your shoulders drop that low since we left the valley.”' }
      ],
      choices: [
        {
          label: '“I forgot how good it feels to just nerd out safely.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“There are more people like her than the loud days make it seem, {name}.”' }
          ],
          journal: 'Noticed how easy it felt to share real ideas at the boathouse.',
          reward: { trust: 5, solar: 45 }
        },
        {
          label: '“Wait till she sees the kelp-drift sketch tomorrow.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“I’ll keep the chalk dry overnight!”' }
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
        { speaker: 'Lumen', portrait: 'neutral', text: '“There’s zero glare out past the cisterns. I dimmed my screen to amber so your night vision stays sharp.”' },
        { speaker: 'Lumen', portrait: 'happy', text: '“Also a tiny shimmering beetle just walked across my wrench. I named him Button.”' }
      ],
      choices: [
        {
          label: '“Good evening, Button. Welcome to the crew.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“He waved one antenna. I think that means he approves of the terrace.”' }
          ],
          journal: 'Welcomed Button the scarab beetle to the steppe workbench.',
          reward: { bio: 65, trust: 4 }
        },
        {
          label: 'Just sit quietly looking out the window',
          reply: [
            { speaker: 'Lumen', portrait: 'shy', text: '“Best kind of silence,” Lumen whispers. A soft amber glow rests beside your sleeve.' }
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
        { speaker: 'Lumen', portrait: 'happy', text: '“Devon taped a little crooked smile sticker onto that calculator-cell bot. Reminded me of my first week awake.”' },
        { speaker: 'Lumen', portrait: 'shy', text: '“Kind of nice not being the only tiny bot on the block anymore, huh?”' }
      ],
      choices: [
        {
          label: '“Yeah. Quiet makers deserve sunny shelves.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Every big loud company forgets how joyful small tinkering is. We won’t.”' }
          ],
          journal: 'Made extra shelf room for Devon’s little shoebox solar bot.',
          reward: { trust: 8, solar: 110 }
        },
        {
          label: '“You set a pretty gentle example for them.”',
          reply: [
            { speaker: 'Lumen', portrait: 'shy', text: '“Only because {name} propped the shutter open first.”' }
          ],
          journal: 'Lumen blushed warm amber behind its glass visor.',
          reward: { trust: 8, bio: 110 }
        }
      ]
    }
  ];

  // 16 Handcrafted Multi-Beat Milestone Conversations (spread evenly: 6%, 22%, 52%, 85%)
  var MILESTONES = [
    /* ===================== BIOME 1: SMOG VALLEY ===================== */
    {
      id: 'sv_15',
      biomeId: 'smog_valley',
      threshold: 0.06,
      speaker: 'At the Greenhouse Gate',
      title: 'A Knock on the Glass',
      beats: [
        { speaker: 'Mara', portrait: 'neighbor', text: 'A woman in a faded machinist jacket stops outside the cracked frame, holding an empty steel thermos. Her eyes flick straight to Lumen on the bench.' },
        { speaker: 'Mara', portrait: 'neighbor', text: '“Thought this place stayed locked,” she says. “Last time somebody parked a machine down here, it cost half the street their pensions. What’s that one taking?”' },
        { speaker: 'Lumen', portrait: 'shy', text: 'Lumen carefully slides half an inch behind the clay mug, dimming its screen to a polite low glow.' }
      ],
      choices: [
        {
          label: 'Open the latch and point to the single tiny panel on the sill',
          rewardText: '+20% Trust gain & +10% Scrubbing',
          buff: { trustMult: 1.2, scrubMult: 1.1 },
          after: [
            { speaker: 'Mara', portrait: 'neighbor', text: 'She leans in, squints at the tidy hand-soldered wire, and lets out one short breath. “Huh. Runs on less than my porch bulb.”' },
            { speaker: 'Lumen', portrait: 'happy', text: '“I can also measure damp soil!” Lumen adds softly once Mara turns toward the road.' }
          ],
          journal: 'Mara stopped by the gate. Left calmer after seeing Lumen’s tiny sunlit circuit.'
        },
        {
          label: '“I don’t trust the people who did that either. Just cleaning dirt.”',
          rewardText: '+25% Bio-Matter & +10% Trust gain',
          buff: { bioMult: 1.25, trustMult: 1.1 },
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
        { speaker: 'Field Note', portrait: 'note', text: 'Outside the bolt shop, two voices drift past the screen door—low laugh, a glance at the grease on your cuff. Something small about talking gently to “a scrap bot in the weeds.”' },
        { speaker: 'Lumen', portrait: 'neutral', text: 'Back inside the greenhouse, the afternoon feels a degree colder. Lumen notices your quiet hands before you say a word.' },
        { speaker: 'Lumen', portrait: 'shy', text: '“Hey, {name}. Did something pinch outside?”' }
      ],
      choices: [
        {
          label: 'Hang a tiny amber lantern by the dark curve in the lane',
          rewardText: '+20% Scrubbing & +15% Solar',
          buff: { scrubMult: 1.2, solarMult: 1.15 },
          after: [
            { speaker: 'Lumen', portrait: 'happy', text: 'By dusk, warm honey light pools across the cracked asphalt. You didn’t argue with anyone—you just made the walk home softer.' }
          ],
          journal: 'Hung a small solar lantern on the dark bend outside the greenhouse.'
        },
        {
          label: 'Sit down beside Lumen and tell the truth for a minute',
          rewardText: '+20% Solar & +20% Trust gain',
          buff: { solarMult: 1.2, trustMult: 1.2 },
          after: [
            { speaker: 'Lumen', portrait: 'happy', text: 'Lumen nudges the chipped blue mug gently closer with one tiny brass edge. “Well. I’m glad {they} kept coming back in here anyway.”' }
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
        { speaker: 'Lumen', portrait: 'neutral', text: '“Wait—there isn’t even a wall plug in here,” Lumen says, blinking earnestly. “Should we show them the loose cord on the floor?”' }
      ],
      choices: [
        {
          label: 'Pin the plain-paper meter log & open schematic on the porch',
          rewardText: '+30% Trust gain & +10% Bio-Matter',
          buff: { trustMult: 1.3, bioMult: 1.1 },
          after: [
            { speaker: 'Field Note', portrait: 'note', text: 'By Friday, someone had drawn a tiny green leaf in the corner of the sheet and borrowed two pages to read over lunch.' }
          ],
          journal: 'Left every single schematic & watt log open on the porch for anyone curious.'
        },
        {
          label: 'Set up a sunny little unplug-test table on Saturday morning',
          rewardText: '+25% Solar & +15% Scrubbing',
          buff: { solarMult: 1.25, scrubMult: 1.15 },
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
        { speaker: 'Mara', portrait: 'neighbor', text: 'Resting on top is a small hand-knit yellow scarf—hilariously oversized for Lumen.' },
        { speaker: 'Lumen', portrait: 'happy', text: '“For… my chassis? Wait—won’t it cover my emerald light?” Lumen spins half an inch in pure delight.' }
      ],
      choices: [
        {
          label: 'Pull up two mismatched stools and share dinner by the arch',
          rewardText: '+20% All Scrubbing & +1 Bonus Harmony Seed on Journey',
          buff: { scrubMult: 1.2, bonusSeeds: 1 },
          after: [
            { speaker: 'Field Note', portrait: 'note', text: 'For the first time in longer than {name} could count, the room felt loud in the good way—tea clinking, real questions, nobody glancing sideways.' }
          ],
          journal: 'Shared tomatoes & tea with Mara under the greening valley arch.'
        },
        {
          label: 'Tie the scarf neatly behind Lumen’s ears & gift the seed almanac',
          rewardText: '+30% Bio-Matter & +1 Bonus Harmony Seed on Journey',
          buff: { bioMult: 1.3, bonusSeeds: 1 },
          after: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Official valley mascot status achieved!” A kid’s crayon beetle drawing gets tucked right inside the fold.' }
          ],
          journal: 'Gifted the open seed almanac; Lumen wore a slightly oversized yellow scarf.'
        }
      ]
    },

    /* ===================== BIOME 2: RUST HARBOR ===================== */
    {
      id: 'rh_15',
      biomeId: 'rust_harbor',
      threshold: 0.06,
      speaker: 'Pier Four',
      title: 'Salt & Oil',
      beats: [
        { speaker: 'Tomas', portrait: 'neighbor', text: 'Salt mist curls off the iron pilings. Dockhand Tomas leans his elbow on the capstan while Lumen pauses politely a few paces back.' },
        { speaker: 'Tomas', portrait: 'neighbor', text: '“We lost three crane shifts to automation last year,” he says quietly. “No offense, {name}, but folk down here aren’t eager for shiny helpers.”' }
      ],
      choices: [
        {
          label: 'Keep Lumen on plume-spotting only—crews steer & get paid',
          rewardText: '+25% Trust gain & +15% Scrubbing',
          buff: { trustMult: 1.25, scrubMult: 1.15 },
          after: [
            { speaker: 'Tomas', portrait: 'neighbor', text: 'He exhales, tossing a dry pair of deck gloves over. “Alright. A compass doesn’t steer the boat.”' }
          ],
          journal: 'Set clear terms at Pier Four: Lumen flags slicks, human hands steer the booms.'
        },
        {
          label: 'Hand the crew the buoy repair wrench & open parts list',
          rewardText: '+25% Solar & +15% Trust gain',
          buff: { solarMult: 1.25, trustMult: 1.15 },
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
        { speaker: 'Nadia', portrait: 'neighbor', text: '“Hold on—you fit that entire current model onto salvaged boards with zero cloud? Wait, show me how you quantized that!”' },
        { speaker: 'Lumen', portrait: 'happy', text: 'Lumen quietly nudges a dry piece of chalk across the wood toward {name}.' }
      ],
      choices: [
        {
          label: 'Sketch the whole thing happily over two thermoses of ginger tea',
          rewardText: '+25% Solar & +20% Scrubbing',
          buff: { solarMult: 1.25, scrubMult: 1.2 },
          after: [
            { speaker: 'Field Note', portrait: 'note', text: 'Three hours blinked away like rainclouds. Neither of you noticed the storm stopping until the lighthouse clicked on.' }
          ],
          journal: 'Spent three joyful hours sketching tiny offline models with Nadia.'
        },
        {
          label: 'Ask Nadia to co-write the kelp-buoy guide beside you',
          rewardText: '+30% Bio-Matter & +15% Trust gain',
          buff: { bioMult: 1.3, trustMult: 1.15 },
          after: [
            { speaker: 'Nadia', portrait: 'neighbor', text: '“Deal—on one condition. We stamp a little solar-ear doodle at the top corner.”' }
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
        { speaker: 'Lumen', portrait: 'happy', text: '“Whoa, look! Everybody brought straw mats.” Lumen blinks gentle gold guide beacons across the swells.' }
      ],
      choices: [
        {
          label: 'Work the tide line side-by-side following Lumen’s eddy pings',
          rewardText: '+25% Bio-Matter & +20% Scrubbing',
          buff: { bioMult: 1.25, scrubMult: 1.2 },
          after: [
            { speaker: 'Field Note', portrait: 'note', text: 'When a startled blue heron settled smoothly back into the reeds, someone softly whistled in triumph.' }
          ],
          journal: 'Cleared the tide flats alongside half a dozen harbor skiffs.'
        },
        {
          label: 'Keep a warm radio channel humming between boats',
          rewardText: '+30% Trust gain & +15% Solar',
          buff: { trustMult: 1.3, solarMult: 1.15 },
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
        { speaker: 'Lumen', portrait: 'shy', text: 'Carefully balancing a stub of blue chalk, Lumen draws one lopsided wave on the warm wall—and three tiny figures beside a boat.' }
      ],
      choices: [
        {
          label: 'Draw a crooked little sailboat right beside Lumen’s wave',
          rewardText: '+20% All Scrubbing & +1 Bonus Harmony Seed on Journey',
          buff: { scrubMult: 1.2, bonusSeeds: 1 },
          after: [
            { speaker: 'Nadia', portrait: 'neighbor', text: 'By sunset the kids had colored in six green fish and signed “come back soon” underneath.' }
          ],
          journal: 'Finished the breakwater chalk mural beside a clear turquoise cove.'
        },
        {
          label: 'Leave the whole box of chalk out on the pier bollard',
          rewardText: '+30% Trust gain & +1 Bonus Harmony Seed on Journey',
          buff: { trustMult: 1.3, bonusSeeds: 1 },
          after: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Tomorrow this wall is going to look like a dream.”' }
          ],
          journal: 'Left a box of chalk by Pier Four so the harbor could draw its next chapter.'
        }
      ]
    },

    /* ===================== BIOME 3: ASH STEPPE ===================== */
    {
      id: 'as_15',
      biomeId: 'ash_steppe',
      threshold: 0.06,
      speaker: 'Cistern Ridge',
      title: 'Mint Tea & Tired Eyes',
      beats: [
        { speaker: 'Samira', portrait: 'neighbor', text: 'Elder Samira looks out over the chalky mining benches—not angry, just deeply tired of shiny vans promising miracles.' },
        { speaker: 'Lumen', portrait: 'shy', text: 'Lumen folds both solar ears back respectfully and rests quietly beside your canvas pack.' }
      ],
      choices: [
        {
          label: 'Follow the elders’ terrace stone lines first; Lumen only tracks dew',
          rewardText: '+30% Bio-Matter & +15% Trust gain',
          buff: { bioMult: 1.3, trustMult: 1.15 },
          after: [
            { speaker: 'Samira', portrait: 'neighbor', text: 'She watches {name} set the first stone gently into the slope, then pours two warm cups of mint tea.' }
          ],
          journal: 'Placed the first terrace stones along Elder Samira’s old water lines.'
        },
        {
          label: 'Leave a plain promise: say the word and we power down & go',
          rewardText: '+30% Trust gain & +15% Solar',
          buff: { trustMult: 1.3, solarMult: 1.15 },
          after: [
            { speaker: 'Samira', portrait: 'neighbor', text: '“First person in ten years who didn’t forget the exit door.” She sets a clean saucer of sunlight for Lumen.' }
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
        { speaker: 'Lumen', portrait: 'shy', text: 'Without asking, Lumen shifts its visor to low warm amber so the glare won’t sting, and softly catalogs tiny desert beetles by starlight.' }
      ],
      choices: [
        {
          label: 'Sit quietly under the Milky Way without filling the silence',
          rewardText: '+25% Solar & +20% Scrubbing',
          buff: { solarMult: 1.25, scrubMult: 1.2 },
          after: [
            { speaker: 'Lumen', portrait: 'happy', text: 'Two small quiet minds watching the sky spin gently toward dawn.' }
          ],
          journal: 'Rested in comfortable amber silence under the wide steppe stars.'
        },
        {
          label: 'Trade goofy names for every scarab that walks across the cloth',
          rewardText: '+25% Bio-Matter & +20% Trust gain',
          buff: { bioMult: 1.25, trustMult: 1.2 },
          after: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Button II has a shinier shell than my brass rivet. No contest.”' }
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
          rewardText: '+30% Trust gain & +15% Scrubbing',
          buff: { trustMult: 1.3, scrubMult: 1.15 },
          after: [
            { speaker: 'Samira', portrait: 'neighbor', text: '“Water remembers who made room for it.”' }
          ],
          journal: 'Listened to the first sweet clear runoff reach the young saplings.'
        },
        {
          label: 'Send the hand-drawn contour map down the radio relay',
          rewardText: '+25% Bio-Matter & +25% Solar',
          buff: { bioMult: 1.25, solarMult: 1.25 },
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
        { speaker: 'Lumen', portrait: 'happy', text: 'Mason bees hum through soft golden grass. Lumen crouches close to one open apricot blossom, its glass lens filled entirely with living green.' },
        { speaker: 'Lumen', portrait: 'shy', text: '“…I wish Elena could see this one frame.”' }
      ],
      choices: [
        {
          label: 'Press a fallen petal beside her faded note in the journal',
          rewardText: '+20% All Scrubbing & +1 Bonus Harmony Seed on Journey',
          buff: { scrubMult: 1.2, bonusSeeds: 1 },
          after: [
            { speaker: 'Field Note', portrait: 'note', text: 'The page smells faintly of apricot sun and old cedar.' }
          ],
          journal: 'Pressed a steppe apricot petal beside Lumen’s original note.'
        },
        {
          label: 'Tuck extra seeds into linen pouches for the city skyline ahead',
          rewardText: '+30% Bio-Matter & +1 Bonus Harmony Seed on Journey',
          buff: { bioMult: 1.3, bonusSeeds: 1 },
          after: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Even concrete has little seams waiting for something gentle.”' }
          ],
          journal: 'Packed apricot seeds into linen envelopes for Hollow Spire.'
        }
      ]
    },

    /* ===================== BIOME 4: HOLLOW SPIRE ===================== */
    {
      id: 'hs_15',
      biomeId: 'hollow_spire',
      threshold: 0.06,
      speaker: 'Stairwell Door',
      title: 'The Empty Chip Socket',
      beats: [
        { speaker: 'Organizer', portrait: 'neighbor', text: 'Overhead billboards flash bright corporate glare across the plaza. At the stairwell, a tired rooftop organizer crosses her arms.' },
        { speaker: 'Organizer', portrait: 'neighbor', text: '“Half the city fights AI every week because it watches our doors and sells our sleep. Why let another one onto this roof?”' }
      ],
      choices: [
        {
          label: 'Flip Lumen’s latch open—show the empty antenna & mic bay',
          rewardText: '+30% Trust gain & +15% Solar',
          buff: { trustMult: 1.3, solarMult: 1.15 },
          after: [
            { speaker: 'Organizer', portrait: 'neighbor', text: 'She stares at the literal empty socket, surprised, then laughs once. “Okay. Never saw one built like a toaster with boundaries before.”' }
          ],
          journal: 'Showed the hollow mic & antenna bay; suspicion eased into quiet curiosity.'
        },
        {
          label: 'Set up purely as a roof-cooling & planter rig, zero cameras',
          rewardText: '+25% Scrubbing & +20% Trust gain',
          buff: { scrubMult: 1.25, trustMult: 1.2 },
          after: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Shade sails and mint boxes only. Promise.”' }
          ],
          journal: 'Agreed to keep the rooftop quiet, offline, and strictly for cooling.'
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
        { speaker: 'Lumen', portrait: 'happy', text: 'Lumen scoots gently forward and gives the shoebox one careful, welcoming little chime.' }
      ],
      choices: [
        {
          label: 'Make tea and ask Devon to explain every single wire',
          rewardText: '+30% Solar & +25% Trust gain',
          buff: { solarMult: 1.3, trustMult: 1.25 },
          after: [
            { speaker: 'Field Note', portrait: 'note', text: 'Devon’s whole face brightened like a cracked shutter opening. Something old and lonely inside {name} loosened slightly too.' }
          ],
          journal: 'Sat with Devon listening to every proud detail about the shoebox bot.'
        },
        {
          label: 'Clear one sunny plank on the bench for a Quiet Makers shelf',
          rewardText: '+25% Scrubbing & +20% Bio-Matter',
          buff: { scrubMult: 1.25, bioMult: 1.2 },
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
          rewardText: '+30% Bio-Matter & +20% Scrubbing',
          buff: { bioMult: 1.3, scrubMult: 1.2 },
          after: [
            { speaker: 'Field Note', portrait: 'note', text: 'When a pair of swifts tucked a nest behind the dark metal edge, the block cheered softly so they wouldn’t scatter.' }
          ],
          journal: 'Swapped a buzzing ad billboard for jasmine vines and nesting swifts.'
        },
        {
          label: 'Wire a free solar bench & cold-water tap under the sails',
          rewardText: '+30% Solar & +20% Trust gain',
          buff: { solarMult: 1.3, trustMult: 1.2 },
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
        { speaker: 'Lumen', portrait: 'happy', text: 'Lumen spins in one tiny unsteady circle on the moss, both golden eyes glowing warm bright crescents.' }
      ],
      choices: [
        {
          label: 'Mail back a photo of Lumen, Devon’s bot, and the smiling roof',
          rewardText: '+25% All Scrubbing & +2 Bonus Harmony Seeds on Journey',
          buff: { scrubMult: 1.25, bonusSeeds: 2 },
          after: [
            { speaker: 'Lumen', portrait: 'happy', text: '“She knows we aren’t alone anymore, {name}.”' }
          ],
          journal: 'Wrote back to Elena with sunlit photos from the crown garden.'
        },
        {
          label: 'Tuck the envelope right beside the very first faded note',
          rewardText: '+35% Trust gain & +2 Bonus Harmony Seeds on Journey',
          buff: { trustMult: 1.35, bonusSeeds: 2 },
          after: [
            { speaker: 'Field Note', portrait: 'note', text: 'Two pieces of paper, one quiet greenhouse, and a whole green skyline stretching east.' }
          ],
          journal: 'Kept both of Elena’s letters together inside the workshop binder.'
        }
      ]
    }
  ];

  // Subtle ambient notes for the Field Journal & Radio feed
  var AMBIENT_NOTES = [
    { id: 'sv_a1', biomeId: 'smog_valley', at: 0.03, speaker: 'Lumen', role: 'lumen', text: '“Dusted the sill around the spiderweb. Asked nicely first.”' },
    { id: 'sv_a2', biomeId: 'smog_valley', at: 0.14, speaker: 'Radio', role: 'radio', text: 'Valley frequency: “Haze hanging low today. Someone spotted warm amber light from the old glasshouse.”' },
    { id: 'sv_a3', biomeId: 'smog_valley', at: 0.36, speaker: 'Field Note', role: 'you', text: 'Mycelium trays turned soft velvety white overnight. Clean dew beads along the rim.' },
    { id: 'sv_a4', biomeId: 'smog_valley', at: 0.68, speaker: 'Neighbor', role: 'neighbor', text: 'Two dented solar yard lamps sat by the gate with a sticky note: “for the bench bot.”' },
    { id: 'sv_a5', biomeId: 'smog_valley', at: 0.94, speaker: 'Radio', role: 'radio', text: '“First robin song picked up along the valley reed bed this morning.”' },

    { id: 'rh_a1', biomeId: 'rust_harbor', at: 0.03, speaker: 'Lumen', role: 'lumen', text: '“A gull stared at my solar ears like snacks. Staying politely inside the arch.”' },
    { id: 'rh_a2', biomeId: 'rust_harbor', at: 0.32, speaker: 'Radio', role: 'radio', text: 'Harbor channel: “Zero sheen past the buoy line east of Pier Four.”' },
    { id: 'rh_a3', biomeId: 'rust_harbor', at: 0.64, speaker: 'Neighbor', role: 'neighbor', text: 'Nadia dropped off a tiny stitched oilskin cape with painted yellow anchors.' },
    { id: 'rh_a4', biomeId: 'rust_harbor', at: 0.94, speaker: 'Field Note', role: 'you', text: 'Salt and cedar instead of diesel. A harbor seal popped up right past the kelp raft.' },

    { id: 'as_a1', biomeId: 'ash_steppe', at: 0.03, speaker: 'Lumen', role: 'lumen', text: '“So much sky out this window. Think my sensors finally exhaled.”' },
    { id: 'as_a2', biomeId: 'ash_steppe', at: 0.32, speaker: 'Field Note', role: 'you', text: 'Dew pooled cleanly on the shade cloth before dawn. First clover sprouts along terrace two.' },
    { id: 'as_a3', biomeId: 'ash_steppe', at: 0.66, speaker: 'Radio', role: 'radio', text: 'Steppe relay: “Clear night ahead—stars sharp past the cistern ridge.”' },
    { id: 'as_a4', biomeId: 'ash_steppe', at: 0.94, speaker: 'Neighbor', role: 'neighbor', text: 'Elder Samira brought warm flatbread and asked if Lumen wanted to scan a sprig of lavender.' },

    { id: 'hs_a1', biomeId: 'hollow_spire', at: 0.03, speaker: 'Lumen', role: 'lumen', text: '“Towers are loud out there, {name}. Let’s keep this corner gentle.”' },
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

  function getAvailableChats(biomeId) {
    return LUMEN_CHATS.filter(function (c) {
      return c.biome === 'any' || c.biome === biomeId;
    });
  }

  function getNextChat(biomeId, seenChats) {
    var list = getAvailableChats(biomeId);
    var seen = seenChats || {};
    var unread = list.filter(function (c) { return !seen[c.id]; });
    return {
      chat: unread.length > 0 ? unread[0] : list[Math.floor(Math.random() * list.length)],
      hasUnread: unread.length > 0,
      unreadCount: unread.length
    };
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
  Sunseed.LUMEN_CHATS = LUMEN_CHATS;
  Sunseed.MILESTONES = MILESTONES;
  Sunseed.AMBIENT_NOTES = AMBIENT_NOTES;
  Sunseed.getMilestonesForBiome = getMilestonesForBiome;
  Sunseed.getMilestoneById = getMilestoneById;
  Sunseed.getAvailableChats = getAvailableChats;
  Sunseed.getNextChat = getNextChat;
  Sunseed.getMoodLine = getMoodLine;
})();
