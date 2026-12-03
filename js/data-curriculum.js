export const pythonChapters = [
  {id:"py-1",title:"プログラミングの基礎",lessons:["プログラムの仕組み","ソースコードとインタプリタ","文法・構文・エラー","コメントと読み方"]},
  {id:"py-2",title:"変数・データ型",lessons:["変数と代入","整数・浮動小数点数・文字列","真偽値と型確認","型変換とNone"]},
  {id:"py-3",title:"演算・式",lessons:["算術演算子","比較演算子","論理演算子","演算子の優先順位"]},
  {id:"py-4",title:"入力・出力",lessons:["printと複数出力","inputと型変換","文字列フォーマット","入力エラーへの対応"]},
  {id:"py-5",title:"条件分岐",lessons:["if・else","elifと比較","論理演算","ネストと条件設計"]},
  {id:"py-6",title:"繰り返し",lessons:["forとrange","while","breakとcontinue","ループ設計"]},
  {id:"py-7",title:"データ構造",lessons:["リスト","タプルと辞書","セット","スライスと内包表記"]},
  {id:"py-8",title:"関数",lessons:["関数と引数","戻り値","スコープ","再帰とラムダ"]},
  {id:"py-9",title:"モジュール・ファイル処理",lessons:["importと標準ライブラリ","自作モジュール","ファイルとwith","JSONとCSV"]},
  {id:"py-10",title:"オブジェクト指向",lessons:["クラスとインスタンス","属性・メソッド・コンストラクタ","継承とカプセル化","ポリモーフィズム"]},
  {id:"py-11",title:"例外・デバッグ・テスト",lessons:["例外とtry/except","finallyとraise","デバッグとログ","単体テストと境界値"]},
  {id:"py-12",title:"実践・総合開発",lessons:["要件整理と設計","処理分割","データ設計","テストとリファクタリング"]}
];

export const csharpChapters = [
  {id:"cs-1",title:"C#と.NETの基礎",lessons:["C#と.NET","コンパイルと実行","MainとConsole","名前空間とプロジェクト"]},
  {id:"cs-2",title:"変数・型",lessons:["数値型","文字列・文字・真偽値","varとconst","型変換とnullable"]},
  {id:"cs-3",title:"演算子・式",lessons:["算術演算子","比較・論理演算子","代入と優先順位","文字列補間"]},
  {id:"cs-4",title:"入力・出力",lessons:["WriteとWriteLine","ReadLine","文字列解析","TryParseと書式指定"]},
  {id:"cs-5",title:"条件分岐",lessons:["if・else","else ifとswitch","switch式","パターンマッチング"]},
  {id:"cs-6",title:"繰り返し",lessons:["for","while・do-while","foreach","ループ設計"]},
  {id:"cs-7",title:"配列・コレクション",lessons:["配列","ListとDictionary","HashSet・Queue・Stack","LINQと文字列処理"]},
  {id:"cs-8",title:"メソッド",lessons:["メソッドと引数","戻り値","オーバーロード","ref・out・params"]},
  {id:"cs-9",title:"オブジェクト指向",lessons:["クラスとインスタンス","プロパティ・アクセス修飾子","継承とインターフェース","ポリモーフィズム"]},
  {id:"cs-10",title:"高度な型・構造",lessons:["structとenum","record","ジェネリクス","ラムダと拡張メソッド"]},
  {id:"cs-11",title:"ファイル・例外・非同期",lessons:["ファイルとJSON","try・catch・finally","usingとIDisposable","Taskとasync/await"]},
  {id:"cs-12",title:"テスト・設計・総合開発",lessons:["単体テスト","デバッグとアルゴリズム","SOLIDと設計原則","リファクタリングと総合課題"]}
];

function makeLessons(language, chapters) {
  return chapters.flatMap((chapter, ci) => chapter.lessons.map((title, li) => {
    const prefix = language === "python" ? "PY" : "CS";
    const index = ci * 4 + li + 1;
    const isPython = language === "python";
    const code = isPython ? `name = "Learncode"\nprint(name)` : `string name = "Learncode";\nConsole.WriteLine(name);`;
    const concept = `${chapter.id}-${li + 1}`;
    return {
      id:`${prefix}-${String(index).padStart(3,"0")}`,
      language, chapterId:chapter.id, title, description:`${title}を理解し、自分の言葉とコードで説明できるようになります。`,
      difficulty:"初級", estimatedMinutes:18,
      objectives:[`${title}の役割を説明できる`,`基本例を自力で読み、必要な入力を補える`,`小さな課題を自力で実装できる`],
      prerequisites: index === 1 ? ["なし"] : [`${chapters[ci]?.title || "前の章"}の基礎`],
      concepts:[concept], terminology:[{term:title,meaning:`${title}に関する基本的な概念です。具体的な用途と制約をコードで確認します。`}],
      examples:[{code,lineExplanations:[{line:1,text:isPython?"変数に文字列を代入します。":"文字列型の変数を宣言して値を代入します。"},{line:2,text:"変数の値を出力します。"}],expectedOutput:"Learncode",practicalUse:"画面への表示や処理結果の提示に使います。"}],
      commonMistakes:["値を代入する操作と、画面へ表示する操作を混同する","型や構文の違いを確認せずにコピーする"],
      step1:{explanation:`${title}は、学習対象の処理を小さな単位で理解し、実行結果まで追うことで定着させる内容です。まず変数と出力の基本例を読み、行ごとの役割を確認してください。`,flow:["値を準備する","処理を実行する","結果を確認する"]},
      step2:{prompt:`「Learncode」と表示するコードを入力してください。`,fullCode:code,hiddenParts:[isPython?"name":"string name"],hints:["文字列は引用符で囲みます","出力命令を使用します","変数名と出力文のつながりを確認します"]},
      step3:{question:`${title}の基本的な役割として最も適切なものはどれですか？`,choices:["処理を表現し、実行可能な結果を作る","見た目を装飾するだけで実行しない","ファイルを無条件に削除する"],correctAnswer:"処理を表現し、実行可能な結果を作る",explanation:"プログラムは処理を明確な構文で表現し、入力や状態に応じた結果を作ります。"},
      reviewConceptIds:[concept], nextLessonIds:index < 48 ? [`${prefix}-${String(index + 1).padStart(3,"0")}`] : []
    };
  }));
}

export const pythonLessons = makeLessons("python",pythonChapters);
export const csharpLessons = makeLessons("csharp",csharpChapters);
export const lessons = [...pythonLessons,...csharpLessons];
export const chapters = {python:pythonChapters,csharp:csharpChapters};
