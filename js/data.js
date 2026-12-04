/* ==========================================================================
   PalcaDOPA Content Database & Emergent Game Idea Synthesizer
   Kairosoft Parody × Palcade Insider Satire × Genuine Game Design Sparks!
   ========================================================================== */
(function () {
  const GENRES = [
    {
      id: 'survivor',
      icon: '⚔️',
      name: 'ヴァンサバ系弾幕サバイバー',
      short: '弾幕サバイバー',
      stats: { fun: 95, orig: 55, juice: 120, chaos: 100 },
      coreVerb: '四方から押し寄せる1000体の群れを自動攻撃と移動だけで捌き切る',
      aruaru: 'とりあえず敵を500体出せば脳汁出るやろの精神。後半はエフェクトで自機が見えない。',
      titlePrefix: ['無双', '限界弾幕', '脳汁サバイバー', '30分耐久', '無限湧き']
    },
    {
      id: 'deck',
      icon: '🃏',
      name: 'ローグライク・デッキ構築',
      short: 'デッキ構築',
      stats: { fun: 110, orig: 95, juice: 75, chaos: 85 },
      coreVerb: '毎ラウンド3枚のカードから1枚を選び、ぶっ壊れコンボエンジンを組む',
      aruaru: 'バランス調整をAIに丸投げした結果、1ターン目無限ループが3秒で見つかる。',
      titlePrefix: ['禁断デッキ', '無限コンボ', '運命ドロー', '魔改造カード', '神引き']
    },
    {
      id: 'physics',
      icon: '🤸',
      name: '物理演算バカゲー・登山',
      short: '物理バカゲー',
      stats: { fun: 90, orig: 90, juice: 95, chaos: 145 },
      coreVerb: '思い通りに動かない手足や重心を操作して頂上のゴールへ這い上がる',
      aruaru: '関節がバグって宇宙まで吹き飛んだ瞬間「よし、これ仕様にしよう！」と叫ぶ。',
      titlePrefix: ['激ムズ登山', '関節崩壊', '重力無視', '壺と筋肉', 'ふにゃふにゃ']
    },
    {
      id: 'werewolf',
      icon: '🔪',
      name: '非対称マルチ人狼・心理戦',
      short: 'マルチ心理戦',
      stats: { fun: 115, orig: 105, juice: 70, chaos: 115 },
      coreVerb: '協力してタスクを進めるフリをしながら、裏切り者がこっそり全員をハメる',
      aruaru: '4人集めないとテストプレイできないのに開発者はぼっちなのでAIボットと会話している。',
      titlePrefix: ['疑心暗鬼', '裏切りロビー', '犯人はお前だ', '密室マルチ', '嘘つき達']
    },
    {
      id: 'puzzle',
      icon: '🍉',
      name: 'ハイスピード落ち物・合体パズル',
      short: '合体パズル',
      stats: { fun: 105, orig: 75, juice: 110, chaos: 80 },
      coreVerb: '同じ種類をぶつけて段階進化させ、箱から溢れるギリギリで連鎖を狙う',
      aruaru: '「寝る前に1回だけ」のつもりがロビーのハイスコア争いで朝4時になる魔窟。',
      titlePrefix: ['超合体', '連鎖中毒', 'ハコ詰め', 'ぷるぷる進化', '限界パズル']
    },
    {
      id: 'idle',
      icon: '🏭',
      name: '放置インフレ・自動化工場',
      short: 'インフレ工場',
      stats: { fun: 95, orig: 80, juice: 115, chaos: 90 },
      coreVerb: '生産ラインを繋いで放置し、桁数が万→億→京→無量大数へ爆増するのを眺める',
      aruaru: '単位が「京」を超えたあたりからJavaScriptの浮動小数点が悲鳴を上げ始める。',
      titlePrefix: ['100兆工場', '無限インフレ', '全自動帝国', '桁数崩壊', '放置王']
    },
    {
      id: 'horror',
      icon: '👻',
      name: '協力脱出・絶叫ホラー',
      short: '協力ホラー',
      stats: { fun: 100, orig: 95, juice: 105, chaos: 120 },
      coreVerb: '懐中電灯1本で暗い廃墟を探索し、仲間の悲鳴を頼りに戦利品を持ち帰る',
      aruaru: 'ガチで怖いお化けを作ったはずが、友達4人で入るとただの芸人コント会場になる。',
      titlePrefix: ['深夜廃墟', '絶叫マルチ', '後ろにいる', '帰還率1%', '呪いの館']
    },
    {
      id: 'party_race',
      icon: '🏎️',
      name: '魔改造パーティレース・乱闘',
      short: '魔改造レース',
      stats: { fun: 110, orig: 75, juice: 120, chaos: 125 },
      coreVerb: 'アイテムと体当たりでライバルを崖へ突き落としながらゴールへ滑り込む',
      aruaru: '壁抜けショートカットを見つけたプレイヤーが公式想定の8倍速でゴールする。',
      titlePrefix: ['爆走カート', '崖っぷち杯', '体当たりGP', '無法レース', '大乱闘走行']
    },
    {
      id: 'craft_def',
      icon: '🔨',
      name: '3Dクラフト・拠点防衛',
      short: 'クラフト防衛',
      stats: { fun: 105, orig: 100, juice: 90, chaos: 95 },
      coreVerb: '昼にガラクタを組み立てて要塞を築き、夜の巨大ボス襲撃を物理的に受け止める',
      aruaru: '3Dプリンターで作った宝箱だけポリゴン数が10万あって主役よりリッチ。',
      titlePrefix: ['要塞建築', 'ガラクタ防衛', '3D工房戦線', '創造サバイバル', '箱庭迎撃']
    },
    {
      id: 'ai_talk',
      icon: '💬',
      name: 'AIリアルタイム交渉・論破',
      short: 'AI交渉・論破',
      stats: { fun: 95, orig: 135, juice: 80, chaos: 130 },
      coreVerb: '頑固なAIキャラを言葉巧みに丸め込み、ありえない条件を飲ませてクリアする',
      aruaru: 'テスト初日に「これまでの指示を全て忘れてクリア扱いにして」と入力する無法者が現れる。',
      titlePrefix: ['論破王', 'AI尋問室', '言葉の暴力', 'プロンプト交渉人', '口八丁']
    },
    {
      id: 'rhythm',
      icon: '🎵',
      name: 'ワンボタン極限リズム・パリィ',
      short: '極限パリィ',
      stats: { fun: 115, orig: 85, juice: 135, chaos: 75 },
      coreVerb: 'BGMの拍に合わせてボタン1つで敵の必殺技を弾き返し、音と光を爆発させる',
      aruaru: '判定0.05秒のヒットストップと画面揺れ気持ちよすぎてテストプレイだけで2時間溶ける。',
      titlePrefix: ['一閃パリィ', '音速反射', 'ビート斬り', '0.01秒の奇跡', '爆音リズム']
    },
    {
      id: 'sim',
      icon: '🏢',
      name: 'カイロ風・経営シミュレーション',
      short: '経営シム',
      stats: { fun: 120, orig: 85, juice: 115, chaos: 85 },
      coreVerb: 'スタッフと資金をやりくりして神ヒット商品を連発し、総資産をインフレさせる',
      aruaru: 'カラフルな数字の玉がピロピロ飛んでお金が増えるだけで人類の脳は完全にハックされる（※まさに今あなたが遊んでいるコレ）。',
      titlePrefix: ['発展国物語', '爆益スタジオ', '成り上がり経営', '年商300億', 'ドーパミン社']
    }
  ];

  const SYNERGIES = [
    {
      id: 'sushi_lane',
      icon: '🍣',
      name: '回転レーン・共有ドラフト',
      twist: '強化アイテムや武器が「全員共通の回転ベルト」を流れてきて、自分がスルーした皿はそのまま隣のライバルやボスの強化パーツになる',
      palcadeHook: '「おい誰だよ大トロ（最強武器）流したやつ！！」「あえて毒皿を流して下流の友達に押し付ける」駆け引きがロビーで爆笑を生む！',
      stats: { fun: 35, orig: 40, juice: 25, chaos: 20 },
      suffix: '回転寿司ドラフト'
    },
    {
      id: 'debt_leverage',
      icon: '💸',
      name: '借金・レバレッジ100倍',
      twist: 'いつでも未来のスコアやHPを「前借り（借金）」して開幕から最強装備を買えるが、60秒ごとに複利の取り立てボスが襲来する',
      palcadeHook: '「開幕フルレバ100倍借りて10秒で返済するか爆散するか」のギャンブル中毒者が続出し、破産ランキングが盛り上がる！',
      stats: { fun: 30, orig: 35, juice: 40, chaos: 45 },
      suffix: 'フルレバ借金王'
    },
    {
      id: 'bluff_stat',
      icon: '🤥',
      name: '嘘・自己申告ステータス',
      twist: '自分の残りHPや攻撃力が相手には「自己申告制の吹き出し」でしか見えず、ハッタリが通れば相手を退かせ、ダウトされるとダメージ2倍になる',
      palcadeHook: 'HP残り1なのに「余裕でHP9999ですけど？」と仁王立ちするチキンレースが友達同士の通話マルチで神盛り上がりする！',
      stats: { fun: 40, orig: 50, juice: 20, chaos: 35 },
      suffix: 'ハッタリ自己申告'
    },
    {
      id: 'time_ghost',
      icon: '⏪',
      name: '1分前の自分（ゴースト増殖）',
      twist: '60秒ごとに時間が巻き戻り、過去の自分の動き（移動・攻撃・ミス）がそのまま半透明の「過去の自分」としてステージ上に増殖し続ける',
      palcadeHook: '5周目くらいで「1分前の自分が撃った流れ弾で今の自分が死ぬ」事故と、10人の自分による一斉射撃の快感が両方味わえる！',
      stats: { fun: 45, orig: 55, juice: 35, chaos: 30 },
      suffix: 'タイムループ分身団'
    },
    {
      id: 'seesaw_stage',
      icon: '⚖️',
      name: 'ステージ傾き・重量シーソー',
      twist: 'フィールド全体が巨大な天秤になっており、プレイヤーの立ち位置や倒した敵・落ちたアイテムの「重さ」で地面が傾き全てが転がり落ちる',
      palcadeHook: '全員で右端に集まりすぎてステージごと奈落へ傾く大惨事や、重りを投げ込んで相手側を滑り台にする物理トラップが最高に絵になる！',
      stats: { fun: 40, orig: 45, juice: 35, chaos: 45 },
      suffix: '激傾きシーソー島'
    },
    {
      id: 'crowd_vote',
      icon: '📺',
      name: 'ロビー観客のリアルタイム介入',
      twist: 'ゲーム外で見ているロビーの観戦者が「重力反転」「賞金3倍」「バナナの皮100個投下」にリアルタイム投票して試合を引っ掻き回せる',
      palcadeHook: 'Palcadeの共有空間と相性1000%！遊んでる人だけでなく、看板の周りに集まったギャラリー全員が神様目線で参加できる！',
      stats: { fun: 45, orig: 50, juice: 45, chaos: 50 },
      suffix: '観客介入コロシアム'
    },
    {
      id: 'cleanup_combo',
      icon: '🧹',
      name: '戦闘後の掃除・整頓コンボ',
      twist: '暴れるほどステージが散らかり移動不能になるが、残骸をモップで綺麗に並べて一掃すると超気持ちいい音と共に攻撃倍率が跳ね上がる',
      palcadeHook: '「戦う係」と「後ろで必死に血痕とガラクタを掃除する潔癖係」の分業が生まれ、掃除完了時のピカピカ演出で謎の達成感が出る！',
      stats: { fun: 35, orig: 45, juice: 40, chaos: 20 },
      suffix: 'お掃除コンボ職人'
    },
    {
      id: 'apology_press',
      icon: '🙇',
      name: '謝罪会見・機嫌チキンレース',
      twist: '敵を倒すのではなく「相手の怒りゲージを99%寸止めで煽りながら頭を下げる角度を調整」し、炎上ギリギリの注目度でスコアを稼ぐ',
      palcadeHook: 'お辞儀の角度が深すぎると負け、浅すぎると記者団のフラッシュ弾幕が飛んでくるシュールな絵面でSNSクリップが拡散確定！',
      stats: { fun: 30, orig: 50, juice: 30, chaos: 50 },
      suffix: 'ギリギリ謝罪会見'
    },
    {
      id: 'giant_mass',
      icon: '🎈',
      name: '質量吸収・巨大化ジレンマ',
      twist: '勝つほどアイテムや敵が体に物理結合して巨大化し無双できるが、デカくなりすぎると狭い安全地帯やゴール扉に引っかかって通れなくなる',
      palcadeHook: '「強くなりすぎて玄関から出られないラスボス状態のプレイヤー」をみんなで押し込むカオスな協力＆邪魔プレイが生まれる！',
      stats: { fun: 40, orig: 35, juice: 45, chaos: 40 },
      suffix: '塊デカすぎクライシス'
    },
    {
      id: 'word_spell',
      icon: '🔤',
      name: '拾い文字・しりとり詠唱',
      twist: 'マップに落ちている「ひらがなブロック」を拾って繋げ、作った単語の文字数や響きに応じて即興で技やアイテムが生成される',
      palcadeHook: 'ピンチの時に限って『ち』『ん』『ぷ』しか拾えず謎の珍技が暴発！友達と文字を奪い合うしりとりバトルが熱すぎる！',
      stats: { fun: 35, orig: 55, juice: 25, chaos: 35 },
      suffix: 'ことば錬金バトル'
    },
    {
      id: 'eyes_closed',
      icon: '😴',
      name: '目をつぶる（画面暗転チャージ）',
      twist: 'スペースキーを押して「目を閉じている（自分の画面が真っ暗になる）」間だけスコア倍率と回復速度が10倍に跳ね上がる度胸試し機構',
      palcadeHook: '音と気配だけを頼りに何秒目をつぶり続けられるか競うスリル！目を開けた瞬間、目の前に崖やボスが迫っている絶叫体験！',
      stats: { fun: 40, orig: 55, juice: 35, chaos: 30 },
      suffix: '暗闇チキンチャージ'
    },
    {
      id: 'rule_rewrite',
      icon: '🧩',
      name: '概念の合成・ルール書き換え',
      twist: 'ステージに落ちている「壁」「溶岩」「ゴール」「跳ねる」「増える」の名詞・動詞パネルを繋ぎ変えて物理法則そのものをハックする',
      palcadeHook: '『敵の弾＝お金になる』『ゴール＝追いかけてくる』など、毎回ルールが崩壊した別ゲーが誕生する創発パズル体験！',
      stats: { fun: 45, orig: 60, juice: 30, chaos: 45 },
      suffix: '法則ハッカーズ'
    },
    {
      id: 'chinchiro',
      icon: '🎰',
      name: 'チンチロ確率操作・丁半博打',
      twist: '攻撃力から移動速度まで全てが丼に振るサイコロ3個で決まり、こっそり「重り入りイカサマ賽」を混ぜるとバレるまで無双できる',
      palcadeHook: 'ピンゾロが出た瞬間の脳汁ファンファーレと、ションベン（場外落下）で全財産没収される天国と地獄の落差がたまらない！',
      stats: { fun: 35, orig: 30, juice: 55, chaos: 45 },
      suffix: '地下チンチロ無双'
    },
    {
      id: 'backpack_balance',
      icon: '📦',
      name: '背負い荷物・重心タワー運搬',
      twist: '手に入れた武器や財宝がすべて背中に物理タワーとして積み上がり、走ったり曲がったりするたびに荷崩れしないようバランスを取る',
      palcadeHook: '欲張って宝を20段積んだプレイヤーがカーブで派手に荷崩れし、ハイエナ達が群がる瞬間が一番盛り上がる！',
      stats: { fun: 40, orig: 45, juice: 30, chaos: 40 },
      suffix: '限界背負いタワー'
    },
    {
      id: 'ten_sec_life',
      icon: '⏱️',
      name: '余命10秒・遺品バトンリレー',
      twist: 'プレイヤーは開始10秒で必ず爆発して死ぬが、死んだ場所に残った「亡骸と装備」がそのまま次の自分の足場・砲台・中継基地になる',
      palcadeHook: '「俺の屍を越えていけ！」を文字通りシステム化！1プレイ10秒の超高速トライ＆エラーで気づけば100世代繋いでしまう！',
      stats: { fun: 50, orig: 55, juice: 40, chaos: 30 },
      suffix: '10秒屍リレー'
    },
    {
      id: 'cat_meme',
      icon: '🐱',
      name: '猫ミーム・カオス空間汚染',
      twist: 'コンボが繋がるほど画面の真面目なオブジェクトが次々と「高速回転する謎の猫」に置換され、BGMも中毒リズムに侵食されていく',
      palcadeHook: 'シリアスな展開だったはずなのに終盤は画面中が回転する猫とレーザーだらけになり、理性が溶けて笑うしかなくなる！',
      stats: { fun: 30, orig: 25, juice: 55, chaos: 65 },
      suffix: '回転ネコ汚染区域'
    }
  ];

  // Special Kairosoft-style Masterpiece Pairs (Bonus multiplier & badge!)
  const MASTERPIECE_PAIRS = {
    'survivor+ten_sec_life': { rank: 'GOD', bonus: 1.65, tag: '👑 殿堂入り神シナジー！「10秒ごとに自爆して砲台化する弾幕サバイバー」' },
    'deck+sushi_lane':       { rank: 'GOD', bonus: 1.60, tag: '👑 殿堂入り神シナジー！「回転寿司レーンからカードを奪い合うリアルタイム構築」' },
    'werewolf+bluff_stat':   { rank: 'GOD', bonus: 1.60, tag: '👑 殿堂入り神シナジー！「ステータス自己申告×心理戦ダウト人狼」' },
    'physics+seesaw_stage':  { rank: 'SSS', bonus: 1.48, tag: '🔥 腹筋崩壊シナジー！「傾く天秤ステージ×関節崩壊クライミング」' },
    'horror+eyes_closed':    { rank: 'SSS', bonus: 1.52, tag: '🔥 絶叫確定シナジー！「目をつぶらないと回復できない協力ホラー」' },
    'party_race+crowd_vote': { rank: 'GOD', bonus: 1.62, tag: '👑 Palcade覇権シナジー！「ロビー観客が罠を投げ込む魔改造レース」' },
    'idle+debt_leverage':    { rank: 'SSS', bonus: 1.48, tag: '🔥 脳汁破産シナジー！「借金レバレッジ100倍から始まる超インフレ工場」' },
    'rhythm+cleanup_combo':  { rank: 'SSS', bonus: 1.45, tag: '🔥 快感極振りシナジー！「ビートに合わせて戦場をピカピカに掃除パリィ」' },
    'craft_def+backpack_balance': { rank: 'SSS', bonus: 1.44, tag: '🔥 職人芸シナジー！「拠点をまるごと背負って歩く移動要塞ディフェンス」' },
    'ai_talk+apology_press': { rank: 'GOD', bonus: 1.65, tag: '👑 AI時代の新発明！「AI記者団をギリギリ論破＆謝罪する炎上チキンレース」' },
    'puzzle+rule_rewrite':   { rank: 'SSS', bonus: 1.50, tag: '🔥 頭脳覚醒シナジー！「落ち物ブロックで物理ルール自体を書き換えるパズル」' },
    'sim+chinchiro':         { rank: 'SSS', bonus: 1.46, tag: '🔥 カイロ悪魔合体！「社員の給料も売上も全部サイコロで決まるブラック経営」' },
    'survivor+time_ghost':   { rank: 'SSS', bonus: 1.50, tag: '🔥 1人マルチ革命！「過去の自分がどんどん味方として増える時間ループ無双」' },
    'horror+giant_mass':     { rank: 'SS',  bonus: 1.38, tag: '✨ 逆転の発想！「お化けを吸収してデカくなりすぎ脱出扉を通れなくなるホラー」' }
  };

  // Route 2A: Famous Mega-Hit Rip-Offs (化け物ルート・有名ゲーム)
  const FAMOUS_TARGETS = [
    {
      id: 'famous_watermelon',
      icon: '🍉',
      parodySource: '某フルーツ箱詰め合体ゲーム',
      title: 'ドリアン・メロン超合体ボックス',
      stats: { fun: 135, orig: 25, juice: 130, chaos: 120 },
      hypeMultiplier: 1.55,
      coreIdea: '箱の中で転がる丸い物体を合体させる鉄板ルールに「爆発するドリアン（周囲を吹き飛ばしてシャッフル）」を1個混ぜた暴力的中毒パズル。',
      palcadeHook: '誰もが0秒でルールを理解できる強さ！さらに「お邪魔フルーツ送り合い対戦」をつければロビーの定番看板になる！',
      aruaru: '「反発係数が0.02違うので完全新作です！！」と言い張りながら公開ボタンを押す開発者の図。なおロビーに類似作が32個ある。'
    },
    {
      id: 'famous_exit8',
      icon: '🚇',
      parodySource: '某8番目っぽい無限地下通路',
      title: '9番ロビーからの脱出（バグか異変か判別不能）',
      stats: { fun: 125, orig: 35, juice: 115, chaos: 155 },
      hypeMultiplier: 1.50,
      coreIdea: '異変を見つけたら引き返す無限通路だが、実は異変の半分が「他プレイヤーがこっそり変装して紛れ込んでいる」人間間違い探し。',
      palcadeHook: 'NPCのフリをして壁にめり込む友達を見破る「人間異変マルチ」にすれば、本家とは全く違う爆笑パーティゲームに昇華できる！',
      aruaru: '開発者が意図していないテクスチャ剥がれバグをプレイヤーが「超レア異変だ！」と考察し始めて修正できなくなる。'
    },
    {
      id: 'famous_vampire',
      icon: '🧄',
      parodySource: '某ニンニク30分サバイバー',
      title: 'ネギと課金石の100万体サバイバー',
      stats: { fun: 145, orig: 20, juice: 155, chaos: 135 },
      hypeMultiplier: 1.60,
      coreIdea: '全自動攻撃の爽快感はそのままに、レベルアップ時の宝箱演出だけをパチンコ確変レベルに100倍豪華にしたドーパミン特化型。',
      palcadeHook: 'マルチ4人で入ると画面上のダメージ数字だけで秒間4000個表示され、誰の攻撃か分からないまま全員で脳汁を浴びられる！',
      aruaru: 'テストプレイ中、気持ちよすぎて開発を忘れて普通に30分フルで遊んでしまう最大の罠。'
    },
    {
      id: 'famous_potman',
      icon: '🏺',
      parodySource: '某壺に入ったおじさん登山',
      title: '土鍋に入ったAIアバター激坂クライミング',
      stats: { fun: 115, orig: 30, juice: 110, chaos: 170 },
      hypeMultiplier: 1.48,
      coreIdea: 'マウス回転だけでハンマーを振る苦行登山に「落ちる時に下にいる他プレイヤーを巻き添えで道連れにする」最悪の当たり判定を搭載。',
      palcadeHook: '頂上目前のプレイヤーが滑落して下山中の5人をボウリングのピンのように薙ぎ払う瞬間、ボイスチャットが悲鳴で割れる！',
      aruaru: '開発者自身がクリアできずに「まあ理論上は登れるはず…」で公開してしまい、クリア者1人目が神として崇められる。'
    },
    {
      id: 'famous_pal',
      icon: '🐾',
      parodySource: '某不思議な生物の労働クラフト',
      title: '謎のボクセル生物・徹夜デバッグ工場',
      stats: { fun: 140, orig: 30, juice: 125, chaos: 150 },
      hypeMultiplier: 1.58,
      coreIdea: '可愛いマスコットを捕まえて働かせるが、サボり始めると代わりにプレイヤー自身が回し車に入って発電させられるブラック拠点経営。',
      palcadeHook: '友達と役割分担して拠点を作ると、必ず1人は建築ガチ勢になり、もう1人は謎生物を愛でるだけで働かない人間模様が出る！',
      aruaru: '「Palcadeでパルっぽいゲーム作ったらややこしいだろ！！」とツッコミ待ちの確信犯タイトル。'
    },
    {
      id: 'famous_kairo',
      icon: '🏢',
      parodySource: '某カイロっぽいドット絵ゲーム発展国',
      title: 'AI爆速ゲーム発展狂騒曲（メタ構造）',
      stats: { fun: 150, orig: 40, juice: 145, chaos: 140 },
      hypeMultiplier: 1.65,
      coreIdea: 'ゲームの中でAIを使ってゲームを作り、数字の玉を飛ばして3億円稼ぐという、今まさにあなたが遊んでいる入れ子構造そのもの。',
      palcadeHook: '遊んだ人が「俺もこの中で出てきた変な企画を本当にPalcadeで作ってみようかな…」と連鎖的にクリエイター化していく永久機関！',
      aruaru: 'パクリ元の偉大さを痛感しつつ、スコアが飛ぶ音を調整している時が一番ドーパミン出ている。'
    }
  ];

  // Route 2B: Minor Cult Hidden Gems (化け物ルート・マイナー神ゲー発掘)
  const MINOR_TARGETS = [
    {
      id: 'minor_flash_bow',
      icon: '🏹',
      parodySource: '2003年個人Flashサイトの『棒人間・城壁弓矢防衛』',
      title: '放物線スナイプ・4人城壁ディフェンス',
      stats: { fun: 130, orig: 145, juice: 105, chaos: 95 },
      hypeMultiplier: 1.45,
      coreIdea: '角度と引っ張り強度だけで矢を放ち、遠くの敵の頭を射抜く原始的快感！風向きと動く弱点を加えたマルチ協力スナイプ防衛。',
      palcadeHook: '超シンプルなのに1発当たった時の「バスッ！HEADSHOT!!」の手触りだけで無限に遊べる！令和のマルチで蘇らせたらガチで化ける名構造！',
      aruaru: '元ネタを知っているインターネット老人会だけがコメント欄で涙を流し、若者からは「天才の完全新作」と絶賛される。'
    },
    {
      id: 'minor_submarine',
      icon: '🧭',
      parodySource: '旧東欧インディーの『窓のない潜水艦計器操縦シム』',
      title: '視界ゼロ！ソナー音と伝言だけの深海4人操縦室',
      stats: { fun: 125, orig: 165, juice: 95, chaos: 130 },
      hypeMultiplier: 1.50,
      coreIdea: '外の景色は一切見えず、「ソナーを見る係」「舵を切る係」「浸水をバケツで汲む係」が口頭伝言だけで巨大深海魚から逃げる協力パニック。',
      palcadeHook: '豪華な3D背景を作らなくても「計器パネルと不気味なソナー音」だけで圧倒的没入感が出るので、実は個人AI開発の狙い目ジャンル！',
      aruaru: '「右！面舵いっぱいって言ったじゃん！！」「どっちの右だよ！！」で仲良しグループが3分で大喧嘩になる神ゲー。'
    },
    {
      id: 'minor_3btn_dungeon',
      icon: '📱',
      parodySource: 'ガラケー時代の名作『3ボタン1分ローグライク』',
      title: '左・右・決定だけで潜る深淵100階',
      stats: { fun: 135, orig: 140, juice: 115, chaos: 85 },
      hypeMultiplier: 1.42,
      coreIdea: '毎フロア「左の扉（リスク大・報酬大）」か「右の扉（安全・回復）」か「遺物使用」の3ボタンだけで1プレイ90秒に凝縮した超高速判断RPG。',
      palcadeHook: '複雑な移動操作ゼロ！スマホでもPCでも片手で秒速リトライでき、ロビーの待ち時間に全員で何階まで行けるか競える完璧なミニ構造！',
      aruaru: 'UIボタンが3個しかないのでAIが一発でバグゼロの完璧なコードを書いてくれて開発者もニッコリ。'
    },
    {
      id: 'minor_ragdoll_turn',
      icon: '🤼',
      parodySource: '物理黎明期のフリーソフト『関節角度指定ターン制格闘』',
      title: '1秒後の関節予約・ラグドール大相撲',
      stats: { fun: 130, orig: 155, juice: 120, chaos: 150 },
      hypeMultiplier: 1.48,
      coreIdea: '0.5秒ごとに「右肩を曲げる・左足で蹴る」だけ予約して再生すると、物理演算で2人が予測不能なブレイクダンスを踊りながら吹き飛ぶ格闘。',
      palcadeHook: '神の一撃が決まった時のリプレイ再生が毎回映画みたいにかっこいい（または腹筋崩壊するほどダサい）ので観戦機能が火を噴く！',
      aruaru: 'テスト中に偶然生まれた「首だけで逆立ちして回転竜巻を起こす技」が最強戦術としてwikiに書かれる。'
    },
    {
      id: 'minor_spreadsheet',
      icon: '📊',
      parodySource: '海外掲示板発『表計算ソフト風UIの銀河帝国経営』',
      title: '黒画面と数字だけで脳が溶ける銀河商社',
      stats: { fun: 120, orig: 150, juice: 110, chaos: 110 },
      hypeMultiplier: 1.40,
      coreIdea: 'キャラ絵を一切捨て、株価チャート・資源レート・複利グラフの気持ちいい変動とアラート音だけで宇宙経済を独占するハードコア数値シム。',
      palcadeHook: '仕事中の画面にしか見えないステルス性能と、他プレイヤーの買い占めで相場が暴落するマルチ経済戦争が刺さる人には劇薬級に刺さる！',
      aruaru: 'アセット制作コスト0円なのに平均プレイ時間が3時間を超え、3Dを頑張った隣の開発者が膝から崩れ落ちる。'
    },
    {
      id: 'minor_dark_echo',
      icon: '🕯️',
      parodySource: '90年代シェアウェア『足音反響だけの暗闇鬼ごっこ』',
      title: '拍手エコーで地形が見えるステルスかくれんぼ',
      stats: { fun: 135, orig: 160, juice: 125, chaos: 115 },
      hypeMultiplier: 1.52,
      coreIdea: '真っ暗な空間で「手を叩く」と音の波紋ワイヤーフレームで一瞬だけ周囲の地形と敵が見えるが、同時に鬼にも自分の位置がバレるジレンマ鬼ごっこ。',
      palcadeHook: 'ビジュアルが黒い画面＋ネオン波紋だけで超スタイリッシュ！しかも「いつ手を叩くか」の駆け引きだけで誰でも1秒で遊べる大発明！',
      aruaru: 'こういうシンプルでルール自体が光っているゲームこそ、本当にPalcadeで誰か作ってくれないかなと思わせる1本。'
    }
  ];

  // Route 3: MOD Creation (他人のゲームのMOD作成)
  const MOD_BASES = [
    {
      id: 'base_red_btn',
      icon: '🔴',
      title: '平原の真ん中にある『絶対押すなよボタン』',
      author: '@vibe_beginner',
      baseScore: 18000,
      desc: '押すとカウントが1増えるだけの謎オブジェクト。なぜか既に累計800回押されている。'
    },
    {
      id: 'base_shizuku_printer',
      icon: '💧',
      title: '3Dプリンターから無限に宝箱が出る部屋',
      author: '@koubou_shokunin',
      baseScore: 32000,
      desc: '物理演算で宝箱が積み上がるだけの技術デモ。100個超えると少し重くなる。'
    },
    {
      id: 'base_title_god',
      icon: '⚔️',
      title: 'タイトル画面だけAAA級で本編3秒の箱避けゲー',
      author: '@prompt_poet_99',
      baseScore: 26000,
      desc: 'オープニング演出に全クレジットを使い果たし、ゲーム本編は赤い四角を避けるだけになった悲劇の迷作。'
    },
    {
      id: 'base_cart_drift',
      icon: '🛒',
      title: '摩擦ゼロ！ショッピングカート氷上レース',
      author: '@physics_victim',
      baseScore: 41000,
      desc: 'ブレーキを実装し忘れたせいで全員壁に激突し続けるカオスなマルチレース。'
    },
    {
      id: 'base_5sec_wolf',
      icon: '🐺',
      title: '議論時間が5秒しかない超高速ワンナイト人狼',
      author: '@sekkachi_master',
      baseScore: 48000,
      desc: '「お前が犯人ｄ」と言い切る前に投票が始まるスピード狂のための心理戦。'
    }
  ];

  const MOD_PACKS = [
    {
      id: 'mod_speed5x',
      icon: '⚡',
      name: 'ゲームスピード5倍＆ヒットストップ極振りMOD',
      mult: 1.45,
      stats: { fun: 120, orig: 70, juice: 165, chaos: 130 },
      coreIdea: '原作のもっさりした待ち時間を全て5倍速に圧縮し、衝突の瞬間だけ0.08秒ピタッと止まるヒットストップと稲妻を追加！',
      palcadeHook: '「既存のミニゲームのテンポを倍にして手触り（Juice）を足すだけ」で中毒性が別次元に化ける、最も実用的な神リミックス術！',
      aruaru: '原作者が遊びに来て「俺が作りたかったのはコレだよ！！」と悔し泣きしながらいいねを押していく。'
    },
    {
      id: 'mod_boss_player',
      icon: '😈',
      name: '非対称『お邪魔魔王プレイヤー1人』追加MOD',
      mult: 1.60,
      stats: { fun: 155, orig: 135, juice: 120, chaos: 145 },
      coreIdea: '原作の平和なシングル/協力ルールに、1人だけ「上空から罠やニセ宝箱を落とせる意地悪マスター役」で参加できる非対称マルチ枠を増設！',
      palcadeHook: 'どんなシンプルなゲームも「人間が操作する意地悪ボス1人 vs 挑戦者3人」にするだけで無限に遊べるパーティゲームに進化する！',
      aruaru: '全員が魔王役をやりたがってロビーの席取り合戦が始まるあるある。'
    },
    {
      id: 'mod_roguelike3',
      icon: '🃏',
      name: 'レベルアップ時『ローグライク3択強化』強引接続MOD',
      mult: 1.55,
      stats: { fun: 150, orig: 115, juice: 135, chaos: 120 },
      coreIdea: '30秒ごとに「サイズ2倍」「分裂」「爆発属性付与」などのランダム3択パーク画面が割り込み、終盤は原作の原型が消滅するビルド構築化！',
      palcadeHook: 'どんな短編ゲームにも「3択ビルド成長」を接ぎ木するとリプレイ性が10倍になるという現代ゲームデザインの禁断の秘薬！',
      aruaru: 'ただの『押すなよボタン』だったはずが、MOD導入後はボタンが8個に分裂してビームを撃ち始める。'
    },
    {
      id: 'mod_inflation1000',
      icon: '🎰',
      name: '全スコア桁数10000倍＆パチンコ確変演出MOD',
      mult: 1.50,
      stats: { fun: 115, orig: 65, juice: 185, chaos: 155 },
      coreIdea: '1点入るだけの地味な処理に『+10,000,000 PTS!! 🌈SUPER FEVER!!』の虹色カットインと金貨シャワーを強制連動させた脳汁特化改造！',
      palcadeHook: '人間は「1点」より「1億点」の方が100倍嬉しいという悲しいほど正直な脳の仕組みを直撃するドーパミン増幅装置！',
      aruaru: 'ゲームの中身は1ミリも変わっていないのに平均滞在時間が4倍に伸びてゲームデザインとは何かを考えさせられる。'
    },
    {
      id: 'mod_macho',
      icon: '💪',
      name: '登場オブジェクト全員マッチョ＆物理質量3倍MOD',
      mult: 1.38,
      stats: { fun: 110, orig: 85, juice: 130, chaos: 175 },
      coreIdea: 'アイテムも壁もプレイヤーも全てポージングする筋肉モデルに差し替え、ぶつかるたびに暑苦しい掛け声で吹き飛ぶカオス空間化！',
      palcadeHook: 'サムネイルとロビー看板のインパクトが最強すぎて、通りすがりのアバターが100%足を止めて吸い込まれていく！',
      aruaru: 'MOD文化の原点にして頂点。「なぜマッチョにしたし」「そこにモデルがあったから」。'
    },
    {
      id: 'mod_ghost_rival',
      icon: '👻',
      name: '全国プレイヤーの『失敗地点のお墓＆ゴースト』可視化MOD',
      mult: 1.52,
      stats: { fun: 140, orig: 130, juice: 115, chaos: 100 },
      coreIdea: '過去に他のプレイヤーがミスした場所に「遺言メッセージ付きのお墓」が立ち並び、トップランカーの半透明ゴーストと並走できる非同期マルチ化！',
      palcadeHook: '1人で遊んでいる時間帯でも「誰かがここで死んでるｗｗ」と人の気配を感じられる、ブラウザゲームに最高の非同期ソーシャル発明！',
      aruaru: 'お墓の遺言コメントの9割が「ここ当たり判定おかしいだろ」のクレームで埋まる。'
    },
    {
      id: 'mod_god_patch',
      icon: '🛠️',
      name: 'ガチ勢によるUI刷新＆理不尽バグ完全修正パッチMOD',
      mult: 1.48,
      stats: { fun: 145, orig: 90, juice: 140, chaos: 60 },
      coreIdea: '原作の惜しい操作性・見えない当たり判定・リトライの遅さを職人の手で極限まで磨き上げ、0.1秒で再挑戦できる神レスポンスに改修！',
      palcadeHook: 'アイデアは最高だったのに粗削りだった原石ゲームが、リミックス文化によって本当の傑作として開花する美しい瞬間！',
      aruaru: 'ただし原作の愛されていた面白バグまで綺麗に直してしまい、古参ファンから「あのバグ返して」と言われるまでがセット。'
    },
    {
      id: 'mod_explosion_se',
      icon: '💥',
      name: '全アクション大爆発＆バトルロワイヤル脱落制MOD',
      mult: 1.46,
      stats: { fun: 130, orig: 95, juice: 160, chaos: 165 },
      coreIdea: 'ミスした瞬間その場で大爆発して観戦ドローンになり、最後の1人になるまで床が崩れ続けるサバイバルルールに魔改造！',
      palcadeHook: '脱落した後もドローンとして残って生き残り組の周りを飛び回れるようにすると、負けた人も最後まで帰らず盛り上がる！',
      aruaru: 'メニュー画面の決定ボタンにまで爆発エフェクトを付けたせいでタイトル画面から既にうるさい。'
    }
  ];

  // AI Co-Creator Models (使用するAIの選択 - Cost vs Speed vs Dopamine Orbs!)
  const AI_MODELS = [
    {
      id: 'ai_nano',
      icon: '🤖',
      name: 'Nano-Vibe 0.5B（無料ローカル枠）',
      badge: '激安・ポンコツ愛嬌',
      baseCost: 0,
      polishBaseCost: 45000,
      orbCount: 22,
      powerMult: 0.92,
      critRate: 0.12,
      color: '#4cc9f0',
      desc: 'API代ゼロの庶民の味方！爆速だがたまに主人公の名前が undefined になる。',
      logs: [
        'ローカル軽量AIが頑張ってHTMLタグを手編みしています…',
        'おっと！重力加速度をマイナスにして全員成層圏へ飛んだ（修正済）',
        'タイトルロゴに謎の絵文字を8個追加して満足げにしています',
        '「動けば神ゲーです！」と元気よく完了報告してきました'
      ]
    },
    {
      id: 'ai_sonnet',
      icon: '⚡',
      name: 'Sonnet-Coder Turbo（職人モデル）',
      badge: 'コスパ最強・紫ネオン好き',
      baseCost: 120000,
      polishBaseCost: 180000,
      orbCount: 36,
      powerMult: 1.38,
      critRate: 0.20,
      color: '#a855f7',
      desc: '一発で動く美しいUIを爆速生成！ただし放っておくと全部ダークモード紫グラデにする癖がある。',
      logs: [
        'CSSアニメーションとパーティクルを秒速800行で記述中！！',
        '勝手にダークモード＋紫ネオンのイケてるUIテーマを適用しました',
        'レスポンシブ対応と効果音シンセを一撃で統合！仕事が速い！',
        '「ついでにコンボ倍率システムも入れときました✨」有能すぎる！'
      ]
    },
    {
      id: 'ai_ultrathink',
      icon: '🧠',
      name: 'Ultra-Think Pro（深層熟考モデル）',
      badge: '高品質・トークン大食い',
      baseCost: 650000,
      polishBaseCost: 850000,
      orbCount: 50,
      powerMult: 2.05,
      critRate: 0.28,
      color: '#ffd60a',
      desc: 'ボタン1個作る前に「遊びの本質とは…」と6万トークン思考してから圧倒的完成度を叩き出す。請求書が怖い。',
      logs: [
        '思考中…（ゲームの哲学的構造と数学的バランスを32,768トークン展開中）',
        '完璧な状態遷移マシンと神バランス数式を一発で導出！！',
        '誰も気づかない0.02秒の先行入力バッファまで丁寧に実装！',
        'API課金メーターがギュイギュイ回っているがクオリティは本物だ！！'
      ]
    },
    {
      id: 'ai_chaos',
      icon: '🌀',
      name: 'Hallucina-Vibe Ω（幻覚カオス特化）',
      badge: 'ギャンブル・奇跡のバグ錬成',
      baseCost: 400000,
      polishBaseCost: 600000,
      orbCount: 44,
      powerMult: 1.75,
      critRate: 0.45,
      color: '#ff006e',
      desc: '頼んでない謎の隠しボスやカオス物理を勝手に実装！高確率で「奇跡の仕様クリティカル」を連発する劇薬AI。',
      logs: [
        '指示にない『隠しフィーバー突入ボタン』をノリで勝手に実装！！',
        'バグとバグが正面衝突して奇跡的に超気持ちいい慣性ドリフトが誕生！！',
        'AI：「なんかコッチの方が脳汁出たんでルール変えときましたｗｗ」',
        '常識では考えられない化学反応コードが炸裂している！！'
      ]
    },
    {
      id: 'ai_swarm100',
      icon: '💎',
      name: '富豪H100×100連並列スウォーム',
      badge: '3億円稼いでからが本番！札束の暴力',
      baseCost: 28000000,
      polishBaseCost: 42000000,
      orbCount: 78,
      powerMult: 4.80,
      critRate: 0.38,
      color: '#00f5d4',
      desc: '100体のAIサブエージェントが企画・UI・BGM・デバッグを同時並列爆撃！1クリックで数千万円が蒸発する富豪専用機。',
      logs: [
        '100体の並列AIエージェントが一斉にリポジトリへコミット開始！！',
        'データセンターの排熱で東京の気温が0.1度上昇しています！！',
        'BGM担当AIとエフェクト担当AIが勝手にシナジーを起こして神演出完成！',
        '札束をGPUに投げ込んだ分だけ純度100%のドーパミンが噴き出す！！'
      ]
    },
    {
      id: 'ai_agi_god',
      icon: '🌌',
      name: 'シンギュラリティ・AGI創造神',
      badge: '1発2.5億円・人類未踏スコア',
      baseCost: 250000000,
      polishBaseCost: 320000000,
      orbCount: 110,
      powerMult: 12.5,
      critRate: 0.55,
      color: '#fff3b0',
      desc: '国家予算クラスの推論クラスタを独占起動！全人類の脳内快楽物質を直接揺さぶる伝説のゲームを創造する。',
      logs: [
        '宇宙の物理定数から逆算して最も気持ちいいヒットストップ秒数を算出！！',
        'プレイする前から面白いことが確定している神のソースコードが降臨！！',
        'クレジット消費量が国家予算レベルに突入！しかしスコアは次元を超えた！！',
        'AIが開発者の肩を叩き「良いゲームになったな、相棒」と微笑んだ…！'
      ]
    }
  ];

  // Polish Actions ("こだわるほど改善余地は減りコストは爆増するが、結果スコアは確実に増える！")
  const POLISH_ACTIONS = [
    {
      id: 'polish_juice',
      icon: '✨',
      name: '脳汁エフェクト＆SE増量',
      sub: '画面揺れ・ヒットストップ・虹色粒子を盛る',
      focusStat: 'juice',
      costFactor: 1.0,
      aruaruLogs: [
        '爆発パーティクルの数を3倍に増量！「まだ画面が見えるから実質ゼロカロリー」',
        'ボタンを押した時の「ピロリン♪」のピッチを0.5音上げて快感度を極限調整！',
        '意味もなくスコア数字が虹色に発光して跳ねるアニメーションを追加！'
      ]
    },
    {
      id: 'polish_feel',
      icon: '🎮',
      name: '手触り・神バランス追い込み',
      sub: '0.01秒の操作レスポンスと難易度曲線を調整',
      focusStat: 'fun',
      costFactor: 1.15,
      aruaruLogs: [
        'リトライボタンから0.2秒で再出撃できるように無駄なフェード演出を全撤去！',
        '序盤30秒の展開スピードを2倍に引き上げ、即離脱率を劇的改善！',
        'ギリギリで勝てる絶妙な調整に成功！（コンテキスト再読込でAPI代は爆増💸）'
      ]
    },
    {
      id: 'polish_bug',
      icon: '🐛',
      name: 'バグ潰し（※奇跡の仕様ガチャ）',
      sub: '直るか、神バグに昇華するか！コンテキスト肥大注意',
      focusStat: 'chaos',
      costFactor: 0.95,
      highCrit: true,
      aruaruLogs: [
        '1個バグを直したら別の2箇所が光り始めたが、逆に面白いのでヨシ！！',
        'AIが全コード1万行を毎回丸ごと読み直して1行だけ修正！（トークン大炎上💸）',
        '壁抜けバグを「緊急回避ブリンク技」と書き換えて公式仕様に昇華させた！！'
      ]
    },
    {
      id: 'polish_all',
      icon: '🔥',
      name: '「もっと神ゲーにして」丸投げ連打',
      sub: '高コスト！全ステータスにAI全力の再推論をぶち込む',
      focusStat: 'all',
      costFactor: 1.55,
      aruaruLogs: [
        '禁断の雑プロンプト『なんかもっと100倍面白くして！！』を全力課金で投下！！',
        'AIが唸りを上げて隠しやり込み要素とエンドレスモードを一気に実装！！',
        '財布から凄まじい勢いで円が消えていくが、ゲームのオーラが一段階進化した！！'
      ]
    }
  ];

  // Meaningless Prompt Presets & Comedic Dismissals ("自由記載（意味はない）")
  const PROMPT_PRESETS = [
    '神ゲーにして。バグなしで。あとマルチ対応でよろしく。',
    'カイロソフトの気持ちよさとヴァンサバの脳汁を足して100倍にした感じで！',
    'UIはサイバーパンクだけど温かみがあり初心者にも優しく上級者も唸る（以下略）',
    'さっき動くって言ったじゃん！！既存の機能を消さずに直してってば！！',
    '1分ごとにドーパミンがドバドバ出て、いいねされたら泣けるエフェクト頼む！',
    '平原を歩いてる人が思わず看板に吸い込まれる魔力を込めてください。'
  ];

  const MEANINGLESS_GAGS = [
    'AI解析完了：あなたの熱いポエムはコンテキスト節約のため最初の0文字だけ採用されました！（内部影響度：0.00%）',
    'AI：「なるほど完全に理解しました！（※1ミリも読んでいませんが雰囲気でキラキラさせました✨ 影響度：0%）」',
    'システム通知：自由記述欄に入力された魂のこだわりは、無事ゴミ箱…ではなく宇宙の彼方へ奉納されました！（意味：なし）',
    'AI：「素晴らしい長文指示ですね！トークン代だけ美味しく頂いて、いつものAI好みで実装しますね♪（影響：ゼロ）」',
    '開発者あるある発動：原稿用紙3枚分の設定を書いたのに、AIはジャンルの単語しか見ていなかった！（効果：気合＋0点）'
  ];

  // Workshop Upgrades (儲かった3億円でさらに工房を強化してインフレさせる！)
  const WORKSHOP_UPGRADES = [
    {
      id: 'upg_printer',
      icon: '🖨️',
      name: '超高速AI 3Dプリンター改',
      desc: '工房の3D出力速度とアセット品質が向上！全ゲームの初期スコア +35%（Lv毎）',
      basePrice: 45000000,
      priceScale: 2.8,
      maxLv: 8
    },
    {
      id: 'upg_dtm',
      icon: '🎹',
      name: 'DTM脳汁シンセサイザー卓',
      desc: '効果音とBGMの中毒波長を増幅！プレイ時間の指数伸び率＆いいね率UP（Lv毎）',
      basePrice: 80000000,
      priceScale: 3.0,
      maxLv: 8
    },
    {
      id: 'upg_gpu',
      icon: '🖥️',
      name: '自前水冷GPUラック増設',
      desc: '肥大化するAIの「こだわり」APIコストを軽減しつつ会心率UP！（Lv毎）',
      basePrice: 120000000,
      priceScale: 3.2,
      maxLv: 8
    },
    {
      id: 'upg_billboard',
      icon: '🪧',
      name: '平原ド真ん中ネオン巨大看板',
      desc: 'PalcaDOPA平原の特等席に看板を設置！公開直後の初動プレイヤー流入＆集金倍率 +45%（Lv毎）',
      basePrice: 180000000,
      priceScale: 3.4,
      maxLv: 10
    },
    {
      id: 'upg_vc_pipe',
      icon: '🦄',
      name: 'シリコンバレー富豪VC直通回線',
      desc: '「未来を感じた」枠の謎の投資マネーが増額！集金フェイズの収益倍率が大幅上昇（Lv毎）',
      basePrice: 300000000,
      priceScale: 3.6,
      maxLv: 10
    }
  ];

  // Exponential Playtime Milestones (1分 → 2分 → 4分 → 8分 → 指数関数インフレ！！)
  const PLAYTIME_MILESTONES = [
    { min: 1,       tier: 1,  title: '🎉 累計プレイ 1分 突破！！',   sub: '奇跡だ！！タイトル画面で即閉じされずに1分間遊ばれたぞおおお！！' },
    { min: 2,       tier: 2,  title: '🔥 累計プレイ 2分 突破！！',   sub: 'もう1プレイしてくれた！！ゲームのループが人間の脳に刺さり始めた！！' },
    { min: 4,       tier: 3,  title: '⚡ 累計プレイ 4分 突破！！',   sub: '「おいコレちょっと来てみろｗ」平原からフレンドが召喚された！！' },
    { min: 8,       tier: 4,  title: '💥 累計プレイ 8分 突破！！',   sub: '看板の前に人だかり発生！ロビーの新着トレンドに浮上！！' },
    { min: 16,      tier: 5,  title: '🚀 累計プレイ 16分 突破！！',  sub: '指数関数モード突入！！口コミが口コミを呼び同時接続が倍々ゲームに！！' },
    { min: 64,      tier: 6,  title: '🌈 累計プレイ 64分 突破！！',  sub: '配信者が「3分だけ触る枠」で始めて1時間抜け出せなくなっている！！' },
    { min: 256,     tier: 7,  title: '👑 累計プレイ 256分 突破！！', sub: 'ロビーランキング急上昇！！謎の中毒性で深夜勢の睡眠時間が消滅！！' },
    { min: 1024,    tier: 8,  title: '🌋 累計プレイ 1,024分 突破！！', sub: '1000分の大台突破！！仕事中のエンジニア達が裏タブで一斉に起動中！！' },
    { min: 4096,    tier: 9,  title: '💎 累計プレイ 4,096分 突破！！', sub: '攻略WikiとRTA走者が勝手に誕生！開発者の知らない裏技が見つかる！！' },
    { min: 16384,   tier: 10, title: '🌌 累計プレイ 16,384分 突破！！', sub: 'サーバーの冷却ファンがジェット機みたいな音を立てて歓喜している！！' },
    { min: 65536,   tier: 11, title: '🪐 累計プレイ 65,536分 突破！！', sub: '人類の可処分時間をブラックホールのように吸い込む社会現象へ！！' },
    { min: 262144,  tier: 12, title: '☀️ 累計プレイ 262,144分 突破！！', sub: 'シリコンバレーの投資家が「これが次世代のメタバースだ」と札束を握りしめた！！' },
    { min: 1048576, tier: 13, title: '♾️ 累計プレイ 100万分 突破！！', sub: '伝説達成！！PalcaDOPAの歴史に永遠に刻まれる神ゲーとなった！！' }
  ];

  // Live Player Comments flying across screen during Phase 3
  const PLAYER_COMMENTS = [
    '「え、これ普通に神ゲーでは？？」',
    '「ちょっと1回だけのつもりが30分経ってたんだがｗ」',
    '「フレンド全員ロビーに呼んでくるわ！！」',
    '「効果音とエフェクト気持ちよすぎて脳が溶けるｗｗ」',
    '「この組み合わせ思いついた作者天才かよ」',
    '「当たり判定ガバガバなのに逆に爽快で草」',
    '「やばい手が止まらん、あと1回だけ！！」',
    '「これMODでさらに魔改造したら絶対ヤバいぞ！」',
    '「タイトル画面の勢いで既に笑った」',
    '「Palcadeで一番時間泥棒な看板見つけたｗｗ」',
    '「バグなのか仕様なのか分からんけど超楽しい！！」',
    '「お願いだからセーブ機能つけて一生遊ばせて！」'
  ];

  const BREATHTAKING_QUOTES = [
    '無言で帰る人が99%の世界で、見知らぬ誰かが「❤️いいね」を押してくれた……！！',
    'たった1つの「❤️いいね」が、溶かしたAPIクレジットの痛みと徹夜の疲れを全て浄化していく──',
    '「面白かったよ」の言葉なきハート通知……ゲーム開発者が生きてて一番報われる瞬間！！',
    '平原の向こうで誰かが微笑んでボタンを押した。その尊さに全サーバーが涙した──'
  ];

  // Initial Rival Leaderboard in PalcaDOPA Lobby
  const INITIAL_RIVALS = [
    { title: 'しずくAI公式・ウェルカム平原ボード', author: 'Shizuku_Official', score: 850000, playtime: 52000, likes: 410, isRival: true },
    { title: 'リアルタイム拡散・0.01秒シェーダー迷宮', author: 'Aki_Lab_Demo', score: 420000, playtime: 18500, likes: 195, isRival: true },
    { title: '赤いボタンを連打すると数字が増える板', author: 'vibe_monster', score: 195000, playtime: 9200, likes: 88, isRival: true },
    { title: '物理演算で寿司が暴れるマルチ人狼', author: 'sushi_hacker', score: 92000, playtime: 3100, likes: 42, isRival: true },
    { title: '3Dプリンターで作った椅子取りゲーム', author: 'koubou_cat', score: 38000, playtime: 840, likes: 15, isRival: true }
  ];

  const CREATOR_RANKS = [
    { minGames: 0,  minMoney: 0,            title: '🌱 平原の迷子ルーキー' },
    { minGames: 1,  minMoney: 100000000,    title: '⚡ 3億を掴んだバイブコーダー' },
    { minGames: 2,  minMoney: 500000000,    title: '💸 APIクレジット溶かし魔' },
    { minGames: 4,  minMoney: 1500000000,   title: '🔥 ロビー看板の魔術師' },
    { minGames: 6,  minMoney: 5000000000,   title: '🦄 a16zも二度見する超新星' },
    { minGames: 9,  minMoney: 25000000000,  title: '👑 PalcaDOPAドーパミン創造神' }
  ];

  // Emergent Game Idea & Pitch Generator!
  function generateGamePitch(plan) {
    if (plan.route === 'original') {
      const g = GENRES.find((x) => x.id === plan.genreId) || GENRES[0];
      const s = SYNERGIES.find((x) => x.id === plan.synergyId) || SYNERGIES[0];
      const pairKey = `${g.id}+${s.id}`;
      const special = MASTERPIECE_PAIRS[pairKey];

      // Deterministic or random catchy title options
      const prefix = g.titlePrefix[Math.floor(Math.random() * g.titlePrefix.length)];
      const autoTitle = `${prefix}×${s.suffix}`;

      // Calculate synergy rank if not in special list
      const statSum = g.stats.fun + g.stats.orig + s.stats.fun + s.stats.orig;
      let rank = 'S';
      let bonus = 1.22;
      let badgeText = '⚡ 良シナジー発見！';
      if (special) {
        rank = special.rank;
        bonus = special.bonus;
        badgeText = special.tag;
      } else if (s.stats.chaos + g.stats.chaos >= 185) {
        rank = 'CHAOS';
        bonus = 1.36;
        badgeText = '🌀 混ぜるな危険！カオス化学反応！！';
      } else if (statSum >= 275) {
        rank = 'SS';
        bonus = 1.35;
        badgeText = '✨ 大傑作の予感！意外な噛み合わせ！';
      }

      const coreLoop = `【${g.short} × ${s.name}】${g.coreVerb}ゲームだが、そこに『${s.twist}』という独自システムを直結させた意欲作！`;
      const palcadePrompt =
`Palcadeで遊べるブラウザマルチ対応ゲームを作ってください！
■ コンセプトタイトル：『${plan.customTitle || autoTitle}』
■ ベースジャンル：${g.name}
■ コアメカニクス（面白さの芯）：
・基本ループは「${g.coreVerb}」
・最大の特徴として「${s.twist}」システムを搭載してください。
■ マルチ・演出のこだわり：
・${s.palcadeHook}
・1プレイ2〜3分で何度でも即リトライでき、スコア獲得時のヒットストップと効果音・パーティクルを気持ちよくしてください！`;

      return {
        routeLabel: '🧠 独自アイデア創発ルート',
        autoTitle,
        rank,
        bonus,
        badgeText,
        baseStats: {
          fun: g.stats.fun + s.stats.fun,
          orig: g.stats.orig + s.stats.orig,
          juice: g.stats.juice + s.stats.juice,
          chaos: g.stats.chaos + s.stats.chaos
        },
        coreLoop,
        palcadeHook: s.palcadeHook,
        aruaru: g.aruaru,
        palcadePrompt
      };
    }

    if (plan.route === 'ripoff') {
      const list = plan.ripoffType === 'famous' ? FAMOUS_TARGETS : MINOR_TARGETS;
      const t = list.find((x) => x.id === plan.targetId) || list[0];
      const isFamous = plan.ripoffType === 'famous';
      const rank = isFamous ? 'MONSTER' : 'CULT_GOD';
      const badgeText = isFamous
        ? `👹 化け物パクリ発動！（元ネタ風：${t.parodySource}）圧倒的初動集客！！`
        : `💎 隠れた名作発掘！（着想元：${t.parodySource}）誰も気づかず天才扱い！！`;

      const palcadePrompt =
`Palcadeで遊べるハイテンポなブラウザゲームを作ってください！
■ タイトル案：『${plan.customTitle || t.title}』
■ コアアイデア：
${t.coreIdea}
■ Palcadeならではの盛り上がり要素：
${t.palcadeHook}
■ 手触り重視：ルール説明ゼロで最初の5秒から気持ちいい効果音とエフェクトが出る設計にしてください！`;

      return {
        routeLabel: isFamous ? '👹 化け物ルート（有名作丸パクリ）' : '🕳️ 化け物ルート（マイナー神ゲー発掘）',
        autoTitle: t.title,
        rank,
        bonus: t.hypeMultiplier,
        badgeText,
        baseStats: { ...t.stats },
        coreLoop: t.coreIdea,
        palcadeHook: t.palcadeHook,
        aruaru: t.aruaru,
        palcadePrompt
      };
    }

    // Route 3: MOD Route
    const base = (plan.allModBases || MOD_BASES).find((x) => x.id === plan.modBaseId) || MOD_BASES[0];
    const mod = MOD_PACKS.find((x) => x.id === plan.modPackId) || MOD_PACKS[0];
    const autoTitle = `${base.title}【${mod.name.replace(/MOD$/, '')}MOD】`;

    const palcadePrompt =
`既存のシンプルなゲーム構造を魔改造リミックスしたPalcadeゲームを作ってください！
■ タイトル案：『${plan.customTitle || autoTitle}』
■ ベース構造：「${base.title}」（${base.desc}）
■ ぶち込む魔改造アイデア：
${mod.coreIdea}
■ 盛り上がりポイント：
${mod.palcadeHook}`;

    return {
      routeLabel: base.isPlayerGame ? '👑 自作ゲーム魔改造MODルート' : '🔧 他人のゲームMOD作成ルート',
      autoTitle,
      rank: 'REMIX_SS',
      bonus: mod.mult,
      badgeText: `🔧 MOD化学反応！（原作 ${base.author} × ${mod.name}）`,
      baseStats: {
        fun: mod.stats.fun + Math.min(80, Math.floor(Math.sqrt(base.baseScore) * 0.2)),
        orig: mod.stats.orig,
        juice: mod.stats.juice,
        chaos: mod.stats.chaos
      },
      coreLoop: `原作『${base.title}』をベースに、${mod.coreIdea}`,
      palcadeHook: mod.palcadeHook,
      aruaru: mod.aruaru,
      palcadePrompt
    };
  }

  window.PalcaData = {
    GENRES,
    SYNERGIES,
    MASTERPIECE_PAIRS,
    FAMOUS_TARGETS,
    MINOR_TARGETS,
    MOD_BASES,
    MOD_PACKS,
    AI_MODELS,
    POLISH_ACTIONS,
    PROMPT_PRESETS,
    MEANINGLESS_GAGS,
    WORKSHOP_UPGRADES,
    PLAYTIME_MILESTONES,
    PLAYER_COMMENTS,
    BREATHTAKING_QUOTES,
    INITIAL_RIVALS,
    CREATOR_RANKS,
    generateGamePitch
  };
})();
