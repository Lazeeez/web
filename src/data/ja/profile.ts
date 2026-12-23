// The Japanese text for the home page. It has the same entries, in the same order and with the same
// figures, as ../profile.ts. `npm test` fails if a number or an entry is missing here.
import * as english from '../profile';

export const me = {
  name: 'ラジャット マネカール',
  description: '東京在住のバックエンド・AI基盤エンジニア、ラジャット マネカールのポートフォリオです。NECでの生成AI・ストレージ開発と、一人で企画から公開まで手がけたAI製品を、実際の数値とともに紹介します。',
};

const [nec, elasticrun] = english.experience;
const [ngs, hydrastor] = nec.groups;
const [authentication, platform] = elasticrun.groups;

export const experience: typeof english.experience = [
  {
    period: '2024年2月 – 現在',
    title: 'バックエンドエンジニア',
    org: '日本電気株式会社（NEC）',
    place: '東京',
    note: 'ヒューマンリソシア株式会社より配属',
    groups: [
      {
        id: ngs.id,
        label: '生成AI',
        reference: { label: 'NECによるNGSの技術紹介（英語）', href: ngs.reference!.href },
        name: 'NEC Generative AI Service',
        intro: 'NGSの立ち上げから開発に携わっています。2026年12月時点の利用者は20万人です。検索、LLMの推論、APIゲートウェイの3つのサービスを主担当として開発し、モデルの学習と改善にもチームで取り組みました。',
        points: [
          '**200万件の文書**を対象に検索を改善。BM25、ベクトル検索、クロスエンコーダーによる並べ替えを組み合わせ、recall@10を**71%から89%**に向上。',
          '複数のリクエストをまとめて処理する動的バッチを導入。GPU使用率を30%高め、**1回あたりの推論コストを25%削減**。',
          '意味の近い質問のキャッシュと、推論サーバーへの接続の再利用により、**最初の応答までの時間（p95）を35%短縮**。',
          '**500の同時ストリーム**を、p99で25ミリ秒の追加時間で処理するゲートウェイを開発。自動切り替え、流量制限、サーキットブレーカーも実装。',
        ],
      },
      {
        id: hydrastor.id,
        label: 'ストレージ基盤',
        name: 'NEC HYDRAstor',
        intro: 'NECの分散バックアップ製品で、バックエンド機能を設計からリリースまで担当しています。並行処理、テストの自動化、障害対応まで幅広く携わっています。',
        points: [
          '性能低下の原因がロックの待ち時間であることを突き止めて解消し、**システム性能を20%向上**。',
          'CI/CDを作り直し、**10台以上のサーバー**でテストを並列実行。カバレッジ**90%**を達成し、手作業のテストを40%削減、リリースを20%高速化。',
          '新しいモジュールの開発と100件以上の不具合修正を進めながら、**5,000行以上**の古いコードを整理。',
          'サポート部門と連携し、稼働率99.9%のシステムで**障害対応の時間を30%短縮**。',
        ],
      },
    ],
  },
  {
    period: '2022年1月 – 2023年1月',
    title: 'アソシエイト・ソフトウェアエンジニア',
    org: 'ElasticRun',
    place: 'インド・プネ',
    note: 'インターンから正社員に登用',
    groups: [
      {
        id: authentication.id,
        label: 'バックエンド',
        name: '認証とメッセージ配信',
        intro: '',
        points: [
          '全社共通の認証サービスの性能改善を共同で主導し、混雑時のログインを**約10倍高速化**。',
          '複数の事業者を切り替えるSMS配信を設計し、事業者の障害中も約**99%**の可用性を維持。',
        ],
      },
      {
        id: platform.id,
        label: 'プラットフォーム',
        name: 'データベースとクラウドの自動化',
        intro: '',
        points: [
          'MariaDBを使うフレームワークの**TiDB**移行に向け、MySQL互換の層を開発。',
          'アプリケーション共通基盤を担当し、複数の**Kubernetesクラスター**への変更を管理する仕組みを構築。',
        ],
      },
    ],
  },
];

export const education: typeof english.education = [
  { title: 'コンピュータサイエンス修士課程（AI専攻）在学中', org: 'ジョージア工科大学大学院（Georgia Tech）' },
  { title: 'コンピュータサイエンス学士（B.Tech）', org: 'Vishwakarma Institute of Technology（インド・プネ）' },
];

const skillText = [
  { area: 'AI基盤', example: 'NECでは、リクエストをまとめて処理し、推論コストを下げました。Kairoでは、AIが他のアプリとノートPCを分け合えるよう、GPUメモリを管理しています。' },
  { area: 'バックエンド・分散システム', example: 'バックアップ製品ではロックの競合を突き止めました。決済の台帳では、障害から復旧しても二重に請求しないことを試験で確かめました。' },
  { area: 'ストレージ・性能改善', example: 'ベクトル検索の索引を自作し、圧縮、メモリの配置、探索の深さが、速さと検索の質にどう影響するかを計測しました。' },
  { area: '検索・モデル評価', example: 'コード検索を実際のバグ修正で評価し、エージェントの動作を通信なしで再現するデバッガーと、モデル変更後の誤りを見つける比較試験を開発しました。' },
];
const skillItems: Record<string, string> = {
  'LLM serving': 'LLMの推論基盤', Quantization: '量子化', 'Hybrid search': 'ハイブリッド検索', 'Differential testing': '差分テスト',
};
const proofLabels: Record<string, string> = { 'Epzero cluster': 'Epzeroの複製機能' };
export const skills: typeof english.skills = english.skills.map((group, i) => ({
  ...skillText[i],
  items: group.items.map((item) => skillItems[item] ?? item),
  proof: group.proof.map(({ label, href }) => ({ label: proofLabels[label] ?? label, href: href.replace(/^\/(#|work)/, (_, rest) => (rest === '#' ? '/ja#' : '/ja/work')) })),
}));

const [gsoc, algorithms] = english.openSource;
export const openSource: typeof english.openSource = [
  {
    title: 'Google Summer of Code 2023（MariaDB）',
    body: 'MariaDBが採用した6名の一人として、分散データベースColumnStoreの不具合を自動で探すファジングの仕組みを担当しました。',
    links: gsoc.links.map((link, i) => ({ ...link, label: ['MariaDBの発表', 'GSoCのプロジェクト'][i] })),
  },
  {
    title: 'TheAlgorithms/C-Plus-Plus',
    body: '凸包を求めるGraham scan、木の再帰的な走査、分割問題の解法など、6件の変更が採用されました。',
    links: algorithms.links.map((link, i) => ({ ...link, label: ['6件の変更', 'Graham scan', '木の走査'][i] })),
  },
];

const earlier = [
  ['AR辞書アプリ', 'カメラの映像に、単語の意味を重ねて表示します。'],
  ['レビュー分類', '通販サイトのレビューを、建設的なものとそうでないものに分類します。'],
  ['ETLバッチ処理', 'Hadoop上で行う、データ統合のバッチ処理です。'],
];
export const earlierWork: typeof english.earlierWork = english.earlierWork.map((item, i) => ({ ...item, title: earlier[i][0], body: earlier[i][1] }));

export const about: typeof english.about = [
  'インドのナグプール出身です。プネの大学でコンピュータサイエンスを学び、ElasticRunでキャリアを始めました。2023年には、MariaDBからGoogle Summer of Codeの参加者に選ばれ、ColumnStoreのファジングに取り組みました。',
  '日本語を一から学んでNAT-TEST N3に合格し、2024年2月に東京へ移りました。業務では日本語を使い、英語も話します。現在はドイツ語を勉強中です。開発以外では、スケートとサーフィンを楽しんでいます。',
  'ジョージア工科大学大学院の修士課程で、コンピュータサイエンス（AI専攻）を学んでいます。',
];
