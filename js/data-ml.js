/* ==========================================================================
   ML & AI Atlas — Section 01: Machine Learning Methods Catalog & Use Cases
   ========================================================================== */

window.ML_DATA = (function () {
  "use strict";

  const categories = [
    { id: "all", label: "すべて" },
    { id: "supervised", label: "教師あり学習" },
    { id: "unsupervised", label: "教師なし学習" },
    { id: "ssl", label: "自己教師あり・対照学習" },
    { id: "deep", label: "深層学習アーキテクチャ" },
    { id: "rl", label: "強化学習・ポストトレーニング" }
  ];

  const useCases = [
    {
      id: "tabular",
      label: "表データ・業務予測（需要/解約/与信）",
      summary: "表形式データでは現在も勾配ブースティング決定木（LightGBM / XGBoost / CatBoost）が最強の第一選択です。説明可能性が重視される場合は線形回帰・ロジスティック回帰や SHAP との併用が鉄板です。",
      recommended: ["勾配ブースティング (GBDT)", "ランダムフォレスト", "線形回帰 / ロジスティック回帰"]
    },
    {
      id: "vision-edge",
      label: "エッジ画像識別・リアルタイム物体検出",
      summary: "CPU・スマホ・Jetson 等の制約環境では CNN 系の MobileNetV4 や NMS-free の YOLO26 が圧倒的な速度効率を発揮します。GPU サーバーで精度優先なら RF-DETR や EVA-02 / ConvNeXt V2 が有力です。",
      recommended: ["CNN (ResNet / ConvNeXt V2)", "Vision Transformer (ViT / Swin)"]
    },
    {
      id: "few-shot",
      label: "ラベル少量・未知カテゴリ分類",
      summary: "アノテーション数が少ない場合は DINOv3 の凍結特徴量＋線形分類器が極めて頑健です。ラベル定義が頻繁に変わる業務やゼロショット分類には多言語対応の SigLIP 2 が最適です。",
      recommended: ["自己教師あり視覚表現 (DINOv3 / MAE)", "画像-テキスト対照学習 (CLIP / SigLIP 2)"]
    },
    {
      id: "anomaly",
      label: "異常検知・顧客セグメンテーション",
      summary: "正解ラベルのないデータから外れ値や構造を発見するには Isolation Forest、DBSCAN、UMAP による次元圧縮＋クラスタリングが効果的です。",
      recommended: ["異常検知 (Isolation Forest)", "K-Means / DBSCAN", "次元削減 (PCA / UMAP)"]
    },
    {
      id: "agent-llm",
      label: "自律コーディング・高度推論・エージェント",
      summary: "大規模 Transformer（MoE）に検証可能報酬を用いた強化学習（RLVR / GRPO）を組み合わせた推論モデルが主流。Claude Fable 5.2 / Gemini 4 Neon / GPT-6.2 Astra / DeepSeek V4.1 が代表例です。",
      recommended: ["Transformer & MoE", "RLVR / GRPO（推論強化学習）", "RLHF / DPO（選好最適化）"]
    }
  ];

  const methods = [
    {
      id: "linear-logistic",
      name: "線形回帰 / ロジスティック回帰",
      en: "Linear & Logistic Regression",
      category: "supervised",
      categoryLabel: "教師あり学習",
      year: "1805 / 1958",
      complexity: "低（超高速）",
      interpretability: "極めて高い",
      shortDesc: "特徴量の重み付き線形和で連続値（回帰）や確率（分類）を予測する統計的ベースライン。L1（Lasso）・L2（Ridge）正則化により過学習を抑制する。",
      strengths: [
        "学習・推論が極めて高速で、係数から各特徴量の寄与度を直接解釈できる",
        "少量データや高次元スパースデータでも正則化により安定動作する",
        "実務プロジェクトの最初のベンチマーク（ベースライン）として必須"
      ],
      tradeoffs: [
        "特徴量間の非線形関係や複雑な交互作用をそのままでは捉えられない",
        "外れ値や多重共線性の影響を受けやすく、前処理・特徴量設計が重要"
      ],
      typicalUse: "広告CTR予測、医療リスクスコア、需要予測のベースライン、線形プローブ評価"
    },
    {
      id: "svm",
      name: "サポートベクターマシン (SVM)",
      en: "Support Vector Machine",
      category: "supervised",
      categoryLabel: "教師あり学習",
      year: "1995",
      complexity: "中",
      interpretability: "中",
      shortDesc: "クラス間のマージンを最大化する決定境界を探索。RBF などのカーネルトリックにより高次元空間での非線形分離を実現する。",
      strengths: [
        "高次元かつサンプル数が中〜小規模のデータで高い汎化性能を発揮",
        "境界付近のサポートベクターのみに依存するため外れ値の影響を抑えやすい"
      ],
      tradeoffs: [
        "サンプル数が数万件を超えるとカーネル行列の計算コストが急増する",
        "確率出力の較正やハイパーパラメータ（C, γ）調整に手間がかかる"
      ],
      typicalUse: "バイオインフォマティクス、小規模テキスト/信号分類、特徴抽出後の分類器"
    },
    {
      id: "random-forest",
      name: "ランダムフォレスト",
      en: "Random Forest (Bagging)",
      category: "supervised",
      categoryLabel: "教師あり学習",
      year: "2001",
      complexity: "中",
      interpretability: "中〜高",
      shortDesc: "ブートストラップ抽出と特徴量サブサンプリングで多数の決定木を並列構築し、多数決・平均で分散を低減するバギング系アンサンブル。",
      strengths: [
        "ハイパーパラメータ調整が少なくても過学習しにくく安定した精度が出る",
        "特徴量のスケーリング不要で非線形・欠損にも比較的強い"
      ],
      tradeoffs: [
        "勾配ブースティング（GBDT）に比べると最高精度・推論速度でやや劣る傾向",
        "木の本数が増えるとモデルサイズが大きくメモリ消費が増える"
      ],
      typicalUse: "汎用表データ分類・回帰、特徴量重要度の初期スクリーニング"
    },
    {
      id: "gbdt",
      name: "勾配ブースティング (GBDT)",
      en: "XGBoost / LightGBM / CatBoost",
      category: "supervised",
      categoryLabel: "教師あり学習",
      year: "2014–2017",
      complexity: "中",
      interpretability: "中（SHAP併用で高）",
      shortDesc: "前の決定木が残した予測誤差（負の勾配）を次の木で逐次補正するブースティング手法。表形式データにおける事実上のデファクトスタンダード。",
      strengths: [
        "表形式データでは深層学習を上回る精度と圧倒的な学習効率を両立",
        "欠損値の自動処理やカテゴリ特徴量のネイティブ対応（CatBoost / LightGBM）",
        "TreeSHAP により個別予測の根拠を高速かつ厳密に説明可能"
      ],
      tradeoffs: [
        "画像・音声・自然言語のような非構造化データの表現学習には不向き",
        "学習率や葉の数などの調整が不適切だとノイズに過学習しやすい"
      ],
      typicalUse: "金融与信、ECレコメンドランキング、解約予測、Kaggle 表データ競技"
    },
    {
      id: "knn",
      name: "k近傍法 (k-NN) / ベクトル検索",
      en: "k-Nearest Neighbors & ANN (HNSW)",
      category: "supervised",
      categoryLabel: "教師あり学習",
      year: "1951 / 2018",
      complexity: "推論時計算（ANNで高速化）",
      interpretability: "高い（事例ベース）",
      shortDesc: "入力点から距離が近い k 個の訓練データに基づき予測するノンパラメトリック手法。現代では HNSW 等の近似近傍探索として RAG・画像検索の中核を担う。",
      strengths: [
        "学習フェーズが実質不要で、データ追加・削除に即座に追従できる",
        "DINOv3 や埋め込みモデルのベクトル空間と組み合わせた検索・分類に極めて強力"
      ],
      tradeoffs: [
        "高次元空間では次元の呪いで距離尺度が機能しにくくなる",
        "全件探索はデータ量に比例して遅いため、大規模運用にはインデックス構築が必須"
      ],
      typicalUse: "RAG ベクトルデータベース検索、類似商品・類似画像検索、k-NN 線形評価"
    },
    {
      id: "kmeans-dbscan",
      name: "K-Means / DBSCAN",
      en: "Partition & Density Clustering",
      category: "unsupervised",
      categoryLabel: "教師なし学習",
      year: "1957 / 1996",
      complexity: "低〜中",
      interpretability: "高い",
      shortDesc: "K-Means は重心距離最小化で k 群へ分割し、DBSCAN は密度連結に基づき任意形状のクラスタとノイズ外れ値を自動分離する。",
      strengths: [
        "ラベル無しデータから潜在的な顧客層やトピック群を迅速に構造化できる",
        "DBSCAN はクラスタ数の事前指定が不要で、外れ値を自然に分離できる"
      ],
      tradeoffs: [
        "K-Means は球状クラスタを仮定するため複雑な形状や外れ値に弱い",
        "DBSCAN は密度が大きく異なるクラスタが混在するとパラメータ設定が難しい"
      ],
      typicalUse: "顧客セグメンテーション、地理空間ホットスポット検出、埋め込みクラスタリング"
    },
    {
      id: "pca-umap",
      name: "次元削減 (PCA / t-SNE / UMAP)",
      en: "Dimensionality Reduction & Manifold Learning",
      category: "unsupervised",
      categoryLabel: "教師なし学習",
      year: "1901 / 2008 / 2018",
      complexity: "低〜中",
      interpretability: "可視化に最適",
      shortDesc: "高次元特徴量を低次元へ射影する手法群。分散最大化の線形手法 PCA と、局所近傍構造を保つ非線形多様体学習 t-SNE / UMAP を使い分ける。",
      strengths: [
        "数千次元の画像・テキスト埋め込みを 2D/3D に可視化してデータ分布を直感把握",
        "PCA はノイズ除去や線形モデルの多重共線性解消の前処理として有効"
      ],
      tradeoffs: [
        "t-SNE / UMAP のクラスタ間距離や面積はハイパーパラメータに依存し絶対解釈は禁物",
        "非線形射影では元の物理的・業務的特徴量の意味が直接は追いにくくなる"
      ],
      typicalUse: "LLM/画像埋め込み空間の可視化、単一細胞RNA解析、異常パターン探索"
    },
    {
      id: "isolation-forest",
      name: "異常検知 (Isolation Forest / AE)",
      en: "Isolation Forest & Autoencoder Anomaly Detection",
      category: "unsupervised",
      categoryLabel: "教師なし学習",
      year: "2008",
      complexity: "低〜中",
      interpretability: "中",
      shortDesc: "ランダム分割で少ない手数で孤立するサンプルを異常と判定する Isolation Forest や、正常データのみを再構成学習し復元誤差で異常を検知するオートエンコーダ。",
      strengths: [
        "異常サンプルが極端に少ない（または皆無な）現場でも正常データだけで構築可能",
        "Isolation Forest は線形時間で動作し高次元テーブルでも軽量"
      ],
      tradeoffs: [
        "正常データの分布が季節・環境変化でドリフトすると誤検知が増える",
        "しきい値設計には業務上の見逃しコストと誤報コストのバランス検討が必要"
      ],
      typicalUse: "製造ライン外観検査、クレジットカード不正検知、サーバーメトリクス監視"
    },
    {
      id: "ssl-vision",
      name: "自己教師あり視覚表現 (DINOv3 / MAE)",
      en: "Self-Supervised Vision Learning",
      category: "ssl",
      categoryLabel: "自己教師あり・対照学習",
      year: "2021–2025",
      complexity: "学習大 / 推論小〜大",
      interpretability: "特徴マップ可視化可",
      shortDesc: "人手ラベルを一切使わず大量画像から汎用視覚特徴を学習。Masked Autoencoder（パッチ復元）や、DINOv3（7Bモデル＋Gram Anchoring＋知識蒸留）が最前線。",
      strengths: [
        "ドメイン外データやノイズ（ImageNet-C）への頑健性が教師あり学習を大きく上回る",
        "凍結バックボーン＋軽量線形ヘッドだけで分類・深度・セグメンテーションへ転用可能",
        "DINOv3 ViT-B/16 は 86M で 7B 教師の 98.7% 精度（IN-1k 線形プローブ 85.1%）を達成"
      ],
      tradeoffs: [
        "基盤モデルのゼロからの事前学習には数千〜1万 GPU-day 規模の計算資源が必要",
        "重みライセンス（DINOv3 独自ライセンス等）の商用利用条件確認が不可欠"
      ],
      typicalUse: "医用画像・衛星画像・インフラ点検などラベル希少ドメインの汎用バックボーン"
    },
    {
      id: "clip-siglip",
      name: "画像-テキスト対照学習 (CLIP / SigLIP 2)",
      en: "Vision-Language Contrastive Pretraining",
      category: "ssl",
      categoryLabel: "自己教師あり・対照学習",
      year: "2021–2025",
      complexity: "学習大 / 推論中",
      interpretability: "テキストで直感操作",
      shortDesc: "画像とテキストを共通埋め込み空間へ写像。SigLIP 2 はシグモイド損失・キャプション生成・NaFlex（任意アスペクト比対応）を統合し多言語ゼロショット認識を実現。",
      strengths: [
        "再学習ゼロで任意のテキストプロンプトから画像を分類・検索（ゼロショット）",
        "SigLIP 2 ViT-g/16 は ImageNet ゼロショット 85.0% に到達し、VLM の視覚エンコーダ標準に"
      ],
      tradeoffs: [
        "製造欠陥などWeb上に少ない専門概念はゼロショット精度が落ちるため微調整が必要",
        "プロンプトの言い回しによって出力スコアが変動しやすい"
      ],
      typicalUse: "オープン語彙画像検索、マルチモーダルLLM視覚エンコーダ、自動ラベリング"
    },
    {
      id: "cnn-modern",
      name: "畳み込みニューラルネット (ResNet / ConvNeXt V2)",
      en: "Convolutional Neural Networks",
      category: "deep",
      categoryLabel: "深層学習アーキテクチャ",
      year: "2015–2026",
      complexity: "低〜中（エッジ最適）",
      interpretability: "Grad-CAM等で可視化",
      shortDesc: "局所受容野と平行移動不変性を備えた画像処理の王道。ResNet の残差接続から発展し、ConvNeXt V2（FCMAE+GRN）や MobileNetV4・YOLO26 が現役最前線。",
      strengths: [
        "帰納バイアスにより中小規模データでも効率的に学習し、量子化・エッジ展開が容易",
        "MobileNetV4 や YOLO26 は CPU・スマホ NPU で数ミリ秒台の超低遅延推論を実現"
      ],
      tradeoffs: [
        "超大規模データ・パラメータ領域でのスケーリング伸び率は ViT 系に一歩譲る",
        "長距離のグローバル文脈を捉えるには深い層や大カーネル設計が必要"
      ],
      typicalUse: "スマホ/IoTエッジ分類、リアルタイム監視・産業ロボット検出、高速カスタム分類器"
    },
    {
      id: "vit-swin",
      name: "Vision Transformer (ViT / Swin / EVA-02)",
      en: "Vision Transformers & Hierarchical Attention",
      category: "deep",
      categoryLabel: "深層学習アーキテクチャ",
      year: "2020–2026",
      complexity: "中〜高",
      interpretability: "Attentionマップ可視化",
      shortDesc: "画像をパッチ列へ分割し Self-Attention で大域関係を直接モデル化。階層ウィンドウの Swin や CLIP 特徴再構成の EVA-02、DETR 検出器 RF-DETR へ発展。",
      strengths: [
        "大規模事前学習との相性が抜群で、EVA-02-L は ImageNet-1k 90.06% を達成",
        "RF-DETR など DINO バックボーン結合により COCO 60.1 AP のリアルタイム検出を実現"
      ],
      tradeoffs: [
        "事前学習なしの小データ環境では CNN より過学習しやすい",
        "高解像度入力時のメモリ・計算量負荷が大きく CPU エッジでは不利になりやすい"
      ],
      typicalUse: "精度最優先の画像分類、GPUリアルタイム検出・セグメンテーション、マルチモーダル視覚塔"
    },
    {
      id: "transformer-moe",
      name: "Transformer & MoE (Mixture of Experts)",
      en: "Sparse MoE Transformer LLMs",
      category: "deep",
      categoryLabel: "深層学習アーキテクチャ",
      year: "2017–2026",
      complexity: "超大規模",
      interpretability: "研究途上（機械的解釈性）",
      shortDesc: "Attention 機構を核とし、トークン毎に一部のエキスパート重みだけ活性化する疎 MoE により、総パラメータ 1兆超でも実用推論速度と 1M+ コンテキストを実現。",
      strengths: [
        "テキスト・コード・画像・音声・動画を統一トークン空間で処理できる汎用性",
        "Mistral Large 4（1.05T / 活性49B）や DeepSeek V4.1 のように推論コストを劇的に圧縮"
      ],
      tradeoffs: [
        "総パラメータが大きいためセルフホストには大容量 VRAM（複数GPU）が必要",
        "学習データにない最新事実や厳密計算では外部ツール連携なしだとハルシネーション懸念"
      ],
      typicalUse: "フロンティア LLM、エージェント基盤、コード生成、長文ドキュメント解析"
    },
    {
      id: "diffusion-flow",
      name: "拡散モデル / Flow Matching",
      en: "Diffusion Models & Rectified Flow (DiT)",
      category: "deep",
      categoryLabel: "深層学習アーキテクチャ",
      year: "2020–2026",
      complexity: "高",
      interpretability: "中",
      shortDesc: "ノイズ付加の逆過程を学習して高品質な画像・動画・音声・3Dを生成。現在は U-Net から Diffusion Transformer (DiT)＋直線軌道 Flow Matching へ移行し高速化。",
      strengths: [
        "GAN で課題だったモード崩壊を起こしにくく、圧倒的に精細で多様な生成品質",
        "Flow Matching と蒸留により数ステップ〜数秒での高解像度画像・動画生成が可能"
      ],
      tradeoffs: [
        "単一ステップ生成に比べて反復デノイズの推論コストが高い",
        "テキスト描画の厳密性や物理法則の一貫性維持には大規模データと制御機構が要る"
      ],
      typicalUse: "画像生成、動画生成、デザイン試作、データ拡張用合成データ生成、創薬分子生成"
    },
    {
      id: "ssm-mamba",
      name: "状態空間モデル (Mamba / ハイブリッドSSM)",
      en: "Selective State Space Models",
      category: "deep",
      categoryLabel: "深層学習アーキテクチャ",
      year: "2023–2026",
      complexity: "中（系列長に対し線形）",
      interpretability: "中",
      shortDesc: "入力依存の選択的状態遷移により、長系列処理の計算量を O(N²) から O(N) へ削減。2026年現在は Attention 層と交互配置するハイブリッド構成（LFM3 等）で普及。",
      strengths: [
        "超長文・連続センサー波形・音声ストリームでも KV キャッシュ肥大を抑え高速推論",
        "エッジ向け小型モデル（1B〜3B級）でのオンデバイス常駐に適する"
      ],
      tradeoffs: [
        "純粋 SSM 単体では厳密なコピー・長距離検索（Needle-in-a-Haystack）で Attention に劣る",
        "エコシステムと推論カーネル最適化は標準 Transformer に比べるとまだ限定的"
      ],
      typicalUse: "オンデバイス小型LM、生体信号・ゲノム長系列解析、低遅延ストリーミング推論"
    },
    {
      id: "rl-ppo",
      name: "深層強化学習 (Q学習 / PPO / SAC)",
      en: "Deep Reinforcement Learning",
      category: "rl",
      categoryLabel: "強化学習・ポストトレーニング",
      year: "2013–2026",
      complexity: "高",
      interpretability: "低〜中",
      shortDesc: "環境との試行錯誤から累積報酬を最大化する方策（Policy）を学習。ロボット制御やゲーム AI に加え、LLM の後段学習アルゴリズムの理論的土台となっている。",
      strengths: [
        "明示的な正解手順が書けない連続制御・長期戦略タスクで人間超えの行動を獲得",
        "シミュレーション環境での並列ロールアウトにより実機投入前に安全検証可能"
      ],
      tradeoffs: [
        "報酬設計のわずかな歪みが想定外の抜け道行動（Reward Hacking）を誘発する",
        "実世界環境ではサンプル効率の低さと Sim-to-Real ギャップが課題"
      ],
      typicalUse: "自律ロボット制御（VLA 統合）、データセンター冷却最適化、ゲーム・自動運転計画"
    },
    {
      id: "rlhf-dpo",
      name: "選好最適化 (RLHF / DPO / Constitutional AI)",
      en: "Preference Alignment",
      category: "rl",
      categoryLabel: "強化学習・ポストトレーニング",
      year: "2022–2026",
      complexity: "中〜高",
      interpretability: "中",
      shortDesc: "人間の選好ペアや原則（憲法）に基づき LLM の有用性・誠実さ・安全性を整列する手法。報酬モデル＋PPO の RLHF や、報酬モデル不要で直接最適化する DPO がある。",
      strengths: [
        "単なる次トークン予測から、指示追従・対話品質・安全境界を守れる実用アシスタントへ昇華",
        "DPO は実装が簡潔で計算資源の限られた OSS モデル微調整でも広く利用される"
      ],
      tradeoffs: [
        "過度な最適化はおべっか（Sycophancy）や冗長な定型表現を生むことがある",
        "高品質な比較選好データの作成コストと評価基準の設計がボトルネックになる"
      ],
      typicalUse: "商用・OSS チャットモデルの指示追従チューニング、安全性・トーン制御"
    },
    {
      id: "rlvr-grpo",
      name: "検証可能報酬の強化学習 (RLVR / GRPO)",
      en: "Reinforcement Learning with Verifiable Rewards",
      category: "rl",
      categoryLabel: "強化学習・ポストトレーニング",
      year: "2024–2026",
      complexity: "高（推論時計算スケーリング）",
      interpretability: "思考過程の監査可能",
      shortDesc: "数学解答やコード単体テストなど機械的に正誤検証できる報酬で大規模強化学習を実施。モデル自身が長考・自己検証・ツール操作戦略を創発する現代フロンティアの中核。",
      strengths: [
        "人手ラベルの上限を超え、数学・競技プログラミング・大規模リポジトリ修正能力を飛躍的に向上",
        "GRPO は Critic モデル不要でグループ内相対報酬を使うため学習メモリ効率が高い",
        "推論時の思考バジェット（Low / Medium / High / Max）に応じた動的精度スケールが可能"
      ],
      tradeoffs: [
        "思考トークン増加に伴いレイテンシと出力トークン課金が増大しやすい",
        "自動検証器が作りにくい創造的・主観的タスクへの直接適用には工夫が要る"
      ],
      typicalUse: "GPT-6.2 / Gemini 4 / Claude 5.x / DeepSeek V4 等の自律エージェント・高度推論モデル"
    }
  ];

  return { categories, useCases, methods };
})();
