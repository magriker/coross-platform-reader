# Cross-platform Reader

Windows（Surface）とAndroidで使うPDFリーダーを作りながら、Tauri 2とFlutterを学ぶプロジェクトです。計画は[LEARNING_PLAN.md](LEARNING_PLAN.md)を参照してください。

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
- PDF選択：Windows標準の選択画面でPDFを1つ選び、ファイル名を表示します。キャンセルしても直前のファイル名は残ります。
- カウンター・名前・選択結果は保存しません。PDF本文の読み込み・表示は次の段階で追加します。

`npm run dev`はブラウザ向けの画面開発用です。Rustとの通信も試す場合は`npm run tauri dev`を使います。

## ファイルの役割

| ファイル | 役割 |
|---|---|
| `src/App.vue` | Vueの画面、カウンター、Rustへの呼び出し |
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

この段階はWindows開発PC上の試作です。Surface・Androidでの確認、リリース版、インストーラーは別途実施します。
