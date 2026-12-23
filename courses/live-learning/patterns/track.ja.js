/* Design Patterns track — cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all four levels: Foundations, Intermediate, Advanced and Real world. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: '生成：オブジェクトを作る',
      rows: [
        ['Singleton', 'インスタンスがちょうど 1 つで、グローバルなアクセスポイントを持つ。<code>enum</code> かホルダークラスイディオムを優先し、可変状態は持たせない'],
        ['Factory', '必要な<b>もの</b>を頼むと、ファクトリーがクラスを選ぶ。クライアントは製品に対して <code>new</code> を呼ばない'],
        ['Builder', '名前付きの呼び出しで複雑なオブジェクトを段階的に組み立て、最後に <code>build()</code> で完成した変更不可の結果を得る'],
        ['依存性の注入', 'クラスは依存オブジェクトを（ふつうはコンストラクターで）<b>受け取る</b>。コンポジションルートが本物をつなぎ、テストはフェイクを渡す']
      ]
    },
    {
      h: '構造：オブジェクトを組み合わせる',
      rows: [
        ['Adapter', 'あるインターフェースを別のインターフェースに変換し、どちらも変えずに両側を連携させる'],
        ['Decorator', '振る舞いを追加する層でオブジェクトを包む。各層は元と同じインターフェースを持つ'],
        ['Proxy', 'アクセスを制御する、同じインターフェースを持つ代理：遅延生成、キャッシュ、権限チェック'],
        ['Adapter vs Decorator vs Proxy', 'Adapter はインターフェースを<b>変える</b>。Decorator は振る舞いを<b>加える</b>。Proxy は 1 つの本物のオブジェクトへのアクセスを<b>制御する</b>']
      ]
    },
    {
      h: '振る舞い：仕事を分担する',
      rows: [
        ['Observer', '購読者は 1 回登録するだけ。変更があるたびに全員へプッシュされる'],
        ['戦略', '1 つのインターフェースの背後で、実行時に別のアルゴリズムを差し込む。コンテキストのコードは変わらない'],
        ['Command', 'リクエストを <code>execute()</code> と <code>undo()</code> を持つオブジェクトにし、積み重ね、元に戻し、やり直せるようにする'],
        ['Template Method', '基底クラスが手順の順序を決め、サブクラスは異なる手順だけを埋める'],
        ['State', '状態ごとに独自のクラスを持つので、状態オブジェクトが変わるとオブジェクトの振る舞いも変わる。大きな <code>switch</code> は不要'],
        ['Iterator', '<code>hasNext()</code> / <code>next()</code> でコレクションを 1 要素ずつたどる。どう格納されているかは知らなくてよい']
      ]
    },
    {
      h: '現場でのパターン',
      rows: [
        ['プラグインレジストリ', '小さなインターフェース + キーから実装へのマップを、起動時に埋める（例：<code>ServiceLoader</code>）。重複キーは拒否する'],
        ['リトライ + バックオフ', '短い一時的な障害は数回リトライし、毎回待ち時間を延ばす（100、200、400 ms）うえにジッターを加える。べき等な呼び出しに限る'],
        ['サーキットブレーカー', 'CLOSED → N 回失敗で OPEN（フォールバックで即座に失敗）→ クールダウン後に HALF_OPEN（プローブ 1 回）→ CLOSED または OPEN'],
        ['イベントバス', '事実を型ごとに発行し、モジュールが購読する。エラーは<b>ハンドラーごとに</b>捕まえ、デッドレターリストを残す'],
        ['同期 vs 非同期', '同期バスでは発行側がすべてのハンドラーを待つ。遅いものはキューに移す']
      ]
    },
    {
      h: 'パターンの選び方（と使いすぎない方法）',
      rows: [
        ['共有オブジェクトが 1 つ必要', '共有インスタンスを 1 つ注入する。Singleton は本当にグローバルで状態を持たないものに限る'],
        ['1 つの仕事にやり方が複数', 'Strategy（実行時に選ぶ）または Template Method（手順は固定、細部が変わる）'],
        ['ほかの場所の変化に反応する', '1 つのオブジェクト内なら Observer、モジュール間ならイベントバス'],
        ['疑わしき一般化', '実装が 1 つのインターフェースや、1 つしか作らないファクトリーは、選択肢のないホップを増やす'],
        ['3 の法則', 'まずシンプルに書き、3 つ目の本物のバリエーションが現れたらパターンを抽出する'],
        ['レビューの問い', '「このパターンで今日何が得られるのか？」何もなければ、コードはシンプルに保つ']
      ]
    }
  ],
  project: {
    title: '小さな通知サービスを作ろう',
    intro: 'このコースの内容を 1 つの Java ファイルで実践します。差し替え可能なチャネルを通じて注文通知を送り、チャネルが失敗しても動き続け、テストしやすいサービスです。パターンは自分のコードで本当の問題を解決する場所にだけ使い、その理由をコメントに書きます。<code>java Notify.java</code>（Java 17 以降）で実行します。ライブラリーは不要です。',
    steps: [
      '<b>チャネル（Strategy）。</b><code>key()</code> と <code>send(to, msg)</code> を持つ <code>Channel</code> インターフェースと、console、email、sms の 3 つのチャネルを書きます。email と sms は接頭辞を付けて表示するだけでかまいません。',
      '<b>レジストリ（プラグイン Factory）。</b>チャネルをキーごとにマップに格納します。重複キーでは例外を投げ、キーが見つからないときは <code>get()</code> が有効なキーを列挙するようにします。',
      '<b>メッセージ（Builder）。</b>名前付きの手順（<code>to</code>、<code>text</code>、<code>channel</code>、<code>urgent</code>）で <code>Message</code> を組み立てます。<code>build()</code> は必須項目を確認し、変更不可のオブジェクトを返します。',
      '<b>ロギング（Decorator）。</b>任意のチャネルを <code>LoggingChannel</code> で包み、<code>send()</code> にかかった時間を表示します。チャネル自体は変更しません。',
      '<b>レジリエンス（Proxy + ブレーカー）。</b>sms チャネルを 3 回連続で失敗させます。それを包んで、バックオフ付きでリトライし、3 回失敗したらブレーカーを開き、開いている間は email にフォールバックさせます。',
      '<b>イベント（イベントバス）。</b><code>OrderPlaced</code> イベントを発行します。通知ハンドラーが購読してメッセージを送り、2 つ目のハンドラーが注文数を数えます。一方のハンドラーが例外を投げても、もう一方が止まらないようにします。',
      '<b>テスト（依存性の注入）。</b>レジストリをコンストラクター経由でサービスに渡します。テストではメッセージを記録する <code>FakeChannel</code> を注入し、送られた内容をアサートします。',
      '<b>レビュー（3 の法則）。</b>レビュアーの目で自分のコードを読みます。1 か所でしか使っていないインターフェースやファクトリーは取り除き、パターンを残した場所とその理由をコメントに書きます。'
    ],
    starter: [
      'import java.util.*;',
      '',
      'public class Notify {',
      '  interface Channel {',
      '    String key();',
      '    void send(String to, String msg);',
      '  }',
      '',
      '  static class Console implements Channel {',
      '    public String key() {',
      '      return "console";',
      '    }',
      '    public void send(String to, String m) {',
      '      System.out.println(to + ": " + m);',
      '    }',
      '  }',
      '  // TODO: Email と Sms のチャネル',
      '',
      '  static class Registry {',
      '    final Map<String, Channel> map =',
      '        new TreeMap<>();',
      '    void add(Channel c) {',
      '      // TODO: 重複キーで例外を投げる',
      '      map.put(c.key(), c);',
      '    }',
      '    Channel get(String key) {',
      '      // TODO: 見つからなければ有効なキーを列挙',
      '      return map.get(key);',
      '    }',
      '  }',
      '  // TODO: Message + Message.Builder',
      '  // TODO: LoggingChannel（Decorator）',
      '  // TODO: SafeChannel（リトライ + ブレーカー）',
      '  // TODO: EventBus、OrderPlaced、ハンドラー',
      '',
      '  public static void main(String[] args) {',
      '    var reg = new Registry();',
      '    reg.add(new Console());',
      '    reg.get("console")',
      '        .send("ana", "Order A17 placed");',
      '  }',
      '}'
    ].join('\n'),
    lang: 'java',
    stretch: [
      '<b>元に戻す（Command）：</b>送信をそれぞれコマンドオブジェクトにして履歴を保持し、チャネルが対応していれば最後のメッセージを取り消す「recall」を追加します。',
      '<b>おやすみ時間（State）：</b>Normal、QuietHours、Paused などの状態をサービスに持たせ、各状態がメッセージを今すぐ送るか、キューに入れるか、破棄するかを決めます。',
      '<b>ディスカバリー：</b><code>ServiceLoader</code> でチャネルを読み込み、<code>Notify</code> を変更せずに、新しいチャネルを別の jar として追加できるようにします。',
      '<b>非同期：</b>email ハンドラーをワーカースレッド付きのキューに移し、<code>publish()</code> がどれだけ速く戻るようになるか測ります。'
    ]
  }
};
