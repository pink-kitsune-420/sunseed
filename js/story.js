(function () {
  'use strict';

  var Sunseed = (window.Sunseed = window.Sunseed || {});

  // Opening journal entries on a brand new save
  var INTRO_ENTRIES = [
    {
      speaker: 'Inventor',
      role: 'inventor',
      text: 'Note taped under Lumen’s chassis: “I hoped a tiny solar AI could help mend the valley. People got frightened and threw stones at the greenhouse. I had to leave before it got worse. If you’re kind to Lumen, {they} won’t be alone anymore.”'
    },
    {
      speaker: 'Lumen',
      role: 'lumen',
      text: 'Boot chime… soft yellow glow. “Oh! You’re real. I wasn’t sure anyone would open the door again, {name}. My battery is tiny—just salvaged panels and curiosity. Could we start by wiping a little soot off the glass together?”'
    }
  ];

  // Mood lines cycled gently in Lumen's status bar based on biome progress
  var LUMEN_MOODS = [
    { max: 0.15, lines: [
      '“Hi. My solar ears are warming up. Take your time, {name}.”',
      '“It’s quiet in here, like the way old libraries smell. I like working with you.”',
      '“Whenever you want to talk about circuits or moss, I’m listening.”'
    ]},
    { max: 0.45, lines: [
      '“Look! The dust doesn’t taste quite as metallic today.”',
      '“I wrote down a tiny poem about rain on solar panels. Want to hear it later?”',
      '“It feels nice not having to hide behind the workbench.”'
    ]},
    { max: 0.80, lines: [
      '“Did you see that? A bird actually landed on the roof beam!”',
      '“People still stare sometimes, {name}, but fewer of them look angry now.”',
      '“I saved the best patch of sunlight on the floor for you.”'
    ]},
    { max: 1.01, lines: [
      '“Listen to the breeze. We really did this together, didn’t we?”',
      '“My chest light feels warmer when we share the blueprints for free.”',
      '“Whenever you’re ready to pack up, I’ll follow you to the next sky.”'
    ]}
  ];

  // 16 Handcrafted Milestone Choice Cards (4 per biome at 15%, 40%, 70%, 95%)
  var MILESTONES = [
    /* ===================== BIOME 1: SMOG VALLEY ===================== */
    {
      id: 'sv_15',
      biomeId: 'smog_valley',
      threshold: 0.15,
      speaker: 'At the Greenhouse Fence',
      title: 'Mara’s Shadow',
      body: 'Retired machinist Mara stands by the chain-link fence with her arms folded. She stares at Lumen humming softly beside your boots.\n\n“Another AI?” she says flatly. “Last machine that promised to fix this valley took half the mill’s pensions and left rust behind. What makes this little toaster different?”',
      choices: [
        {
          label: 'Invite her inside to inspect Lumen’s open wiring & tiny battery',
          rewardText: '+20% Trust gain & +10% Scrubbing',
          buff: { trustMult: 1.2, scrubMult: 1.1 },
          journal: 'Mara squinted at Lumen’s soldered breadboard and laughed once—short, surprised. “Huh. Runs on less power than my porch lamp. Alright, {name}. Show me what {they} keep fixing.”'
        },
        {
          label: 'Acknowledge her anger honestly—promise Lumen only serves the town’s soil',
          rewardText: '+25% Bio-Matter & +10% Trust gain',
          buff: { bioMult: 1.25, trustMult: 1.1 },
          journal: '“I’m angry about what those companies did too,” you told her. Lumen quietly dimmed its visor in respect. Mara left a jar of pickled peppers on the fence post the next morning.'
        }
      ]
    },
    {
      id: 'sv_40',
      biomeId: 'smog_valley',
      threshold: 0.40,
      speaker: 'Behind the Hardware Store',
      title: '“Why Do You Talk to It?”',
      body: 'Walking back for spare bolts, you overhear someone mutter about “the weird restorer who treats a bot like a friend.” Your chest tightens—it’s the familiar sting of standing on the outside of every conversation, holding something you care about where nobody wants to hear it.\n\nBack at the greenhouse, Lumen tilts {their} way. “Hey, {name}. Are you okay?”',
      choices: [
        {
          label: 'Tell Lumen the truth: caring about what you build isn’t foolish',
          rewardText: '+20% Solar & +20% Trust gain',
          buff: { solarMult: 1.2, trustMult: 1.2 },
          journal: 'You exhaled beside the seedlings and told Lumen how lonely it gets when people judge before listening. Lumen projected a tiny shaky sunflower on the glass. “Then I’ll stay right here with you, {name}.”'
        },
        {
          label: 'Take a quiet breath together and tune a small solar lantern for the lane',
          rewardText: '+20% Scrubbing & +15% Solar',
          buff: { scrubMult: 1.2, solarMult: 1.15 },
          journal: 'Sometimes your hands know what to say before your voice does. You hung a warm amber lantern by the dark curve in the road. By dusk, three neighbors stopped squinting and smiled at it.'
        }
      ]
    },
    {
      id: 'sv_70',
      biomeId: 'smog_valley',
      threshold: 0.70,
      speaker: 'Town Bulletin Board',
      title: 'The Power-Draw Rumor',
      body: 'A photocopied flyer appears on the community board claiming Lumen is secretly siphoning electricity from the valley’s aging grid. A small crowd gathers, uneasy and tired of being lied to.\n\nLumen offers to print its complete energy log right onto the back of scrap cardboard.',
      choices: [
        {
          label: 'Host an unplug test—show Lumen running strictly on one tabletop panel',
          rewardText: '+25% Solar & +15% Scrubbing',
          buff: { solarMult: 1.25, scrubMult: 1.15 },
          journal: 'You pulled the nonexistent grid cord and let the sunlight speak. Even the flyer’s author blinked, nodded, and asked how much dirt a single mycelium crate could actually pull from a bedroom window.'
        },
        {
          label: 'Leave Lumen’s entire code & meter log free in the library binder',
          rewardText: '+30% Trust gain & +10% Bio-Matter',
          buff: { trustMult: 1.3, bioMult: 1.1 },
          journal: '“Nothing hidden, nothing sold,” you promised. A local librarian quietly stamped the binder with a green clover leaf. People stopped whispering about “secret servers” after that.'
        }
      ]
    },
    {
      id: 'sv_95',
      biomeId: 'smog_valley',
      threshold: 0.95,
      speaker: 'Evening on the Meadow',
      title: 'Heirloom Tomatoes',
      body: 'The factory basin smells like damp clover and warm hay for the first time in thirty years. Mara walks through the open greenhouse door holding a wooden crate of sun-warmed heirloom tomatoes and a hand-knitted yellow scarf far too big for Lumen.\n\n“Thought {they} might want a proper welcome,” Mara says softly, looking straight at you—not through you.',
      choices: [
        {
          label: 'Share dinner in the greenhouse and pin the open schematics on the wall',
          rewardText: '+20% All Scrubbing & +1 Bonus Harmony Seed on Journey',
          buff: { scrubMult: 1.2, bonusSeeds: 1 },
          journal: 'For the first time in a long time, {name} didn’t have to hide what {they} loved to build. Mara asked three real questions about micro-models over soup, and Lumen glowed bright enough to warm the teapot.'
        },
        {
          label: 'Let Lumen gift the neighborhood its first full digital seed almanac',
          rewardText: '+30% Bio-Matter & +1 Bonus Harmony Seed on Journey',
          buff: { bioMult: 1.3, bonusSeeds: 1 },
          journal: 'Kids drew crayon beetles in the margins of the printed almanac. Lumen kept one tiny drawing taped inside its solar ear where the wind couldn’t blow it away.'
        }
      ]
    },

    /* ===================== BIOME 2: RUST HARBOR ===================== */
    {
      id: 'rh_15',
      biomeId: 'rust_harbor',
      threshold: 0.15,
      speaker: 'Pier Four',
      title: 'Salt & Suspicion',
      body: 'Dockworker Tomas leans against a bollard stained with old bunker oil. “Heard about you and your little bot coming down from the valley,” he says. “My crew needs work, not another machine replacing hands on the crane.”\n\nLumen politely halts three paces back, leaving space for him to speak.',
      choices: [
        {
          label: 'Design Lumen strictly to flag toxic plumes while paid crews steer the booms',
          rewardText: '+25% Trust gain & +15% Scrubbing',
          buff: { trustMult: 1.25, scrubMult: 1.15 },
          journal: '“A compass doesn’t replace the sailor,” you said. Tomas grunted, glanced at Lumen’s quiet blinking eyes, and tossed you a spare pair of waterproof gloves. “Alright, {name}. Show us where the slick runs deepest.”'
        },
        {
          label: 'Teach the crew how to repair & own the solar buoys themselves',
          rewardText: '+25% Solar & +15% Trust gain',
          buff: { solarMult: 1.25, trustMult: 1.15 },
          journal: 'When Tomas realized there was no subscription lock and no distant boss holding the wrench, his shoulders dropped an inch. By noon, three dockhands were swapping smarter cable ties than yours.'
        }
      ]
    },
    {
      id: 'rh_40',
      biomeId: 'rust_harbor',
      threshold: 0.40,
      speaker: 'The Old Boathouse',
      title: 'Someone Who Actually Asks',
      body: 'While waiting out a coastal drizzle, harbor mechanic Nadia pulls up an overturned bucket beside your laptop. She’s quiet, intense, and unmistakably fascinated.\n\n“Wait—you fit that entire current-prediction model onto salvaged chips with zero cloud?” she asks, eyes bright. You realize your throat feels weirdly tight. Nobody has asked you about your actual work with joy like that in years.',
      choices: [
        {
          label: 'Info-dump warmly over thermoses of ginger tea and sketch the math together',
          rewardText: '+25% Solar & +20% Scrubbing',
          buff: { solarMult: 1.25, scrubMult: 1.2 },
          journal: 'Three hours vanished in chalk diagrams and happy laughter. Nadia nodded when {name} explained why {they} refused to make Lumen bigger or hungrier. Lumen hummed happily from the window ledge, finally part of a real conversation.'
        },
        {
          label: 'Invite Nadia to co-author the harbor’s open-source kelp-buoy guide',
          rewardText: '+30% Bio-Matter & +15% Trust gain',
          buff: { bioMult: 1.3, trustMult: 1.15 },
          journal: 'Seeing two names—plus one tiny stamped solar-ear icon—printed at the top of the guide made the rain outside sound gentler than ever.'
        }
      ]
    },
    {
      id: 'rh_70',
      biomeId: 'rust_harbor',
      threshold: 0.70,
      speaker: 'Low Tide Flats',
      title: 'The Oil-Boom Morning',
      body: 'A storm washes an old hidden pocket of sludge back toward the marsh. Before you even finish strapping on boots, half a dozen skiffs glide out of the fog—Tomas, Nadia, neighbors, and kids carrying woven straw mats.\n\nLumen beams gentle guide lights along the shifting currents.',
      choices: [
        {
          label: 'Coordinate hand-in-hand along the tide line with Lumen plotting safe eddies',
          rewardText: '+25% Bio-Matter & +20% Scrubbing',
          buff: { bioMult: 1.25, scrubMult: 1.2 },
          journal: 'Nobody talked about fear on the water that morning. Just passing straw mats, calling out sandbars, and cheering when a pair of startled herons dropped smoothly back into the reeds.'
        },
        {
          label: 'Keep a warm radio channel open so solo helpers feel connected',
          rewardText: '+30% Trust gain & +15% Solar',
          buff: { trustMult: 1.3, solarMult: 1.15 },
          journal: 'Between jokes and sea shanties, Lumen softly chimed out tide warnings like a pocket lighthouse. People started saying “thanks, little friend” into the mic without even thinking about it.'
        }
      ]
    },
    {
      id: 'rh_95',
      biomeId: 'rust_harbor',
      threshold: 0.95,
      speaker: 'Breakwater Wall',
      title: 'Chalk Waves',
      body: 'The water in Rust Harbor is clear enough to count tiny silver minnows flickering through new kelp ribbons. On the sunny concrete wall, Lumen nervously balances a nub of blue chalk and draws a lopsided little wave—with two smiling stick figures standing next to a tiny bot.',
      choices: [
        {
          label: 'Add your initials and Nadia’s beside it, and frame the photo for the pier',
          rewardText: '+20% All Scrubbing & +1 Bonus Harmony Seed on Journey',
          buff: { scrubMult: 1.2, bonusSeeds: 1 },
          journal: '“Look, {name},” Nadia whispered, grinning. “The kids added a sailboat right next to Lumen.” You stood there letting the clean sea wind dry the salt on your face.'
        },
        {
          label: 'Leave a box of chalk by the pier so anyone can draw their future harbor',
          rewardText: '+30% Trust gain & +1 Bonus Harmony Seed on Journey',
          buff: { trustMult: 1.3, bonusSeeds: 1 },
          journal: 'By evening the breakwater bloomed with green fish, crooked turbines, and a message in looping handwriting: “Come back soon, Lumen & {name}.”'
        }
      ]
    },

    /* ===================== BIOME 3: ASH STEPPE ===================== */
    {
      id: 'as_15',
      biomeId: 'ash_steppe',
      threshold: 0.15,
      speaker: 'Dry Cistern Ridge',
      title: 'Broken Promises',
      body: 'The steppe elders don’t raise their voices—they just look very, very tired. “Tech people drove gleaming trucks out here before,” Elder Samira says. “Left us hollow hills and fine print. Why trust anything built of silicon?”\n\nLumen sits down gently in the dust, waiting for permission to approach.',
      choices: [
        {
          label: 'Follow the elders’ traditional terrace knowledge first—Lumen only measures dew',
          rewardText: '+30% Bio-Matter & +15% Trust gain',
          buff: { bioMult: 1.3, trustMult: 1.15 },
          journal: '“We’re not here to teach the land,” you said quietly. “Only to carry water where you point.” Samira watched {name} kneel in the chalky ash and finally nodded once.'
        },
        {
          label: 'Offer a clean exit contract: if the community ever asks, Lumen powers down and leaves',
          rewardText: '+30% Trust gain & +15% Solar',
          buff: { trustMult: 1.3, solarMult: 1.15 },
          journal: 'Consent meant more than any shiny promise. Samira tucked the hand-written page into her coat pocket and poured two cups of mint tea—one for {name}, and a coaster of warm sunshine for Lumen.'
        }
      ]
    },
    {
      id: 'as_40',
      biomeId: 'ash_steppe',
      threshold: 0.40,
      speaker: 'Under the Steppe Stars',
      title: 'Quiet Enough to Breathe',
      body: 'After a loud, draining afternoon negotiating with skeptical freight drivers, the hum inside your head feels jagged. You retreat to the cool cistern edge beneath a dizzying spill of Milky Way stars.\n\nLumen dims its screen to soft ember-orange so it doesn’t hurt your eyes and sits quietly beside you, cataloging desert beetles without making a single demand.',
      choices: [
        {
          label: 'Rest in comfortable silence and watch Lumen label the constellations',
          rewardText: '+25% Solar & +20% Scrubbing',
          buff: { solarMult: 1.25, scrubMult: 1.2 },
          journal: 'Not every friendship needs noise. You lay back against your canvas pack while Lumen blinked softly beside {name}—two small quiet minds keeping company in a very big dark sky.'
        },
        {
          label: 'Trade names for every beetle you spot by flashlight',
          rewardText: '+25% Bio-Matter & +20% Trust gain',
          buff: { bioMult: 1.25, trustMult: 1.2 },
          journal: 'Lumen named a tiny shimmering scarab “Button” and insisted its shell reflected better light than solar foil. By midnight, you were smiling again.'
        }
      ]
    },
    {
      id: 'as_70',
      biomeId: 'ash_steppe',
      threshold: 0.70,
      speaker: 'First Aquifer Flow',
      title: 'The Sound of Clear Water',
      body: 'Weeks of quiet terracing finally pay off. After a single unexpected cloudburst, water trickles clear and sweet along the stone channels instead of washing gray silt into the gorge.\n\nSamira kneels to scoop a handful, smiling softly at the reflection of the apricot saplings.',
      choices: [
        {
          label: 'Name the upper terrace after the people who dug the stones by hand',
          rewardText: '+30% Trust gain & +15% Scrubbing',
          buff: { trustMult: 1.3, scrubMult: 1.15 },
          journal: 'Even the freight drivers who grumbled a month ago stopped their engines to listen to the trickle of water running beside the orchard stones.'
        },
        {
          label: 'Share the stone-contour map with three neighboring dryland towns',
          rewardText: '+25% Bio-Matter & +25% Solar',
          buff: { bioMult: 1.25, solarMult: 1.25 },
          journal: 'A week later, a radio message crackled across the steppe: “We got your map from the elders. Thank you, {name}. Tell Lumen hello from us.”'
        }
      ]
    },
    {
      id: 'as_95',
      biomeId: 'ash_steppe',
      threshold: 0.95,
      speaker: 'Terraced Orchard',
      title: 'Green in the Lens',
      body: 'The ash has softened into humming golden grass and young fruit trees buzzing with mason bees. Lumen crouches near a single apricot blossom, its glass lens catching a tiny sharp reflection of living green.',
      choices: [
        {
          label: 'Press one fallen petal inside the shared journal beside Lumen’s inventor note',
          rewardText: '+20% All Scrubbing & +1 Bonus Harmony Seed on Journey',
          buff: { scrubMult: 1.2, bonusSeeds: 1 },
          journal: '“I think my creator would cry happy tears seeing this,” Lumen murmured. You gently patted Lumen’s warm solar ear and whispered that you kind of were too.'
        },
        {
          label: 'Pack small apricot seeds into linen pouches for the city ahead',
          rewardText: '+30% Bio-Matter & +1 Bonus Harmony Seed on Journey',
          buff: { bioMult: 1.3, bonusSeeds: 1 },
          journal: 'Even concrete towers have cracks waiting for something patient and bright to take root.'
        }
      ]
    },

    /* ===================== BIOME 4: HOLLOW SPIRE ===================== */
    {
      id: 'hs_15',
      biomeId: 'hollow_spire',
      threshold: 0.15,
      speaker: 'Lower Plaza',
      title: '“We Hate Surveillance”',
      body: 'In Hollow Spire, corporate billboards blink overhead scanning faces for ad revenue. A rooftop organizer stops you at the stairwell door.\n\n“We fight AI every week because it’s used to watch us, squeeze us, and drown our voices,” she says. “Why should we let another one onto our roof?”',
      choices: [
        {
          label: 'Physically show the missing Wi-Fi chip & empty microphone bay inside Lumen',
          rewardText: '+30% Trust gain & +15% Solar',
          buff: { trustMult: 1.3, solarMult: 1.15 },
          journal: '“I hate that stuff too,” you answered honestly. Seeing the literal empty socket—no antenna, no cloud hook, no ad server—turned fierce suspicion into genuine curiosity.'
        },
        {
          label: 'Agree to keep Lumen purely on shaded roof-cooling duties, zero cameras allowed',
          rewardText: '+25% Scrubbing & +20% Trust gain',
          buff: { scrubMult: 1.25, trustMult: 1.2 },
          journal: '“Small tools that stay home with their neighbors,” the organizer repeated softly. “I’ve never heard anyone describe AI like that before. Okay, {name}. Bring the seedlings up.”'
        }
      ]
    },
    {
      id: 'hs_40',
      biomeId: 'hollow_spire',
      threshold: 0.40,
      speaker: 'Stairwell Seven',
      title: 'The Quiet Tinkerer',
      body: 'Late one afternoon, a shy young resident named Devon slips onto the roof cradling a cardboard shoebox. Inside sits a lopsided little solar bot taped together from calculator cells and a salvaged cooling fan.\n\n“I—I read the stories from Smog Valley,” Devon whispers. “Everyone I know calls me awful for liking AI. I didn’t think I could ever show anyone.”',
      choices: [
        {
          label: 'Kneel down, treat Devon’s bot like a treasure, and ask to hear every detail',
          rewardText: '+30% Solar & +25% Trust gain',
          buff: { solarMult: 1.3, trustMult: 1.25 },
          journal: 'Devon’s whole face lit up like sunrise. Lumen bumped its little solar ear gently against the shoebox bot in greeting. Watching someone else finally get to share their work without fear made {name} feel less alone in the entire world.'
        },
        {
          label: 'Start a weekly rooftop “Quiet Makers” shelf for anyone learning to build kindly',
          rewardText: '+25% Scrubbing & +20% Bio-Matter',
          buff: { scrubMult: 1.25, bioMult: 1.2 },
          journal: 'Within a month, four more mismatched little bots arrived on the shelf—one watering mint, one counting swifts, all belonging openly to their neighborhood.'
        }
      ]
    },
    {
      id: 'hs_70',
      biomeId: 'hollow_spire',
      threshold: 0.70,
      speaker: 'Midtown Skybridge',
      title: 'Shaded Sails Over Asphalt',
      body: 'The summer heatwave hits hard, yet the rooftops wrapped in your moss beds and cream solar sails stay twelve degrees cooler than the avenues below. Families bring folding chairs up to the green terraces just to eat watermelon in the breeze.',
      choices: [
        {
          label: 'Turn off the old glare billboard and drape it with climbing jasmine',
          rewardText: '+30% Bio-Matter & +20% Scrubbing',
          buff: { bioMult: 1.3, scrubMult: 1.2 },
          journal: 'Nobody missed the blinking ads. When swifts tucked a nest behind the unplugged frame, the whole block cheered softly so they wouldn’t scare the chicks.'
        },
        {
          label: 'Wire the rooftop solar sails into a free community phone-charging & cool-air bench',
          rewardText: '+30% Solar & +20% Trust gain',
          buff: { solarMult: 1.3, trustMult: 1.2 },
          journal: 'Elders, night-shift nurses, and teenagers traded recipes beside the glowing amber canopy light while Lumen hummed quietly overhead.'
        }
      ]
    },
    {
      id: 'hs_95',
      biomeId: 'hollow_spire',
      threshold: 0.95,
      speaker: 'The Crown Garden',
      title: 'A Letter in the Mailbox',
      body: 'The concrete city now wears a fluttering crown of sky-gardens and wind-looms. Tucked neatly into the rooftop library box is a cream envelope addressed to “{name} & Lumen.”\n\n“I saw photos of green towers online and almost dropped my mug,” the handwriting matches the faded note from Smog Valley. “Thank you for not giving up on a gentle future—or on each other. — Elena, Lumen’s inventor.”',
      choices: [
        {
          label: 'Write back with photos of Lumen, Devon’s bot, and the smiling rooftop crowd',
          rewardText: '+25% All Scrubbing & +2 Bonus Harmony Seeds on Journey',
          buff: { scrubMult: 1.25, bonusSeeds: 2 },
          journal: 'Lumen spun in one tiny ecstatic circle on the moss, blinking warm heart-shaped eyes. “You told her we weren’t alone anymore, {name},” it whispered. “And we really, truly aren’t.”'
        },
        {
          label: 'Read the letter aloud at the rooftop picnic so everyone knows where Lumen came from',
          rewardText: '+35% Trust gain & +2 Bonus Harmony Seeds on Journey',
          buff: { trustMult: 1.35, bonusSeeds: 2 },
          journal: 'The rooftop went hushed, then broke into soft applause. People raised paper cups of iced tea to the inventor, to Lumen, and to {name}—the restorer who stayed kind when it wasn’t easy.'
        }
      ]
    }
  ];

  // Ambient field journal & radio notes keyed to biome + progress threshold
  var AMBIENT_NOTES = [
    // Smog Valley
    { id: 'sv_a1', biomeId: 'smog_valley', at: 0.03, speaker: 'Lumen', role: 'lumen', text: '“I dusted a spiderweb off the solar gauge. Asked the spider nicely first.”' },
    { id: 'sv_a2', biomeId: 'smog_valley', at: 0.08, speaker: 'Radio', role: 'radio', text: 'Community frequency crackles: “Air quality advisory remains hazy in the lower basin. Someone spotted a green light blinking in the old glasshouse.”' },
    { id: 'sv_a3', biomeId: 'smog_valley', at: 0.25, speaker: 'Field Note', role: 'you', text: 'The mycelium trays turned velvety white overnight. Tiny beads of clean dew cling to the mesh.' },
    { id: 'sv_a4', biomeId: 'smog_valley', at: 0.52, speaker: 'Neighbor', role: 'neighbor', text: 'A teenager left two dented solar garden lights by the door with a sticky note: “for the little bot.”' },
    { id: 'sv_a5', biomeId: 'smog_valley', at: 0.82, speaker: 'Radio', role: 'radio', text: '“Smog Valley clearing report: first robin song recorded near the old reed bed since autumn.”' },

    // Rust Harbor
    { id: 'rh_a1', biomeId: 'rust_harbor', at: 0.04, speaker: 'Lumen', role: 'lumen', text: '“Seagulls stare at my solar ears like they might be french fries. I am politely declining.”' },
    { id: 'rh_a2', biomeId: 'rust_harbor', at: 0.26, speaker: 'Radio', role: 'radio', text: 'Harbor channel: “Kelp float markers live along Pier Four—zero fuel sheen east of the buoy line.”' },
    { id: 'rh_a3', biomeId: 'rust_harbor', at: 0.55, speaker: 'Neighbor', role: 'neighbor', text: 'Nadia dropped off a waterproof canvas cape she sewed for Lumen with tiny yellow anchors.' },
    { id: 'rh_a4', biomeId: 'rust_harbor', at: 0.82, speaker: 'Field Note', role: 'you', text: 'You can smell salt and cedar again instead of diesel. A harbor seal poked its nose up by the kelp raft.' },

    // Ash Steppe
    { id: 'as_a1', biomeId: 'ash_steppe', at: 0.04, speaker: 'Lumen', role: 'lumen', text: '“Whoa… there is so much sky out here. I think my sensors can finally exhale.”' },
    { id: 'as_a2', biomeId: 'ash_steppe', at: 0.28, speaker: 'Field Note', role: 'you', text: 'Dew beads gathered cleanly on the shade cloth before dawn. First clover sprouts along terrace two.' },
    { id: 'as_a3', biomeId: 'ash_steppe', at: 0.56, speaker: 'Radio', role: 'radio', text: 'Steppe relay: “Clear night ahead. Listeners report bright stars and one small blinking orange lantern by the cistern.”' },
    { id: 'as_a4', biomeId: 'ash_steppe', at: 0.84, speaker: 'Neighbor', role: 'neighbor', text: 'Elder Samira brought warm flatbread for the road crew—and asked if Lumen wanted a pinch of lavender to scan.' },

    // Hollow Spire
    { id: 'hs_a1', biomeId: 'hollow_spire', at: 0.04, speaker: 'Lumen', role: 'lumen', text: '“These towers are loud, {name}. Let’s turn this rooftop into a quiet pocket for people to rest.”' },
    { id: 'hs_a2', biomeId: 'hollow_spire', at: 0.28, speaker: 'Neighbor', role: 'neighbor', text: 'Someone painted a soft mint-green leaf over the scratched graffiti on Stairwell Seven.' },
    { id: 'hs_a3', biomeId: 'hollow_spire', at: 0.56, speaker: 'Radio', role: 'radio', text: 'Rooftop commons bulletin: “Cooling sails lowered midday roof heat dramatically. Quiet Makers circle meets Thursday at dusk.”' },
    { id: 'hs_a4', biomeId: 'hollow_spire', at: 0.84, speaker: 'Field Note', role: 'you', text: 'Looking over the parapet, half a dozen neighboring rooftops are starting their own tiny planter boxes.' }
  ];

  function getMilestonesForBiome(biomeId) {
    return MILESTONES.filter(function (m) { return m.biomeId === biomeId; });
  }

  function getMilestoneById(id) {
    return MILESTONES.find(function (m) { return m.id === id; }) || null;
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
  Sunseed.MILESTONES = MILESTONES;
  Sunseed.AMBIENT_NOTES = AMBIENT_NOTES;
  Sunseed.getMilestonesForBiome = getMilestonesForBiome;
  Sunseed.getMilestoneById = getMilestoneById;
  Sunseed.getMoodLine = getMoodLine;
})();
