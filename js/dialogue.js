(function () {
  'use strict';

  var Sunseed = (window.Sunseed = window.Sunseed || {});

  var PORTRAIT_MAP = {
    neutral: 'assets/lumen-neutral.png',
    happy: 'assets/lumen-happy.png',
    shy: 'assets/lumen-shy.png',
    sleepy: 'assets/lumen-sleepy.png'
  };

  var GLYPH_MAP = {
    hub: { icon: '🌿', bg: '#2f5747', label: 'Greenhouse' },
    note: { icon: '📜', bg: '#6e583b', label: 'Note' },
    neighbor: { icon: '🍵', bg: '#734f44', label: 'Neighbor' },
    radio: { icon: '📻', bg: '#3e546b', label: 'Radio' }
  };

  function createDialogueController(els, opts) {
    var options = opts || {};
    var activeQueue = null; // { mode, id, steps, index, onFinish, choices, inlineIdentity }
    var fullText = '';
    var shownLen = 0;
    var typeTimer = null;
    var isTyping = false;

    function clearTypeTimer() {
      if (typeTimer) {
        window.clearInterval(typeTimer);
        typeTimer = null;
      }
      isTyping = false;
    }

    function getProfile() {
      return options.getProfile ? options.getProfile() : {};
    }

    function isReducedMotion() {
      return Boolean(options.isReducedMotion && options.isReducedMotion());
    }

    function setPortrait(portraitKey) {
      var key = portraitKey || 'neutral';
      if (PORTRAIT_MAP[key]) {
        els.portraitImg.hidden = false;
        els.portraitGlyph.hidden = true;
        els.portraitImg.src = PORTRAIT_MAP[key];
        els.portraitImg.alt = 'Lumen (' + key + ')';
        els.portraitFrame.style.background = '#2c4a3e';
      } else {
        var info = GLYPH_MAP[key] || GLYPH_MAP.hub;
        els.portraitImg.hidden = true;
        els.portraitGlyph.hidden = false;
        els.portraitGlyph.textContent = info.icon;
        els.portraitFrame.style.background = info.bg;
      }
    }

    function revealAllText() {
      clearTypeTimer();
      shownLen = fullText.length;
      els.text.textContent = fullText;
      els.nextBtn.hidden = !shouldShowNext();
      if (!isTyping && activeQueue && activeQueue.showAfterTyping) {
        activeQueue.showAfterTyping();
      }
    }

    function shouldShowNext() {
      if (!activeQueue) return false;
      var step = activeQueue.steps[activeQueue.index];
      if (!step) return false;
      if (step.type === 'identity' || step.actionLabel || step.choices || step.exploreMode) return false;
      return true;
    }

    function typeText(rawText, onDone) {
      clearTypeTimer();
      fullText = Sunseed.formatText(rawText, getProfile());
      els.text.textContent = '';
      els.nextBtn.hidden = true;

      if (isReducedMotion() || fullText.length === 0) {
        shownLen = fullText.length;
        els.text.textContent = fullText;
        if (onDone) onDone();
        els.nextBtn.hidden = !shouldShowNext();
        return;
      }

      shownLen = 0;
      isTyping = true;
      typeTimer = window.setInterval(function () {
        shownLen += 2;
        if (shownLen >= fullText.length) {
          els.text.textContent = fullText;
          clearTypeTimer();
          if (onDone) onDone();
          els.nextBtn.hidden = !shouldShowNext();
        } else {
          els.text.textContent = fullText.slice(0, shownLen);
        }
      }, 18);
    }

    function renderStep() {
      if (!activeQueue) {
        els.box.hidden = true;
        return;
      }
      var step = activeQueue.steps[activeQueue.index];
      if (!step) {
        finish();
        return;
      }

      els.box.hidden = false;
      els.box.classList.toggle('mode-intro', activeQueue.mode === 'intro');
      els.box.classList.toggle('mode-milestone', activeQueue.mode === 'milestone');
      els.speaker.textContent = Sunseed.formatText(step.speaker || 'Lumen', getProfile());
      var activeTag = step.tag || activeQueue.tag || '';
      els.tag.textContent = activeTag;
      els.tag.hidden = !activeTag;
      setPortrait(step.portrait || 'neutral');

      els.choices.innerHTML = '';
      els.choices.hidden = true;
      els.inlineIdentity.hidden = true;
      els.nextBtn.hidden = true;
      if (options.onStepChange) options.onStepChange(step, activeQueue);

      if (step.exploreMode && options.onExploreRender) {
        els.choices.hidden = false;
        els.choices.innerHTML = '';
        options.onExploreRender(els.choices, function () { advance(); });
      }

      activeQueue.showAfterTyping = function () {
        if (step.exploreMode) {
          els.choices.hidden = false;
          return;
        }
        if (step.type === 'identity') {
          els.inlineIdentity.hidden = false;
          if (options.onShowInlineIdentity) options.onShowInlineIdentity();
          return;
        }
        if (step.choices && step.choices.length > 0) {
          els.choices.hidden = false;
          els.choices.innerHTML = '';
          step.choices.forEach(function (ch, idx) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'dlg-choice-btn';
            var lbl = document.createElement('span');
            lbl.className = 'dlg-choice-label';
            lbl.textContent = Sunseed.formatText(ch.label, getProfile());
            btn.appendChild(lbl);
            if (ch.rewardText) {
              var rw = document.createElement('span');
              rw.className = 'dlg-choice-reward';
              rw.textContent = ch.rewardText;
              btn.appendChild(rw);
            }
            btn.addEventListener('click', function (ev) {
              ev.stopPropagation();
              if (options.onClickSound) options.onClickSound();
              if (ch.onPick) {
                ch.onPick(idx);
              } else {
                if (ch.reply && ch.reply.length > 0) {
                  appendSteps(ch.reply.map(function (r) { return Object.assign({}, r); }));
                }
                advance();
              }
            });
            els.choices.appendChild(btn);
          });
          return;
        }
        if (step.actionLabel) {
          els.choices.hidden = false;
          els.choices.innerHTML = '';
          var actBtn = document.createElement('button');
          actBtn.type = 'button';
          actBtn.className = 'dlg-choice-btn dlg-action-btn';
          actBtn.textContent = '▸ ' + Sunseed.formatText(step.actionLabel, getProfile());
          actBtn.addEventListener('click', function (ev) {
            ev.stopPropagation();
            if (options.onClickSound) options.onClickSound();
            advance();
          });
          els.choices.appendChild(actBtn);
        }
      };

      typeText(step.text || '', function () {
        if (activeQueue && activeQueue.showAfterTyping) activeQueue.showAfterTyping();
      });
    }

    function advance() {
      if (!activeQueue) return;
      if (isTyping) {
        revealAllText();
        return;
      }
      activeQueue.index += 1;
      if (activeQueue.index >= activeQueue.steps.length) {
        finish();
      } else {
        renderStep();
      }
    }

    function finish() {
      clearTypeTimer();
      var cb = activeQueue ? activeQueue.onFinish : null;
      activeQueue = null;
      els.box.hidden = true;
      els.inlineIdentity.hidden = true;
      els.choices.innerHTML = '';
      if (options.onStepChange) options.onStepChange(null, null);
      if (cb) cb();
    }

    function startSequence(config) {
      clearTypeTimer();
      activeQueue = {
        mode: config.mode || 'chat',
        id: config.id || '',
        tag: config.tag || '',
        steps: config.steps || [],
        index: 0,
        onFinish: config.onFinish || null,
        showAfterTyping: null
      };
      renderStep();
    }

    function setTemporaryLine(speaker, portrait, text) {
      if (!activeQueue) return;
      els.speaker.textContent = Sunseed.formatText(speaker || 'Glasshouse', getProfile());
      setPortrait(portrait || 'note');
      typeText(text, function () {
        if (activeQueue && activeQueue.showAfterTyping) activeQueue.showAfterTyping();
      });
    }

    function appendSteps(extraSteps) {
      if (!activeQueue || !extraSteps || extraSteps.length === 0) return;
      var before = activeQueue.steps.slice(0, activeQueue.index + 1);
      var after = activeQueue.steps.slice(activeQueue.index + 1);
      activeQueue.steps = before.concat(extraSteps, after);
    }

    function startIntro(onComplete) {
      startSequence({
        mode: 'intro',
        id: 'intro',
        tag: 'Prologue',
        steps: Sunseed.INTRO_SCRIPT.map(function (s) { return Object.assign({}, s); }),
        onFinish: onComplete
      });
    }

    function startChat(chatObj, onComplete) {
      var steps = chatObj.beats.map(function (b, i) {
        var copy = Object.assign({}, b);
        if (i === chatObj.beats.length - 1 && chatObj.choices && chatObj.choices.length > 0) {
          copy.choices = chatObj.choices.map(function (ch) {
            return {
              label: ch.label,
              rewardText: ch.rewardText || null,
              onPick: function () {
                if (ch.reply && ch.reply.length > 0) {
                  appendSteps(ch.reply.map(function (r) { return Object.assign({}, r); }));
                }
                if (options.onChatPicked) options.onChatPicked(chatObj, ch);
                advance();
              }
            };
          });
        }
        return copy;
      });

      startSequence({
        mode: 'chat',
        id: chatObj.id,
        tag: chatObj.title || 'Workbench Chat',
        steps: steps,
        onFinish: onComplete
      });
    }

    function startMilestone(ms, onResolved, onFinish) {
      var steps = ms.beats.map(function (b, i) {
        var copy = Object.assign({}, b);
        if (i === ms.beats.length - 1) {
          copy.choices = ms.choices.map(function (ch, idx) {
            return {
              label: ch.label,
              rewardText: null,
              onPick: function () {
                if (onResolved) onResolved(ms, idx, ch);
                if (ch.after && ch.after.length > 0) {
                  appendSteps(ch.after.map(function (a) { return Object.assign({}, a); }));
                }
                advance();
              }
            };
          });
        }
        return copy;
      });

      startSequence({
        mode: 'milestone',
        id: ms.id,
        tag: Math.round(ms.threshold * 100) + '% · ' + (ms.speaker || ms.title),
        steps: steps,
        onFinish: onFinish
      });
    }

    // Click dialogue text body to finish typing or advance normal lines
    els.bodyClickArea.addEventListener('click', function () {
      if (!activeQueue) return;
      if (isTyping) {
        revealAllText();
        return;
      }
      if (shouldShowNext()) {
        if (options.onClickSound) options.onClickSound();
        advance();
      }
    });

    els.nextBtn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      if (options.onClickSound) options.onClickSound();
      advance();
    });

    // Keyboard support: Space / Enter advances when NOT typing inside an input/textarea
    window.addEventListener('keydown', function (ev) {
      if (!activeQueue) return;
      var tag = ev.target && ev.target.tagName ? ev.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'button') return;
      if (ev.key === ' ' || ev.key === 'Enter') {
        if (isTyping) {
          ev.preventDefault();
          revealAllText();
        } else if (shouldShowNext()) {
          ev.preventDefault();
          if (options.onClickSound) options.onClickSound();
          advance();
        }
      }
    });

    function startPostcard(postcard, onFinish) {
      startSequence({
        mode: 'postcard',
        id: 'postcard',
        tag: postcard.speaker || 'On the Road',
        steps: [{
          speaker: postcard.title || postcard.speaker || 'Arrival',
          portrait: 'hub',
          sceneImage: postcard.image,
          text: postcard.text,
          actionLabel: 'Open the shutter'
        }],
        onFinish: onFinish
      });
    }

    function startFinding(finding, onPickChoice, onFinish) {
      startSequence({
        mode: 'finding',
        id: finding.id,
        tag: 'Site Discovery',
        steps: [{
          speaker: 'Lumen · ' + finding.title,
          portrait: 'happy',
          text: finding.summary,
          choices: finding.choices.map(function (ch, idx) {
            return {
              label: ch.label,
              rewardText: ch.rewardText,
              onPick: function () {
                if (onPickChoice) onPickChoice(finding, idx, ch);
                advance();
              }
            };
          })
        }],
        onFinish: onFinish
      });
    }

    function startLetter(letterObj, onComplete) {
      startSequence({
        mode: 'letter',
        id: letterObj.id,
        tag: letterObj.postmark || 'Letter from Elena',
        steps: [{
          speaker: 'Lumen',
          portrait: 'happy',
          letter: letterObj.letter,
          text: letterObj.lumenReply,
          actionLabel: 'Fold & Keep in Journal'
        }],
        onFinish: onComplete
      });
    }

    return {
      isOpen: function () { return Boolean(activeQueue); },
      getMode: function () { return activeQueue ? activeQueue.mode : null; },
      startIntro: startIntro,
      startPostcard: startPostcard,
      startFinding: startFinding,
      startChat: startChat,
      startLetter: startLetter,
      startMilestone: startMilestone,
      advance: advance,
      setTemporaryLine: setTemporaryLine,
      skip: finish,
      close: finish
    };
  }

  Sunseed.PORTRAIT_MAP = PORTRAIT_MAP;
  Sunseed.createDialogueController = createDialogueController;
})();
