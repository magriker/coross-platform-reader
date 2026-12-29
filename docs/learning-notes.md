# 学習メモ：最初のTauriアプリ

## 画面からRustまでの流れ

1. `App.vue`のフォームで名前を入力する。
2. `v-model`が入力内容を`name`に反映する。
3. 送信時に`greet()`を呼ぶ。
4. `invoke<string>("greet", { name: name.value })`でRustのコマンドを呼ぶ。
5. `lib.rs`の`#[tauri::command]`を付けた`greet`が文字列を作る。
6. `await`で戻り値を受け取り、`message`を更新する。
7. Vueが画面を更新する。

`invoke_handler(tauri::generate_handler![greet])`は、画面から呼べるコマンドとしてRustの関数を登録する部分です。今回の引数はローカルなアプリ内でやり取りし、外部サーバーには送りません。

カウンターはVue内だけで完結します。`ref(0)`で値を用意し、スクリプトからは`count.value`、テンプレートからは`count`として使います。Rustとの通信は不要です。

## 開発時の起動

`npm run tauri dev`を実行すると、設定された`npm run dev`でViteが起動し、CargoがRustをコンパイルし、Tauriのアプリウィンドウが開きます。開発時はWebViewがローカルのViteから画面を読み込みます。配布用ビルドではビルド済みの画面をアプリに含めます。

## OSごとの違い

現在の画面とRustコマンドにはWindows専用の処理を追加していません。WindowsではWebView2が画面表示を担当します。Androidのツールチェーン設定と実機確認はまだです。

## 遭遇した環境の問題

- 現象：プロジェクト作成ツールがRustを未導入と表示した。
- 原因：Rust導入前から動いているプロセスに、新しいユーザーPATHが反映されていなかった。
- 対応：今回の起動プロセスのPATHに`%USERPROFILE%\.cargo\bin`を追加した。
- 手元で同じ問題が出た場合：ターミナルを開き直す。アプリ内ターミナルで反映されなければ、そのアプリも再起動する。

## 今回の動作確認

- `npm run build`：TypeScriptの型チェックとViteのビルドに成功。
- `cargo fmt --manifest-path src-tauri/Cargo.toml -- --check`：成功。
- `npm run tauri dev`：Windows向けのRustコンパイルに成功し、Reader Labのウィンドウが起動。
- 実際のアプリ画面でカウンターが0から1に増え、リセットで0に戻ることを確認。
- 名前に「たろう」を指定し、Rustから「こんにちは、たろうさん！ Rustからの挨拶です。」が返って画面に表示されることを確認。

Surface、Android、インストーラーは未検証または未実装です。Phase 1全体は未完了です。PDF表示については後述の追加実装で確認しています。

## PDFの選択とファイル名表示

追加したファイル選択機能は、以下の順番で動きます。

1. `App.vue`の「PDFを選択」ボタンが`selectPdf()`を呼ぶ。
2. `@tauri-apps/plugin-dialog`の`open()`で、OS標準のファイル選択画面を開く。
3. `multiple: false`で1ファイル、`directory: false`でファイル選択、`filters`で拡張子`pdf`を指定する。
4. キャンセル時の戻り値`null`なら、メッセージを表示して終了する。直前の選択結果は変更しない。
5. 選択されたパスを`@tauri-apps/api/path`の`basename()`に渡し、ファイル名を得る。
6. 拡張子を確認し、`pdfName`を更新するとVueが画面に表示する。

`lib.rs`の`.plugin(tauri_plugin_dialog::init())`でプラグインを登録しています。プラグイン自身がコマンドを提供するので、自作コマンドの`generate_handler![greet]`への追加は不要です。

`capabilities/default.json`に`dialog:allow-open`を追加し、メインウィンドウから選択画面を開けるようにしています。保存ダイアログなどの追加権限は付けていません。

選択中はボタンを無効にし、失敗時はエラーを表示します。`finally`で選択中の状態を解除します。ブラウザでのプレビューでは選択ボタンを無効にします。

### 確認結果

- TypeScriptの型チェック、Viteのビルド、Rustの書式確認、Windowsアプリのコンパイル・起動に成功。
- OS標準の選択画面がPDFフィルター付きで開くことを確認。
- 自作のテスト用PDF `選択テスト 日本語.PDF`を一時フォルダーから選択し、ファイル名の表示を確認。書籍PDFは使用・コミットしていません。
- 再選択時にキャンセルすると、キャンセルのメッセージを表示し、直前のファイル名と選択ボタンの利用可能な状態が保たれることを確認。

この選択機能を追加した時点では、本文の読み込み・表示はまだ行っていませんでした。拡張子の確認はPDF本文が有効であることの検証ではありません。

今回確認したのはWindows開発PCです。導入済みTauriの`basename()`にはAndroidの`content://` URIから表示名を問い合わせる処理もありますが、MIMEタイプによる選択フィルターを含むAndroid実機確認は今後行います。

## PDF本文の表示

### 処理の流れ

1. `App.vue`の`selectPdf()`でPDFを選ぶ。
2. TauriのFile Systemプラグインの`readFile(selected)`で本文を`Uint8Array`として読み込む。
3. `shallowRef`の`pdfData`にバイト列を入れ、`PdfViewer.vue`へpropsとして渡す。
4. ビューアーの`watch()`が新しいデータを検知する。
5. PDF.jsの`getDocument({ data, ... })`で文書を解析する。PDF.jsはWorkerを利用する。
6. `pdf.getPage(1)`で最初のページを取得し、`page.getViewport()`で描画サイズを決める。
7. `page.render()`でCanvasへ描画する。描き終わった結果を表示用Canvasへ移す。
8. ページ移動時は、同じ文書から指定のページを取得して描き直す。

初回の読み込みや再描画には`await`を使います。描画中はページ移動を無効にし、同じCanvasへの同時描画を避けています。別の文書を開くときは描画をキャンセルし、前の文書の`destroy()`でWorkerと関連リソースを解放します。古い非同期処理が新しい文書の画面を上書きしないよう、世代番号も確認します。

表示幅に合わせた1ページ表示です。高DPI用に解像度を調整し、Canvasの画素数には上限を設けています。ウィンドウ幅の変更時はCSSで表示幅が追随し、次のページ描画時に解像度を計算し直します。

### ファイルの権限とローカルの描画データ

`lib.rs`へFile Systemプラグインの登録を追加し、メインウィンドウに`fs:allow-read-file`を付けています。WindowsではDialogプラグインが選択したファイルを実行中の読み取り対象に追加します。全ドライブを許可する設定は追加していません。

PDF.jsのWorkerはViteの`?url`インポートでビルドに含めます。補助データは`scripts/copy-pdfjs-assets.mjs`で`public/pdfjs/`へコピーします。`postinstall`・`predev`・`prebuild`から呼ばれるため、`npm ci`後や各ビルドで準備されます。CDNは利用せず、PDF本文は端末内で処理します。

### 確認結果と残る範囲

- TypeScriptの型チェック、Viteのビルド、Rustの書式確認、開発用Windowsアプリの起動に成功。
- 自作の2ページPDFで、1ページ目の文字・図形と、2ページ目の文字・埋め込み画像の描画を確認。
- 前後のページ移動と、先頭・末尾の移動ボタンの無効化を確認。
- ファイル選択をキャンセルしても、文書とページ位置が保たれることを確認。
- PDFではない内容の`.pdf`ファイルでエラーが表示され、その後正常なPDFを開き直せることを確認。
- `npm run tauri build -- --debug --no-bundle`に成功。生成したWindows実行ファイルを起動し、Viteの1420番ポートが待ち受けていない状態で同じPDFの1ページ目を描画できることを確認。画面の読み込み元は`http://tauri.localhost/`で、同梱したWorkerと描画データを使用。

テストデータは一時フォルダーに作成した自作PDFです。書籍PDFをGitへ追加していません。大量ページ・日本語本文・スキャン専門書の互換性と性能、Android、Surface、リリースビルドは未検証です。パスワード付きPDFは未対応の案内を表示する実装ですが、実ファイルによる確認はまだです。

現在はPDF全体をメモリへ読み込む方式で、大容量文書向けの読み込み最適化は今後行います。ページの画像表示に限定しており、テキスト選択、検索、リンク、注釈編集、読み上げ用テキスト、読書位置の保存はまだ実装していません。

ビルド時にはPDF.jsを含むJavaScriptのサイズが500 kBを超える旨のViteの警告が出ますが、型チェック・ビルド・実行は成功しています。初回起動の最適化は今後の課題です。

## 公式資料

- [プロジェクト作成](https://v2.tauri.app/start/create-project/)
- [画面からRustを呼ぶ](https://v2.tauri.app/develop/calling-rust/)
- [開発時の起動](https://v2.tauri.app/develop/)
- [ファイル選択用Dialogプラグイン](https://v2.tauri.app/plugin/dialog/)
- [File Systemプラグイン](https://v2.tauri.app/plugin/file-system/)
- [PDF.jsの描画例](https://mozilla.github.io/pdf.js/examples/)
