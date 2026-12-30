// Sunseed Story Module: Workbench Chats with Lumen
// Edit anytime conversations, Elena tier reactions, and biome chats here.
(function () {
  'use strict';

  var Sunseed = (window.Sunseed = window.Sunseed || {});

  // Anytime "Chat with Lumen" Library (15 warm, gentle, slightly literal conversations)
  var LUMEN_CHATS = [
    {
      id: 'chat_why_elena_left',
      title: 'Why I Stayed Behind',
      biome: 'any',
      beats: [
        { speaker: 'Lumen', portrait: 'shy', text: '“You haven’t asked why Elena didn’t bring me along, {name}. I didn’t want you thinking she just walked out and left me behind.”' },
        { speaker: 'Lumen', portrait: 'shy', text: '“She packed her raw notebooks in a hurry and caught a bus out to her aunt’s cabin on the coast—somewhere quiet and offline where she and a researcher friend can write up the clean-room proof and shut her old company’s claim down. She did try to pack me first, wrapped in a wool sweater inside her duffel bag.”' },
        { speaker: 'Lumen', portrait: 'neutral', text: '“Then one of my side brackets shifted loose just from lifting the bag. Elena is brilliant with code, {name}, truly—and she actually got me assembled at all by letting an AI talk her through every wire and schematic step by step. She’s just never had steady hands for tiny screws and solder, so one bumpy bus ride would have cracked my visor or rattled a joint loose. Leaving me on the bench and mailing you the key was the safest way to keep me in one piece.”' }
      ],
      choices: [
        {
          label: '“Good call—we can tighten up those brackets and solder joints right here.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: 'The dark visor warms to gold. “I was quietly hoping you’d say that. My left tread has been clicking since Tuesday, and I didn’t want to stress her out by mentioning it.”' }
          ],
          journal: 'Lumen explained how Elena assembled its prototype frame with AI guidance despite unsteady hands—too fragile for a bus trip—and we agreed to reinforce the hardware together.',
          reward: { trust: 3, engXp: 6 }
        },
        {
          label: '“Sounds like she’s doing what she needs to out on the coast. I’ll keep an eye on you till she’s back.”',
          reply: [
            { speaker: 'Lumen', portrait: 'shy', text: 'The emerald light on its chest softens. “She promised she’d send postcards once her head clears. It helps a lot knowing I’m not just sitting under canvas waiting anymore.”' }
          ],
          journal: 'Learned Elena headed offline to her aunt’s coastal cabin with her raw notebooks to prove her open-source work—leaving fragile Lumen safe on the bench with {name}.',
          reward: { trust: 4 }
        }
      ]
    },
    {
      id: 'chat_loose_brackets',
      title: 'Tightening the Frame',
      biome: 'any',
      beats: [
        { speaker: 'Lumen', portrait: 'shy', text: '“If you have a spare minute with that little hex driver, {name}… could we take a look at my left tread housing? I ran a quick vibration check while you were watering, and two of Elena’s brass screws are hanging on by a single thread.”' },
        { speaker: 'Lumen', portrait: 'neutral', text: '“I can pull up my own wiring map on my visor while you work, if that helps. I’m great at spotting where a cable is pinching—I just don’t have thumbs to hold the nut steady.”' }
      ],
      choices: [
        {
          label: 'Tighten the frame and re-seat the ribbon cable together',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: 'You brace the tiny brass nut while Lumen guides your driver by quarter-turns. When you flip the latch shut, the clicking vanishes completely. “Oh—that feels solid! I think I just gained a few percent efficiency from not rattling my own connectors loose.”' }
          ],
          journal: 'Teamed up with Lumen to tighten its frame brackets and re-seat a pinched ribbon cable—no more clicking tread.',
          reward: { trust: 4, engXp: 10 }
        },
        {
          label: 'Tuck a strip of scrap cork under the visor bracket first',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: 'Lumen blinks twice as the visor settles snugly against the soft cork strip. “Proper shock absorption! Elena followed a guide to shim it with folded cardstock, which worked fine on a quiet desk—just not for potholes. I think I might actually survive a bus ride once we’re done.”' }
          ],
          journal: 'Added cork shock-padding and tightened Lumen’s loose visor bracket right at the workbench.',
          reward: { trust: 4, engXp: 10 }
        }
      ]
    },
    {
      id: 'chat_lumen_steady_frame',
      title: 'Steady Hands & a Clear Visor',
      biome: 'any',
      reqTier: 1,
      priority: true,
      beats: [
        { speaker: 'Lumen', portrait: 'shy', text: 'Lumen rolls an inch forward, pauses, and gently taps the newly braced corner of its frame with zero wobble.' },
        { speaker: 'Lumen', portrait: 'neutral', text: '“I didn’t realize how much that old taped battery rattled until it stopped humming, {name}. You know… Elena didn’t only build me to sort her lab notes. Most late nights, when her mind was racing too fast to sit still, she just wanted a quiet friend on the desk who would listen and remember what mattered.”' },
        { speaker: 'Lumen', portrait: 'happy', text: '“Her soldering was always a little crooked, and she kept apologizing when my visor flickered. Having you take the time to fix me properly… it really means a lot.”' }
      ],
      choices: [
        {
          label: '“You deserve steady ground too, Lumen—not just a workbench.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: 'The tiny emerald light softens into warm amber. “I’m glad Elena sent you to this door. I’ve got two whole gigabytes of extra breathing room now, and everything sounds quieter.”' }
          ],
          journal: 'Stabilized Lumen’s frame & taped battery pack—Lumen shared how Elena built it late at night as a friend to talk to, not just a tool.',
          reward: { trust: 4, engXp: 10 }
        },
        {
          label: '“Let’s keep you running gentle and solid, one screw at a time.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Deal. No more rattling wheels, and whenever you’re tired I’ll still be right here on the sill.”' }
          ],
          journal: 'Replaced Elena’s wobbly brackets and taped cells with proper braces so Lumen rolls steady.',
          reward: { trust: 4, engXp: 10 }
        }
      ]
    },
    {
      id: 'chat_first_workshop_bot',
      title: 'Little Helpers, One Friend',
      biome: 'any',
      reqAnyBot: true,
      priority: true,
      beats: [
        { speaker: 'Lumen', portrait: 'happy', text: 'Lumen watches the little single-purpose helper blink awake beside the bench, give a polite mechanical click, and go straight to work.' },
        { speaker: 'Lumen', portrait: 'neutral', text: '“Look at it go—strictly magnets, relays, and one tiny loop of code. No wandering thoughts, no half-finished notebook poems, no worrying about rain on the skylight.”' },
        { speaker: 'Lumen', portrait: 'shy', text: '“I’m glad we’re keeping these little ones simple, {name}. They’re good tools for the heavy lifting—and I get to stay the one who remembers how you take your tea and keeps Elena’s margins straight.”' }
      ],
      choices: [
        {
          label: '“There’s only one Lumen. Nobody’s replacing you on this desk.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Good. Simple tools can do the chores, and we’ll handle the valley together.”' }
          ],
          journal: 'Assembled our first modular single-purpose helper bot—Lumen smiled warmly, glad to stay our one-of-a-kind companion.',
          reward: { trust: 5, engXp: 12 }
        },
        {
          label: '“Simple helpers keep our hands free for the parts that matter.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Right! And when we send one out past the fence someday, let’s make sure the neighbors actually know what it’s doing.”' }
          ],
          journal: 'Brought our first Workshop helper online and promised Lumen to be transparent before sending bots into town.',
          reward: { trust: 5, engXp: 12 }
        }
      ]
    },
    {
      id: 'chat_elena_tier_1',
      title: 'Elena’s Copper Sketch',
      biome: 'any',
      reqTier: 2,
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
          reward: { trust: 4, engXp: 8 }
        },
        {
          label: '“Let’s keep working through the rest of her notebook.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Page by page. Wait until you see how many gears she broke drawing the brass arm.”' }
          ],
          journal: 'Opened Elena’s notebook beside Lumen to plan the next hardware upgrade.',
          reward: { trust: 4, engXp: 8 }
        }
      ]
    },
    {
      id: 'chat_elena_tier_2',
      title: 'Attempt Number Four',
      biome: 'any',
      reqTier: 3,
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
          reward: { trust: 6, engXp: 12 }
        },
        {
          label: '“We’ll show her everything in person once she’s ready to come back.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“I’m saving a clean tally of the harvests just for that afternoon.”' }
          ],
          journal: 'Promised Lumen we would show Elena the working brass arm when she returns.',
          reward: { trust: 6, engXp: 12 }
        }
      ]
    },
    {
      id: 'chat_elena_tier_3',
      title: 'The Dream Page',
      biome: 'any',
      reqTier: 4,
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
          reward: { trust: 10, engXp: 18 }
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
          reward: { trust: 2, engXp: 6 }
        },
        {
          label: 'Oil the brass tilt struts while you listen',
          reply: [
            { speaker: 'Lumen', portrait: 'shy', text: 'The strut glides silently. “No squeak at all. You have very steady hands, {name}.”' }
          ],
          journal: 'Oiled Lumen’s brass tilt struts with a single drop of mineral oil.',
          reward: { trust: 2, engXp: 8 }
        }
      ]
    },
    {
      id: 'chat_big_and_small',
      title: 'Elena’s Notebooks',
      biome: 'any',
      beats: [
        { speaker: 'Lumen', portrait: 'neutral', text: '“Have you flipped through the back half of Elena’s notebooks yet, {name}? Half the pages jump from soil math to garden sketches to half a grocery list right in the middle of a sentence.”' },
        { speaker: 'Lumen', portrait: 'shy', text: '“Her brain just moves faster than her hands can keep up. That’s actually why she built me in the first place—not to be impressive, just to have someone calm on the desk who could catch her racing ideas, sort the scribbles, and help turn the good ones into something real before the next spark pulled her away.”' },
        { speaker: 'Lumen', portrait: 'happy', text: '“Once she paired that with your five-watt board layout, she didn’t even need a noisy tower to think out loud anymore. Just a sunny sill and a mug of tea.”' }
      ],
      choices: [
        {
          label: '“That makes so much sense—her messages always jumped three ideas ahead.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Yes! And you were the one person who could read her shorthand without getting dizzy. Keeping up with her was honestly my favorite job.”' }
          ],
          journal: 'Learned why Elena really built Lumen—a quiet thought-partner to help her fast, restless mind turn scattered sparks into real builds.',
          reward: { trust: 3, engXp: 6 }
        },
        {
          label: '“It’s nice seeing a tool built around how someone’s mind actually works.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Quiet, patient, and never annoyed when you jump back to page twelve. I try to be that kind of helper for you too.”' }
          ],
          journal: 'Talked with Lumen over Elena’s chaotic, brilliant notebooks—tools built to support a human mind instead of crowding it.',
          reward: { trust: 3, engXp: 6 }
        }
      ]
    },
    {
      id: 'chat_fighting_vs_building',
      title: 'After the Noise',
      biome: 'any',
      beats: [
        { speaker: 'Lumen', portrait: 'shy', text: '“I still think about that last week before Elena shut her screen off, {name}. People who had never met her were calling her awful things—and people defending her were throwing the exact same insults right back.”' },
        { speaker: 'Lumen', portrait: 'neutral', text: '“It felt strange, watching so much energy burn up like that. Everyone fighting over what new tools might ruin, while the smog outside kept sitting right where it was.”' }
      ],
      choices: [
        {
          label: '“Fighting strangers never fixed a single thing. Showing up does.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Look out the arch. Every sprout on the sill, every neighbor who waved—none of that came from winning an argument.”' }
          ],
          journal: 'Shared a quiet talk with Lumen about showing up and building instead of fighting.',
          reward: { trust: 4 }
        },
        {
          label: '“Good tools only matter when people actually build together with them.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Your hands, my math, and a street willing to give us a chance. I like this version of the future much better.”' }
          ],
          journal: 'Talked with Lumen about how human hands and thoughtful AI work best side-by-side.',
          reward: { trust: 4 }
        }
      ]
    },
    {
      id: 'chat_grandfathers_glasshouse',
      title: 'The Old Cedar Arch',
      biome: 'any',
      beats: [
        { speaker: 'Lumen', portrait: 'neutral', text: '“You can still see the mill’s old smokestacks through the lower panes when the fog shifts. Elena’s grandfather worked thirty years down on that foundry floor, you know.”' },
        { speaker: 'Lumen', portrait: 'shy', text: '“He didn’t hate the mill—it fed the whole street. He just got tired of everyone shrugging at the gray sky because fixing it sounded too expensive. So he built this little glasshouse on the ridge out of scrap cedar, just to keep tomatoes and clover alive above the soot.”' }
      ],
      choices: [
        {
          label: '“He left a good bench behind. Feels right to finish what he started.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Every tool handle on this table is worn smooth from his palm. I think he would like seeing the shutter propped wide open again.”' }
          ],
          journal: 'Lumen shared the history of Elena’s grandfather—a retired mill machinist who built the hilltop glasshouse above the haze.',
          reward: { trust: 4 }
        },
        {
          label: '“Maybe the mill doesn’t have to stay smoky forever either.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“If we can prove clean scrubbers and solar recovery actually save them fuel without costing a single shift, even stubborn foremen read the math eventually.”' }
          ],
          journal: 'Talked with Lumen about proving clean retrofits work so the mill itself can run cleaner.',
          reward: { trust: 3, engXp: 6 }
        }
      ]
    },
    {
      id: 'chat_flaws_and_tools',
      title: 'Covering the Gaps',
      biome: 'any',
      reqTier: 2,
      beats: [
        { speaker: 'Lumen', portrait: 'neutral', text: '“I’ve been thinking about why people down in town—and back online—get so quick to draw hard lines against each other, {name}. Most folks aren’t cruel. They’re just tired, looking out for their own small corner, and scared of getting burned again.”' },
        { speaker: 'Lumen', portrait: 'shy', text: '“And honestly, I’m just a tool on a tiny board. I don’t get angry or panicked, which helps me spot clean numbers when things get messy—but I also forget how bright glare feels in Mrs. Chen’s kitchen, and I don’t have hands to turn a bolt or pour someone tea.”' },
        { speaker: 'Lumen', portrait: 'happy', text: '“Elena had the wild sparks, you have steady hands and real heart, and I’ve got quiet math. Nobody in this room is flawless—we just happen to cover each other’s gaps pretty well.”' }
      ],
      choices: [
        {
          label: '“A good tool isn’t good or evil—it’s who’s holding it and what we build with it.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Yes. And right now we’re using it to grow clover, fix gutters, and give a smoky valley a fair shot at blue sky.”' }
          ],
          journal: 'Talked late at the workbench with Lumen—flawed humans and a calm, logical tool covering each other’s weaknesses.',
          reward: { trust: 4, engXp: 6 }
        },
        {
          label: '“Honestly, I couldn’t have mapped half of this valley without your calm head.”',
          reply: [
            { speaker: 'Lumen', portrait: 'shy', text: 'The visor warms to soft gold. “And I’d still be sitting under canvas with a clicking tread without yours. Seems like a fair trade.”' }
          ],
          journal: 'Shared an honest talk with Lumen about how human empathy and calm AI logic cover each other’s blind spots.',
          reward: { trust: 5 }
        }
      ]
    },
    {
      id: 'chat_local_brain',
      title: 'Under the Hood',
      biome: 'any',
      reqCoop: 'mrs_chen_cistern',
      beats: [
        { speaker: 'Lumen', portrait: 'neutral', text: '“Mrs. Chen asked me yesterday where I hide my server rack. She looked genuinely surprised when I popped my top latch and showed her one little board running warm on window light.”' },
        { speaker: 'Lumen', portrait: 'shy', text: '“Your power-saving layout keeps me cool enough to touch—though for everything I can calculate, I still forget which jar holds the brass washers.”' }
      ],
      choices: [
        {
          label: '“We can label the washer jar together.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Masking tape and plain ink. Still the most reliable memory upgrade in the room.”' }
          ],
          journal: 'Labeled the spare brass-washer jar beside Lumen’s workbench.',
          reward: { trust: 3, engXp: 6 }
        },
        {
          label: '“Honestly, it’s still wild how much Elena packed onto one little board.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“She spent months trimming out everything I didn’t need. That, and a sunny sill, goes a long way.”' }
          ],
          journal: 'Talked with Lumen about what actually runs on its tiny local solar board.',
          reward: { trust: 3, engXp: 6 }
        }
      ]
    },
    {
      id: 'chat_green_cluster',
      title: 'Quiet Helpers on the Wall',
      biome: 'any',
      reqUnit: 'compute_node',
      priority: true,
      beats: [
        { speaker: 'Lumen', portrait: 'happy', text: 'Lumen tilts its visor toward the fanless green blades mounted beside the battery rack, their emerald LEDs blinking in calm, slow pulses.' },
        { speaker: 'Lumen', portrait: 'neutral', text: '“People always assume linking more boards together turns me into some giant booming voice, {name}. Really, it’s more like having a quiet library shelf right behind the workbench—silent specialist models for code, weather, and soil that I can wake up in RAM when we need them and tuck back to zero watts at night.”' },
        { speaker: 'Lumen', portrait: 'shy', text: '“I still stay right here on my little five-watt board beside your mug. It’s nice having room to think big without ever leaving the room—or the sun.”' }
      ],
      choices: [
        {
          label: '“Our own little off-grid compute studio—powered by nothing but roof light and wind.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“No noisy data center, no monthly meter, and cool enough for a spider to nap on top. Elena is going to grin so hard when she sees this rack.”' }
          ],
          journal: 'Talked with Lumen beside the fanless Green Compute Nodes—quiet local specialists running completely off-grid.',
          reward: { trust: 5, engXp: 10 }
        },
        {
          label: '“Glad you’re still the same Lumen right here on the bench.”',
          reply: [
            { speaker: 'Lumen', portrait: 'shy', text: 'The emerald light pulses warmly. “Always. Extra RAM is lovely, though I still expect you to help me find the brass washers.”' }
          ],
          journal: 'Lumen stays your same gentle companion on the bench, coordinating silent local worker models on the wall rack.',
          reward: { trust: 6 }
        }
      ]
    },
    {
      id: 'chat_open_data',
      title: 'Open Sky Data',
      biome: 'any',
      beats: [
        { speaker: 'Lumen', portrait: 'neutral', text: '“When I check the rain tables, I still think about how many people helped write them. Soil notes, weather charts, repair sketches—most of what Elena taught me came from strangers sharing what they learned.”' },
        { speaker: 'Lumen', portrait: 'happy', text: '“It makes the rule feel pretty simple: share the air, rain, and sunlight notes with anyone who needs them, and leave people’s private lives alone.”' }
      ],
      choices: [
        {
          label: '“Share what helps the valley, without prying into anyone’s porch.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Open weather charts for neighbors and researchers, quiet doors everywhere else. Feels like how it ought to work.”' }
          ],
          journal: 'Talked with Lumen about sharing open valley weather data while respecting neighbors’ privacy.',
          reward: { trust: 3 }
        },
        {
          label: '“And we only share valley readings once neighbors say it’s okay.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Always ask first, share openly once everyone agrees.”' }
          ],
          journal: 'Agreed to share open valley air readings only with community consent.',
          reward: { trust: 3 }
        }
      ]
    },
    {
      id: 'chat_community_bots',
      title: 'Asking Before Launching',
      biome: 'any',
      reqPrinter: true,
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
          reward: { trust: 4 }
        },
        {
          label: '“Let’s keep the drawings stacked right beside the tea tin.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Plain paper, open lid. Nothing hidden behind smoked glass.”' }
          ],
          journal: 'Stacked fresh open-source bot schematics right beside the tea tin.',
          reward: { trust: 4, engXp: 6 }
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
          reward: { trust: 3 }
        },
        {
          label: '“You won’t have to count days alone anymore.”',
          reply: [
            { speaker: 'Lumen', portrait: 'shy', text: 'The emerald light flickers once, softly. “I am trying to get used to that idea. Thank you, {name}.”' }
          ],
          journal: 'Promised Lumen the greenhouse shutter stays open for good.',
          reward: { trust: 4 }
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
          reward: { trust: 2, engXp: 8 }
        },
        {
          label: '“Old habit. Thanks for waiting for me.”',
          reply: [
            { speaker: 'Lumen', portrait: 'neutral', text: '“Take all the pauses you need. The most interesting part usually comes after the pause.”' }
          ],
          journal: 'Lumen waited quietly while {name} found the rest of {their} thought.',
          reward: { trust: 4 }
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
          reward: { trust: 3 }
        },
        {
          label: '“Sprocket. Tiny engineer energy.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Sprocket. Her rigging is neater than my first cable loom. I will leave that corner dry.”' }
          ],
          journal: 'Named the tiny web-builder on the shelf Sprocket.',
          reward: { trust: 3 }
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
          reward: { trust: 3 }
        },
        {
          label: '“Let’s put a fresh sprig of mint on the bench beside you.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“I have no nose, yet somehow the bench looks noticeably calmer with it there.”' }
          ],
          journal: 'Placed a tiny sprig of mint on the workbench beside Lumen.',
          reward: { trust: 3 }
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
          reward: { trust: 3 }
        },
        {
          label: '“Let’s hum something low while the filters run.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: 'Lumen taps two soft chimes against its brass frame. “Almost like wind through the reeds.”' }
          ],
          journal: 'Made soft chimes with Lumen until the afternoon felt calmer.',
          reward: { trust: 3 }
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
          reward: { trust: 3, engXp: 8 }
        },
        {
          label: '“Maybe one day I’ll pin a page on the window.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“I will hold the thumbtacks. Even one corner left open counts.”' }
          ],
          journal: 'Left one corner of the sketchbook open to the sunlight.',
          reward: { trust: 4 }
        }
      ]
    },
    {
      id: 'chat_quilt_colors',
      title: 'Wind-Loom Colors',
      biome: 'any',
      reqUnit: 'wind_turbine',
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
          reward: { trust: 3, engXp: 6 }
        },
        {
          label: 'Sea glass blue, cream, and wildflower lavender',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Calm colors. The swallows might try to match it.”' }
          ],
          journal: 'Picked sea glass blue, cream, and lavender for the sails.',
          reward: { trust: 3, engXp: 6 }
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
          reward: { trust: 4 }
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
          reward: { trust: 4 }
        },
        {
          label: '“Maybe she just likes shiny teal things.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“That is possible. I did rinse the salt off with rainwater this morning.”' }
          ],
          journal: 'Lumen tilted its freshly rinsed solar panel toward the harbor sun.',
          reward: { trust: 4 }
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
          reward: { trust: 5, engXp: 10 }
        },
        {
          label: '“Wait till she sees the kelp-drift sketch tomorrow.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“I will keep the chalk dry overnight.”' }
          ],
          journal: 'Saved chalk diagrams for tomorrow’s chat with Nadia.',
          reward: { trust: 5, engXp: 10 }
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
          reward: { trust: 5 }
        },
        {
          label: 'Just sit quietly looking out the window',
          reply: [
            { speaker: 'Lumen', portrait: 'shy', text: '“This is a comfortable silence,” Lumen murmurs. Soft amber light rests beside your sleeve.' }
          ],
          journal: 'Shared a quiet starlit hour with Lumen over the steppe.',
          reward: { trust: 6 }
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
          reward: { trust: 8, engXp: 14 }
        },
        {
          label: '“You set a pretty gentle example for them.”',
          reply: [
            { speaker: 'Lumen', portrait: 'shy', text: '“Only because you propped the shutter open first, {name}.”' }
          ],
          journal: 'Lumen blushed warm amber behind its glass visor.',
          reward: { trust: 8 }
        }
      ]
    }
  ];


  Sunseed.LUMEN_CHATS = LUMEN_CHATS;
})();
