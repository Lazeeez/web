// The Japanese home page and 職務経歴書. Work at NEC is described in general terms only:
// no internal figures, team sizes or configurations may appear on this public site.
export const me = {
  name: 'ラジャット マネカール',
  description: '東京在住のAI・バックエンドエンジニア、ラジャット マネカールのポートフォリオです。NECでの生成AI・ストレージ開発と、一人で企画から公開まで手がけたAI製品を日本語で紹介します。',
};

export const glance: [string, string][] = [
  ['現職', 'ヒューマンリソシア株式会社（日本電気株式会社〔NEC〕に配属）　2024年2月～現在'],
  ['経験', 'ソフトウェア開発 約4年（日本での勤務は2024年2月から）'],
  ['専門', '検索、LLMの推論基盤、オンデバイスAI、分散システム、ストレージ'],
  ['主な言語', 'Python、C++、C#、Go、TypeScript'],
  ['語学', '日本語：N3相当、業務で使用　／　英語：ビジネスレベル'],
  ['学歴', 'ジョージア工科大学大学院 修士課程 在学中（コンピュータサイエンス、AI専攻）'],
  ['希望', '東京でのAI開発、AI基盤、バックエンド開発'],
];

export const strengths = [
  {
    title: '企画から公開まで、一人で形にできる',
    body: 'Windows用AIアシスタント「Kairo」では、画面の設計、AIの推論、個人情報の保護、モデルの改ざん検知、配布までを一人で担当しました。作って終わりにせず、使える製品にするまでを自分の仕事と考えています。',
    link: { label: 'Kairoの開発事例', href: '/ja/work/kairo' },
  },
  {
    title: '推測ではなく、計測で決める',
    body: '検索エンジン「Epzero」では、遅い原因がメモリの読み込み待ちだと計測で突き止め、定番のライブラリの約11倍の速さを実現しました（公開データGISTでの自身の計測）。不利な結果もあわせて公開しています。',
    link: { label: '計測の条件と結果', href: '/ja/work/epzero#benchmarks' },
  },
  {
    title: '障害が起きる前提で設計する',
    body: '決済基盤「Maat」では、処理の途中でサーバーを止める試験を繰り返し、二重請求や残高のずれが起きないことを確かめました。検証ツール自体が正しいかどうかも、わざと不具合を入れて試しています。',
    link: { label: '障害試験の結果', href: '/ja/work/maat#live' },
  },
  {
    title: '日本語で、チームと一緒に進める',
    body: '来日に向けて日本語を一から学び、現在は業務で使っています。NECではチーム向けの技術共有会を20回以上主導し、サポート部門と連携して障害の原因を調べてきました。NEC Value Engineering President’s Awardも受賞しています。',
    link: { label: 'NECでの担当', href: '#experience' },
  },
];

export interface Job {
  id?: string;
  period: string;
  company: string;
  note: string;
  roles: { id?: string; name: string; summary: string; phases: string; stack: string; points: string[]; link?: { label: string; href: string } }[];
}

export const jobs: Job[] = [
  {
    id: 'now',
    period: '2024年2月～現在',
    company: '日本電気株式会社（NEC）',
    note: 'ヒューマンリソシア株式会社より配属・バックエンドエンジニア・東京',
    roles: [
      {
        id: 'ngs',
        name: '生成AI基盤「NEC Generative AI Service」',
        summary: '社内のデータを守りながら、業務で生成AIを使えるようにするサービスの開発。',
        phases: '設計、開発、テスト、本番リリース、運用改善',
        stack: 'Python、C++、PyTorch、RAG、Docker、Kubernetes、Linux',
        points: [
          '検索、LLMの推論、APIゲートウェイの主担当として、設計から本番リリースまでを推進',
          'キーワード検索とベクトル検索を組み合わせ、文書検索の精度を改善',
          '処理のまとめ方とキャッシュを見直し、応答までの時間と推論の費用を削減',
          '障害時の自動切り替えと流量の制御により、安定した運用を支援',
          'チームでのモデルの学習と改善に参加',
        ],
        link: { label: 'NECによるサービスの紹介（英語）', href: 'https://www.nec.com/en/global/techrep/journal/g23/n02/230208.html' },
      },
      {
        id: 'hydrastor',
        name: '分散ストレージ「HYDRAstor」',
        summary: '企業の大切なデータを守る、大規模バックアップ用ストレージ製品の開発。',
        phases: '設計、開発、テスト、リリース、障害解析、保守',
        stack: 'C++、Python、Shell、Linux、CI/CD',
        points: [
          'バックエンド機能を、設計から製品リリースまで担当',
          '性能を下げている原因を計測で特定し、C++のコードを改善',
          'テストを自動化・並列化し、手作業とリリースにかかる時間を短縮',
          'サポート部門と連携し、お客様の環境で起きた障害の原因を調査',
          '日本語での技術共有会を継続的に主導',
        ],
      },
    ],
  },
  {
    period: '2022年1月～2023年1月',
    company: 'ElasticRun（インド・プネ）',
    note: '物流・EC基盤・インターンから正社員に登用',
    roles: [
      {
        id: 'elasticrun',
        name: '認証基盤と業務システム基盤',
        summary: '社内の各サービスが共通で使う、認証とアプリケーションの基盤の開発。',
        phases: '調査、設計、開発、テスト、リリース、運用',
        stack: 'Python、SQL、MySQL、AWS、Kubernetes',
        points: [
          '認証サービスの性能改善を共同で主導し、混雑時のログインを約10倍高速化',
          '複数の事業者を自動で切り替えるSMS配信を設計し、事業者の障害中も約99%の可用性を維持',
          '分散データベースTiDBへの移行に向け、MySQLとの互換機能を開発',
          '複数のKubernetes環境への変更を管理する仕組みを構築',
        ],
      },
    ],
  },
  {
    period: '2023年5月～9月',
    company: 'Google Summer of Code 2023（MariaDB）',
    note: 'オープンソース開発・採用枠6名の一人に選抜',
    roles: [
      {
        name: 'データベースの自動テスト',
        summary: '分析用データベース「MariaDB ColumnStore」に、不具合を自動で探すテスト手法を組み込む試作。',
        phases: '調査、設計、試作',
        stack: 'C++、Shell、libFuzzer、CMake',
        points: ['海外の開発者と英語で議論しながら、オープンソースの大規模なC++コードに取り組みました'],
        link: { label: 'MariaDBの発表（英語）', href: 'https://mariadb.org/mariadb-is-part-of-google-summer-of-code-2023/' },
      },
    ],
  },
];

export const skills: { area: string; items: [string, string][] }[] = [
  { area: 'プログラミング言語', items: [['Python', '約4年　業務でのサーバー開発、AIの学習と評価'], ['C++', '約3年　業務での性能改善、検索エンジンの自作'], ['C#', '2026年から　Windowsアプリの設計と実装（個人開発）'], ['Go、TypeScript', '分散処理、Web、ブラウザ内処理（個人開発）'], ['Java、Kotlin', '決済サービスと台帳（個人開発）']] },
  { area: 'AI', items: [['LLMの推論', 'ONNX Runtime、DirectML、一括処理、キャッシュ'], ['検索・RAG', 'BM25、ベクトル検索、順位付けの学習'], ['学習・評価', 'PyTorch、LoRA、LightGBM、統計による比較'], ['量子化・高速化', '4bit・8bit圧縮、SIMD、CUDA']] },
  { area: '基盤・データベース', items: [['コンテナ', 'Docker、Kubernetes、Terraform'], ['データベース', 'MySQL、TiDB、Redis、DynamoDB'], ['通信・連携', 'gRPC、Kafka、Envoy'], ['品質', 'CI/CD、自動回帰テスト、障害試験、監視']] },
];

export const education: [string, string][] = [
  ['ジョージア工科大学大学院', '修士課程 在学中（コンピュータサイエンス、AI専攻、GPA 3.81）'],
  ['Vishwakarma Institute of Technology（インド・プネ）', '学士（コンピュータサイエンス）'],
  ['日本語 NAT-TEST 3級', '合格（N3相当）'],
];

export const research = 'ベクトル検索の品質と効率をテーマに、大学院で個人研究を続けています。複数の論文を準備中です（匿名審査のため、詳細は控えています）。';

export const faq = [
  { q: '日本語でのやり取りはできますか。', a: 'はい。現在の職場では日本語を使い、技術共有会も日本語で主導しています。資格はN3相当で、専門的な内容や敬語は今も学び続けています。英語での面接にも対応できます。' },
  { q: '個人開発は、どこまで一人で担当しましたか。', a: '7つの製品すべてで、企画、設計、開発、評価を一人で担当しました。Epzero Proを除く6つはソースコードを公開しているので、開発の経緯も確認いただけます。' },
  { q: '掲載している性能の数値は、信頼できますか。', a: '個人開発の数値は、すべて自分で計測したものです。条件と元のデータへのリンクを付け、他の製品に負けた結果や、わかっている限界も載せています。' },
  { q: 'NECでの業務を、詳しく教えてもらえますか。', a: '守秘義務のため、社内の数値や構成は公開していません。面接では、担当した役割、考え方、チームでの進め方をお話しできます。' },
  { q: 'どのような仕事を希望していますか。', a: '東京で、AI開発、AI基盤、バックエンド開発の仕事を探しています。検索、LLMの推論、分散システムの経験と、製品を企画から公開まで進めた経験を活かせます。' },
];

export const pr = [
  { title: '製品を最後まで仕上げる力', body: 'NECでは主要な機能を担当し、本番リリースとその後の改善まで進めました。個人では、学習用の自作アプリから始めたKairoに音声、ペン、画面の入力を加え、公開できる製品に仕上げました。' },
  { title: '計測にもとづいて判断する力', body: '速さ、費用、品質を実際に測り、比べたうえで方法を選びます。期待どおりの効果が出なかった方法は理由を記録し、採用しない判断もしてきました。' },
  { title: '学び続け、周囲と共有する力', body: '仕事と並行して大学院でAIを学んでいます。日本語は来日に向けて一から学び、職場の技術共有会を日本語で主導しています。得た知識を、チームの力に変えることを大切にしています。' },
];
