// 文法專家 - 單字查詢模組
// 使用 Free Dictionary API (https://dictionaryapi.dev/)

window.Dictionary = {
  cache: {},

  // 查詢單字
  lookup: async function(word) {
    if (!word || !word.trim()) return null;

    word = word.trim().toLowerCase();

    // 先查快取
    if (Dictionary.cache[word]) {
      return Dictionary.cache[word];
    }

    // 嘗試從 chrome.storage.local 讀取快取
    try {
      var stored = await new Promise(function(resolve) {
        chrome.storage.local.get('dict_' + word, function(data) {
          resolve(data['dict_' + word] || null);
        });
      });
      if (stored) {
        Dictionary.cache[word] = stored;
        return stored;
      }
    } catch(e) {
      // 忽略 storage 錯誤
    }

    // 呼叫 API
    try {
      var response = await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(word));

      if (!response.ok) {
        return Dictionary.createFallback(word);
      }

      var data = await response.json();

      if (!data || !data[0]) {
        return Dictionary.createFallback(word);
      }

      var entry = data[0];
      var result = Dictionary.parseEntry(entry);

      // 儲存快取
      Dictionary.cache[word] = result;
      try {
        var storageObj = {};
        storageObj['dict_' + word] = result;
        chrome.storage.local.set(storageObj);
      } catch(e) { /* 忽略 */ }

      return result;

    } catch(e) {
      return Dictionary.createFallback(word);
    }
  },

  // 解析 API 回傳的資料
  parseEntry: function(entry) {
    var result = {
      word: entry.word || '',
      phonetic: '',
      audioUrl: '',
      meanings: []
    };

    // 音標
    if (entry.phonetic) {
      result.phonetic = entry.phonetic;
    } else if (entry.phonetics && entry.phonetics.length > 0) {
      for (var i = 0; i < entry.phonetics.length; i++) {
        if (entry.phonetics[i].text) {
          result.phonetic = entry.phonetics[i].text;
          break;
        }
      }
    }

    // 音檔
    if (entry.phonetics) {
      for (var j = 0; j < entry.phonetics.length; j++) {
        if (entry.phonetics[j].audio) {
          result.audioUrl = entry.phonetics[j].audio;
          break;
        }
      }
    }

    // 詞義
    if (entry.meanings) {
      entry.meanings.forEach(function(meaning) {
        var m = {
          partOfSpeech: meaning.partOfSpeech || '',
          partOfSpeechZh: Dictionary.posToZh(meaning.partOfSpeech),
          definitions: []
        };

        if (meaning.definitions) {
          meaning.definitions.slice(0, 3).forEach(function(def) {
            m.definitions.push({
              definition: def.definition || '',
              example: def.example || ''
            });
          });
        }

        result.meanings.push(m);
      });
    }

    return result;
  },

  // 建立備用結果（API 無法查到時）
  createFallback: function(word) {
    return {
      word: word,
      phonetic: '',
      audioUrl: '',
      meanings: [],
      isFallback: true
    };
  },

  // 英文詞性轉中文
  posToZh: function(pos) {
    var map = {
      'noun': '名詞',
      'verb': '動詞',
      'adjective': '形容詞',
      'adverb': '副詞',
      'pronoun': '代名詞',
      'preposition': '介系詞',
      'conjunction': '連接詞',
      'interjection': '感嘆詞',
      'determiner': '限定詞',
      'abbreviation': '縮寫',
      'exclamation': '感嘆詞'
    };
    return map[(pos || '').toLowerCase()] || pos || '';
  }
};
