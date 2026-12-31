# Flutterの開発環境

## 今回の目的

同じDartのコードからWindowsとAndroid向けのアプリを作れるようにします。環境確認用として、Flutter標準のカウンターアプリを`prototypes/flutter-reader/`に作成しました。既存のTauri版は`prototypes/tauri-reader/`で引き続き管理します。

SDKは「アプリを作るための道具一式」です。SDK自体はリポジトリの外に置き、ここではアプリのコードと設定をGitで管理します。

## 導入したもの・再利用したもの

| 項目 | 内容 |
|---|---|
| Flutter SDK | stable 3.50.4、Windows x64向け公式ZIP |
| SDKの配置先 | `C:\Users\magke\develop\flutter` |
| Dart SDK | Flutterに同梱された3.14.4。別途インストール不要 |
| Visual Studio | 既存のCommunity 2022 17.14.12。Windows向けC++・CMakeツールを再利用 |
| Windows SDK | 既存の10.0.26100.0 |
| Android SDK | 既存の`C:\Users\magke\AppData\Local\Android\Sdk` |
| Android Studio | 既存の`C:\Users\magke\AppData\Local\Programs\AndroidStudio-2026.2.3.7\android-studio` |
| Java | 上記Android Studioに同梱のOpenJDK 25.0.4.1 |
| NDK | Flutter用に28.2.13676358（r28c）を追加。既存の30.0.16248370は保持 |

FlutterはBSD-3-Clauseライセンスです。SDKの`LICENSE`を確認しました。標準テンプレートの直接依存は`material_ui` 1.14.0（BSD-3-Clause）、`cupertino_icons` 1.0.9（MIT）、開発時の`flutter_lints` 6.0.0（BSD-3-Clause）とFlutter SDK内のパッケージです。バージョンは`pubspec.lock`に固定しています。配布時は、同梱する推移的依存関係やフォントも含めて表示要件を確認します。

## 行った作業と意味

### 1. 公式SDKの取得・展開

公式のWindows向けリリース一覧からstableのWindows x64版を選びました。

- リリース一覧：`https://storage.googleapis.com/flutter_infra_release/releases/releases_windows.json`
- ZIP：`https://storage.googleapis.com/flutter_infra_release/releases/stable/windows/flutter_windows_3.50.4-stable.zip`
- SHA-256：`e0a7cffff696d6ecb906d4d67b1366a2b35889927f833c47aa994266693bece2`

ダウンロードしたZIPのSHA-256が公式一覧の値と一致することを確認してから、`C:\Users\magke\develop`へ展開しました。SHA-256は、取得したファイルが配布元の値と一致するかを確認するために使っています。

### 2. PATHの設定

現在のユーザーのPATHに`C:\Users\magke\develop\flutter\bin`を追加しました。PATHは、コマンドを探すフォルダーの一覧です。これによりアプリのフォルダーから`flutter`や`dart`を実行できます。

変更前のユーザーPATH等は`C:\Users\magke\AppData\Local\ReaderLabSetup\flutter\environment-before.json`に保存しました。既存のPATH項目は残しています。

設定が古いターミナルに反映されない場合は、ターミナルとエディターを開き直してください。それでも`flutter`が見つからない場合、そのターミナルだけで次を実行できます。

```powershell
$env:Path = "C:\Users\magke\develop\flutter\bin;$env:Path"
flutter --version
```

### 3. AndroidとWindowsの場所をFlutterに設定

```powershell
flutter config --android-sdk "C:\Users\magke\AppData\Local\Android\Sdk" --android-studio-dir "C:\Users\magke\AppData\Local\Programs\AndroidStudio-2026.2.3.7\android-studio" --enable-windows-desktop --enable-android
```

これは、Flutterに既存の道具の場所を教える設定です。Tauri側のJava・SDK設定の置き換えは行っていません。Flutter CLIの利用状況送信は`flutter --disable-analytics`で無効にしました。

### 4. 開発環境の診断

```powershell
flutter doctor -v
flutter devices
```

`doctor`は必要なツールが使えるかを調べる診断コマンドです。Flutter、Windows、Android toolchain、Visual Studio、接続先、ネットワークの全項目が通り、`No issues found!`でした。Android SDKのライセンスは既に受諾済みと判定されました。

診断ログは`C:\Users\magke\AppData\Local\ReaderLabSetup\flutter\doctor-initial.txt`に保存しました。

`devices`は実行先の一覧です。Windows・Chrome・Edgeが表示されました。Android実機はこの時点で接続されていません。

### 5. 最初のアプリを作成

リポジトリのルートで実行しました。

```powershell
flutter create --platforms=windows,android --project-name flutter_reader --org dev.readerlab --description "Windows and Android Flutter learning prototype for Reader Lab." prototypes/flutter-reader
```

`create`はプロジェクトのひな形を生成します。フォルダー名は`flutter-reader`、Dart内のプロジェクト名は`flutter_reader`です。画面・カウンターの処理は共通の`lib/main.dart`にあり、OSごとの起動・ビルド設定を`windows/`と`android/`に持ちます。

アプリの起動方法と主なファイルの説明は[試作品のREADME](../prototypes/flutter-reader/README.md)を参照してください。

### 6. Androidビルドで見つかったNDKの不足を解消

初回の`flutter build apk --debug --target-platform android-arm64`は、`Android sdkmanager did not install NDK 28.2.13676358`で失敗しました。`flutter doctor`が成功しても、各プロジェクトが要求する全バージョンがそろっているとは限りません。

Flutter 3.50.4の標準設定はNDK 28.2.13676358を指定していますが、導入済みはTauri用の30.0.16248370だけでした。自動導入時にはSDK管理ツールから`Package ndk not found`と`Package 28.2.13676358 not found`も出力されました。

新しいAndroid CLIのパッケージ名を明示して、必要な版を追加しました。

```powershell
& "$env:LOCALAPPDATA\Android\Sdk\cmdline-tools\latest\bin\android.exe" --sdk "$env:LOCALAPPDATA\Android\Sdk" sdk install 'ndk/28.2.13676358'
```

`ndk/28.2.13676358/source.properties`で導入結果を確認し、28.2と30.0が並んで存在することを確認しました。アプリの`ndkVersion = flutter.ndkVersion`は標準設定のままです。Tauri用の`NDK_HOME`も変更していません。

追加後に同じAPKビルドコマンドを再実行し、成功しました。再現時はNDKの既存版を削除せず、同じAPKビルドコマンドで確認できます。

## 確認結果

| 確認項目 | 結果 |
|---|---|
| `flutter doctor -v` | 全項目通過、問題なし |
| `flutter analyze` | 問題なし |
| `flutter test` | 標準のカウンターテスト1件成功 |
| `flutter build windows --debug` | Windows x64向けEXEの生成成功 |
| Windows開発PCでの起動・操作 | 画面を表示し、「＋」ボタンで0から1に増えることを確認 |
| `flutter build apk --debug --target-platform android-arm64` | APKの生成成功（約82.6 MiB） |
| APKの署名・対象CPU | `apksigner verify --verbose`が成功。v2署名と`lib/arm64-v8a/`を確認 |
| Surfaceでの起動 | 未確認 |
| Android実機での起動 | 未確認。接続端末なし |
| Hot reload | 未確認 |
| ファイル選択・PDF・ペン入力 | 未実装 |

Windows用の出力先は`prototypes/flutter-reader/build/windows/x64/runner/Debug/`です。アプリの実行に必要なDLLや`data/`も同じ場所に生成されます。

Android用の出力先は`prototypes/flutter-reader/build/app/outputs/flutter-apk/app-debug.apk`です。開発用署名のARM64向けAPKで、実機へのインストール・起動はまだ行っていません。`adb devices`にも端末は表示されませんでした。

Androidビルドの成功ログは`C:\Users\magke\AppData\Local\ReaderLabSetup\flutter\android-build.txt`に保存しました。

環境診断・ビルドの成功と、Surface・Android実機での起動確認は別です。実機での確認が終わるまでPhase 2全体は完了扱いにしません。

## 公式資料

- [Flutter SDKの手動インストール](https://docs.flutter.dev/install/manual)
- [Windows向け環境の準備](https://docs.flutter.dev/platform-integration/windows/setup)
- [Android向け環境の準備](https://docs.flutter.dev/platform-integration/android/setup)
- [新しいFlutterアプリの作成](https://docs.flutter.dev/reference/create-new-app)
- [Android CLI](https://developer.android.com/tools/agents/android-cli)
- [NDKとCMakeの導入](https://developer.android.com/studio/projects/install-ndk)
