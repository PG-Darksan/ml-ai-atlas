/* ==========================================================================
   ML & AI Atlas — Sections 03 & 04: AI Providers History & LLM Benchmarks
   Benchmark snapshot: BenchLM / Official Model Cards (December 2026)
   ========================================================================== */

window.LLM_DATA = (function () {
  "use strict";

  const providers = [
    {
      id: "openai",
      name: "OpenAI",
      series: "GPT / o系",
      founded: "2015年創業",
      colorLight: "#0f766e",
      colorDark: "#2dd4bf",
      flagship: "GPT-6.2 Astra / Sol",
      summary: "GPT-3・ChatGPT で生成 AI 時代を開拓。o1/o3 の推論スケーリングを統合した GPT-5 世代を経て、2026年秋には GPT-6 / 6.2 Astra・Sol を展開。"
    },
    {
      id: "google",
      name: "Google DeepMind",
      series: "Gemini / Gemma",
      founded: "2017年 Transformer 発表",
      colorLight: "#1d4ed8",
      colorDark: "#60a5fa",
      flagship: "Gemini 4 Neon / Carbon",
      summary: "Transformer 論文の発明元。ネイティブマルチモーダルと 1M+ 長文脈を武器に、2026年10〜11月に Gemini 4 Argon / Carbon / Hydrogen / Neon を連続投入。"
    },
    {
      id: "anthropic",
      name: "Anthropic",
      series: "Claude",
      founded: "2021年創業",
      colorLight: "#c2410c",
      colorDark: "#fb923c",
      flagship: "Claude Fable 5.2 / Opus 5.5",
      summary: "Constitutional AI と安全性研究を軸に、コーディング・自律エージェント領域で圧倒的支持。2026年11月登場の Claude Fable 5.2 が BenchLM 首位。"
    },
    {
      id: "meta",
      name: "Meta AI",
      series: "Llama / Muse",
      founded: "2013年 FAIR 設立",
      colorLight: "#0369a1",
      colorDark: "#38bdf8",
      flagship: "Muse Wonder / Spark Open",
      summary: "Llama 1〜4 でオープンウェイト運動を牽引し、視覚基盤 DINOv2/v3・SAM シリーズも公開。2026年は次世代 Muse 系列（Wonder / Spark Open 816B-A42B）へ刷新。"
    },
    {
      id: "deepseek",
      name: "DeepSeek",
      series: "DeepSeek V / R系",
      founded: "2023年設立",
      colorLight: "#0d9488",
      colorDark: "#34d399",
      flagship: "DeepSeek V4.1 Flash (Open)",
      summary: "MLA・MoE と GRPO による超高効率学習で世界に衝撃を与えたオープンウェイト勢。V4.1 Flash は $0.30/$1.20 の破壊的価格で 1M 文脈と高コーディング性能を両立。"
    },
    {
      id: "alibaba",
      name: "Alibaba Cloud",
      series: "Qwen",
      founded: "2023年 Qwen 発表",
      colorLight: "#d97706",
      colorDark: "#fbbf24",
      flagship: "Qwen4-Max / Qwen4-35B-A3B",
      summary: "多言語・日本語・コーディングに強く、小型エッジから超巨大モデルまで網羅。2026年11月に 2.4T の Qwen4-Max、12月4日に軽量 MoE の Qwen4-35B-A3B を投入。"
    },
    {
      id: "mistral",
      name: "Mistral AI",
      series: "Mistral / Mixtral",
      founded: "2023年パリ創業",
      colorLight: "#b91c1c",
      colorDark: "#f87171",
      flagship: "Mistral Large 4 (Open)",
      summary: "欧州発のオープンウェイト旗手。Mixtral MoE で先鞭をつけ、2026年10月には 1.05T（活性49B）マルチモーダル MoE の Mistral Large 4 をオープンウェイト公開。"
    },
    {
      id: "xai",
      name: "xAI",
      series: "Grok",
      founded: "2023年創業",
      colorLight: "#374151",
      colorDark: "#cbd5e1",
      flagship: "Grok 4.7",
      summary: "超大規模 GPU クラスタ（Colossus）を背景に急成長。リアルタイム情報アクセスと深い推論力を強みに、2026年9月に Grok 4.7 を展開。"
    }
  ];

  // Historical Evolution Timeline (2017 -> Dec 2026)
  const timeline = [
    {
      date: "2017.06",
      year: 2017,
      provider: "google",
      title: "Transformer 論文「Attention Is All You Need」発表",
      desc: "Google Research が RNN を廃し Self-Attention のみで構成される Transformer を提案。現代の全 LLM・ViT の出発点となる。"
    },
    {
      date: "2018.06",
      year: 2018,
      provider: "openai",
      title: "GPT-1（1.17億パラメータ）公開",
      desc: "大規模な事前学習（Generative Pre-training）と下流タスク微調整の2段階パラダイムを確立。同年秋には Google が BERT を発表。"
    },
    {
      date: "2020.06",
      year: 2020,
      provider: "openai",
      title: "GPT-3（1,750億パラメータ）登場",
      desc: "重み更新なしでプロンプト内の数例から新タスクを解く In-Context Learning（Few-shot）とスケーリング則の威力を世界に示した。"
    },
    {
      date: "2022.11",
      year: 2022,
      provider: "openai",
      title: "ChatGPT (GPT-3.5) 公開 — 生成AIブームの起爆剤",
      desc: "RLHF により自然な対話と指示追従を実現。公開2ヶ月で月間1億ユーザーを突破し、AI の社会実装が一気に加速。"
    },
    {
      date: "2023.02",
      year: 2023,
      provider: "meta",
      title: "LLaMA 1 公開（7B〜65B）",
      desc: "比較的小型なモデルを大量トークンで学習する設計がオープンソース LLM 研究コミュニティを爆発的に活性化。同年7月に商用可能な Llama 2 公開。"
    },
    {
      date: "2023.03",
      year: 2023,
      provider: "openai",
      title: "GPT-4 リリース",
      desc: "司法試験上位10%相当の推論力とマルチモーダル入力を備え、約1年間にわたり業界絶対基準として君臨。"
    },
    {
      date: "2023.03",
      year: 2023,
      provider: "anthropic",
      title: "Claude 1 / Claude 2 リリース",
      desc: "Constitutional AI と当時最長級の 100K トークン長文コンテキストを武器に、安全かつ自然な長文処理モデルとして頭角を現す。"
    },
    {
      date: "2023.12",
      year: 2023,
      provider: "google",
      title: "Gemini 1.0 (Ultra / Pro / Nano) 発表",
      desc: "Google DeepMind がゼロからマルチモーダル設計した新世代モデル群。テキスト・画像・音声・動画をネイティブ統合。"
    },
    {
      date: "2023.12",
      year: 2023,
      provider: "mistral",
      title: "Mixtral 8x7B（オープン疎 MoE）公開",
      desc: "Apache 2.0 ライセンスで Sparse Mixture-of-Experts の推論効率を実証し、後の大規模 OSS モデルの標準アーキテクチャとなる。"
    },
    {
      date: "2024.02",
      year: 2024,
      provider: "google",
      title: "Gemini 1.5 Pro — 100万〜200万トークン長文脈を実現",
      desc: "コードベース丸ごとや1時間超の動画・長大PDFを1回で読み込める超長文コンテキスト処理の扉を開いた。"
    },
    {
      date: "2024.03",
      year: 2024,
      provider: "anthropic",
      title: "Claude 3 (Opus / Sonnet / Haiku) & 3.5 Sonnet (2024.06)",
      desc: "Claude 3 Opus が GPT-4 超えを達成。6月の Claude 3.5 Sonnet はコーディングと Artifacts UI で開発者シェアを急拡大させた。"
    },
    {
      date: "2024.05",
      year: 2024,
      provider: "openai",
      title: "GPT-4o (Omni) & OpenAI o1 (2024.09)",
      desc: "GPT-4o がリアルタイム音声・視覚を統合。続く o1 が「推論時計算スケーリング（Chain-of-Thought 強化学習）」という新軸を確立した。"
    },
    {
      date: "2024.07",
      year: 2024,
      provider: "meta",
      title: "Llama 3.1 405B & Qwen 2.5 (2024.09)",
      desc: "オープンウェイトモデルが初めて商用フロンティア級に肉薄。Alibaba の Qwen 2.5 は多言語・コード・数学で OSS 標準の座を確立。"
    },
    {
      date: "2025.01",
      year: 2025,
      provider: "deepseek",
      title: "DeepSeek-R1 公開 — 低コスト推論モデルの衝撃",
      desc: "GRPO 強化学習で思考過程を自律獲得した 671B MoE 推論モデルを MIT ライセンスで公開。業界全体の推論コスト構造を一変させた。"
    },
    {
      date: "2025.02",
      year: 2025,
      provider: "anthropic",
      title: "Claude 3.7 Sonnet → Claude 4 (2025.05) → Claude 4.5 (2025.09–11)",
      desc: "ハイブリッド推論とエージェント型コーディング（Claude Code）を確立。Claude Sonnet 4.5 / Opus 4.5 でソフトウェア工学ベンチマークを刷新。"
    },
    {
      date: "2025.03",
      year: 2025,
      provider: "google",
      title: "Gemini 2.5 Pro 発表",
      desc: "思考プロセスを内蔵した Gemini 2.5 Pro がコーディング・長文・マルチモーダルで首位圏へ返り咲き、WebDev / Computer Use も拡大。"
    },
    {
      date: "2025.08",
      year: 2025,
      provider: "openai",
      title: "GPT-5 → GPT-5.1 (11月) → GPT-5.2 / Codex (12月)",
      desc: "対話と深い思考を統合した GPT-5 世代を展開。12月の GPT-5.2 Pro は GPQA Diamond 93.2%・FrontierMath 40.3% を記録し科学支援を牽引。"
    },
    {
      date: "2025.11",
      year: 2025,
      provider: "google",
      title: "Gemini 3 Pro & Gemini 3 Flash (12月)",
      desc: "エージェント実行力と高速応答を高次元で両立した第3世代 Gemini。2026年5月には長期行動に強い Gemini 3.5 Flash へ発展。"
    },
    {
      date: "2026.03",
      year: 2026,
      provider: "openai",
      title: "GPT-5.4 / GPT-5.5（4月）とエージェント統合の深化",
      desc: "ツール操作・OS操作・サイバー防御対応を強化。同年4月には Claude Opus 4.7・DeepSeek-V4・Meta Muse Spark が一斉に登場する激戦月に。"
    },
    {
      date: "2026.06",
      year: 2026,
      provider: "anthropic",
      title: "Claude 5 世代始動（Fable 5 / Opus 5）→ Opus 5.5・Sonnet 5.5 (9月)",
      desc: "最上位ラインに Fable 系譜を新設。9月の Claude Opus 5.5（$4/$20）と Sonnet 5.5（$2/$10）でコスト効率を前世代比30〜40%改善。"
    },
    {
      date: "2026.09",
      year: 2026,
      provider: "openai",
      title: "GPT-6 Astra (9/4) → GPT-6 Sol/Luna → GPT-6.1 Sol/Terra (10月)",
      desc: "新世代 GPT-6 ファミリーを展開。Astra（最上位）・Sol（バランス）・Terra（高速低価格）の階層化と対話型 Intelligent UI を導入。"
    },
    {
      date: "2026.09",
      year: 2026,
      provider: "xai",
      title: "Grok 4.7 リリース (2026.09.21)",
      desc: "50万トークンコンテキストと Xhigh 長考モードを備えた xAI の最新推論フラグシップ。科学・リアルタイム調査で高スコアを記録。"
    },
    {
      date: "2026.10",
      year: 2026,
      provider: "mistral",
      title: "Mistral Large 4 オープンウェイト公開 (10/6 発表・10/29 OW化)",
      desc: "総パラメータ 1.05T（活性 49B）＋1.6B 視覚エンコーダ・1M コンテキストを誇る欧州発マルチモーダル MoE をオープンウェイト＆$0.70/$2.10で提供。"
    },
    {
      date: "2026.10",
      year: 2026,
      provider: "meta",
      title: "Meta Muse Spark Open (816B-A42B) & Muse Wonder 展開",
      desc: "Llama 4 以降の次世代系列 Muse を本格展開。オープンウェイト版 Spark Open（816B/活性42B）と API 最上位 Muse Wonder Full が登場。"
    },
    {
      date: "2026.10",
      year: 2026,
      provider: "deepseek",
      title: "DeepSeek V4.1 Flash 1017 オープンウェイト公開 (10/17)",
      desc: "1M コンテキスト・入力 $0.30 / 出力 $1.20 という圧倒的コスパとセルフホスト自由度で、BenchLM 総合 70.3・Coding 78 を達成。"
    },
    {
      date: "2026.11",
      year: 2026,
      provider: "anthropic",
      title: "Claude Fable 5.2 リリース (2026.11.09)",
      desc: "長期自律エージェントと複雑推論の頂点モデル。BenchLM 総合 93.2（Reasoning 94 / Agentic 93 / Coding 92）で 2026年12月時点の首位を獲得。"
    },
    {
      date: "2026.11",
      year: 2026,
      provider: "alibaba",
      title: "Qwen4-Max (2.4T, 11/16) & Qwen4-35B-A3B (12/04)",
      desc: "1M 文脈の巨大フラグシップ Qwen4-Max ($1.50/$4.50) に続き、12月4日にはローカル・エッジ運用も視野に入れた高効率 MoE Qwen4-35B-A3B を発表。"
    },
    {
      date: "2026.11",
      year: 2026,
      provider: "openai",
      title: "GPT-6.2 Astra & GPT-6.2 Sol リリース (2026.11.17–18)",
      desc: "出力トークン効率を高めつつ前版比 20% 値下げ（Astra $8/$40・Sol $2/$10）。Multimodal 91・Agentic 93 と全領域で高水準を誇る。"
    },
    {
      date: "2026.11",
      year: 2026,
      provider: "google",
      title: "Gemini 4 四連撃（Argon → Carbon → Hydrogen → Neon 11/18）",
      desc: "わずか7週間で4モデルを展開。特に Gemini 4 Neon は $3/$15（競合最上位の半額以下）で総合 92.3・Reasoning 94・Coding 92 と破格のパレート最適を達成。"
    }
  ];

  // December 2026 Frontier & Open-Weight Model Benchmarks (BenchLM Dec 4, 2026 + Official API Pricing)
  // Subscores: ag=Agentic, co=Coding, re=Reasoning, mm=Multimodal, kn=Knowledge, ma=Math
  const models = [
    {
      id: "claude-fable-5-2",
      name: "Claude Fable 5.2",
      provider: "anthropic",
      providerName: "Anthropic",
      released: "2026-11-09",
      openWeight: false,
      contextK: 1000,
      contextLabel: "1M",
      priceIn: 8.0,
      priceOut: 40.0,
      score: 93.2,
      elo: 1502,
      tokPerSec: 110,
      scores: { ag: 93, co: 92, re: 94, mm: 87, kn: 92, ma: 87 },
      note: "2026年12月時点の BenchLM 総合1位。長時間の自律エージェント作業と科学推論・知識正確性でトップ。"
    },
    {
      id: "gemini-4-neon",
      name: "Gemini 4 Neon",
      provider: "google",
      providerName: "Google",
      released: "2026-11-18",
      openWeight: false,
      contextK: 1000,
      contextLabel: "1M",
      priceIn: 3.0,
      priceOut: 15.0,
      score: 92.3,
      elo: 1512,
      tokPerSec: 97,
      scores: { ag: 92, co: 92, re: 94, mm: 81, kn: 88, ma: 85 },
      note: "総合2位（90%信頼区間で1位と統計的同率）ながら価格は競合最上位の約38%。コスパと実務速度の最強バランス。"
    },
    {
      id: "gpt-6-2-astra",
      name: "GPT-6.2 Astra",
      provider: "openai",
      providerName: "OpenAI",
      released: "2026-11-17",
      openWeight: false,
      contextK: 1050,
      contextLabel: "1.05M",
      priceIn: 8.0,
      priceOut: 40.0,
      score: 91.4,
      elo: 1467,
      tokPerSec: null,
      scores: { ag: 93, co: 89, re: 93, mm: 91, kn: 89, ma: 84 },
      note: "Multimodal 91・Agentic 93 でトップ級。複雑な資料・表計算・研究ワークフローを少ない出力トークンでこなす。"
    },
    {
      id: "gemini-4-carbon",
      name: "Gemini 4 Carbon",
      provider: "google",
      providerName: "Google",
      released: "2026-11-10",
      openWeight: false,
      contextK: 1000,
      contextLabel: "1M",
      priceIn: 4.0,
      priceOut: 20.0,
      score: 88.6,
      elo: 1527,
      tokPerSec: 58,
      scores: { ag: 89, co: 92, re: 89, mm: 86, kn: 84, ma: 81 },
      note: "Arena Elo 1527 と人間評価で最高峰。最難関の長期プロジェクトやサイバーセキュリティ防御向け。"
    },
    {
      id: "gpt-6-2-sol",
      name: "GPT-6.2 Sol",
      provider: "openai",
      providerName: "OpenAI",
      released: "2026-11-17",
      openWeight: false,
      contextK: 1050,
      contextLabel: "1.05M",
      priceIn: 2.0,
      priceOut: 10.0,
      score: 85.0,
      elo: 1464,
      tokPerSec: null,
      scores: { ag: 87, co: 81, re: 89, mm: 86, kn: 82, ma: 79 },
      note: "最上位比 75% 安価な $2/$10 でトップ性能の 91% を維持する OpenAI の日常実務向け主力モデル。"
    },
    {
      id: "claude-opus-5-5",
      name: "Claude Opus 5.5",
      provider: "anthropic",
      providerName: "Anthropic",
      released: "2026-09-22",
      openWeight: false,
      contextK: 1000,
      contextLabel: "1M",
      priceIn: 4.0,
      priceOut: 20.0,
      score: 82.6,
      elo: 1507,
      tokPerSec: 114,
      scores: { ag: 87, co: 88, re: 81, mm: 81, kn: 72, ma: 77 },
      note: "旧 Opus 5 より 40% 低価格化しつつ Coding 88・Arena Elo 1507 を達成。開発の標準デフォルト推奨モデル。"
    },
    {
      id: "gpt-6-1-terra",
      name: "GPT-6.1 Terra",
      provider: "openai",
      providerName: "OpenAI",
      released: "2026-10-26",
      openWeight: false,
      contextK: 1050,
      contextLabel: "1.05M",
      priceIn: 1.0,
      priceOut: 5.0,
      score: 80.6,
      elo: 1474,
      tokPerSec: null,
      scores: { ag: 83, co: 80, re: 80, mm: 74, kn: 76, ma: 76 },
      note: "$1/$5 帯で総合 80.6 に到達した高効率モデル。大規模バッチ処理や常駐エージェントのコスト最適化に最適。"
    },
    {
      id: "gemini-4-argon",
      name: "Gemini 4 Argon",
      provider: "google",
      providerName: "Google",
      released: "2026-10-14",
      openWeight: false,
      contextK: 1000,
      contextLabel: "1M",
      priceIn: 4.0,
      priceOut: 20.0,
      score: 79.3,
      elo: 1520,
      tokPerSec: 78,
      scores: { ag: 82, co: 79, re: 78, mm: 73, kn: 78, ma: 75 },
      note: "Gemini 4 世代の先陣を切ったモデル。Arena Elo 1520 を記録し、ロボティクス派生版も展開。"
    },
    {
      id: "gemini-4-hydrogen",
      name: "Gemini 4 Hydrogen",
      provider: "google",
      providerName: "Google",
      released: "2026-11-12",
      openWeight: false,
      contextK: 1000,
      contextLabel: "1M",
      priceIn: 1.5,
      priceOut: 7.5,
      score: 79.0,
      elo: 1490,
      tokPerSec: 164,
      scores: { ag: 82, co: 78, re: 77, mm: 73, kn: 78, ma: 74 },
      note: "164 tok/s の超高速生成と $1.50/$7.50 の低価格を両立。高速反復が求められるエージェントワークフロー向け。"
    },
    {
      id: "claude-sonnet-5-5",
      name: "Claude Sonnet 5.5",
      provider: "anthropic",
      providerName: "Anthropic",
      released: "2026-09-28",
      openWeight: false,
      contextK: 1000,
      contextLabel: "1M",
      priceIn: 2.0,
      priceOut: 10.0,
      score: 77.6,
      elo: 1473,
      tokPerSec: 152,
      scores: { ag: 82, co: 86, re: 75, mm: 73, kn: 63, ma: 74 },
      note: "152 tok/s の軽快な応答速度と Coding 86 が魅力。IDE 補完や日常開発のワークホースとして極めて高評価。"
    },
    {
      id: "muse-wonder",
      name: "Muse Wonder",
      provider: "meta",
      providerName: "Meta",
      released: "2026-10-15",
      openWeight: false,
      contextK: 1000,
      contextLabel: "1M",
      priceIn: 4.0,
      priceOut: 20.0,
      score: 71.3,
      elo: 1512,
      tokPerSec: 88,
      scores: { ag: 71, co: 73, re: 71, mm: 66, kn: 67, ma: 68 },
      note: "Meta の新世代商用ライン（上位の Wonder Full は総合 77.3）。対話評価 Elo 1512 と自然な表現力が光る。"
    },
    {
      id: "deepseek-v4-1-flash",
      name: "DeepSeek V4.1 Flash",
      provider: "deepseek",
      providerName: "DeepSeek",
      released: "2026-10-17",
      openWeight: true,
      contextK: 1000,
      contextLabel: "1M",
      priceIn: 0.3,
      priceOut: 1.2,
      score: 70.3,
      elo: 1475,
      tokPerSec: 163,
      scores: { ag: 68, co: 78, re: 68, mm: 69, kn: 64, ma: 65 },
      note: "オープンウェイト首位級。$0.30/$1.20（最上位の 1/30）かつ 163 tok/s、Coding 78 でセルフホストも可能。"
    },
    {
      id: "qwen4-max",
      name: "Qwen4-Max",
      provider: "alibaba",
      providerName: "Alibaba",
      released: "2026-11-16",
      openWeight: false,
      contextK: 1000,
      contextLabel: "1M",
      priceIn: 1.5,
      priceOut: 4.5,
      score: 70.0,
      elo: 1470,
      tokPerSec: 88,
      scores: { ag: 73, co: 73, re: 64, mm: 72, kn: 65, ma: 67 },
      note: "2.4T パラメータの Qwen4 初代フラグシップ。日本語・中国語を含むアジア言語処理とコスト優位性に強み。"
    },
    {
      id: "mistral-large-4",
      name: "Mistral Large 4 (1.05T MoE)",
      provider: "mistral",
      providerName: "Mistral AI",
      released: "2026-10-06",
      openWeight: true,
      contextK: 1000,
      contextLabel: "1M",
      priceIn: 0.7,
      priceOut: 2.1,
      score: 68.4,
      elo: 1462,
      tokPerSec: 92,
      scores: { ag: 70, co: 74, re: 67, mm: 71, kn: 65, ma: 66 },
      note: "活性 49B の粒度細かい MoE＋視覚エンコーダを備えたオープンウェイト欧州旗艦。自社オンプレ構築の有力候補。"
    },
    {
      id: "grok-4-7",
      name: "Grok 4.7",
      provider: "xai",
      providerName: "xAI",
      released: "2026-09-21",
      openWeight: false,
      contextK: 500,
      contextLabel: "500K",
      priceIn: 3.0,
      priceOut: 15.0,
      score: 68.8,
      elo: 1482,
      tokPerSec: 74,
      scores: { ag: 69, co: 71, re: 72, mm: 68, kn: 71, ma: 73 },
      note: "数学・科学推論の深い探索モード（Xhigh）とリアルタイム最新情報への強みを備える xAI の主力モデル。"
    }
  ];

  return { providers, timeline, models };
})();
