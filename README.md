# ML & AI アトラス（ML & AI Atlas）

機械学習の様々な手法、最新の画像識別・物体検出 OSS モデル毎のテスト結果、そして GPT・Gemini・Claude などの有名 AI プロバイダーの歴史と性能比較を行えるインタラクティブ Web サイトです。

- **公開 URL（GitHub Pages）**: https://pg-darksan.github.io/ml-ai-atlas/
- **構成**: 純粋 HTML / CSS / JavaScript（ビルド不要・静的ホスティング対応）

## 主な機能

1. **機械学習の手法体系 & インタラクティブ実験ラボ**
   - 教師あり学習・教師なし学習・自己教師あり／対照学習・深層学習アーキテクチャ・強化学習／ポストトレーニング（全18手法）の比較カード＆詳細モーダル
   - 目的別（表データ・エッジ画像・ラベル少量・異常検知・エージェント）の推奨手法ナビゲーター
   - ブラウザ上でリアルタイムに動かせる「決定境界シミュレーター」と「過学習・L2正則化ラボ」

2. **最新画像識別・物体検出 OSS モデル別テスト結果**
   - **ImageNet-1k 画像分類**（EVA-02-L / InternImage-H / SigLIP-SO400M / ConvNeXt V2 / MobileNetV4 / YOLO26-cls / ResNet-50 等 18モデル）
   - **自己教師あり & ゼロショット**（DINOv3 / DINOv2 / SigLIP 2 / OpenCLIP）
   - **MS COCO リアルタイム物体検出**（RF-DETR / YOLO26 / YOLOv12 / YOLO11）
   - 対数軸パレート最適散布図（ホバー詳細表示付き）＆系統フィルタ・ソート機能

3. **有名 AI プロバイダーの歴史 & 性能・コスト比較（2017年〜2026年12月）**
   - OpenAI・Google DeepMind・Anthropic・Meta・DeepSeek・Alibaba (Qwen)・Mistral AI・xAI の主要マイルストーン年表
   - 最大3モデル同時比較の 6 領域レーダーチャート（Agentic / Coding / Reasoning / Multimodal / Knowledge / Math）
   - BenchAlign 総合スコア vs API 単価パレートフロンティア＆月額 API コスト試算シミュレーター

4. **来客数カウンター & スポンサー掲載**
   - Abacus API（プライマリ）＋ CountAPI（フォールバック）＋ ローカルフォールバックの3段階構成による累計・本日（JST）・個人訪問回数カウンター
   - [HisatorNotebook](https://hisator-notebook.com/) PR バナー＆フッタースポンサー枠搭載
