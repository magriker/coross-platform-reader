# Cross-platform Reader

Windows（Surface）とAndroidで使うPDFリーダーを作りながら、Tauri 2とFlutterを学ぶプロジェクトです。計画は[LEARNING_PLAN.md](LEARNING_PLAN.md)を参照してください。

## 最初のFlutterアプリ

場所：`prototypes/flutter-reader/`。WindowsとAndroid向けのFlutter標準カウンターアプリです。環境構築と確認結果は[Flutterの開発環境](docs/flutter-environment-setup.md)、ファイルの役割とビルド方法は[Flutter版のREADME](prototypes/flutter-reader/README.md)を参照してください。

```powershell
cd prototypes/flutter-reader
flutter pub get
flutter run -d windows
```

SDKの導入後に開いたターミナルで実行してください。PDF・ファイル選択・ペン入力は今後実装します。

## 最初のTauriアプリ

場所：`prototypes/tauri-reader/`

```powershell
cd prototypes/tauri-reader
npm ci
npm run tauri dev
```

Rustのインストール後に開いたターミナルで実行してください。`cargo`が見つからない場合はターミナルを開き直します。

- カウンター：Vueの状態変更と画面更新を確認できます。
- Rustへの挨拶：名前をRustへ送り、返ってきた文字列を表示します。
- PDF閲覧：Windows標準の選択画面でPDFを1つ選び、PDF.jsで1ページずつ表示します。「前のページ」「次のページ」で移動できます。キャンセル時は閲覧中のPDFを保ちます。
- ページ指定：ページ番号を入力し、「移動」またはEnterキーで指定ページへ移動できます。番号はPDFの先頭を1と数え、現在の表示倍率を保ちます。
- 表示倍率：50〜300%を25%刻みで変更できます。100%は表示枠の幅に合わせたサイズです。「幅に合わせる（リセット）」で戻せます。拡大したページは枠の中でスクロールできます。
- カウンター・名前・選択結果・読書位置は保存しません。原本PDFの変更も行いません。

`npm run dev`はブラウザ向けの画面開発用です。Rustとの通信も試す場合は`npm run tauri dev`を使います。

## ファイルの役割

| ファイル | 役割 |
|---|---|
| `src/App.vue` | Vueの画面、カウンター、Rustへの呼び出し、PDF選択と読み込み |
| `src/components/PdfViewer.vue` | PDF.jsによるPDF解析、Canvas描画、ページ移動、拡大縮小、文書の解放 |
| `scripts/copy-pdfjs-assets.mjs` | PDF.jsの補助データとライセンスをアプリに同梱する準備 |
| `src/main.ts` | VueをHTMLの`#app`へ取り付ける入口 |
| `src-tauri/src/lib.rs` | Rustの挨拶処理とTauriの起動設定 |
| `src-tauri/src/main.rs` | Windowsなどのデスクトップ版の入口 |
| `src-tauri/tauri.conf.json` | ウィンドウ、開発サーバー、ビルドの設定 |
| `src-tauri/capabilities/default.json` | ウィンドウに許可するTauri機能 |
| `package.json` / `package-lock.json` | JavaScript側の依存関係と確定バージョン |
| `src-tauri/Cargo.toml` / `Cargo.lock` | Rust側の依存関係と確定バージョン |

上のパスは`prototypes/tauri-reader/`からの相対パスです。

## 確認コマンド

```powershell
npm run build
cargo fmt --manifest-path src-tauri/Cargo.toml -- --check
```

前者はTypeScriptの型チェックとWeb画面のビルド、後者はRustコードの書式確認です。Windowsアプリのコンパイルと起動は`npm run tauri dev`で確認します。

Windows x64のreleaseビルド、インストーラー作成、このPCへのインストールと基本動作は確認済みです。Surfaceでも動作したとのユーザー報告があります。AndroidのARM64デバッグAPKはビルド・署名検証済みで、実機確認はこれからです。アンインストールの実行確認も今後実施します。

## Windows用インストーラー

`prototypes/tauri-reader/`で`npm run build:windows`を実行すると、releaseビルドのセットアップEXEを作成します。日本語表示・現在のユーザー用の設定です。

出力先は`src-tauri/target/release/bundle/nsis/`です。詳しい作成手順とSurfaceでの使い方は[Windows用インストーラーの手順](docs/windows-installer.md)を参照してください。

## Android用APK

Android用プロジェクトは`src-tauri/gen/android/`に初期化済みです。設定済みの開発環境で、`prototypes/tauri-reader/`から`npm run build:android`を実行するとARM64のデバッグAPKを作成します。

出力先は`src-tauri/gen/android/app/build/outputs/apk/universal/debug/app-universal-debug.apk`です。手順、フォルダーの役割、確認結果は[Android用APKの作成](docs/android-apk.md)を参照してください。端末での起動やPDF表示は未確認です。

PDF.jsのWorkerはViteが出力し、文字マップ・標準フォント・Wasm・ICCプロファイルはインストール時と開発・ビルドの前に`public/pdfjs/`へコピーします。これらは`dist/`にも含まれ、CDNを使いません。生成したデータはGitの対象外です。

PDFは全体をメモリに読み込む方式です。大きな専門書の性能検証、テキスト選択・検索・注釈、パスワード入力は今後対応します。現在の表示はCanvas上の画像であり、本文のスクリーンリーダー対応も未実装です。
