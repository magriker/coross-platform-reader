# Android開発環境の準備

## 導入前の確認

このWindows開発PCには、以下のツールが既に入っていました。

| 項目 | 確認結果 |
|---|---|
| 既存Java / javac | 17.0.16、`C:\Program Files\Java\jdk-17` |
| Android SDK | `C:\Program Files (x86)\Android\android-sdk` |
| SDK Platform | android-34、android-35 |
| SDK Build-Tools | 35.0.0 |
| Platform-Tools / ADB | 34.0.5、絶対パスからの起動に成功 |
| Command-line Tools | 12.0、`sdkmanager --version`に成功 |
| NDK | `C:\Program Files (x86)\Android\AndroidNDK\android-ndk-r23c`、23.2.8568313 |
| NDKのclang | 起動に成功、12.0.9 |
| Rustターゲット | x86_64-pc-windows-msvcのみ |
| 環境変数 | JAVA_HOME、ANDROID_HOME、NDK_HOME等は未設定 |

SDKとNDKは標準的なユーザーフォルダーとは別の場所にありました。NDK r23cが今回のTauriのビルドに適するかはまだ確認していません。必要な版はAndroidプロジェクトの設定と照合して整えます。

## Android Studio本体の導入

公式のWindows x64向けZIP版を使い、ユーザー用フォルダーへ展開しました。既存のJava・SDK・NDKの削除や置き換えは行っていません。

- 製品：Android Studio Rabbit 3 | 2026.2.3 Patch 1
- 配布バージョン：2026.2.3.7
- IDEのビルド番号：262.10968.63.2623.17261753
- 配置先：`C:\Users\magke\AppData\Local\Programs\AndroidStudio-2026.2.3.7\android-studio`
- 起動ファイル：上記の`bin\studio64.exe`
- スタートメニュー：`%APPDATA%\Microsoft\Windows\Start Menu\Programs\Android Studio.lnk`
- 同梱Java：OpenJDK / JetBrains Runtime 25.0.4.1

ZIP版は本体を展開して利用する形式です。通常のEXEインストーラーによるWindowsのアプリ一覧への登録は行っていません。スタートメニューのショートカットから起動できます。

### 導入時に行った処理

1. Android公式サイトで安定版、ダウンロード先、チェックサムを確認。
2. 公式ZIPをダウンロード。
3. SHA-256が公式掲載値`7192f02b942201a2642d3915b35f3074a4d9c1079010d5b0944752e07c4e03bc`と一致することを確認。
4. 上記のユーザー用フォルダーへ展開。
5. スタートメニュー用のショートカットを作成。
6. `product-info.json`と同梱Javaの起動で本体とJavaのバージョンを確認。
7. `studio64.exe`のGoogle LLCの署名が有効であることを確認。
8. 本体を起動し、初回の利用状況データ共有画面が表示されることを確認。

初回のデータ共有の選択はユーザーが操作しました。その後、ユーザーが進めたSetup Wizardの推奨コンポーネント導入を完了まで確認し、Finishで「Welcome to Android Studio」へ進みました。JAVA_HOME・ANDROID_HOME・NDK_HOMEや既存のJavaの設定は変更していません。

## 初回セットアップ後のユーザー用SDK

従来の`C:\Program Files (x86)\Android\android-sdk`とは別に、新しいSDKが`C:\Users\magke\AppData\Local\Android\Sdk`へ配置されました。

| 項目 | 導入結果 |
|---|---|
| SDK Platform | android-37.0（API 37、revision 2） |
| SDK Build-Tools | 36.0.0 |
| Platform-Tools / ADB | 37.0.3、絶対パスからの起動確認済み |
| Android Emulator | 37.3.10 |
| システムイメージ | API 37、Google APIs Play Store、x86_64 |
| SDK Sources | android-37.0 |
| Command-line Tools | 新しいSDKには未導入。従来のSDKには12.0あり |
| NDK | 新しいSDKには未導入。従来の別フォルダーにはr23cあり |

ウィザードは「Android SDK is up to date.」で終了しました。これはウィザードで選択した構成の導入完了を示すもので、Tauriで必要なNDKやCommand-line Toolsが全て揃ったことを意味しません。新しいSDKと既存SDKのどちらをTauriで使うかは、次の環境設定で明示します。

## 次の作業

1. Android Studio本体と初回セットアップは完了。
2. Tauriで使うSDKの配置先と必要なPlatform・Build-Tools・Command-line Tools・NDKの版を決め、不足分を整える。
3. JavaとSDK・NDKの場所を環境変数へ設定する。
4. RustへAndroidターゲットを追加する。
5. TauriのAndroidプロジェクトを初期化し、ビルドを試す。
6. Android実機の接続と起動を確認する。

Studio本体が起動することと、TauriのAndroidアプリをビルドできることは別の確認です。Android実機の接続・ビルド・起動は未確認です。

## 公式資料

- [Android Studioのインストール](https://developer.android.com/studio/install)
- [Android Studioの配布ファイルとチェックサム](https://developer.android.com/studio)
- [TauriのAndroid向け前提条件](https://v2.tauri.app/start/prerequisites/#android)
