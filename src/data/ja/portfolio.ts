// Project cards and headers for the Japanese site. Every number comes from the English data.
import releases from '../releases.json';
import { audit, lite } from '../evidence';
import { briefs, type Brief } from '../briefs';
import { allfatherLive } from '../live';
import { portfolio, type PortfolioProject, type Study } from '../portfolio';

type Slug = PortfolioProject['slug'];
interface Words {
  kicker: string;
  claim: string;
  evidence: string;
  result: string;
  demo: string;
  field: string;
  edition: string;
  method: string;
  limit: string;
  // One line under each of the three figures in the page header.
  proof: [string, string, string];
}

const words: Record<Slug, Words> = {
  kairo: {
    kicker: 'オンデバイスAI・Windows 11',
    claim: '6 GBのGPUで動く、情報を外に送らないAIアシスタント',
    evidence: '文字、音声、ペン、画面の切り抜きで質問でき、標準設定ではPCの中だけで処理します。画面の設計、推論の最適化、モデルの改ざん検知、配布まで一人で担当しました。',
    result: 'トークン／秒。RTX 4050搭載ノートPCで、Qwen2.5-1.5Bを使った3種類の作業の平均',
    demo: '実測値を見る',
    field: 'オンデバイスAI',
    method: 'DirectMLで文章の要約、C#のコード生成、英語から日本語への翻訳を行い、生成速度の平均を取りました。',
    limit: '生成速度は回答が始まってからの速さです。回答が始まるまでの待ち時間は、会話のキャッシュを再利用してCPUで追加の質問をしたときの値です。',
    edition: `Windows 11・v${releases.kairo}・公開中`,
    proof: [
      'トークン／秒。RTX 4050搭載ノートPCでの実測（Qwen2.5-1.5B、3種類の作業の平均）',
      'CPUだけの環境で、続きの質問に答え始めるまでの時間。改善前は3,396ミリ秒',
      '無作為な25,000件のベクトルからの検索時間（p95、recall@10は99%、Kairoと同じ設定）',
    ],
  },
  epzero: {
    kicker: '検索エンジン・C++20',
    claim: 'データが増えても精度を保つベクトル検索',
    evidence: '文章や画像を「意味の近さ」で探すエンジンです。索引、CPUごとの高速化、障害に強い複製機能まで自作しました。KairoとAllfatherの検索にも使っています。',
    result: '件／秒（GISTデータ、上位10件、再現率95%以上、1スレッド）。同条件で定番のhnswlibは282件',
    demo: '写真を検索する',
    field: 'ベクトル検索エンジン',
    method: 'CPUの1スレッドで1,000件のクエリをまとめて処理し、ビルドごとに再現率の基準を満たす最速の設定を選びました。',
    limit: '設定の選択と速度の計測には同じクエリを使いました。複数の利用者が同時に検索する場合の性能は、別途負荷試験が必要です。',
    edition: `オープンソース・v${releases.epzero}・公開中`,
    proof: [
      '件／秒。公開データGISTを1スレッドで検索（上位10件、再現率95%以上、v1.3）',
      'データが26.2万件に増えた索引の再現率。自動調整の前は85.3%',
      '障害を起こしながら読み書きの整合性を検証した操作の数',
    ],
  },
  allfather: {
    kicker: '開発者向けツール・機械学習',
    claim: 'バグ報告から、直すべき関数を見つける',
    evidence: 'バグ報告を貼ると、修正が必要な関数を候補順に示します。順位付けモデルの学習、ブラウザ版、コマンド、AIエージェント向けの10種類の機能を開発しました。',
    result: `件（全${lite.total}件中）。修正対象の関数を上位10件に示せたバグの数。単純なキーワード検索から改善`,
    demo: '実際のバグで試す',
    field: 'AIコード検索',
    method: '修正前のコードを検索し、上位10件に修正対象の関数が1つでも含まれれば成功としました。',
    limit: '複数の関数にまたがる修正でも、1つ見つかれば成功です。調査の糸口が得られても、修正箇所をすべて特定できるとは限りません。',
    edition: `オープンソース・v${releases.allfather}・公開中`,
    proof: [
      '最近のバグ580件のうち、修正された関数を上位10件に示せた割合（GPU使用時）',
      '別の5言語、95件のバグで測った同じ指標',
      `毎晩の自動評価に使った、${allfatherLive.projects}プロジェクトの実際のバグの数（${Number(allfatherLive.raw.last.slice(5, 7))}月${Number(allfatherLive.raw.last.slice(8))}日まで）`,
    ],
  },
  maat: {
    kicker: '決済システム・分散バックエンド',
    claim: '障害が起きても、二重に請求しない決済基盤',
    evidence: 'QRコード決済の台帳、再送への対応、加盟店への精算を開発しました。処理の途中でサーバーを止める試験を繰り返し、残高が1円もずれないことを自作の検証ツールで確かめています。',
    result: `件の模擬取引を${audit.runs}種類の負荷・障害試験で実行し、すべての残高が一致`,
    demo: '監査結果を見る',
    field: '決済基盤',
    method: '試験のたびに元のキーでリクエストを再送し、各ウォレットの残高を台帳、精算記録、模擬銀行の記録と照合しました。',
    limit: '同じ送金が重複しても、借方と貸方の合計は一致します。重複チェックを無効にした試験では、ウォレットごとの照合で誤りを検出しました。',
    edition: '模擬決済サービス・公開中',
    proof: [
      `件の模擬取引（支払い、入金、返金、送金）を${audit.runs}回の試験で検証`,
      '件。台帳サーバーを2回止めた試験で、結果が不明になった後に正しく確定できた操作',
      'わざと不具合を入れた試験で、誤った残高をすべて検出',
    ],
  },
  'epzero-pro': {
    kicker: 'データ圧縮・商用版',
    claim: 'ベクトルを4bitに圧縮し、メモリを節約する',
    evidence: 'Epzeroの商用版です。4bitに圧縮したまま検索する機能と、ディスク上の大きな索引を止めずに更新する仕組みを開発しました。',
    result: '件／秒（GISTデータ、上位100件、1スレッド、Pro 1.4）。オープンソース版1.3は1,110件',
    demo: '性能を比べる',
    field: '圧縮・ストレージ',
    method: '両方の版をCPUの1スレッドで動かし、各クエリで近傍を100件取得しました。再現率の下限は95%です。',
    limit: 'GISTとCOCOでは速度の優劣が逆転しました。ビット数はベクトルの符号だけを指します。グラフの接続情報や各ベクトルの付加情報にもメモリが必要です。',
    edition: '商用版・v1.5.0',
    proof: [
      '検索に使う符号の、1次元あたりの大きさ',
      '件／秒。GISTの上位100件検索（Pro 1.4）。オープンソース版1.3は1,110件',
      '件／秒。COCOでは逆にオープンソース版（1,073件）が速く、使い分けが必要',
    ],
  },
  khonsu: {
    kicker: '開発者向けツール・C++23',
    claim: 'AIエージェントの失敗を、そのまま再現する',
    evidence: 'AIは同じ指示でも毎回違う動きをします。モデルの応答、ツールの結果、ファイルの変化を記録し、通信なしで同じ実行を再現できるデバッガーを開発しました。',
    result: '回の再生がすべて記録と一致（8種類の作業）。同じ作業を実際にやり直すと16回とも違う結果に',
    demo: '記録を再生する',
    field: 'AIエージェントのデバッグ',
    method: 'モデルを停止した状態で、記録したモデルとツールの応答を再生し、生成されたコードを元の実行結果と比較しました。',
    limit: 'この試験で確認したのは、記録した実行を再現できるかどうかです。モデルを使って新たに実行した16回は、毎回コードが変わりました。',
    edition: 'オープンソース・v0.3.0・公開中',
    proof: [
      '回の再生が、モデルを止めた状態で記録と完全に一致',
      '最後の指示を変えてやり直したとき、記録から再利用できたトークンの割合',
      '1回の呼び出しを再生する時間の中央値。既存ツールのvcrpyは3.77ミリ秒',
    ],
  },
  cali: {
    kicker: `AIの品質評価・v${releases.cali}`,
    claim: 'AIモデルを替えても、動作は変わらないか',
    evidence: '新しいモデルに切り替えたとき、正しいツールを正しい値で呼べるかを調べるテストツールです。偶然の失敗と、繰り返し起きる不具合を統計で見分けます。',
    result: '件の不具合を確認。GPT-4.1からGPT-6 Lunaへの切り替えを、30種類の業務ルールで試験',
    demo: '判定を試す',
    field: 'モデルの評価',
    method: 'ツールの仕様を固定して依頼文を言い換え、確認できた不具合を固定のテストと比較しました。対照試験では比較の両側に同じモデルを使いました。',
    limit: '対照試験の結果は今回の仕様の範囲に限られます。別のシミュレーションでは、ツールの呼び出し率の小さな低下は見逃しやすいことが分かりました。',
    edition: `オープンソース・v${releases.cali}・公開中`,
    proof: [
      '件。質問の言い換えで見つけた不具合の数（30種類のルール）。固定のテストでは4件',
      '同じモデル同士を比べた試験で、誤って不具合と判定した数',
      'ツールの呼び出しを30%忘れるモデルを見つけられた割合（模擬試験）。10%の場合は1%',
    ],
  },
};

export const portfolioJa = portfolio.map((project) => {
  const { kicker, claim, evidence, demo, result } = words[project.slug];
  return { ...project, kicker, claim, evidence, demo, result: { value: project.result.value, label: result } } as PortfolioProject;
});

// Titles and descriptions of the three short project pages.
const studyText = {
  kairo: { title: 'Kairo｜Windows向けオンデバイスAIアシスタント', description: 'ONNX Runtime、DirectML、Epzeroで開発したWindows用AIアシスタント「Kairo」。CPUとGPUでの推論の比較と、途中結果の再利用で続きの応答がどう変わるかを紹介します。' },
  cali: { title: 'Cali｜LLMの切り替えを検証するテストツール', description: '障害対応の例を試しながら、実際のモデルを30種類の業務ルールで比べて「Cali」が見つけた不具合を確認できます。' },
  'epzero-pro': { title: 'Epzero Pro｜4bitのベクトル検索とディスク上の索引', description: 'Epzero Proとオープンソース版を3種類のデータで比較。4bit検索、メモリマップでの保存、使用中の索引の更新を紹介します。' },
};
export const studiesJa = Object.fromEntries(Object.entries(studyText).map(([slug, text]) => [slug, { ...portfolioJa.find((project) => project.slug === slug), ...text }])) as unknown as Record<Study['slug'], Study>;

export const briefsJa = Object.fromEntries(portfolio.map(({ slug }) => {
  const { field, edition, method, limit, proof } = words[slug];
  const { source, evidence } = briefs[slug];
  // The figures keep their order and value. Units are written the Japanese way.
  const units: Record<string, string> = { '4 bits': '4bit', '2.9 ms': '2.9ms', '1.12 ms': '1.12ms', '~68k': '約6.8万', '200 / 200': '200/200', '24 / 24': '24/24', '0 / 30': '0/30' };
  return [slug, {
    field, edition, source, method, limit,
    evidence: evidence.map(([value, , href], i) => [units[value] ?? value, proof[i], href.startsWith('#') ? (href === '#live' ? href : '#benchmarks') : href] as [string, string, string]),
  }];
})) as Record<Slug, Brief>;
