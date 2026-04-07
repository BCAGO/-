// 文法專家 - 核心文法分析引擎
// 使用 compromise.js 進行詞性標注和句型分析

window.GrammarAnalyzer = {
  // 主要分析函式
  analyze: function(text) {
    if (!text || !text.trim()) return null;

    var doc = nlp(text);
    var sentences = doc.sentences();
    var result = {
      rawText: text,
      sentences: [],
      patterns: []
    };

    // 逐句分析
    sentences.forEach(function(sentence) {
      var sentenceData = {
        text: sentence.text(),
        terms: []
      };

      // 取得每個詞的詳細資訊
      var terms = sentence.terms().json();
      terms.forEach(function(term) {
        var termInfo = term.terms ? term.terms[0] : term;
        var tags = termInfo.tags || [];
        var posTag = GrammarAnalyzer.getPrimaryPOS(tags);
        var explanation = window.GrammarExplanations.pos[posTag] || {
          label: '其他',
          color: '#6B7280',
          bg: '#F9FAFB',
          description: ''
        };

        sentenceData.terms.push({
          text: termInfo.text || '',
          pre: termInfo.pre || '',
          post: termInfo.post || '',
          tags: tags,
          pos: posTag,
          posLabel: explanation.label,
          color: explanation.color,
          bg: explanation.bg,
          description: explanation.description
        });
      });

      result.sentences.push(sentenceData);
    });

    // 偵測文法模式
    result.patterns = window.GrammarPatterns.detectAll(doc);

    // 為每個模式加入解說
    result.patterns = result.patterns.map(function(p) {
      var explanation = window.GrammarExplanations.patterns[p.pattern];
      if (explanation) {
        p.label = explanation.label;
        p.description = explanation.description;
        p.structure = explanation.structure;
        p.example = explanation.example;
        p.exampleZh = explanation.exampleZh;
        p.tip = explanation.tip;
      }
      return p;
    }).filter(function(p) {
      return p.label; // 只回傳有解說的模式
    });

    return result;
  },

  // 從 compromise 的 tags 陣列中取得主要詞性
  getPrimaryPOS: function(tags) {
    // 優先順序：特定標籤 > 一般標籤
    var priority = [
      'ProperNoun', 'Modal', 'Auxiliary', 'Copula',
      'Comparative', 'Superlative',
      'Gerund', 'Participle', 'PastTense', 'PresentTense', 'Infinitive',
      'QuestionWord', 'Negative',
      'Pronoun', 'Determiner', 'Preposition', 'Conjunction',
      'Adjective', 'Adverb', 'Verb', 'Noun',
      'Cardinal', 'Ordinal', 'Value',
      'Abbreviation', 'Expression'
    ];

    for (var i = 0; i < priority.length; i++) {
      if (tags.indexOf(priority[i]) >= 0) {
        return priority[i];
      }
    }

    return 'Unknown';
  }
};
