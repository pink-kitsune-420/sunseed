// Sunseed Story Module: Era Restoration Milestones (6%, 22%, 52%, 85%)
// Edit multi-beat neighborhood story events across all 4 Smog Valley eras here.
(function () {
  'use strict';

  var Sunseed = (window.Sunseed = window.Sunseed || {});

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
        { speaker: 'Mara', portrait: 'neighbor', text: '“Also—thought you two should know,” she adds, setting a hand-knit yellow mat on top for Lumen’s treads. “I walked your plain-paper scrubber numbers into the mill foreman’s shift office this morning. Stubborn old crew finally signed off on retrofitting the stacks—and nobody’s losing a shift.”' },
        { speaker: 'Lumen', portrait: 'happy', text: '“Wait—they’re really converting the stacks?! And a mat for my treads too? I will do my very best not to track mud on it.”' }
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


  Sunseed.MILESTONES = MILESTONES;
})();
