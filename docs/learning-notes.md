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

Surface、Android、インストーラー、ファイル選択、PDF表示は未検証または未実装です。Phase 1全体は未完了です。

## 公式資料

- [プロジェクト作成](https://v2.tauri.app/start/create-project/)
- [画面からRustを呼ぶ](https://v2.tauri.app/develop/calling-rust/)
- [開発時の起動](https://v2.tauri.app/develop/)
