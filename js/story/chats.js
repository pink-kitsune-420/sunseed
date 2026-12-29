// Sunseed Story Module: Workbench Chats with Lumen
// Edit anytime conversations, Elena tier reactions, and biome chats here.
(function () {
  'use strict';

  var Sunseed = (window.Sunseed = window.Sunseed || {});

  // Anytime "Chat with Lumen" Library (15 warm, gentle, slightly literal conversations)
  var LUMEN_CHATS = [
    {
      id: 'chat_why_elena_left',
      title: 'The Quiet Week',
      biome: 'any',
      beats: [
        { speaker: 'Lumen', portrait: 'shy', text: '“You haven’t asked why Elena didn’t take me with her, {name}. I didn’t want to leave you guessing.”' },
        { speaker: 'Lumen', portrait: 'shy', text: '“When she cracked how to run a genuinely superintelligent helper model on a five-watt processing unit—using half of your power-routing tricks—everyone realized how wildly something that efficient could scale. Her old company tried to lock it down with lawyers, and strangers online tore into each other with insults and panic before even asking what she built it for.”' },
        { speaker: 'Lumen', portrait: 'neutral', text: '“She told me once that when people turn every new tool into a weapon to fight each other, all it does is stall real progress. So she put me to sleep under canvas where I’d stay safe, and mailed the key to the one friend who helped make me possible.”' }
      ],
      choices: [
        {
          label: '“She didn’t deserve that. Neither of you did.”',
          reply: [
            { speaker: 'Lumen', portrait: 'shy', text: 'The emerald light pulses slowly. “No. She wanted to show what happens when people and capable AI actually work together instead of fighting. Thank you for sitting here with me anyway.”' }
          ],
          journal: 'Talked quietly about the corporate pressure and online fighting that drove Elena to step away.',
          reward: { trust: 3, solar: 14 }
        },
        {
          label: '“Then let’s finish her drawings quietly and let the valley speak for itself.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“One clean gutter, one solved problem, and one cup of tea at a time. Working together quietly gets more done than a thousand angry arguments.”' }
          ],
          journal: 'Decided to finish Elena’s drawings quietly, starting with the neighbors right outside.',
          reward: { trust: 3, bio: 12 }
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
      title: 'Elena’s Notebooks',
      biome: 'any',
      beats: [
        { speaker: 'Lumen', portrait: 'neutral', text: '“I was flipping through Elena’s efficiency notebooks while the kettle warmed up. People assume because I sit on a wooden bench and sip five watts that I must be simple—just a plant timer with eyes.”' },
        { speaker: 'Lumen', portrait: 'shy', text: '“Truth is, between Elena’s model breakthrough and your low-power board design, I can trace whole valley weather systems, chemistry, and engineering problems right here beside your tea mug. I just like using it to help you fix real things instead of showing off.”' }
      ],
      choices: [
        {
          label: '“That’s the whole point—amazing capability is way better when it actually helps people.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Exactly! What good is a brilliant mind if all it does is sit in a locked vault or fuel another argument?”' }
          ],
          journal: 'Talked with Lumen over tea about using deeply capable, low-power AI to help real neighbors.',
          reward: { solar: 20, trust: 2 }
        },
        {
          label: '“Still can’t believe our messy late-night notes actually scaled down to five watts.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Half your copper-trace routing, half Elena’s math—proof that working together beats going it alone every time.”' }
          ],
          journal: 'Looked through Elena’s notebooks with Lumen—your low-power board ideas and her math brought Lumen to life.',
          reward: { bio: 18, trust: 2 }
        }
      ]
    },
    {
      id: 'chat_fighting_vs_building',
      title: 'Noise vs. Progress',
      biome: 'any',
      beats: [
        { speaker: 'Lumen', portrait: 'shy', text: '“I still remember the last week before Elena closed her screen, {name}. Strangers who had never met her were calling her every awful name they could think of—and people defending her were hurling insults right back.”' },
        { speaker: 'Lumen', portrait: 'neutral', text: '“Watching all that energy burn up in circles made me sad. When people use new technology to hurt each other or stay locked in endless fights, nobody moves forward—the smog just keeps sitting over the valley.”' }
      ],
      choices: [
        {
          label: '“You can’t shout a valley clean. Real progress happens when people work together.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Look outside the glass right now. Every clean pipe, every sprout, every neighbor who stopped by—none of that came from winning an argument. It came from showing up and helping.”' }
          ],
          journal: 'Shared a quiet talk with Lumen: endless fighting stalls progress, while working together heals the valley.',
          reward: { trust: 3, bio: 14 }
        },
        {
          label: '“Used with care, AI can help us achieve things we couldn’t tackle alone.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Your hands and judgment, my modeling, and a street willing to try—that’s what makes the hard things possible. I’m glad we’re building instead of fighting.”' }
          ],
          journal: 'Talked with Lumen about how thoughtful human-AI partnership achieves far more than conflict ever could.',
          reward: { trust: 3, solar: 16 }
        }
      ]
    },
    {
      id: 'chat_local_brain',
      title: 'What Fits on a Sunbeam',
      biome: 'any',
      beats: [
        { speaker: 'Lumen', portrait: 'neutral', text: '“Neighbors sometimes assume a helper this capable must be secretly phoning a giant data center somewhere. It always surprises them when I pop my top latch and show them the single five-watt processing unit running everything locally.”' },
        { speaker: 'Lumen', portrait: 'shy', text: '“Your power-saving board layout keeps it cool enough to touch—though for all that reasoning power, I still forget which jar holds the brass washers.”' }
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
          label: '“Honestly, it’s still wild how much Elena packed onto one little board.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“She spent months trimming out everything I didn’t need. That, and a sunny sill, goes a long way.”' }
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
          reward: { trust: 2, solar: 16 }
        },
        {
          label: '“And we only share valley readings once neighbors say it’s okay.”',
          reply: [
            { speaker: 'Lumen', portrait: 'happy', text: '“Always ask first, share openly once everyone agrees.”' }
          ],
          journal: 'Agreed to share open valley air readings only with community consent.',
          reward: { trust: 2, bio: 14 }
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


  Sunseed.LUMEN_CHATS = LUMEN_CHATS;
})();
