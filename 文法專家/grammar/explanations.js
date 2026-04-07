// 文法專家 - 中文解說對照表
// 詞性標籤和文法規則的中文解說

window.GrammarExplanations = {
  // ==================== 詞性對照表 ====================
  pos: {
    Noun:         { label: '名詞', color: '#3B82F6', bg: '#EFF6FF', description: '表示人、事、物或概念的詞' },
    ProperNoun:   { label: '專有名詞', color: '#3B82F6', bg: '#EFF6FF', description: '特定的人名、地名、機構名等' },
    Verb:         { label: '動詞', color: '#EF4444', bg: '#FEF2F2', description: '表示動作或狀態的詞' },
    PastTense:    { label: '動詞過去式', color: '#EF4444', bg: '#FEF2F2', description: '表示過去發生的動作' },
    PresentTense: { label: '動詞現在式', color: '#EF4444', bg: '#FEF2F2', description: '表示現在的動作或習慣' },
    Gerund:       { label: '動名詞/現在分詞', color: '#EF4444', bg: '#FEF2F2', description: '動詞 + ing 形式' },
    Participle:   { label: '分詞', color: '#EF4444', bg: '#FEF2F2', description: '動詞的分詞形式，可作形容詞用' },
    Infinitive:   { label: '不定詞', color: '#EF4444', bg: '#FEF2F2', description: 'to + 動詞原形' },
    Auxiliary:    { label: '助動詞', color: '#EF4444', bg: '#FEF2F2', description: '輔助主要動詞的詞 (be, have, do)' },
    Modal:        { label: '情態動詞', color: '#EF4444', bg: '#FEF2F2', description: '表示能力、可能、義務等 (can, should, may...)' },
    Copula:       { label: '連綴動詞', color: '#EF4444', bg: '#FEF2F2', description: '連接主詞與補語的動詞 (is, am, are...)' },
    Adjective:    { label: '形容詞', color: '#22C55E', bg: '#F0FDF4', description: '修飾名詞，描述性質或狀態' },
    Comparative:  { label: '比較級', color: '#22C55E', bg: '#F0FDF4', description: '兩者比較時使用 (-er / more + adj)' },
    Superlative:  { label: '最高級', color: '#22C55E', bg: '#F0FDF4', description: '三者以上最高程度 (-est / most + adj)' },
    Adverb:       { label: '副詞', color: '#A855F7', bg: '#FAF5FF', description: '修飾動詞、形容詞或其他副詞' },
    Preposition:  { label: '介系詞', color: '#F97316', bg: '#FFF7ED', description: '表示位置、方向、時間等關係 (in, on, at, by...)' },
    Determiner:   { label: '限定詞', color: '#6B7280', bg: '#F9FAFB', description: '限定名詞的詞 (the, a, an, this, that...)' },
    Conjunction:  { label: '連接詞', color: '#14B8A6', bg: '#F0FDFA', description: '連接詞語或句子 (and, but, or, because...)' },
    Pronoun:      { label: '代名詞', color: '#6366F1', bg: '#EEF2FF', description: '代替名詞的詞 (he, she, it, they...)' },
    Negative:     { label: '否定詞', color: '#6B7280', bg: '#F9FAFB', description: '表示否定 (not, never, no...)' },
    QuestionWord: { label: '疑問詞', color: '#6B7280', bg: '#F9FAFB', description: '用於提問 (what, who, where, when...)' },
    Abbreviation: { label: '縮寫', color: '#6B7280', bg: '#F9FAFB', description: '縮寫形式' },
    Expression:   { label: '慣用語', color: '#6B7280', bg: '#F9FAFB', description: '固定的慣用表達' },
    Value:        { label: '數值', color: '#6B7280', bg: '#F9FAFB', description: '數字或數量' },
    Cardinal:     { label: '基數', color: '#6B7280', bg: '#F9FAFB', description: '基數詞 (one, two, three...)' },
    Ordinal:      { label: '序數', color: '#6B7280', bg: '#F9FAFB', description: '序數詞 (first, second, third...)' }
  },

  // ==================== 文法規則解說 ====================
  patterns: {
    // 時態
    SimplePresentTense: {
      label: '簡單現在式',
      description: '表示事實、習慣或經常性的動作。',
      structure: '主詞 + 動詞原形（第三人稱加 -s/-es）',
      example: 'He walks to school every day.',
      exampleZh: '他每天走路上學。',
      tip: '注意第三人稱單數（he/she/it）動詞要加 -s。'
    },
    SimplePastTense: {
      label: '簡單過去式',
      description: '表示過去某時間發生的動作或狀態。',
      structure: '主詞 + 動詞過去式 (V-ed / 不規則變化)',
      example: 'She wrote a letter yesterday.',
      exampleZh: '她昨天寫了一封信。',
      tip: '不規則動詞需要背誦（write → wrote, go → went）。'
    },
    PresentContinuous: {
      label: '現在進行式',
      description: '表示正在進行的動作。',
      structure: '主詞 + am/is/are + V-ing',
      example: 'They are reading books now.',
      exampleZh: '他們現在正在看書。',
      tip: '中文沒有進行式，英文用 be + V-ing 表示「正在做某事」。'
    },
    PastContinuous: {
      label: '過去進行式',
      description: '表示過去某時間正在進行的動作。',
      structure: '主詞 + was/were + V-ing',
      example: 'I was studying when you called.',
      exampleZh: '你打電話來的時候，我正在讀書。',
      tip: '常與 when/while 搭配，描述過去某時刻正在做的事。'
    },
    PresentPerfect: {
      label: '現在完成式',
      description: '表示過去的動作對現在有影響，或持續到現在的狀態。',
      structure: '主詞 + has/have + 過去分詞 (Vpp)',
      example: 'He has finished the work.',
      exampleZh: '他已經完成了工作。',
      tip: '重點在「現在的結果」，不強調「過去何時」。常搭配 already, yet, just, since, for。'
    },
    PastPerfect: {
      label: '過去完成式',
      description: '表示「過去的過去」，在某個過去時間點之前已完成的動作。',
      structure: '主詞 + had + 過去分詞 (Vpp)',
      example: 'She had left before I arrived.',
      exampleZh: '在我到達之前，她已經離開了。',
      tip: '兩個過去事件，先發生的用過去完成式，後發生的用簡單過去式。'
    },
    FutureTense: {
      label: '未來式',
      description: '表示將要發生的動作或計劃。',
      structure: '主詞 + will + 動詞原形',
      example: 'We will go to the park tomorrow.',
      exampleZh: '我們明天會去公園。',
      tip: 'will 用於預測或臨時決定，be going to 用於已有計劃。'
    },
    FuturePerfect: {
      label: '未來完成式',
      description: '表示在未來某時間點之前將完成的動作。',
      structure: '主詞 + will have + 過去分詞 (Vpp)',
      example: 'By next year, he will have graduated.',
      exampleZh: '到明年，他將已經畢業了。',
      tip: '常與 by + 未來時間 搭配使用。'
    },

    // 語態
    PassiveVoice: {
      label: '被動語態',
      description: '主詞是動作的接受者，強調動作本身而非執行者。',
      structure: '主詞 + be動詞 + 過去分詞 (Vpp) [+ by + 執行者]',
      example: 'The book was written by her.',
      exampleZh: '這本書是她寫的。',
      tip: '中文常用「被」字，但英文被動語態的使用頻率比中文高很多。'
    },

    // 動名詞
    GerundAsSubject: {
      label: '動名詞作主詞',
      description: '動詞的 -ing 形式當作名詞，放在句首作為主詞。',
      structure: 'V-ing + 動詞 + ...',
      example: 'Swimming is good exercise.',
      exampleZh: '游泳是很好的運動。',
      tip: '中文直接用動詞作主詞，英文需要加 -ing 變成動名詞。'
    },
    GerundAsObject: {
      label: '動名詞作受詞',
      description: '動詞的 -ing 形式放在動詞後面作為受詞。',
      structure: '主詞 + 動詞 + V-ing',
      example: 'I enjoy reading novels.',
      exampleZh: '我喜歡讀小說。',
      tip: '某些動詞後面只能接動名詞：enjoy, finish, avoid, mind, suggest 等。'
    },
    GerundAfterPreposition: {
      label: '動名詞作介系詞受詞',
      description: '介系詞後面的動詞必須用 -ing 形式。',
      structure: '... 介系詞 + V-ing',
      example: 'She is good at cooking.',
      exampleZh: '她擅長烹飪。',
      tip: '英文規則：介系詞後面只能接名詞或動名詞，不能接原形動詞。'
    },

    // 子句
    NounClauseThat: {
      label: '名詞子句 (that)',
      description: 'that 引導的子句當作名詞使用，可作主詞或受詞。',
      structure: '主詞 + 動詞 + that + 子句',
      example: 'I believe that he is honest.',
      exampleZh: '我相信他是誠實的。',
      tip: '口語中 that 常可省略：I believe he is honest.'
    },
    NounClauseWh: {
      label: '名詞子句 (wh-)',
      description: 'wh- 疑問詞引導的子句當作名詞使用。',
      structure: '主詞 + 動詞 + wh-word + 主詞 + 動詞',
      example: "I don't know what he said.",
      exampleZh: '我不知道他說了什麼。',
      tip: '注意名詞子句用「陳述語序」(what he said)，不是疑問語序 (what did he say)。'
    },
    AdjectiveClause: {
      label: '形容詞子句（關係子句）',
      description: '用關係代名詞引導的子句，修飾前面的名詞。',
      structure: '名詞 + who/which/that + 動詞 + ...',
      example: 'The man who called you is my father.',
      exampleZh: '打電話給你的那個人是我爸爸。',
      tip: '人用 who/that，物用 which/that。中文用「的」來翻譯。'
    },
    AdverbClause: {
      label: '副詞子句',
      description: '用從屬連接詞引導的子句，修飾主要子句的動詞。',
      structure: 'because/when/if/although + 子句, 主要子句',
      example: 'Because it rained, we stayed home.',
      exampleZh: '因為下雨了，我們待在家裡。',
      tip: '副詞子句放句首時要加逗號，放句尾時通常不加。'
    },

    // 子句省略
    ReducedRelativeClausePresent: {
      label: '分詞構句（現在分詞）',
      description: '省略關係代名詞和 be 動詞，用現在分詞 (-ing) 修飾名詞。',
      structure: '名詞 + V-ing + ...',
      example: 'The girl sitting by the window is my sister.',
      exampleZh: '坐在窗邊的女孩是我姐姐。（= The girl who is sitting...）',
      tip: '主動關係用現在分詞 (-ing)。'
    },
    ReducedRelativeClausePast: {
      label: '分詞構句（過去分詞）',
      description: '省略關係代名詞和 be 動詞，用過去分詞 (-ed/Vpp) 修飾名詞。',
      structure: '名詞 + Vpp + ...',
      example: 'The book written by him is famous.',
      exampleZh: '他寫的那本書很有名。（= The book which was written...）',
      tip: '被動關係用過去分詞 (-ed/Vpp)。'
    },
    ParticiplePhrase: {
      label: '分詞構句（句首）',
      description: '分詞片語放在句首，修飾主要子句的主詞。',
      structure: 'V-ing/Vpp + ..., 主詞 + 動詞 + ...',
      example: 'Walking down the street, I saw an old friend.',
      exampleZh: '走在街上時，我看到了一個老朋友。',
      tip: '分詞構句的主詞必須和主要子句的主詞一致，否則就是「懸垂分詞」的錯誤。'
    },

    // 假設語氣
    ConditionalFirst: {
      label: '第一條件句（真實條件）',
      description: '表示可能發生的事情及其結果。',
      structure: 'If + 現在式, 主詞 + will + 動詞原形',
      example: 'If it rains, I will stay home.',
      exampleZh: '如果下雨，我就會待在家裡。',
      tip: 'if 子句用現在式（不用 will），主要子句用 will。'
    },
    ConditionalSecond: {
      label: '第二條件句（假設條件）',
      description: '表示與現在事實相反的假設。',
      structure: 'If + 過去式, 主詞 + would + 動詞原形',
      example: 'If I were rich, I would travel the world.',
      exampleZh: '如果我很有錢，我就會環遊世界。（但我現在沒錢）',
      tip: 'be 動詞在假設語氣中一律用 were（正式用法）。'
    },
    ConditionalThird: {
      label: '第三條件句（過去假設）',
      description: '表示與過去事實相反的假設。',
      structure: 'If + had + Vpp, 主詞 + would have + Vpp',
      example: 'If I had known, I would have helped.',
      exampleZh: '如果我當時知道的話，我就會幫忙了。（但我當時不知道）',
      tip: '這個條件句描述已無法改變的過去，常帶有遺憾的語氣。'
    },

    // 其他
    ComparativeStructure: {
      label: '比較級',
      description: '兩者之間的比較。',
      structure: '主詞 + be/V + 形容詞-er / more + 形容詞 + than + ...',
      example: 'She is taller than her brother.',
      exampleZh: '她比她哥哥高。',
      tip: '短的形容詞加 -er，長的形容詞前面加 more。'
    },
    SuperlativeStructure: {
      label: '最高級',
      description: '三者以上的最高程度。',
      structure: '主詞 + be/V + the + 形容詞-est / most + 形容詞',
      example: 'He is the tallest student in class.',
      exampleZh: '他是班上最高的學生。',
      tip: '最高級前面一定要加 the。'
    },
    InfinitivePhrase: {
      label: '不定詞片語',
      description: 'to + 動詞原形，可作名詞、形容詞或副詞用。',
      structure: 'to + 動詞原形',
      example: 'I want to learn English.',
      exampleZh: '我想要學英文。',
      tip: '不定詞用途廣泛：作受詞 (want to...)、作目的 (go to buy...)、作修飾 (something to eat)。'
    },
    ModalVerb: {
      label: '情態動詞',
      description: '表示能力、可能性、義務或建議。',
      structure: '主詞 + 情態動詞 + 動詞原形',
      example: 'You should study harder.',
      exampleZh: '你應該更用功讀書。',
      tip: '情態動詞後面一定接原形動詞，不加 to、不加 -s。'
    }
  }
};
