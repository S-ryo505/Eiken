/* ========== ママと えいご：6か月カリキュラム ==========
   ・1週＝4回（★の2回が「必須」、のこり2回は できたら）
   ・1回の長さは 30分／15分（★の部分だけ）／5分（ミニ）から えらぶ
   ・英語の音は ぜんぶ 🔊（よみあげ）が 担当。ママは「相手役・ほめ役」
   ・g：ここえいご の かたちあそび（GRAMMAR の番号）、bk：単語の本の Lesson 番号
   ・{name} は 子どもの名前に おきかわる
   ・detail のある週は くわしい台本つき。ない週は 共通の型（かんたん版）で 進められる */
const CRS_START = '2026-12-21';
const CRS_MONTHS = ['1か月め：英語の耳と あいさつ', '2か月め：「これ なあに？」と かず', '3か月め：すき・する・もっている', '4か月め：かぞくや ともだちのこと・しつもんのことば', '5か月め：できる・いま している・じかん', '6か月め：まとめ と ステップアップ'];
const CRS = [
/* ---------------- 1か月め ---------------- */
{ n: 1, m: 1, title: 'あいさつ と きもち', goal: '英語で あいさつして、いまの きもちを 言える', g: [0], bk: [2],
  key: [['Hello! / Hi!', 'こんにちは／やあ'], ['How are you?', 'げんき？（ごきげんいかが？）'], ["I'm happy. / I'm hungry. / I'm sleepy.", 'うれしい／おなかすいた／ねむい'], ['Yes, please. / No, thank you.', 'はい、おねがい／いいえ、けっこうです'], ['Goodbye! See you!', 'さようなら／またね']],
  dlg: [['A', 'Hello!', 'こんにちは！'], ['B', 'Hi!', 'やあ！'], ['A', 'How are you?', 'げんき？'], ['B', "I'm hungry.", 'おなかすいた。'], ['A', 'Pizza?', 'ピザは？'], ['B', 'Yes, please!', 'はい、ください！']],
  detail: {
    intro: ['今週は「あいさつ」と「いまの きもち」。英語の授業の入口として、毎回のはじまりの合図（Hello! How are you?）をここで作ります。', 'I\'m は I am をちぢめた形です。文法の説明はまだしなくてOK。「アイム」のかたまりで覚えれば十分です。'],
    use: { title: 'きもち カード ごっこ', how: ['ママが 顔で きもちを 表す（にこにこ／おなかをさする／あくび）', 'ママ：「How are you?」（🔊を押してもOK）', '{name}：顔を見て「I\'m happy.」など', '交代して、{name}が顔をつくり ママが答える'],
      say: ['「ママの顔を見て、英語でなんて言うか当ててみて」', '「おしい！ もう1回 🔊 きいてみよう」'] },
    game: { name: 'レストラン ごっこ（本の Lesson 2）', how: ['本の Lesson 2（たべもの）の ことばを 下の 🔊 で聞く', 'ママが店員さん：「How are you?」→ {name}「I\'m hungry.」', 'ママ：「Pizza?」→ {name}「Yes, please!」か「No, thank you.」', 'ほしい物が出るまで 続ける。最後は交代して {name} が店員さん'] },
    check: [['朝、ママに会ったら？', 'Good morning!'], ['「げんき？」は英語で？', 'How are you?'], ['おなかがすいているときは？', "I'm hungry."], ['「ピザいる？」と言われて、ほしいとき', 'Yes, please.'], ['いらないとき', 'No, thank you.'], ['さよならのとき', 'Goodbye! / See you!']],
    tips: ['今週から、家の「おはよう」を Good morning! に。1日5秒で十分です。', '答えが日本語になっても OK。「英語だと？」と 🔊 を押して いっしょに まねすれば大丈夫。', '正しく言えたら 具体的にほめる（「hungry の言い方、🔊とそっくり！」）。']
  } },
{ n: 2, m: 1, title: 'じこしょうかい', goal: '名前と年を 英語で言えて、相手にも 聞ける', g: [0], bk: [3],
  key: [["What's your name?", 'おなまえは？'], ['My name is {name}.', 'わたしの名前は {name} です'], ['How old are you?', 'なんさい？'], ["I'm ten.", '10さいです（9さいなら nine）'], ['Nice to meet you.', 'はじめまして（よろしくね）']],
  dlg: [['A', "Hello! What's your name?", 'こんにちは！ おなまえは？'], ['B', 'My name is {name}.', 'わたしの名前は {name} です。'], ['A', 'Nice to meet you.', 'はじめまして。'], ['B', 'Nice to meet you, too.', 'こちらこそ。'], ['A', 'How old are you?', 'なんさい？'], ['B', "I'm ten.", '10さいです。']],
  extra: [['one', '1'], ['two', '2'], ['three', '3'], ['four', '4'], ['five', '5'], ['six', '6'], ['seven', '7'], ['eight', '8'], ['nine', '9'], ['ten', '10']],
  detail: {
    intro: ['今週は「じこしょうかい」。英検でも学校でも いちばん使う 型です。', 'I\'m ten.（10さい）の ten は数字。1〜10 の 数も いっしょに 聞いておきます（本の Lesson 8 で あとから しっかりやります）。'],
    use: { title: 'ぬいぐるみ インタビュー', how: ['ぬいぐるみを1つ用意。ママが ぬいぐるみ役', 'ぬいぐるみ：「Hello! What\'s your name?」（🔊を押す）', '{name}：「My name is {name}.」', 'ぬいぐるみ：「Nice to meet you.」→ {name}：「Nice to meet you, too.」', '交代して、{name} が ぬいぐるみに 名前を聞く（ぬいぐるみの名前を つけてあげる）'],
      say: ['「この子、英語しか わからないんだって。おしえてあげて」', '「Nice to meet you は、はじめましての あいさつだよ」'] },
    game: { name: 'すうじ ジャンプ', how: ['下の 1〜10 の 🔊 を ママがランダムに押す', '{name} は その数だけ ジャンプ（または手をたたく）', '慣れたら 🔊 なしで ママが「three!」と言ってみる（ママの発音でも OK）', '最後に「How old are you?」→「I\'m ten.」で 終わる'] },
    check: [['名前を聞くときは？', "What's your name?"], ['自分の名前を言うと？', 'My name is {name}.'], ['「はじめまして」は？', 'Nice to meet you.'], ['なんさい？と聞かれたら', "I'm ten."], ['ママが「five」と言ったら いくつ？', '5'], ['朝のあいさつ（先週）', 'Good morning!']],
    tips: ['毎回の はじまりは 先週と同じ「Hello! How are you?」。続けることで 型が 体に入ります。', 'ママの英語の発音は 気にしなくて大丈夫。正しい音は 🔊 がいつでも出せます。']
  } },
{ n: 3, m: 1, title: 'ABC の 音 と 「〜なの？」', goal: 'アルファベットの「名前」と「音」が ちがうと 気づく。Are you 〜? に 答えられる', g: [0], bk: [4],
  key: [['A is for apple.', 'A は アップルの A'], ['Are you happy?', 'うれしい？（あなたは〜なの？）'], ['Yes, I am.', 'うん、そうだよ'], ["No, I'm not.", 'ううん、ちがうよ'], ["It's red.", 'それは 赤だよ']],
  dlg: [['A', 'Are you happy?', 'うれしい？'], ['B', 'Yes, I am!', 'うん！'], ['A', 'Are you sleepy?', 'ねむい？'], ['B', "No, I'm not. I'm hungry!", 'ううん。おなかすいた！']],
  app: 'abc',
  detail: {
    intro: ['今週は 2つ。①アルファベットには「名前（エー）」と「音（ア）」がある。②「Are you 〜?（〜なの？）」の 聞き方と 答え方。', 'You are 〜（あなたは〜）を ひっくり返すと Are you 〜?（〜なの？）。答えは Yes, I am. / No, I\'m not.。ここえいご の かたちあそび「〜です」と つながっています。'],
    use: { title: 'ABC の 音さがし（ここえいご の ABC）', how: ['下の「ABC を ひらく」で ここえいご の ABC 画面へ', '1回目は A〜M、2回目は N〜Z だけでOK。文字を押すと「名前 → ことば → ゆっくり」の順に 読みます', 'ママ：「A の 名前は エー。でも apple の 最初は ア だね」', '{name} に「B の音は？」と聞いて、ことばの最初の音を まねしてもらう'],
      say: ['「名前と 音が ちがう文字、ほかにも あるかな？」', '「英語の文字は 2つの顔を 持ってるんだよ」'] },
    game: { name: 'いろ あて（本の Lesson 4）', how: ['ママが 部屋の中の物を指して「What color?」', '{name}：「It\'s red.」など（わからなければ 下の 🔊 で 色を聞く）', 'ママ：「Are you happy?」と ときどき 聞いて、Yes, I am. / No, I\'m not. で 答える', '最後に 色の 最初の音あて：red は「ル」→ R、blue は「ブ」→ B'] },
    check: [['apple の 最初の文字は？', 'A'], ['「うれしいの？」と英語で聞くと？', 'Are you happy?'], ['うれしいとき 答えは？', 'Yes, I am.'], ['ちがうとき 答えは？', "No, I'm not."], ['りんごの色は？', "It's red."]],
    tips: ['ABC は ここえいご の ABC 画面が 先生役。ママは「どれ押す？」と 選ばせる係で十分です。', '色や きもちは 生活の中で使えます（服を着るとき「What color?」）。']
  } },
{ n: 4, m: 1, title: 'からだ と 1か月の まとめ', goal: 'Touch your 〜! で あそべる。じこしょうかいを 3文で 言える', g: [0], bk: [5],
  key: [['Touch your nose!', 'はなを さわって！'], ['I am {name}. You are Mama.', 'わたしは {name}。あなたは ママ'], ["I'm {name}. I'm ten. I'm happy.", 'じこしょうかい 3文'], ['Good job!', 'よくできました！']],
  dlg: [['A', "Hello! I'm Mama.", 'こんにちは！ ママです。'], ['B', "Hi! I'm {name}.", 'やあ！ {name} です。'], ['A', 'Are you happy today?', 'きょうは うれしい？'], ['B', 'Yes, I am!', 'うん！'], ['A', 'Touch your head!', 'あたまを さわって！'], ['B', 'OK!', 'いいよ！']],
  detail: {
    intro: ['今週は からだの ことばで「Touch your 〜!（〜をさわって）」ゲーム。命令の文は ここえいご の「うごき」でも 出てきます。', '最後の回は 1か月の まとめ。じこしょうかい 3文（I\'m 〜. I\'m ten. I\'m happy.）が 言えたら 1か月め クリアです。'],
    use: { title: 'からだの ことば（本の Lesson 5）', how: ['下の 本の ことば（head, nose, ear, mouth, eye…）を 🔊 で聞く', 'ママ：「Touch your nose!」→ {name} が はなを さわる', '交代して {name} が 言う。ママは ときどき わざと まちがえる（{name} に「No!」と 言ってもらう）'],
      say: ['「ママ、まちがえてない？ 英語で教えて」', '「nose（ノウズ）って 🔊 だと どう聞こえる？」'] },
    game: { name: 'サイモン セッズ', how: ['「Simon says, touch your nose!」のときだけ さわる。「Simon says」が ないときは 動いちゃダメ', '最初は ママが言う（下の 🔊 を押してもOK）。3回まちがえたら 交代', 'ことばを Lesson 5 から どんどん 足していく'] },
    check: [['じこしょうかい（名前）', "I'm {name}."], ['じこしょうかい（年）', "I'm ten."], ['じこしょうかい（きもち）', "I'm happy."], ['「はなを さわって！」', 'Touch your nose!'], ['「げんき？」と聞かれたら（1週め）', "I'm fine. / I'm happy."], ['「はじめまして」（2週め）', 'Nice to meet you.']],
    tips: ['1か月め おつかれさまでした。チェックで 4つ以上 ◯なら 十分。△は 2か月めの ウォームアップで ときどき 聞けば大丈夫。', 'ここえいご の ⚙️ → おうちの人モード の グラフで、ふだんの 勉強の様子も 見られます。']
  } },
/* ---------------- 2か月め ---------------- */
{ n: 5, m: 2, title: 'これ なあに？', goal: "What's this? に It's a 〜. で 答えられる（a と an の ちがいに 気づく）", g: [0, 1], bk: [6],
  key: [["What's this?", 'これは なあに？'], ["It's a T-shirt.", 'それは Tシャツです'], ["It's an apple.", 'それは りんごです（a・i・u・e・o の音の前は an）']],
  dlg: [['A', "What's this?", 'これ なあに？'], ['B', "It's a jacket.", 'ジャケットだよ。'], ['A', "What's this?", 'これは？'], ['B', "It's an apple!", 'りんごだよ！']] },
{ n: 6, m: 2, title: 'うごきの ことば', goal: 'Stand up. / Sit down. などの 指示を 聞いて 動ける・言える', g: [], bk: [7],
  key: [['Stand up, please.', '立ってください'], ['Sit down, please.', 'すわってください'], ["Let's jump!", 'ジャンプしよう！']],
  dlg: [['A', 'Stand up, please.', '立ってね。'], ['B', 'OK!', 'いいよ！'], ['A', "Let's jump!", 'ジャンプしよう！'], ['B', "Yes, let's!", 'しよう！']] },
{ n: 7, m: 2, title: 'かず と 国', goal: 'How many 〜? に 数で 答えられる。2つ以上は s が つくと 気づく', g: [2], bk: [8, 9],
  key: [['How many dogs?', '犬は 何びき？'], ['Three dogs.', '3びき'], ["I'm from Japan.", '日本から 来ました']],
  dlg: [['A', 'How many apples?', 'りんごは いくつ？'], ['B', 'Five apples.', '5こ。'], ['A', 'Where are you from?', 'どこから 来たの？'], ['B', "I'm from Japan.", '日本です。']] },
{ n: 8, m: 2, title: 'かぞく と 2か月の まとめ', goal: 'This is my 〜. で 家族を しょうかいできる', g: [0], bk: [10],
  key: [['This is my mother.', 'こちらは わたしの お母さんです'], ['This is my sister.', 'こちらは わたしの 姉（妹）です'], ['Who is this?', 'この人 だれ？']],
  dlg: [['A', 'Who is this?', 'この人 だれ？'], ['B', 'This is my father.', 'わたしの お父さんだよ。'], ['A', 'Who is this?', 'こっちは？'], ['B', 'This is my sister.', 'わたしの 姉だよ。']] },
/* ---------------- 3か月め ---------------- */
{ n: 9, m: 3, title: 'すき（I like）', goal: 'I like 〜. で すきな物を 言える', g: [3], bk: [11, 12],
  key: [['I like dogs.', '犬が すきです'], ['I like ice cream.', 'アイスが すきです'], ['Me, too!', 'わたしも！']],
  dlg: [['A', 'I like cats.', 'ねこが すき。'], ['B', 'Me, too!', 'わたしも！'], ['A', 'I like pizza.', 'ピザが すき。'], ['B', 'I like ice cream!', 'わたしは アイス！']] },
{ n: 10, m: 3, title: 'すき？（Do you like）', goal: 'Do you like 〜? と 聞いて、Yes, I do. / No, I don\'t. で 答えられる', g: [3], bk: [13, 14],
  key: [['Do you like milk?', 'ぎゅうにゅう すき？'], ['Yes, I do.', 'うん、すき'], ["No, I don't.", 'ううん、すきじゃない']],
  dlg: [['A', 'Do you like milk?', 'ぎゅうにゅう すき？'], ['B', 'Yes, I do.', 'うん。'], ['A', 'Do you like tomatoes?', 'トマトは？'], ['B', "No, I don't.", 'ううん。']] },
{ n: 11, m: 3, title: 'もっている・する', goal: 'I have 〜. / I play 〜. が 言える', g: [3], bk: [15, 16],
  key: [['I have a bag.', 'かばんを 持っています'], ['I play the piano.', 'ピアノを ひきます'], ['Do you have a pen?', 'ペン 持ってる？']],
  dlg: [['A', 'Do you have a pencil?', 'えんぴつ 持ってる？'], ['B', 'Yes, I do. Here you are.', 'うん、はいどうぞ。'], ['A', 'Thank you!', 'ありがとう！'], ['B', "You're welcome.", 'どういたしまして。']] },
{ n: 12, m: 3, title: 'しない と 3か月の まとめ', goal: "I don't 〜. と What do you like? が 言える", g: [3], bk: [17],
  key: [["I don't like carrots.", 'にんじんは すきじゃない'], ['What do you like?', 'なにが すき？'], ['I like music.', '音楽が すき']],
  dlg: [['A', 'What do you like?', 'なにが すき？'], ['B', 'I like music.', '音楽が すき。'], ['A', 'Do you like carrots?', 'にんじんは？'], ['B', "No, I don't.", 'すきじゃない。']] },
/* ---------------- 4か月め ---------------- */
{ n: 13, m: 4, title: 'かれ・かのじょ', goal: 'He is 〜. / She is 〜. で ほかの人を しょうかいできる', g: [0], bk: [18, 19],
  key: [['He is my friend.', 'かれは わたしの 友だちです'], ['She is my teacher.', 'かのじょは わたしの 先生です'], ['Is she kind?', 'かのじょは やさしい？']],
  dlg: [['A', 'Who is he?', 'かれは だれ？'], ['B', 'He is my friend, Ken.', '友だちの ケンだよ。'], ['A', 'Is he kind?', 'やさしい？'], ['B', 'Yes, he is.', 'うん、やさしい。']] },
{ n: 14, m: 4, title: 'かれは 〜する（s がつく）', goal: 'He likes 〜. / She plays 〜. の s に 気づく', g: [4], bk: [20, 21],
  key: [['She plays the piano.', 'かのじょは ピアノを ひきます'], ['He likes soccer.', 'かれは サッカーが すきです'], ['Does she like cats?', 'かのじょは ねこが すき？']],
  dlg: [['A', 'Does your sister play tennis?', 'お姉さんは テニスするの？'], ['B', 'Yes, she does.', 'うん、するよ。'], ['A', 'Does she like music?', '音楽は すき？'], ['B', 'Yes. She plays the piano.', 'うん。ピアノを ひくよ。']] },
{ n: 15, m: 4, title: 'どこ？ なに？', goal: 'Where is 〜? / What color 〜? と 聞ける', g: [7], bk: [22],
  key: [['Where is my bag?', 'わたしの かばんは どこ？'], ["It's on the desk.", 'つくえの 上だよ'], ['What color is it?', 'それは 何色？']],
  dlg: [['A', 'Where is my cap?', 'ぼうし どこ？'], ['B', "It's on the chair.", 'いすの 上だよ。'], ['A', 'What color is it?', '何色？'], ['B', "It's blue.", '青だよ。']] },
{ n: 16, m: 4, title: 'だれ？ いつ？ と 4か月の まとめ', goal: 'Who 〜? / When 〜? と 聞ける', g: [7], bk: [23],
  key: [['Who is that girl?', 'あの 女の子は だれ？'], ['When is your birthday?', 'たんじょうびは いつ？'], ["It's in June.", '6月だよ']],
  dlg: [['A', 'When is your birthday?', 'たんじょうびは いつ？'], ['B', "It's in June.", '6月だよ。'], ['A', 'Who is that?', 'あれは だれ？'], ['B', "That's my teacher.", 'わたしの 先生だよ。']] },
/* ---------------- 5か月め ---------------- */
{ n: 17, m: 5, title: 'できる（can）', goal: "I can 〜. / I can't 〜. が 言える", g: [5], bk: [24],
  key: [['I can swim.', 'わたしは およげます'], ["I can't ski.", 'スキーは できません'], ['I can run fast.', 'はやく 走れます']],
  dlg: [['A', 'I can swim.', 'わたし およげるよ。'], ['B', 'Wow! I can swim, too.', 'すごい！ わたしも。'], ['A', 'I can\'t ski.', 'スキーは できないの。'], ['B', 'Me, neither.', 'わたしも できない。']] },
{ n: 18, m: 5, title: 'できる？（Can you）', goal: 'Can you 〜? と 聞いて 答えられる', g: [5], bk: [25, 26],
  key: [['Can you cook?', 'りょうり できる？'], ['Yes, I can.', 'うん、できる'], ["No, I can't.", 'ううん、できない']],
  dlg: [['A', 'Can you see the lion?', 'ライオン 見える？'], ['B', 'Yes, I can.', 'うん、見える。'], ['A', 'Can you see the panda?', 'パンダは？'], ['B', "No, I can't.", 'ううん、見えない。']] },
{ n: 19, m: 5, title: 'いま している（〜ing）', goal: 'What are you doing? に I\'m 〜ing. で 答えられる', g: [6], bk: [27],
  key: [['What are you doing?', 'なにを してるの？'], ["I'm reading.", '本を 読んでいるよ'], ['The cow is eating.', 'うしが 食べている']],
  dlg: [['A', 'What are you doing?', 'なに してるの？'], ['B', "I'm drawing a cow.", 'うしを かいてるの。'], ['A', 'Nice!', 'いいね！'], ['B', 'Thank you!', 'ありがとう！']] },
{ n: 20, m: 5, title: 'じかん と 曜日', goal: 'What time is it? / What day is it? に 答えられる', g: [7], bk: [28, 29],
  key: [['What time is it?', 'なんじ？'], ["It's seven.", '7時です'], ['What day is it today?', 'きょうは 何曜日？'], ["It's Monday.", '月曜日です']],
  dlg: [['A', 'What time is it?', 'なんじ？'], ['B', "It's eight.", '8時だよ。'], ['A', 'What day is it today?', 'きょうは 何曜日？'], ['B', "It's Friday!", '金曜日！']] },
/* ---------------- 6か月め ---------------- */
{ n: 21, m: 6, title: 'のりもの と ロング じこしょうかい', goal: 'じこしょうかいを 5文で 言える（I like / I can をつかう）', g: [0, 3, 5], bk: [30, 31],
  key: [["I'm {name}. I'm ten.", 'じこしょうかい①'], ['I like cats. I can swim.', 'じこしょうかい②'], ['I go to school by bus.', 'バスで 学校に 行きます']],
  dlg: [['A', 'How do you go to school?', 'どうやって 学校に行くの？'], ['B', 'I walk.', '歩いて 行くよ。'], ['A', 'Do you like trains?', '電車 すき？'], ['B', 'Yes, I do!', 'うん！']] },
{ n: 22, m: 6, title: 'しごと と ゆめ', goal: 'What do you want to be? に I want to be 〜. で 答えられる', g: [3], bk: [32],
  key: [['What do you want to be?', 'なにに なりたい？'], ['I want to be a doctor.', '医者に なりたい'], ['That\'s nice!', 'すてきだね！']],
  dlg: [['A', 'What do you want to be?', 'なにに なりたい？'], ['B', 'I want to be a singer.', '歌手に なりたい。'], ['A', "That's nice!", 'すてき！'], ['B', 'Thank you!', 'ありがとう！']] },
{ n: 23, m: 6, title: 'そら と うちゅう', goal: 'Look! It\'s 〜. で 見たものを 伝えられる', g: [0], bk: [33, 34],
  key: [["Look! It's a rainbow.", '見て！ にじだよ'], ['The sun is hot.', '太陽は あつい'], ['The moon is beautiful.', '月が きれい']],
  dlg: [['A', 'Look! It\'s a rainbow!', '見て！ にじ！'], ['B', 'Wow! It\'s beautiful.', 'わあ！ きれい。'], ['A', 'How many colors?', '何色ある？'], ['B', 'Seven colors!', '7色！']] },
{ n: 24, m: 6, title: 'わたしの 1日 と 6か月の まとめ', goal: '1日の生活を 3文で 言える', g: [3, 8], bk: [35],
  key: [['I get up at seven.', '7時に おきます'], ['I eat breakfast.', '朝ごはんを 食べます'], ['I go to bed at nine.', '9時に ねます']],
  dlg: [['A', 'What time do you get up?', 'なんじに おきるの？'], ['B', 'I get up at seven.', '7時に おきるよ。'], ['A', 'What time do you go to bed?', 'なんじに ねるの？'], ['B', 'I go to bed at nine.', '9時に ねるよ。']] },
/* ---------------- 予備 ---------------- */
{ n: 25, m: 6, title: '予備①：すきな週を もう1回', goal: 'これまでで △が多かった週を えらんで もう1回', g: [], bk: [], spare: true,
  key: [['Hello! How are you?', 'こんにちは！ げんき？'], ["I'm {name}. I like cats. I can swim.", 'じこしょうかい']],
  dlg: [['A', 'Hello! How are you?', 'こんにちは！ げんき？'], ['B', "I'm happy!", 'うれしい！'], ['A', 'What do you like?', 'なにが すき？'], ['B', 'I like music.', '音楽が すき。']] },
{ n: 26, m: 6, title: '予備②：英語で しょうかい ビデオ', goal: 'じこしょうかい・すきな物・できることを スマホで 動画にとる', g: [], bk: [], spare: true,
  key: [["Hi! I'm {name}.", 'やあ！ {name} です'], ['I like ice cream. I can dance.', 'アイスが すき。ダンスが できる'], ['Thank you for watching!', '見てくれて ありがとう！']],
  dlg: [['A', 'Hi! Who are you?', 'やあ！ あなたは？'], ['B', "I'm {name}. I'm ten.", '{name}、10さいです。'], ['A', 'What can you do?', 'なにが できる？'], ['B', 'I can dance!', 'ダンスが できるよ！']] },
];
/* 共通の あそび（くわしい台本が ない週に 順番に つかう）。本の ことばを つかう */
const CRS_GAMES = [
  { name: 'ことば タッチ', how: ['本の ことばを 下に 並べる（画面を2人で見る）', 'ママが 🔊 を押して、{name} が その絵を さわる', '5こ できたら 交代。{name} が 🔊 を押して ママが さわる'] },
  { name: 'なくなったのは どれ？', how: ['本の ことばから 4つ えらんで 紙に 絵か 字で 書く', '{name} が 目をつぶっている間に 1枚 かくす', 'ママ：「What\'s missing?（なにが ない？）」→ {name} が 英語で 答える'] },
  { name: 'ジェスチャー あて', how: ['ママが 本の ことばを 1つ 動きで 表す', '{name} が 英語で 当てる（わからなければ 🔊 から えらぶ）', '交代する'] },
  { name: 'ミニ ビンゴ', how: ['紙に 3×3 の マスを 書き、本の ことばから 9つ えらんで 書く（絵でもOK）', 'ママが 🔊 を ランダムに 押す', '1列 そろったら「Bingo!」'] },
  { name: 'ぬいぐるみ インタビュー', how: ['ぬいぐるみを 1つ用意。ママが ぬいぐるみ役', '今週の 文（上の 🔊）で ぬいぐるみに 質問する', 'ぬいぐるみの 答えを {name} が 日本語で 教えてくれる'] },
];
