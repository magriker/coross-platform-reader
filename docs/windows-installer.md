# Windows用インストーラーの作成と使い方

## 今回作るもの

Reader Lab 0.1.0のWindows x64用セットアップEXEを作ります。NSISというインストーラー作成ツールをTauri経由で使います。

- `tauri-reader.exe`：アプリ本体。
- `Reader Lab_0.1.0_x64-setup.exe`：アプリ本体の配置、ショートカット作成、アンインストール情報の登録などを行うセットアッププログラム。

今回の設定は日本語表示・現在のユーザー用です。Windows用の設定は`prototypes/tauri-reader/src-tauri/tauri.windows.conf.json`にあり、Tauriが共通の`tauri.conf.json`へ自動で重ね合わせます。

## 開発PCで作る手順

プロジェクトのルートでPowerShellを開き、次を実行します。

```powershell
cd prototypes/tauri-reader
npm ci
npm run build:windows
```

既に依存関係をインストール済みで変更していない場合は、`npm run build:windows`だけで作り直せます。

このコマンドの実体は`tauri build --bundles nsis`です。`--debug`を付けないため、配布用のreleaseビルドになります。

1. `npm run build`でVue・TypeScriptを確認し、画面を`dist/`へ出力する。
2. PDF.jsのWorker、文字マップ、標準フォント等もビルドに含める。
3. CargoでRustをrelease設定でコンパイルする。
4. TauriがNSISを使い、セットアップEXEへまとめる。初回は作成用ツールのダウンロードが発生する場合がある。

この開発PCでは、成果物は以下へ出力されます。

```text
prototypes/tauri-reader/src-tauri/target/release/bundle/nsis/
└── Reader Lab_0.1.0_x64-setup.exe
```

`target/`はビルドの生成物なのでGitには含めません。PDFファイルもインストーラーに含めません。

## Surfaceへ持っていく手順

1. Surfaceの「設定 → システム → バージョン情報 → システムの種類」を確認する。今回作ったのはx64版で、ARM64向けのビルドと実機確認はまだ行っていない。
2. 作成した`-setup.exe`を、USBメモリーや自分で使っているファイル転送方法でSurfaceへコピーする。
3. SurfaceでセットアップEXEを開き、日本語の案内に沿ってインストールする。
4. インストール後、スタートメニューから「Reader Lab」を開く。
5. 「PDFを選択」から自分のPDFを開き、ページ移動・倍率変更・ページ番号指定を試す。

SurfaceにNode.js・Rust・開発用ソースコードを用意する必要はありません。画面表示にはWebView2 Runtimeを使います。未導入の場合はセットアップがダウンロードする設定なので、その場合はインターネット接続が必要です。インストール後のPDF閲覧はローカルで処理します。

今回の試作版にはコード署名を付けていません。Windowsの構成や入手方法によって警告やブロックが出る場合があります。その場合は表示された内容を確認してから対応を検討します。

## 今回の生成結果

- ファイル名：`Reader Lab_0.1.0_x64-setup.exe`
- サイズ：4,007,096バイト（約3.82 MiB）
- バージョン情報：0.1.0
- 署名：なし（`Get-AuthenticodeSignature`で`NotSigned`）
- SHA-256：`86676D6CB1B9E8BF080F5984661C1E10FBD638D6AFE7FD4DF955DDAD49DAFF64`

`npm run build:windows`によるreleaseビルドとNSISの梱包に成功しました。初回のRustのreleaseコンパイルは約4分かかりました。必要なNSISとTauri用プラグインはTauriが取得しました。

生成されたNSISスクリプトで`INSTALLMODE "currentUser"`と`MUI_LANGUAGE "Japanese"`を確認しました。アプリ本体のPEヘッダーはx64（0x8664）です。release版のアプリ本体を起動し、同梱した画面が`http://tauri.localhost/`から表示されることも確認しました。

作成時点ではインストール操作は未確認でした。その後、この開発PCでのインストールと動作を以下のとおり確認しました。アンインストールの実行とSurface上の動作は未確認です。Surfaceのシステムの種類も現時点では未確認です。

## この開発PCでのインストールと動作確認

同じセットアップEXEを`/S`オプション付きで自動実行しました。`/S`は通常の画面操作を省略するサイレントインストールです。終了コードは0で、インストール前に既存のReader Lab登録がないことも確認しました。

- バージョン：0.1.0
- アプリの配置先：`C:\Users\magke\AppData\Local\Reader Lab\tauri-reader.exe`
- スタートメニューのショートカット：`%APPDATA%\Microsoft\Windows\Start Menu\Programs\Reader Lab.lnk`
- 現在のユーザーのWindowsアンインストール一覧への登録を確認。
- `uninstall.exe`の配置を確認。実行はしていません。

開発・ビルド用フォルダーのEXEではなく、上記のインストール先のEXEを起動して確認しました。

- 自作の2ページPDFを選択し、文字・図形を表示。
- 拡大して125%を表示し、2ページ目へ移動しても125%が維持されることを確認。
- 「幅に合わせる」で100%へ戻り、番号指定で1ページ目へ移動することを確認。
- 縮小で75%を表示することを確認。
- アプリを終了し、スタートメニュー用のショートカットから起動し直せることを確認。
- 再起動後も、起動しているEXEのパスがインストール先であることを確認。

アプリはインストールしたまま残しています。現在の仕様では、終了すると開いていたPDFと読書位置はリセットされます。

### 梱包前のEXEとの比較について

インストール後のEXEとビルド先のEXEのファイル全体のハッシュは一致しませんでしたが、バイト比較では差は3文字だけでした。Tauriが梱包時に付ける識別子`__TAURI_BUNDLE_TYPE_VAR_NSS`と、ビルド先の`__TAURI_BUNDLE_TYPE_VAR_UNK`の違いです。導入済みの`tauri-utils`の実装で`NSS`がNSISを意味することを確認しました。それ以外のバイトとファイルサイズは一致しています。

## アンインストール

Windowsの「設定 → アプリ → インストールされているアプリ」からReader Labを選んでアンインストールします。現在のアプリには注釈や読書位置の永続保存機能はありません。

## 確認すること

インストーラーの生成成功と、Surfaceへのインストール成功は別の確認です。Surfaceでは、インストール、スタートメニューからの起動、PDF閲覧、アプリ終了後の再起動、アンインストールを確認し、結果を学習メモへ記録します。

## 公式資料

- [Tauri：Windows Installer](https://v2.tauri.app/distribute/windows-installer/)
- [Tauri：設定ファイル](https://v2.tauri.app/reference/config/)
- [Tauri：Windows Code Signing](https://v2.tauri.app/distribute/sign/windows/)
