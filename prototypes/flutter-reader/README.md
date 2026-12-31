# Flutter Reader の最初の試作品

WindowsとAndroidの開発環境を確認するため、Flutter標準のカウンターアプリを作成しました。「＋」ボタンで数字が増えます。PDF表示・ファイル選択・ペン入力は今後追加します。

環境構築の内容と確認結果は[Flutterの開発環境](../../docs/flutter-environment-setup.md)を参照してください。

## 起動する

このフォルダーで実行します。

```powershell
flutter pub get
flutter run -d windows
```

`pub get`は必要なライブラリを取得する処理です。`run`はアプリをビルドして起動します。`-d windows`は実行先をWindowsに指定します。

開発中に`lib/main.dart`を編集・保存し、起動したターミナルで`r`を押すと、変更を反映するHot reloadを試せます。終了は`q`です。

Androidでは、USBデバッグを有効にした端末を接続し、端末側でこのPCからの接続を許可してから実行します。

```powershell
flutter devices
flutter run -d <flutter devicesに表示されたAndroid端末のID>
```

`<...>`の部分は実際のIDに置き換えます。

## 主なファイル

| ファイル | 役割 |
|---|---|
| `lib/main.dart` | 共通の画面とカウンターの処理。`setState`で数字の変更を画面に反映する |
| `pubspec.yaml` | アプリ名、Dartの要件、依存ライブラリを宣言する |
| `pubspec.lock` | 実際に使う依存ライブラリのバージョンを固定する |
| `windows/` | Windowsでアプリを起動する土台とビルド設定 |
| `android/` | Androidでアプリを起動する土台とビルド設定 |
| `test/widget_test.dart` | ボタンを押すと数字が0から1になることを確認する、標準テンプレートのテスト |

## 検証・ビルド

```powershell
flutter analyze
flutter test
flutter build windows --debug
flutter build apk --debug --target-platform android-arm64
```

上から、コードの静的検査、自動テスト、Windows向け生成、AndroidのARM64向け生成です。

Windowsの出力は`build/windows/x64/runner/Debug/`です。実行ファイルは`flutter_reader.exe`で、同じフォルダーのDLLや`data/`も必要です。EXEだけを別のPCにコピーしないでください。

Androidの出力は`build/app/outputs/flutter-apk/app-debug.apk`です。開発用署名のAPKで、ストア公開用ではありません。

SDKやPC固有のパス、ダウンロードしたライブラリ、ビルド結果はGitに含めません。アプリのソースと`pubspec.lock`はGitで管理します。
