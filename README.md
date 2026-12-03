# Learncode

## リポジトリの目的

Learncodeリポジトリの目的は、まずGitHub Pagesで静的Webサイトを公開できる状態を確認することです。
このリポジトリには現在、公開テスト用のページだけを配置しています。

将来Learncode本体を追加する際にも、このテストページは独立したファイルとして扱えます。

## test.html

`test.html` は外部ライブラリを使用しない単一HTMLファイルです。ダークテーマの公開テストページとして、現在の日時、JavaScriptの動作状態、再読み込みボタンを表示します。

## ローカルでの確認方法

### 方法1: ブラウザで直接開く

リポジトリ内の `test.html` をブラウザにドラッグ＆ドロップするか、ファイルをダブルクリックして開いてください。

### 方法2: ローカルHTTPサーバーを使用する

リポジトリのフォルダでターミナルを開き、次を実行します。

```powershell
python -m http.server 8000
```

ブラウザで <http://localhost:8000/test.html> を開いてください。

## GitHubへのアップロード方法

初回のみ、次の手順でアップロードできます。`main`ブランチがローカルにない場合は、次のコマンドで作成します。

```powershell
git branch -M main
git add test.html README.md .github/workflows/deploy.yml
git commit -m "Add GitHub Pages test page"
git push -u origin main
```

すでにコミット済みの変更がある場合は、上記の`git add`と`git commit`を環境に合わせて実行してください。ワークフローは`main`ブランチへのpushを契機に実行されます。

既存の変更がある場合は、無関係な変更を含めてコミットしないよう確認してください。GitHubへのログインや認証が必要な場合は、ブラウザまたはGit Credential Managerを使用し、利用者自身が安全に認証してください。

## GitHub Pagesの有効化手順

1. GitHubリポジトリを開きます。
2. **Settings** を開きます。
3. 左メニューの **Pages** を選択します。
4. **Build and deployment** の **Source** で **GitHub Actions** を選択します。
5. 初回にmainへpushすると、リポジトリ内の **Actions** ワークフローがGitHub Pagesへデプロイします。

GitHub PagesのSourceをGitHub Actionsに設定しない場合でも、ワークフローが設定を案内することがあります。設定は利用者自身で行ってください。

## デプロイ結果の確認方法

GitHubリポジトリの **Actions** タブを開き、**Deploy static test page to GitHub Pages** ワークフローを確認します。`build` と `deploy` のジョブが成功したことを確認してください。失敗した場合はジョブを開き、ログに表示されたエラーを確認できます。

## 公開URLの確認方法

デプロイ成功後、リポジトリの **Settings > Pages** に表示される公開URLを確認します。通常、公開URLの末尾に `/test.html` を付けて次の形式で表示します。

```text
https://<ユーザー名>.github.io/Learncode/test.html
```

このリポジトリではリモートが `Soubu-git/Learncode.git` のため、公開URLは通常次の形式です。

```text
https://soubu-git.github.io/Learncode/test.html
```

リポジトリ名やPages設定によってURLが変わる場合があります。

## 今回実装しない機能

Learncode本体、ログイン、認証、学習・復習機能、学習データ保存、教材、外部APIは今回の実装範囲外です。
