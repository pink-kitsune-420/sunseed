(function () {
  'use strict';

  var Sunseed = (window.Sunseed = window.Sunseed || {});

  var PRESETS = {
    she: {
      subj: 'she',
      obj: 'her',
      poss: 'her',
      possInd: 'hers',
      refl: 'herself',
      plural: false,
      label: 'she / her'
    },
    he: {
      subj: 'he',
      obj: 'him',
      poss: 'his',
      possInd: 'his',
      refl: 'himself',
      plural: false,
      label: 'he / him'
    },
    they: {
      subj: 'they',
      obj: 'them',
      poss: 'their',
      possInd: 'theirs',
      refl: 'themselves',
      plural: true,
      label: 'they / them'
    }
  };

  function cap(word) {
    if (!word) return '';
    return word.charAt(0).toUpperCase() + word.slice(1);
  }

  function cleanWord(value, fallback) {
    var s = String(value == null ? '' : value).trim();
    return s.length > 0 ? s.toLowerCase() : fallback;
  }

  function getPronounSet(profile) {
    var p = profile || {};
    var key = p.pronounKey || 'they';
    if (key === 'custom' && p.customPronouns) {
      var c = p.customPronouns;
      return {
        subj: cleanWord(c.subj, 'they'),
        obj: cleanWord(c.obj, 'them'),
        poss: cleanWord(c.poss, 'their'),
        possInd: cleanWord(c.possInd, 'theirs'),
        refl: cleanWord(c.refl, 'themself'),
        plural: Boolean(c.plural),
        label: cleanWord(c.subj, 'they') + ' / ' + cleanWord(c.obj, 'them')
      };
    }
    return PRESETS[key] || PRESETS.they;
  }

  function getDisplayName(profile) {
    var raw = profile && profile.name ? String(profile.name).trim() : '';
    return raw.length > 0 ? raw : 'Rowan';
  }

  function getGenderLabel(gender) {
    if (gender === 'female') return 'Female';
    if (gender === 'male') return 'Male';
    return 'Non-Binary';
  }

  function formatText(template, profile) {
    if (template == null) return '';
    var text = String(template);
    var name = getDisplayName(profile);
    var pr = getPronounSet(profile);

    var tokens = {
      name: name,
      they: pr.subj,
      They: cap(pr.subj),
      them: pr.obj,
      Them: cap(pr.obj),
      their: pr.poss,
      Their: cap(pr.poss),
      theirs: pr.possInd,
      Theirs: cap(pr.possInd),
      themself: pr.refl,
      Themself: cap(pr.refl),
      is: pr.plural ? 'are' : 'is',
      Is: pr.plural ? 'Are' : 'Is',
      was: pr.plural ? 'were' : 'was',
      Was: pr.plural ? 'Were' : 'Was',
      has: pr.plural ? 'have' : 'has',
      Has: pr.plural ? 'Have' : 'Has',
      does: pr.plural ? 'do' : 'does',
      Does: pr.plural ? 'Do' : 'Does',
      s: pr.plural ? '' : 's',
      es: pr.plural ? '' : 'es'
    };

    return text.replace(/\{([A-Za-z]+)\}/g, function (match, key) {
      return Object.prototype.hasOwnProperty.call(tokens, key) ? tokens[key] : match;
    });
  }

  Sunseed.PRONOUN_PRESETS = PRESETS;
  Sunseed.getPronounSet = getPronounSet;
  Sunseed.getDisplayName = getDisplayName;
  Sunseed.getGenderLabel = getGenderLabel;
  Sunseed.formatText = formatText;
})();
