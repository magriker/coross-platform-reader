# Android用APKの作成

開発環境の準備は[Android開発環境](android-environment-setup.md)を参照してください。以下は`prototypes/tauri-reader/`で実行します。設定済みの環境変数が反映された、新しいターミナルを使ってください。

## 初期化（実施済み）

```powershell
npm run tauri -- android init --ci
```

`src-tauri/gen/android/`にAndroid Studio用のプロジェクトを生成します。既存のVueとRustを使うための、Android側の起動部分とビルド設定です。普段のビルドで初期化を繰り返す必要はありません。

| ファイル | 役割 |
|---|---|
| `app/src/main/java/com/magke/reader/prototype/MainActivity.kt` | Androidの画面起動の入口 |
| `app/src/main/AndroidManifest.xml` | アプリの起動方法、権限、表示名などの宣言 |
| `app/build.gradle.kts` | アプリID、対応Androidバージョン、ビルド設定 |
| `buildSrc/` | GradleからTauriのRustビルドを呼び出す仕組み |
| `gradlew.bat` / `gradle/wrapper/` | 指定バージョンのGradleを取得して実行する仕組み |

上記は`src-tauri/gen/android/`からの相対パスです。生成されたプロジェクトのソースはGitで管理します。ビルド結果、PC固有の`local.properties`、秘密鍵は管理しません。

## ARM64のデバッグAPK

```powershell
npm run build:android
```

登録したコマンドの中身は次のとおりです。

```powershell
npm run tauri -- android build --debug --apk --target aarch64
```

- `--debug`：自分の端末で動作確認するデバッグ版。Androidの開発用の鍵で署名します。
- `--apk`：AndroidにインストールするAPKを作ります。
- `--target aarch64`：ARM64のCPU向けに作ります。x86_64のエミュレーター用ではありません。

ビルドでは、まず`npm run build`でTypeScriptを確認し、Vue画面とPDF.jsのデータをまとめます。次にRustをAndroid用の共有ライブラリ（`.so`）へコンパイルします。最後にGradleがAndroidの起動部分・ライブラリ・画面データをAPKへ梱包し、署名します。開発サーバーへの接続を前提とする`android dev`とは異なり、画面データをAPKに同梱します。

初回はGradleやAndroidライブラリの取得とRustのコンパイルで時間がかかります。デバッグAPKは配布用のrelease版より大きくなることがあります。Google Playへの公開用の署名・AAB作成は別途設定します。

## 今回のビルド結果

- APK：`prototypes/tauri-reader/src-tauri/gen/android/app/build/outputs/apk/universal/debug/app-universal-debug.apk`（リポジトリルートからの相対パス）
- サイズ：144,483,901バイト、約137.79 MiB。Rustのデバッグ情報を含む動作確認版です。
- アプリID：`com.magke.reader.prototype`、表示名：Reader Lab、バージョン：0.1.0（versionCode 1000）。
- 最小SDK：24（Android 7.0）、targetSdk：37。
- `aapt dump badging`で`arm64-v8a`とデバッグ版であることを確認。
- `apksigner verify --verbose`でAPK Signature Scheme v2の署名検証成功を確認。
- ファイル名の`universal`は出力先の名前です。今回のAPKに入っているCPU向けライブラリはARM64のみです。
- Vue・Rust・PDF表示の既存コードは変更せず、初期化とビルドに成功しました。実機での起動・PDF表示は未確認です。

ビルド中に依存ライブラリ用のSDK Platform 36が自動導入されました。Windowsのシンボリックリンク作成が拒否された箇所は、Tauriがコピーに切り替えて正常終了しました。Tauriのテンプレートや依存ライブラリにはGradle / AGP / Java / Android APIの非推奨警告が残っています。今回のビルドは成功していますが、将来ツールを更新する際には確認が必要です。

## 実機で次に確認すること

APKのビルド成功だけでは、AndroidでのPDF表示の動作確認は完了しません。実機では以下を確認します。

- 起動、カウンター、Rustへの挨拶。
- PDF選択、キャンセル、ファイル名、PDFの読み込み。
- ページ移動、ページ番号指定、拡大・縮小、リセット。
- タッチ操作、画面幅、画面回転時の表示。

Androidのファイル選択結果はWindowsのファイルパスと異なる場合があるため、ファイル選択から読み込みまでを特に確認します。

## 公式資料

- [Tauriのモバイル開発](https://v2.tauri.app/develop/)
- [Tauri CLIのAndroid build](https://v2.tauri.app/reference/cli/#android-build)
- [Androidへの配布と署名](https://v2.tauri.app/distribute/google-play/)
