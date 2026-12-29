<script setup lang="ts">
import { ref } from "vue";
import { invoke, isTauri } from "@tauri-apps/api/core";

// refの値を変えると、Vueが画面も更新します。
const count = ref(0);
const name = ref("");
const message = ref("");
const error = ref("");
const busy = ref(false);
const inDesktopApp = isTauri();

async function greet() {
  message.value = "";
  error.value = "";
  busy.value = true;
  try {
    // Rustのgreetコマンドへ引数を送り、返ってきた文字列を受け取ります。
    message.value = await invoke<string>("greet", { name: name.value });
  } catch (cause) {
    error.value = `Rustの呼び出しに失敗しました：${String(cause)}`;
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <main>
    <header>
      <p class="eyebrow">READER LAB / FIRST APP</p>
      <h1>はじめてのTauriアプリ</h1>
      <p class="intro">Vueで画面を作り、Rustとつないでみよう。</p>
      <span class="badge">{{ inDesktopApp ? "Windowsアプリで実行中" : "ブラウザでプレビュー中" }}</span>
    </header>
    <section aria-labelledby="counter-title">
      <p class="step">01 / Vueの状態と画面</p>
      <h2 id="counter-title">ボタンを押すと、数字が変わる</h2>
      <p>このカウンターはVueだけで動きます。</p>
      <output class="count" aria-live="polite" aria-label="カウント">{{ count }}</output>
      <div class="actions">
        <button type="button" @click="count++">カウントを増やす</button>
        <button type="button" class="secondary" @click="count = 0">リセット</button>
      </div>
      <p class="hint">値はメモリ上にあります。アプリを開き直すと0に戻ります。</p>
    </section>
    <section aria-labelledby="rust-title">
      <p class="step">02 / VueからRustへ</p>
      <h2 id="rust-title">Rustから挨拶を受け取る</h2>
      <p>名前を送り、Rustで作ったメッセージを画面に表示します。</p>
      <form @submit.prevent="greet">
        <label for="name">あなたの名前</label>
        <div class="actions">
          <input id="name" v-model="name" maxlength="80" placeholder="例：たろう" />
          <button type="submit" :disabled="busy || !inDesktopApp">{{ busy ? "呼び出し中…" : "Rustに挨拶する" }}</button>
        </div>
      </form>
      <p v-if="!inDesktopApp" class="hint">Rustとの通信はTauriのアプリウィンドウで試せます。</p>
      <p v-if="message" class="result" role="status">{{ message }}</p>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
    </section>
    <footer>Vue + TypeScript + Tauri 2 · PDFリーダーへの最初の一歩</footer>
  </main>
</template>

<style>
:root { font-family: "Segoe UI", "Yu Gothic UI", sans-serif; color: #23372f; background: #f2f4ef; font-synthesis: none; line-height: 1.7; }
* { box-sizing: border-box; }
body { margin: 0; }
main { max-width: 800px; margin: 0 auto; padding: 40px 24px; }
header { margin-bottom: 28px; }
.eyebrow, .step { font-size: 12px; letter-spacing: .1em; color: #47745c; font-weight: 700; }
h1 { font-size: clamp(25px, 5vw, 34px); margin: 8px 0; line-height: 1.4; }
h2 { font-size: 20px; margin: 0 0 8px; }
p { margin: 8px 0 16px; }
.intro { color: #56675e; }
.badge { display: inline-block; padding: 4px 12px; border: 1px solid #c4d7c9; border-radius: 20px; font-size: 12px; }
section { padding: 24px; margin-bottom: 20px; background: #fff; border: 1px solid #dae2d9; border-radius: 16px; }
.count { display: block; font-size: 52px; font-weight: 700; line-height: 1.4; margin-bottom: 16px; }
.actions { display: flex; gap: 12px; flex-wrap: wrap; }
button, input { font: inherit; border-radius: 8px; min-height: 44px; padding: 10px 16px; }
button { background: #285a43; color: white; border: 1px solid #285a43; cursor: pointer; }
button:hover { background: #1c4532; }
button:disabled { opacity: .55; cursor: default; }
button.secondary { color: #285a43; background: #f1f5ef; border-color: #c4d7c9; }
button:focus-visible, input:focus-visible { outline: 3px solid #b18a26; outline-offset: 3px; }
input { min-width: 0; flex: 1; border: 1px solid #b8c8bc; background: #fff; color: #23372f; }
label { display: block; margin-bottom: 8px; font-weight: 600; }
.hint, footer { font-size: 13px; color: #607066; }
.hint { margin-top: 16px; margin-bottom: 0; }
.result { padding: 12px; background: #eaf4eb; border-radius: 8px; overflow-wrap: anywhere; }
.error { color: #a02b25; overflow-wrap: anywhere; }
footer { text-align: center; }
@media (max-width: 480px) { main { padding: 24px 16px; } section { padding: 20px; } .actions { flex-direction: column; } }
</style>
