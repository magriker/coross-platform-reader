# 開発環境

Flutter版のSDK導入、環境診断、Windows・Android向けビルドの確認結果は[Flutterの開発環境](flutter-environment-setup.md)を参照してください。

## 確認済みのWindows開発PC

| 項目 | バージョン・内容 |
|---|---|
| OS / CPU | Windows 11 Home / AMD Ryzen 5 5600G / x64 |
| Node.js / npm | 24.22.1 / 11.19.1 |
| Rust / Cargo | 1.101.0 / 1.101.0 |
| Rustホスト | x86_64-pc-windows-msvc（stable） |
| Visual Studio | Community 2022 / 17.14.12 |
| MSVC | 14.44.35207（x64コンパイラー・リンカーあり） |
| Windows SDK | 10.0.19041.0、10.0.26100.0 |
| WebView2 Runtime | 159.0.4402.78 |
| Git | 2.39.2.windows.1 |

Rustは公式の`rustup-init.exe`を用い、stable・defaultプロファイルで導入しました。小さなRustプログラムのコンパイルと実行も確認済みです。

Android Studio、ユーザー用SDK、Command-line Tools 24.0、NDK r30の導入、Android用環境変数、Rustの4つのAndroidターゲットの設定まで完了しました。小さなRust共有ライブラリのクロスコンパイルとNDKでのリンクも確認済みです。詳細は[Android開発環境の準備](android-environment-setup.md)を参照してください。PDFリーダーのAndroidプロジェクト初期化、ARM64デバッグAPKのビルドと署名検証も完了しました。[APKの作成手順と結果](android-apk.md)を参照してください。実機確認はこれからです。

## 試作品の主要依存関係

インストール済みパッケージとRustの取得済みマニフェストから確認しました。完全な依存関係はロックファイルに記録しています。

| 名前 | バージョン | ライセンス |
|---|---|---|
| Vue | 3.5.48 | MIT |
| @tauri-apps/api | 2.13.0 | Apache-2.0 OR MIT |
| @tauri-apps/cli | 2.13.1 | Apache-2.0 OR MIT |
| @tauri-apps/plugin-dialog | 2.9.0 | MIT OR Apache-2.0 |
| tauri-plugin-dialog | 2.9.0 | Apache-2.0 OR MIT |
| @tauri-apps/plugin-fs | 2.8.0 | MIT OR Apache-2.0 |
| tauri-plugin-fs | 2.8.0 | Apache-2.0 OR MIT |
| pdfjs-dist | 6.5.438 | Apache-2.0 |
| tauri | 2.13.1 | Apache-2.0 OR MIT |
| tauri-build | 2.8.1 | Apache-2.0 OR MIT |
| TypeScript | 6.0.3 | Apache-2.0 |
| Vite | 8.4.6 | MIT |
| @vitejs/plugin-vue | 6.1.2 | MIT |
| vue-tsc | 3.4.5 | MIT |
| serde | 1.0.230 | MIT OR Apache-2.0 |
| serde_json | 1.0.157 | MIT OR Apache-2.0 |

配布時には推移的依存関係も含めて必要な著作権表示等を確認します。

PDF.jsの補助データの各ディレクトリに含まれるライセンスファイルも、そのまま`public/pdfjs/`と`dist/pdfjs/`へコピーします。標準フォント等はPDF.js本体とは別のライセンスを持つため、本体のApache-2.0表記だけで一括して扱いません。

## 参考資料

- [Tauriの前提条件](https://v2.tauri.app/start/prerequisites/)
- [Rustの公式インストール案内](https://rust-lang.org/tools/install/)
