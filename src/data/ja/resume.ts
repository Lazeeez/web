// 職務経歴書. The same entries and figures as the English résumé in ../resume.ts, in the same order.
// Text between ** is shown in bold.
import { audit, lite } from '../evidence';
import { resume } from '../resume';

const points: Record<string, string[]> = {
  ngs: [
    '検索、LLM推論、APIゲートウェイの3つのサービスを主担当として開発。NGSの立ち上げから携わり、モデルの学習にも参加。',
    'BM25、ベクトル検索、クロスエンコーダーによる並べ替えで、200万件の文書に対するrecall@10を**71%から89%**に向上。',
    '動的バッチを導入し、**1回あたりの推論コストを25%削減**。GPU使用率を30%向上。',
    '意味の近い質問のキャッシュと推論サーバーへの接続の再利用により、最初の応答までの時間（p95）を35%短縮。',
    'ゲートウェイに自動切り替え、流量制限、サーキットブレーカーを実装。**500の同時ストリーム**を、p99で25ミリ秒の追加時間で処理。',
  ],
  hydrastor: [
    '稼働率99.9%の分散バックアップ製品で、バックエンド機能を設計からリリースまで担当。',
    'NECの日本語の開発チームで、**技術共有会を20回以上**主導。',
    '性能低下の原因がロックの待ち時間であることを突き止めて解消し、システム性能を20%向上。',
    'CI/CDを作り直し、10台以上のサーバーでテストを並列実行。カバレッジ90%、手作業のテスト40%削減、リリース20%高速化を達成。',
    '新しいモジュールの開発と100件以上の不具合修正を進めながら、5,000行以上の古いコードを整理。',
    'サポート部門と連携し、障害対応の時間を30%短縮。',
  ],
  elasticrun: [
    '全社共通の認証サービスの性能改善を共同で主導し、混雑時のログインを**約10倍高速化**。',
    'アプリケーション共通基盤を担当し、複数のKubernetesクラスターへの変更を管理する仕組みを構築。',
    '複数の事業者を切り替えるSMS配信を設計し、事業者の障害中も約99%の可用性を維持。',
    'MariaDBを使うフレームワークのTiDB移行に向け、MySQL互換の層を開発。',
  ],
  Epzero: [
    'ロックを使わないグラフ探索、SIMDによる距離計算、メモリの待ち時間を減らす配置を備えたHNSW索引を開発。',
    'GISTデータでCPU1スレッドあたり毎秒**3,078件**の検索を処理。再現率約95%（k=10）の同条件で、hnswlibは282件。',
    '2,000件から262,000件に増やした索引の再現率を、自動の再調整により**85.3%から95.7%**に回復。',
    '過半数への書き込み確認と世代番号による制御を備えたルーターをGoで開発。切り替え後に古いサーバーが書き込みを受け付けない。',
    'サーバーの停止、通信の分断、パケット損失を模擬し、約68,000件の操作の整合性を検証。**複製機能の不具合を2件**発見して修正。',
    '3種類のOS向けPythonパッケージ、Go・Rustバインディングを備えた安定C11 ABI、RESTサーバー、ブラウザ内で検索できるWebAssembly版を公開。',
  ],
  Allfather: [
    'バグ報告から関数を探すため、LambdaMARTの順位付けモデルを学習し、間違えやすい例を使ってQwen3をLoRAで追加学習。',
    `SWE-bench Liteのバグ**${lite.total}件中${lite.final}件**で、修正された関数を上位10件に表示。BM25だけでは${lite.baseline}件。`,
    '74プロジェクト、6言語の**580件のバグ**で評価データを作り、試験の前に評価の規則を固定。hit@10は77.6%で、SweRankEmbed-Largeの76.9%と同等。',
    '複数のリポジトリにまたがる保存可能な索引と、コーディングエージェントが検索に使う10種類のMCPツールを開発。',
    'Gitの各時点で共通する内容を再利用し、667万件の入力を185,000件に集約。GPUの処理時間を**9時間から約15分**に短縮。',
  ],
  Maat: [
    'Kotlin、Java、Spring Boot、Kafka、TiDBで複式簿記の台帳を開発。台帳を呼ぶ前に支払いの内容を記録し、応答が失われても同じ冪等キーで再試行できる設計。',
    '台帳を2回停止させる試験で、結果が不明になった**4,005件の操作**をすべて元のキーで再実行し、回復。',
    `${audit.runs}種類の負荷・障害試験で、${audit.attempts}件の模擬取引の後にすべての財布の残高が一致。`,
    '再試行の不具合をわざと入れ、台帳の合計が合ったまま支払いが重複する状態を再現。残高と支払い内容を照合する監査で、**200個中200個の財布**の誤りを検出。',
  ],
};

const taglines: Record<string, string> = {
  Epzero: 'C++20製の複製対応ベクトルデータベース',
  Allfather: '開発者とAIエージェントのためのコード検索',
  Maat: '決済マイクロサービスと障害からの復旧',
};
const [nec, elasticrun] = resume.experience;

function check<T>(list: T[], source: unknown[], name: string) {
  if (list?.length !== source.length) throw new Error(`The Japanese résumé needs ${source.length} points for ${name}`);
  return list;
}

export const resumeJa: typeof resume = {
  ...resume,
  name: 'ラジャット マネカール（Lajat Manekar）',
  title: '職務経歴書　バックエンドエンジニア',
  focus: 'AI基盤・分散システム',
  location: '東京',
  links: resume.links.map((link) => (link.text === 'lajatbeinga.dev' ? { text: 'lajatbeinga.dev/ja', href: link.href + '/ja' } : link)),
  experience: [
    {
      ...nec, company: '日本電気株式会社（NEC）', role: 'バックエンドエンジニア', note: 'ヒューマンリソシア株式会社より配属', location: '東京', dates: '2024年2月 – 現在',
      groups: [
        { label: 'NEC Generative AI Service（NGS）', detail: '生成AI基盤、2026年12月時点の利用者20万人', points: check(points.ngs, nec.groups[0].points, 'NGS') },
        { label: 'HYDRAstor', detail: '分散バックアップストレージ', points: check(points.hydrastor, nec.groups[1].points, 'HYDRAstor') },
      ],
    },
    {
      ...elasticrun, role: 'アソシエイト・ソフトウェアエンジニア', note: 'インターンから登用', location: 'インド・プネ', dates: '2022年1月 – 2023年1月',
      groups: [{ label: '', detail: '', points: check(points.elasticrun, elasticrun.groups[0].points, 'ElasticRun') }],
    },
  ],
  projectsTitle: '主な個人開発',
  projects: resume.projects.map((project) => ({
    ...project,
    tagline: taglines[project.name],
    dates: '2026年',
    evidence: { text: '計測結果', href: project.evidence.href.replace('/work/', '/ja/work/') },
    points: check(points[project.name], project.points, project.name),
  })),
  education: [
    { school: 'ジョージア工科大学大学院', degree: 'コンピュータサイエンス修士課程（AI専攻）在学中、GPA 3.81' },
    { school: 'Vishwakarma Institute of Technology（インド・プネ）', degree: 'コンピュータサイエンス学士（B.Tech）' },
  ],
  skills: [
    { label: '言語', items: 'C++、Python、Java、Kotlin、Go、C#、TypeScript、SQL' },
    { label: '機械学習', items: 'PyTorch、Transformers、CUDA、LoRA、RAG、ハイブリッド検索、埋め込み、LLM推論、ONNX Runtime' },
    { label: 'バックエンド', items: 'Spring Boot、REST API、gRPC、Kafka、Redis、MySQL、TiDB、並行処理、複製、耐障害性' },
    { label: 'インフラ', items: 'Linux、AWS、Docker、Kubernetes、Terraform、CI/CD、Prometheus、OpenTelemetry' },
    { label: '語学', items: '日本語（業務で使用、NAT-TEST N3）、英語' },
  ],
};
