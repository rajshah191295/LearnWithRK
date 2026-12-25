/* Mobile Apps track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
var TMA_STARTER = { code: [
  '// app/index.tsx · ShelfLife (fictional) · a pantry tracker',
  '// Create the app:  npx create-expo-app@latest shelf-life',
  "import { useState } from 'react';",
  "import { FlatList, Pressable, Text, TextInput, View } from 'react-native';",
  '',
  'type Food = { id: string; name: string; expires: string };  // "2026-12-31"',
  '',
  'export default function Pantry() {',
  '  const [foods, setFoods] = useState<Food[]>([]);',
  "  const [name, setName] = useState('');",
  '',
  '  const add = () => {',
  '    // TODO: add { id, name, expires } with a date 7 days from today',
  '  };',
  '',
  '  return (',
  '    <View style={{ flex: 1, padding: 16 }}>',
  '      <TextInput value={name} onChangeText={setName} placeholder="Milk" />',
  '      <Pressable onPress={add}><Text>Add</Text></Pressable>',
  '      {/* TODO: FlatList sorted by expiry, keyExtractor by id */}',
  '      {/* TODO: save to AsyncStorage and load at start */}',
  '      {/* TODO: a reminder the day before expiry (expo-notifications) */}',
  '    </View>',
  '  );',
  '}'
].join('\n') };
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'コンポーネントとレイアウト',
      rows: [
        ['View · Text · Pressable · Image', '箱、文字(すべての文字はここ)、タップ対象、画像'],
        ['FlatList', '仮想化されたリスト。長いものには必ずこれ'],
        ['flex: 1', '残りのスペースを使う'],
        ['flexDirection', 'React Native の既定は "column"。横に並べるなら "row"'],
        ['justifyContent · alignItems', '主軸の配置 · 交差軸の揃え'],
        ['SafeAreaView / insets', 'ノッチやホームインジケーターに中身が重ならないようにする']
      ]
    },
    {
      h: '状態とデータ',
      rows: [
        ['useState', 'コンポーネントの記憶。設定すると再描画される'],
        ['setX(x =&gt; x + 1)', '関数による更新。最新の値を使う'],
        ['useMemo · memo', '値をキャッシュ · コンポーネントの再描画を省く'],
        ['loading | ok | error', 'データを扱うすべての画面を1つのユニオン型でモデル化する'],
        ['AsyncStorage', '端末上の簡単な保存領域。秘密情報には使わない'],
        ['SecureStore', 'トークンと秘密情報(Keychain / Keystore)']
      ]
    },
    {
      h: 'ナビゲーション(Expo Router)',
      rows: [
        ['app/cart.tsx', 'ファイル = 画面 = ルート /cart'],
        ['app/product/[id].tsx', '動的ルート。id は文字列で届く'],
        ['&lt;Link href="/cart"&gt;', '画面を push する'],
        ['router.back()', '一番上の画面を pop する'],
        ['router.replace(path)', '入れ替え。古い画面は履歴から外れる'],
        ['scheme://path', '画面へのディープリンク']
      ]
    },
    {
      h: 'デバイスとプラットフォーム',
      rows: [
        ['Platform.OS', '"ios" または "android"'],
        ['request…PermissionsAsync()', '文脈の中で求める。denied と canAskAgain を扱う'],
        ['目的の文字列', 'なぜ必要か。iOS では必須'],
        ['プッシュトークン', '1つのインストールの宛先。DeviceNotRegistered なら削除'],
        ['APNs · FCM', 'Apple と Google のプッシュ配信サービス'],
        ['16.7 ms · 8.3 ms', '60 Hz · 120 Hz のフレームの予算']
      ]
    },
    {
      h: 'Flutter を1つの表で',
      rows: [
        ['ウィジェット', 'UI の不変の記述'],
        ['StatefulWidget + State', '設定 + 作り直しを越えて残るデータ'],
        ['setState(() =&gt; …)', '状態を変えて作り直す'],
        ['const Widget()', '一度だけ作られ、作り直しでは飛ばされる'],
        ['ホットリロード', '新しいコード、同じ状態']
      ]
    },
    {
      h: 'リリースと運用',
      rows: [
        ['バージョン · ビルド番号', 'ユーザーに見えるもの · アップロードのたびに増やす'],
        ['eas build · eas submit', 'クラウドビルド · TestFlight / Play へアップロード'],
        ['段階的リリース(iOS)', '7日で 1、2、5、10、20、50、100%'],
        ['段階的公開(Play)', '割合は自由。いつでも停止できる'],
        ['eas update', '同じランタイムバージョンへの JS 修正を OTA で'],
        ['クラッシュフリー率', '1 − クラッシュ ÷ セッション。99.5% などの基準を決める']
      ]
    }
  ],
  project: {
    title: 'ShelfLife: オフラインで動く食品ストック管理アプリ',
    intro: '台所の食品を賞味期限順に並べ、電波がなくても動き、期限の前日に知らせてくれる小さな Expo アプリを作ります。レイアウト、状態、リスト、保存、権限、通知、リリースビルドと、このトラックの主要なスキルをすべて使います。',
    steps: [
      '<b>アプリを作る。</b> <code>npx create-expo-app@latest shelf-life</code> を実行し、スターターを <code>app/index.tsx</code> に貼り付けます。Expo Go か開発用ビルドでスマホから開きます。',
      '<b>項目を追加する。</b> <code>add()</code> を完成させます。id を作り、入力から名前を取り、期限を今日から7日後(ISO の日付)にして、入力を空にします。',
      '<b>一覧にする。</b> 期限順(早いものが先)の FlatList を、id による <code>keyExtractor</code> つきで表示します。2日以内に期限が来る行に色を付けます。',
      '<b>覚えておく。</b> リストが変わるたびに AsyncStorage に保存し、起動時に loading の状態つきで読み込みます。',
      '<b>編集画面。</b> 名前と日付を変える <code>app/food/[id].tsx</code> を追加します。行から push し、保存で戻ります。',
      '<b>知らせる。</b> ユーザーが最初の項目を追加したときに通知の許可を求め、期限の前日の 09:00 にローカル通知を予約します。',
      '<b>日本語。</b> 英語と日本語の i18n テーブルを加え、端末のロケールに合わせて <code>Intl.DateTimeFormat</code> で日付をフォーマットします。',
      '<b>リリースビルド。</b> <code>eas build --profile preview</code> でプレビュービルドを作り、実機にインストールします。'
    ],
    starter: TMA_STARTER.code,
    lang: 'typescript',
    done: [
      '項目の追加、編集、削除ができ、リストが期限順に並ぶ',
      '機内モードでアプリを閉じて開き直しても、リストが残っている',
      '通知の許可は最初の項目を追加した後にだけ求められ、拒否してもアプリが動く',
      '期限の前日にリマインダーが届く(明日の日付と短い遅延で試す)',
      '端末の言語を日本語にすると、ラベルと日付が日本語で表示される',
      'リリースビルドで、500 件のテスト項目でも FlatList がなめらか'
    ],
    stretch: [
      'expo-camera でバーコードを読み取って名前を入れる',
      '同じ一覧画面を Flutter で作り、コードと使い心地を比べる',
      '小さなバックエンドで2台のスマホのリストを同期し、オフラインでの編集を再接続時にまとめる',
      'EAS Update のチャンネルを作り、文言の変更を OTA で出す'
    ]
  }
};
