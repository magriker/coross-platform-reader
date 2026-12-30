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

Android Studio本体、Command-line Tools・NDKの追加、環境変数、Rustターゲットの設定は完了しました。次はTauriのAndroidプロジェクトを初期化してAPKをビルドし、実機の接続と起動を確認します。

Studio本体やクロスコンパイラーが動くことと、TauriのAndroidアプリをビルドできることは別の確認です。PDFリーダーのAndroidプロジェクト初期化、APKのビルド、Android実機の接続・起動は未確認です。

## Tauri向けツールと環境変数の設定

Tauriで使うSDKは、ユーザー用の`C:\Users\magke\AppData\Local\Android\Sdk`に統一しました。従来のProgram Files配下のSDK・NDKとJava 17は残しています。

| 項目 | 追加・設定した内容 |
|---|---|
| Command-line Tools | 24.0、`cmdline-tools\latest` |
| Android CLI | 1.1.17205650、Command-line Toolsに付属 |
| NDK | 安定版r30、30.0.16248370 |
| NDKのclang | 21.0.0 |
| JAVA_HOME | `C:\Users\magke\AppData\Local\Programs\AndroidStudio-2026.2.3.7\android-studio\jbr` |
| ANDROID_HOME | `C:\Users\magke\AppData\Local\Android\Sdk` |
| NDK_HOME | `C:\Users\magke\AppData\Local\Android\Sdk\ndk\30.0.16248370` |

これらの環境変数は現在のユーザー用として登録しました。システム全体の環境変数は変更していません。ユーザーPATHには新しいSDKの`platform-tools`と`cmdline-tools\latest\bin`を追加し、既存のエントリーも保持しました。

変更前のユーザー設定（JAVA_HOME・ANDROID_HOME・NDK_HOME・Path）は、このPCの`C:\Users\magke\AppData\Local\ReaderLabSetup\android-environment-before-8e39f09350dc46d6ad6553a8f251a616.json`へバックアップしました。

### JavaとGradleの組み合わせ

使用中のTauri CLI 2.13.1と同じリリースのAndroidテンプレートを確認しました。Gradle 9.9.2、Android Gradle Plugin 9.5.2、compileSdk / targetSdk 37の構成です。Gradleの公式互換性表でJava 25の実行対応を確認したうえで、Android Studio同梱のJava 25.0.4.1をJAVA_HOMEへ設定しています。

既存のOracle Java 17をPATHから削除してはいないので、単に`java --version`を実行すると引き続き17が選ばれる場合があります。JAVA_HOMEを使うビルドツールとは区別してください。設定したJava自体の確認は、次のコマンドで行えます。

```powershell
& "$env:JAVA_HOME\bin\java.exe" --version
```

### Command-line Toolsの管理コマンド

従来のCommand-line Tools 12.0を新しいSDKの導入用に使った際、SDK XMLの世代差に関する警告が出ました。その後、最新のCommand-line Tools 24.0を導入しました。

24.0の`sdkmanager`は非推奨の互換用入口になり、内部でAndroid CLIを使います。今後の管理には、新しいSDK内の`android.exe`を利用できます。例えば、今回のNDKは以下で導入しました。

```powershell
android --no-metrics --sdk="$env:ANDROID_HOME" sdk install ndk/30.0.16248370
```

Android CLIが案内するエージェント用スキルの追加や`android init`は、今回実行していません。Tauriの`tauri android init`とは別のコマンドです。

### Rustターゲット

Tauri公式の前提条件に沿って、以下の4ターゲットを追加しました。Windows用のターゲットも引き続き残っています。

```powershell
rustup target add aarch64-linux-android armv7-linux-androideabi i686-linux-android x86_64-linux-android
```

- `aarch64-linux-android`：ARM64
- `armv7-linux-androideabi`：ARM 32ビット
- `i686-linux-android`：x86 32ビット
- `x86_64-linux-android`：x86 64ビット

### 確認結果と反映方法

- 保存したユーザー環境変数を読み込んだプロセスで、Java、ADB、Android CLI、Rustのターゲット一覧を確認。
- 小さなRustの共有ライブラリを、4ターゲットすべてで新しいNDKのclangを使ってコンパイル・リンクできることを確認。
- 生成した`.so`のELFヘッダーから、CPUの種類がそれぞれ意図したARM64・ARM・x86・x86_64になっていることを確認。
- 確認用のソースと成果物は一時フォルダーへ作成し、アプリのコードは変更していません。実機上での実行確認ではありません。

既に開いているターミナルやアプリは、古い環境変数を保持する場合があります。今後の手動コマンドは新しく開いたターミナルで実行してください。IDE内のターミナルで反映されなければ、そのIDEやCodex自体も再起動します。今回の確認コマンドでは、保存済みのユーザー環境変数を明示的に読み込んで検証しました。

## 公式資料

- [Android Studioのインストール](https://developer.android.com/studio/install)
- [Android Studioの配布ファイルとチェックサム](https://developer.android.com/studio)
- [TauriのAndroid向け前提条件](https://v2.tauri.app/start/prerequisites/#android)
- [NDKの導入](https://developer.android.com/studio/projects/install-ndk)
- [Android CLI](https://developer.android.com/tools/agents/android-cli)
- [GradleのJava互換性表](https://docs.gradle.org/current/userguide/compatibility.html)
- [Tauri CLI 2.13.1のAndroidテンプレート](https://github.com/tauri-apps/tauri/tree/tauri-cli-v2.13.1/crates/tauri-cli/templates/mobile/android)
