// 文法專家 - 側邊欄邏輯

(function() {
  'use strict';

  var emptyState = document.getElementById('empty-state');
  var analysisResult = document.getElementById('analysis-result');
  var posTags = document.getElementById('pos-tags');
  var posLegend = document.getElementById('pos-legend');
  var sentenceStructure = document.getElementById('sentence-structure');
  var grammarPatterns = document.getElementById('grammar-patterns');
  var wordDetailSection = document.getElementById('word-detail');
  var wordDetailContent = document.getElementById('word-detail-content');
  var originalTextContent = document.getElementById('original-text-content');

  // 監聽來自 background 的訊息
  chrome.runtime.onMessage.addListener(function(message) {
    if (message.type === 'ANALYZE_TEXT') {
      analyzeAndRender(message.text);
    }
  });

  function analyzeAndRender(text) {
    if (!text || !text.trim()) return;

    var result = window.GrammarAnalyzer.analyze(text);
    if (!result) return;

    // 隱藏空狀態，顯示結果
    emptyState.classList.add('hidden');
    analysisResult.classList.remove('hidden');
    wordDetailSection.classList.add('hidden');

    // 顯示原文
    originalTextContent.textContent = result.rawText;

    // 渲染詞性標注
    renderPOSTags(result);

    // 渲染句型分析
    renderSentenceStructure(result);

    // 渲染文法解說
    renderGrammarPatterns(result);
  }

  // ==================== 詞性標注渲染 ====================
  function renderPOSTags(result) {
    posTags.innerHTML = '';
    var usedColors = {};

    result.sentences.forEach(function(sentence) {
      var sentenceDiv = document.createElement('div');
      sentenceDiv.className = 'pos-sentence';

      sentence.terms.forEach(function(term) {
        var span = document.createElement('span');
        span.className = 'pos-word';
        span.textContent = term.pre + term.text + term.post;
        span.style.backgroundColor = term.bg;
        span.style.color = term.color;
        span.style.borderBottom = '2px solid ' + term.color;
        span.title = term.posLabel + '：' + term.description;

        // 點擊查詢單字
        span.addEventListener('click', function() {
          lookupWord(term.text);
        });

        sentenceDiv.appendChild(span);
        usedColors[term.pos] = { label: term.posLabel, color: term.color, bg: term.bg };
      });

      posTags.appendChild(sentenceDiv);
    });

    // 渲染圖例
    renderLegend(usedColors);
  }

  function renderLegend(usedColors) {
    posLegend.innerHTML = '';
    var keys = Object.keys(usedColors);
    keys.forEach(function(key) {
      var item = usedColors[key];
      var span = document.createElement('span');
      span.className = 'legend-item';
      span.innerHTML = '<span class="legend-dot" style="background:' + item.color + '"></span>' + item.label;
      posLegend.appendChild(span);
    });
  }

  // ==================== 句型分析渲染 ====================
  function renderSentenceStructure(result) {
    sentenceStructure.innerHTML = '';

    result.sentences.forEach(function(sentence) {
      var chunks = identifyChunks(sentence.terms);

      if (chunks.length === 0) return;

      var structDiv = document.createElement('div');
      structDiv.className = 'structure-diagram';

      chunks.forEach(function(chunk) {
        var box = document.createElement('div');
        box.className = 'structure-box';
        box.innerHTML =
          '<div class="structure-label">' + chunk.label + '</div>' +
          '<div class="structure-words">' + escapeHtml(chunk.words) + '</div>';
        structDiv.appendChild(box);

        // 加箭頭（最後一個不加）
        if (chunk !== chunks[chunks.length - 1]) {
          var arrow = document.createElement('span');
          arrow.className = 'structure-arrow';
          arrow.textContent = '+';
          structDiv.appendChild(arrow);
        }
      });

      sentenceStructure.appendChild(structDiv);
    });
  }

  function identifyChunks(terms) {
    var chunks = [];
    var subject = [];
    var verb = [];
    var object = [];
    var others = [];
    var phase = 'subject'; // subject -> verb -> object

    terms.forEach(function(term) {
      var isVerb = ['Verb','PastTense','PresentTense','Modal','Auxiliary','Copula','Gerund'].indexOf(term.pos) >= 0;
      var isNounLike = ['Noun','ProperNoun','Pronoun','Determiner','Adjective'].indexOf(term.pos) >= 0;

      if (phase === 'subject') {
        if (isVerb && subject.length > 0) {
          phase = 'verb';
          verb.push(term.text);
        } else {
          subject.push(term.text);
        }
      } else if (phase === 'verb') {
        if (isVerb || term.pos === 'Adverb' || term.pos === 'Negative') {
          verb.push(term.text);
        } else {
          phase = 'object';
          object.push(term.text);
        }
      } else {
        object.push(term.text);
      }
    });

    if (subject.length > 0) {
      chunks.push({ label: '主詞 S', words: subject.join(' ') });
    }
    if (verb.length > 0) {
      chunks.push({ label: '動詞 V', words: verb.join(' ') });
    }
    if (object.length > 0) {
      chunks.push({ label: '受詞/補語 O/C', words: object.join(' ') });
    }

    return chunks;
  }

  // ==================== 文法解說渲染 ====================
  function renderGrammarPatterns(result) {
    grammarPatterns.innerHTML = '';

    if (result.patterns.length === 0) {
      grammarPatterns.innerHTML = '<div class="no-patterns">未偵測到特殊文法結構</div>';
      return;
    }

    result.patterns.forEach(function(pattern) {
      var card = document.createElement('div');
      card.className = 'pattern-card';
      card.innerHTML =
        '<div class="pattern-header">' +
          '<span class="pattern-label">' + escapeHtml(pattern.label) + '</span>' +
        '</div>' +
        '<div class="pattern-description">' + escapeHtml(pattern.description) + '</div>' +
        '<div class="pattern-structure">' +
          '<strong>句型：</strong>' + escapeHtml(pattern.structure) +
        '</div>' +
        '<div class="pattern-example">' +
          '<div class="example-en">' + escapeHtml(pattern.example) + '</div>' +
          '<div class="example-zh">' + escapeHtml(pattern.exampleZh) + '</div>' +
        '</div>' +
        '<div class="pattern-tip">💡 ' + escapeHtml(pattern.tip) + '</div>';

      grammarPatterns.appendChild(card);
    });
  }

  // ==================== 單字查詢 ====================
  async function lookupWord(word) {
    // 清理單字（去除標點符號）
    word = word.replace(/[^a-zA-Z'-]/g, '');
    if (!word) return;

    wordDetailSection.classList.remove('hidden');
    wordDetailContent.innerHTML = '<div class="loading">查詢中...</div>';

    // 滾動到單字區塊
    wordDetailSection.scrollIntoView({ behavior: 'smooth', block: 'start' });

    var data = await window.Dictionary.lookup(word);

    if (!data || data.isFallback) {
      wordDetailContent.innerHTML =
        '<div class="word-header"><span class="word-title">' + escapeHtml(word) + '</span></div>' +
        '<div class="word-fallback">抱歉，找不到此單字的詳細解釋。</div>';
      return;
    }

    var html = '<div class="word-header">';
    html += '<span class="word-title">' + escapeHtml(data.word) + '</span>';
    if (data.phonetic) {
      html += ' <span class="word-phonetic">' + escapeHtml(data.phonetic) + '</span>';
    }
    if (data.audioUrl) {
      html += ' <button class="word-audio-btn" data-audio="' + escapeHtml(data.audioUrl) + '">🔊</button>';
    }
    html += '</div>';

    data.meanings.forEach(function(meaning) {
      html += '<div class="word-meaning">';
      html += '<div class="word-pos-label">' + escapeHtml(meaning.partOfSpeechZh) + ' (' + escapeHtml(meaning.partOfSpeech) + ')</div>';

      meaning.definitions.forEach(function(def, idx) {
        html += '<div class="word-definition">';
        html += '<span class="def-number">' + (idx + 1) + '.</span> ';
        html += escapeHtml(def.definition);
        if (def.example) {
          html += '<div class="def-example">"' + escapeHtml(def.example) + '"</div>';
        }
        html += '</div>';
      });

      html += '</div>';
    });

    wordDetailContent.innerHTML = html;

    // 綁定音頻播放
    var audioBtn = wordDetailContent.querySelector('.word-audio-btn');
    if (audioBtn) {
      audioBtn.addEventListener('click', function() {
        var audio = new Audio(this.getAttribute('data-audio'));
        audio.play();
      });
    }
  }

  function escapeHtml(text) {
    if (!text) return '';
    var div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
})();
