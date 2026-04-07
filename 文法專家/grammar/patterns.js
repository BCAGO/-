// 文法專家 - 句型偵測規則
// 分析句子中的文法結構

window.GrammarPatterns = {
  // 分析所有句子，回傳偵測到的文法模式陣列
  detectAll: function(doc) {
    var results = [];
    var sentences = doc.sentences();

    sentences.forEach(function(sentence) {
      var terms = sentence.terms().json();
      var text = sentence.text();
      var found;

      // 時態偵測
      found = GrammarPatterns.detectTense(sentence, terms, text);
      if (found.length > 0) results = results.concat(found);

      // 被動語態
      found = GrammarPatterns.detectPassive(sentence, terms, text);
      if (found) results.push(found);

      // 動名詞
      found = GrammarPatterns.detectGerund(terms, text);
      if (found.length > 0) results = results.concat(found);

      // 子句
      found = GrammarPatterns.detectClauses(terms, text);
      if (found.length > 0) results = results.concat(found);

      // 子句省略 / 分詞構句
      found = GrammarPatterns.detectReducedClauses(terms, text);
      if (found.length > 0) results = results.concat(found);

      // 假設語氣
      found = GrammarPatterns.detectConditional(terms, text);
      if (found) results.push(found);

      // 比較級/最高級
      found = GrammarPatterns.detectComparison(terms, text);
      if (found.length > 0) results = results.concat(found);

      // 不定詞
      found = GrammarPatterns.detectInfinitive(terms, text);
      if (found) results.push(found);

      // 情態動詞
      found = GrammarPatterns.detectModal(terms, text);
      if (found) results.push(found);
    });

    // 去除重複
    var seen = {};
    return results.filter(function(r) {
      if (seen[r.pattern]) return false;
      seen[r.pattern] = true;
      return true;
    });
  },

  // ==================== 時態偵測 ====================
  detectTense: function(sentence, terms, text) {
    var results = [];
    var hasVerb = false;

    for (var i = 0; i < terms.length; i++) {
      var t = terms[i];
      var tags = t.terms ? t.terms[0].tags : [];
      var word = (t.terms ? t.terms[0].text : t.text || '').toLowerCase();

      // 現在完成式: has/have + past participle
      if ((word === 'has' || word === 'have') && i + 1 < terms.length) {
        var nextTags = terms[i+1].terms ? terms[i+1].terms[0].tags : [];
        if (nextTags.indexOf('PastTense') >= 0 || nextTags.indexOf('Participle') >= 0) {
          results.push({ pattern: 'PresentPerfect', highlight: [i, i+1] });
          hasVerb = true;
          continue;
        }
      }

      // 過去完成式: had + past participle
      if (word === 'had' && i + 1 < terms.length) {
        var nextTags2 = terms[i+1].terms ? terms[i+1].terms[0].tags : [];
        if (nextTags2.indexOf('PastTense') >= 0 || nextTags2.indexOf('Participle') >= 0) {
          results.push({ pattern: 'PastPerfect', highlight: [i, i+1] });
          hasVerb = true;
          continue;
        }
      }

      // 未來完成式: will have + past participle
      if (word === 'will' && i + 2 < terms.length) {
        var nextWord = (terms[i+1].terms ? terms[i+1].terms[0].text : '').toLowerCase();
        if (nextWord === 'have') {
          var nextTags3 = terms[i+2].terms ? terms[i+2].terms[0].tags : [];
          if (nextTags3.indexOf('PastTense') >= 0 || nextTags3.indexOf('Participle') >= 0) {
            results.push({ pattern: 'FuturePerfect', highlight: [i, i+1, i+2] });
            hasVerb = true;
            continue;
          }
        }
      }

      // 未來式: will + verb
      if (word === 'will' && i + 1 < terms.length) {
        var nextTags4 = terms[i+1].terms ? terms[i+1].terms[0].tags : [];
        if (nextTags4.indexOf('Verb') >= 0 || nextTags4.indexOf('Infinitive') >= 0) {
          results.push({ pattern: 'FutureTense', highlight: [i, i+1] });
          hasVerb = true;
          continue;
        }
      }

      // 進行式: is/am/are/was/were + gerund (-ing)
      if (['is','am','are','was','were'].indexOf(word) >= 0 && i + 1 < terms.length) {
        var nextTags5 = terms[i+1].terms ? terms[i+1].terms[0].tags : [];
        if (nextTags5.indexOf('Gerund') >= 0) {
          if (word === 'was' || word === 'were') {
            results.push({ pattern: 'PastContinuous', highlight: [i, i+1] });
          } else {
            results.push({ pattern: 'PresentContinuous', highlight: [i, i+1] });
          }
          hasVerb = true;
          continue;
        }
      }

      // 簡單過去式
      if (!hasVerb && tags.indexOf('PastTense') >= 0 && tags.indexOf('Verb') >= 0) {
        results.push({ pattern: 'SimplePastTense', highlight: [i] });
        hasVerb = true;
      }

      // 簡單現在式
      if (!hasVerb && tags.indexOf('PresentTense') >= 0 && tags.indexOf('Verb') >= 0) {
        results.push({ pattern: 'SimplePresentTense', highlight: [i] });
        hasVerb = true;
      }
    }

    return results;
  },

  // ==================== 被動語態偵測 ====================
  detectPassive: function(sentence, terms, text) {
    for (var i = 0; i < terms.length - 1; i++) {
      var word = (terms[i].terms ? terms[i].terms[0].text : '').toLowerCase();
      var nextTags = terms[i+1].terms ? terms[i+1].terms[0].tags : [];

      if (['is','am','are','was','were','been','be','being'].indexOf(word) >= 0) {
        if (nextTags.indexOf('PastTense') >= 0 || nextTags.indexOf('Participle') >= 0) {
          // 排除進行式 (is + -ing 已在時態中處理)
          var nextWord = (terms[i+1].terms ? terms[i+1].terms[0].text : '');
          if (!nextWord.endsWith('ing')) {
            return { pattern: 'PassiveVoice', highlight: [i, i+1] };
          }
        }
      }
    }
    return null;
  },

  // ==================== 動名詞偵測 ====================
  detectGerund: function(terms, text) {
    var results = [];

    if (terms.length === 0) return results;

    // 動名詞作主詞: 句首 -ing 形式
    var firstWord = terms[0].terms ? terms[0].terms[0].text : '';
    var firstTags = terms[0].terms ? terms[0].terms[0].tags : [];
    if (firstWord.endsWith('ing') && firstTags.indexOf('Gerund') >= 0) {
      results.push({ pattern: 'GerundAsSubject', highlight: [0] });
    }

    for (var i = 0; i < terms.length; i++) {
      var tags = terms[i].terms ? terms[i].terms[0].tags : [];
      var word = (terms[i].terms ? terms[i].terms[0].text : '');
      var prevTags = i > 0 ? (terms[i-1].terms ? terms[i-1].terms[0].tags : []) : [];

      // 動名詞作介系詞受詞
      if (word.endsWith('ing') && tags.indexOf('Gerund') >= 0 && prevTags.indexOf('Preposition') >= 0) {
        results.push({ pattern: 'GerundAfterPreposition', highlight: [i-1, i] });
      }

      // 動名詞作受詞 (enjoy/finish/avoid/mind/suggest + -ing)
      var gerundVerbs = ['enjoy','finish','avoid','mind','suggest','consider','practice','keep','quit','deny','imagine','miss','risk','admit','appreciate','delay','dislike','resist'];
      if (i > 0 && word.endsWith('ing') && tags.indexOf('Gerund') >= 0) {
        var prevWord = (terms[i-1].terms ? terms[i-1].terms[0].text : '').toLowerCase();
        if (gerundVerbs.indexOf(prevWord) >= 0) {
          results.push({ pattern: 'GerundAsObject', highlight: [i-1, i] });
        }
      }
    }

    return results;
  },

  // ==================== 子句偵測 ====================
  detectClauses: function(terms, text) {
    var results = [];
    var textLower = text.toLowerCase();

    for (var i = 0; i < terms.length; i++) {
      var word = (terms[i].terms ? terms[i].terms[0].text : '').toLowerCase();

      // 名詞子句 (that) - 動詞 + that + 子句
      if (word === 'that' && i > 0) {
        var prevTags = terms[i-1].terms ? terms[i-1].terms[0].tags : [];
        var prevWord = (terms[i-1].terms ? terms[i-1].terms[0].text : '').toLowerCase();
        var nounClauseVerbs = ['think','believe','know','say','tell','hope','wish','assume','expect','feel','find','hear','realize','see','understand','agree','claim','decide','doubt','explain','imagine','learn','notice','prove','remember','show','suggest','suppose'];
        if (nounClauseVerbs.indexOf(prevWord) >= 0 || prevTags.indexOf('Verb') >= 0) {
          // 檢查 that 後面有子句結構（有主詞+動詞）
          if (i + 2 < terms.length) {
            results.push({ pattern: 'NounClauseThat', highlight: [i] });
            continue;
          }
        }
      }

      // 名詞子句 (wh-)
      var whWords = ['what','how','why','whether','where','when','who','whom'];
      if (whWords.indexOf(word) >= 0 && i > 0) {
        var prevTags2 = terms[i-1].terms ? terms[i-1].terms[0].tags : [];
        var prevWord2 = (terms[i-1].terms ? terms[i-1].terms[0].text : '').toLowerCase();
        if (prevTags2.indexOf('Verb') >= 0 || prevWord2 === "n't" || prevWord2 === 'not') {
          results.push({ pattern: 'NounClauseWh', highlight: [i] });
          continue;
        }
      }

      // 形容詞子句 (關係子句): 名詞 + who/which/that + 動詞
      if (['who','which','whom','whose'].indexOf(word) >= 0 && i > 0) {
        var prevTags3 = terms[i-1].terms ? terms[i-1].terms[0].tags : [];
        if (prevTags3.indexOf('Noun') >= 0 || prevTags3.indexOf('ProperNoun') >= 0 || prevTags3.indexOf('Pronoun') >= 0) {
          results.push({ pattern: 'AdjectiveClause', highlight: [i] });
          continue;
        }
      }

      // that 作為關係代名詞（名詞 + that + 動詞）
      if (word === 'that' && i > 0 && i + 1 < terms.length) {
        var prevTags4 = terms[i-1].terms ? terms[i-1].terms[0].tags : [];
        var nextTags = terms[i+1].terms ? terms[i+1].terms[0].tags : [];
        if ((prevTags4.indexOf('Noun') >= 0 || prevTags4.indexOf('ProperNoun') >= 0) &&
            (nextTags.indexOf('Verb') >= 0 || nextTags.indexOf('Pronoun') >= 0)) {
          results.push({ pattern: 'AdjectiveClause', highlight: [i] });
          continue;
        }
      }
    }

    // 副詞子句
    var advConjunctions = ['because','although','though','unless','while','since','until','before','after','whenever','wherever','whereas'];
    for (var j = 0; j < terms.length; j++) {
      var w = (terms[j].terms ? terms[j].terms[0].text : '').toLowerCase();
      if (advConjunctions.indexOf(w) >= 0) {
        results.push({ pattern: 'AdverbClause', highlight: [j] });
        break;
      }
    }

    return results;
  },

  // ==================== 子句省略 / 分詞構句 ====================
  detectReducedClauses: function(terms, text) {
    var results = [];

    if (terms.length === 0) return results;

    // 句首分詞構句: V-ing/Vpp 開頭 + 逗號 + 主要子句
    var firstWord = terms[0].terms ? terms[0].terms[0].text : '';
    var firstTags = terms[0].terms ? terms[0].terms[0].tags : [];
    if (firstWord.endsWith('ing') && (firstTags.indexOf('Gerund') >= 0 || firstTags.indexOf('Verb') >= 0)) {
      // 檢查後面是否有逗號分隔
      for (var k = 1; k < Math.min(terms.length, 8); k++) {
        var w = terms[k].terms ? terms[k].terms[0].text : '';
        if (w === ',' || w.endsWith(',')) {
          // 確認這不是動名詞作主詞（後面直接接動詞的情況）
          if (k > 1) {
            results.push({ pattern: 'ParticiplePhrase', highlight: [0] });
          }
          break;
        }
      }
    }

    // 名詞後面接 -ing 或 -ed 修飾（省略的關係子句）
    for (var i = 0; i < terms.length - 1; i++) {
      var tags = terms[i].terms ? terms[i].terms[0].tags : [];
      var nextWord = terms[i+1].terms ? terms[i+1].terms[0].text : '';
      var nextTags = terms[i+1].terms ? terms[i+1].terms[0].tags : [];

      if (tags.indexOf('Noun') >= 0 || tags.indexOf('ProperNoun') >= 0) {
        // 名詞 + V-ing (現在分詞修飾)
        if (nextWord.endsWith('ing') && (nextTags.indexOf('Gerund') >= 0 || nextTags.indexOf('Verb') >= 0)) {
          // 排除進行式中的情況 (已被其他規則處理)
          if (i === 0 || (['is','am','are','was','were'].indexOf((terms[i-1].terms ? terms[i-1].terms[0].text : '').toLowerCase()) < 0)) {
            results.push({ pattern: 'ReducedRelativeClausePresent', highlight: [i, i+1] });
          }
        }
        // 名詞 + Vpp (過去分詞修飾)
        if (nextTags.indexOf('PastTense') >= 0 && !nextWord.endsWith('ing')) {
          // 排除被動語態中的 be + Vpp
          if (['is','am','are','was','were'].indexOf((terms[i].terms ? terms[i].terms[0].text : '').toLowerCase()) < 0) {
            results.push({ pattern: 'ReducedRelativeClausePast', highlight: [i, i+1] });
          }
        }
      }
    }

    return results;
  },

  // ==================== 假設語氣偵測 ====================
  detectConditional: function(terms, text) {
    var textLower = text.toLowerCase();
    if (textLower.indexOf('if ') < 0 && textLower.indexOf('if,') < 0) return null;

    var hasWould = textLower.indexOf('would ') >= 0;
    var hasWill = textLower.indexOf('will ') >= 0;
    var hasWouldHave = textLower.indexOf('would have ') >= 0;
    var hasHad = false;

    // 檢查 if 子句中的時態
    var inIfClause = false;
    for (var i = 0; i < terms.length; i++) {
      var word = (terms[i].terms ? terms[i].terms[0].text : '').toLowerCase();
      if (word === 'if') inIfClause = true;
      if (inIfClause && word === ',') inIfClause = false;

      if (inIfClause && word === 'had') hasHad = true;
    }

    if (hasWouldHave && hasHad) {
      return { pattern: 'ConditionalThird', highlight: [] };
    }
    if (hasWould) {
      return { pattern: 'ConditionalSecond', highlight: [] };
    }
    if (hasWill) {
      return { pattern: 'ConditionalFirst', highlight: [] };
    }

    return null;
  },

  // ==================== 比較級/最高級 ====================
  detectComparison: function(terms, text) {
    var results = [];

    for (var i = 0; i < terms.length; i++) {
      var tags = terms[i].terms ? terms[i].terms[0].tags : [];
      var word = (terms[i].terms ? terms[i].terms[0].text : '').toLowerCase();

      if (tags.indexOf('Comparative') >= 0) {
        results.push({ pattern: 'ComparativeStructure', highlight: [i] });
      }
      if (tags.indexOf('Superlative') >= 0) {
        results.push({ pattern: 'SuperlativeStructure', highlight: [i] });
      }
      // more/most + adjective
      if (word === 'more' && i + 1 < terms.length) {
        var nextTags = terms[i+1].terms ? terms[i+1].terms[0].tags : [];
        if (nextTags.indexOf('Adjective') >= 0) {
          results.push({ pattern: 'ComparativeStructure', highlight: [i, i+1] });
        }
      }
      if (word === 'most' && i + 1 < terms.length) {
        var nextTags2 = terms[i+1].terms ? terms[i+1].terms[0].tags : [];
        if (nextTags2.indexOf('Adjective') >= 0) {
          results.push({ pattern: 'SuperlativeStructure', highlight: [i, i+1] });
        }
      }
    }

    return results;
  },

  // ==================== 不定詞偵測 ====================
  detectInfinitive: function(terms, text) {
    for (var i = 0; i < terms.length - 1; i++) {
      var word = (terms[i].terms ? terms[i].terms[0].text : '').toLowerCase();
      var nextTags = terms[i+1].terms ? terms[i+1].terms[0].tags : [];

      if (word === 'to' && (nextTags.indexOf('Verb') >= 0 || nextTags.indexOf('Infinitive') >= 0)) {
        return { pattern: 'InfinitivePhrase', highlight: [i, i+1] };
      }
    }
    return null;
  },

  // ==================== 情態動詞偵測 ====================
  detectModal: function(terms, text) {
    var modals = ['can','could','should','would','may','might','must','shall','ought'];

    for (var i = 0; i < terms.length; i++) {
      var word = (terms[i].terms ? terms[i].terms[0].text : '').toLowerCase();
      if (modals.indexOf(word) >= 0) {
        return { pattern: 'ModalVerb', highlight: [i] };
      }
    }
    return null;
  }
};
