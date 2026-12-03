# Learncode

## プロジェクト名

Learncode — PythonとC#を理解し、コードを入力し、テストと間隔反復で定着させる学習Webアプリです。

## リポジトリの目的

ブラウザのみで動作する静的学習環境を提供し、GitHub Pagesで公開します。学習データはブラウザのlocalStorageに保存し、JSONでバックアップできます。

## 主な構成

- `index.html`：アプリの入口
- `css/`：ダークテーマとレスポンシブレイアウト
- `js/app.js`：画面統合と操作
- `js/router.js`：ハッシュルーティング
- `js/storage.js`：保存・復元・JSON管理
- `js/review.js`：間隔反復ロジック
- `js/evaluation.js`：テキストとコードの判定
- `js/data-curriculum.js`：Python/C#カリキュラムデータ
- `tests/`：自動テスト
- `test.html`：以前の公開テストページ
- `about.md`：正式仕様書

## 簡易認証について

GitHub Pages上ではクライアント側の簡易認証のみ利用できます。設定画面で利用者がパスワードを設定できます。ソースコード解析やブラウザ操作で突破される可能性があり、教材の秘匿、本格的な認証、サーバー側のアクセス制御には使用できません。実際のパスワードはリポジトリに保存されません。

## ローカルでの確認方法

リポジトリのフォルダで次を実行します。

```powershell
python -m http.server 8000
```

ブラウザで <http://localhost:8000/index.html> を開きます。

自動テスト:

```powershell
npm.cmd test
```

## GitHubへのアップロード方法

変更を確認してからアップロードします。

```powershell
git status
git add .
git commit -m "Update Learncode"
git push origin main
```

認証が必要な場合は、ブラウザまたはGit Credential Managerを利用して利用者自身で認証してください。

## GitHub Pagesの有効化手順

1. GitHubリポジトリを開きます。
2. **Settings** を開きます。
3. 左メニューの **Pages** を選択します。
4. **Build and deployment** の **Source** に **GitHub Actions** を選択します。
5. mainブランチへpushするとワークフローがテストとデプロイを実行します。

## デプロイ結果の確認方法

リポジトリの **Actions** タブを開き、**Deploy Learncode to GitHub Pages** を確認します。テスト、Pages artifactアップロード、デプロイジョブが成功していることを確認してください。

## 公開URL

リポジトリが `Soubu-git/Learncode` の場合、通常の公開URLは次のとおりです。

```text
https://soubu-git.github.io/Learncode/
```

テストページは次にあります。

```text
https://soubu-git.github.io/Learncode/test.html
```

## 実行環境の制限

Pythonコードの実行は、必要時にPyodideをCDNから読み込む方式です。ネットワーク、ブラウザ、容量制限により読み込み失敗があり得ます。C#実行環境は初期版では未対応であり、実行できないことを明示しています。
