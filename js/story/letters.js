// Sunseed Story Module: Elena’s Follow-Up Letters, Ambient Notes & Lumen Moods
// Edit handwritten follow-up letters, journal ambiance, and Lumen hover lines here.
(function () {
  'use strict';

  var Sunseed = (window.Sunseed = window.Sunseed || {});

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
      letter: 'Dear {name},\n\nMrs. Chen’s niece sent me a photo of a freshly printed garden bracket from the hill—did you really get my stubborn old 3D printer running?! Mailing you that key might be the smartest thing I did all year.\n\nGood news here too: a coalition of independent researchers, community engineers, and folks who actually tested our five-watt helper design stood up together publicly, and my old company quietly dropped their legal threat. Turns out real results built together speak a lot louder than corporate lawyers—or online shouting matches.\n\n— Elena',
      lumenReply: '“The legal threat is gone! I played my startup chime three times just to celebrate. She sounds much lighter already.”',
      journal: 'Letter from Elena: Researchers and community builders stood behind our five-watt helper design so her old company dropped its legal threat—and she’s amazed you fixed her 3D printer.',
      reward: { trust: 10, credits: 16 },
      checkUnlock: function (st) {
        return Boolean(st.printerUnlocked || (st.lumenTier || 0) >= 2);
      }
    },
    {
      id: 'elena_sunflowers_culvert',
      title: 'Sunflowers on the Culvert',
      postmark: 'Valley Relay · Cream Envelope',
      letter: 'Dear {name},\n\nSomeone slipped a printed photo into my mail pouch this morning: bright yellow sunflowers along the old north mill culvert, and clear blue sky over Smog Valley for the first time in years.\n\nWhen everyone was tearing into each other online, I honestly wondered if putting a capable AI into everyday hands would just fuel more fighting. Seeing what you, Lumen, and the whole street actually built together proved the opposite: when people stop hurling insults and start working together, new tools can do genuinely amazing things. I’m proud of both of you.\n\n— Elena',
      lumenReply: '“I pinned her note right above the seed jars. The valley really does look different from the window now.”',
      journal: 'Letter from Elena: Seeing clear sky and sunflowers over Mill Basin proved that when people work together instead of fighting, thoughtful AI can help achieve amazing things.',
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


  Sunseed.LUMEN_MOODS = LUMEN_MOODS;
  Sunseed.AMBIENT_NOTES = AMBIENT_NOTES;
  Sunseed.ELENA_LETTERS = ELENA_LETTERS;
})();
