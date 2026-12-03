# Learncode 開発進捗

最終更新: 2026-12-04

## 完了Phase

- 仕様書の全体確認
- 開発環境・既存ファイルの確認
- 仕様ファイルのリポジトリへの配置
- Phase 1 基盤・ルーティング・ダークテーマ
- Phase 2 カリキュラム表示とレッスン画面
- Phase 3 入力練習と判定骨格
- Phase 4 テスト画面と回答履歴
- Phase 5 復習ロジックと仮想日時
- Phase 6 統計・苦手分析・JSON入出力・設定

## 班実行計画

1. 静的アプリ基盤、ルーティング、ダークテーマを実装
2. localStorage、スキーマ移行、JSON入出力を実装
3. 3段階学習・入力練習・問題判定を実装
4. 復習スケジュール・仮想日時・統計を実装
5. Python/C#カリキュラムとレッスンデータを実装
6. Node組み込みテストでロジックを検証
7. ブラウザ表示をローカル確認
8. GitHub Actionsで公開し、公開URLを確認

## 現在の作業

完了。FINAL_REPORT.mdを作成し公開結果を記録済み。

## 次の作業

- 教材レッスン数のDeep構成への拡張
- 公開ブラウザでの全操作確認
- PyodideとC#実行環境の追加検証

## 作成・変更予定ファイル

- index.html
- css/*.css
- js/*.js
- data/curriculum.js
- tests/*.test.js
- about.md
- deploy.yml

## テスト状況

- 自動テスト: 22件、PASS（修正後の回帰テストを含む）
- ローカルブラウザ: ホーム、カリキュラム、レッスン、復習、統計、設定を確認
- レッスンレンダリング: ブラウザ例外を修正し再確認済み
- Python実行: 初期版ではCDNによるオンデマンドPyodideを実装、公開ネットワークで未検証
- C#実行: 未対応と明示

## 公開状況

- GitHubへのpush完了
- GitHub Actions成功
- GitHub Pages状態: built
- 公開URL: https://soubu-git.github.io/Learncode/
- index、js/app.js、test.htmlのHTTP 200を確認

## 未解決事項

- 各章のレッスンを仕様の目安である10～20レッスンへ拡充する余地あり
- C#ブラウザ実行環境は未導入
- PyodideのGitHub Pages実環境での読み込み結果は公開後に要確認

## 再開時に必要な情報

- リモート: https://github.com/Soubu-git/Learncode.git
- ブランチ: main
- 正式仕様: about.md
