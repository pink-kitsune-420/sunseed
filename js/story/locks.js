// Sunseed Story Editorial Lock Registry
// Add a scene ID here once you're happy with its wording so AI assistants
// and scripts/story-guard.js will warn before changing it accidentally.
//
// Format:  scene_id: 'Short note on what you love about it'
(function () {
  'use strict';

  var Sunseed = (window.Sunseed = window.Sunseed || {});

  var STORY_LOCKS = {
    intro_5: 'Locked: Elena letter p.2 & original Quiet Room choices'
  };

  Sunseed.STORY_LOCKS = STORY_LOCKS;
})();
