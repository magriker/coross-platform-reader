<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from "vue";
import {
  getDocument,
  GlobalWorkerOptions,
  PasswordException,
  RenderingCancelledException,
  type PDFDocumentLoadingTask,
  type PDFDocumentProxy,
  type RenderTask,
} from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

const props = defineProps<{ data: Uint8Array | null; fileName: string }>();
// ViteがWorkerもアプリのビルド成果物へ含めます。CDNは使いません。
GlobalWorkerOptions.workerSrc = workerUrl;
const assetBase = new URL(`${import.meta.env.BASE_URL}pdfjs/`, window.location.href).href;
const canvas = ref<HTMLCanvasElement | null>(null);
const pageArea = ref<HTMLDivElement | null>(null);
const pageNumber = ref(0);
const pageCount = ref(0);
const pageInput = ref("");
const pageInputError = ref("");
// 用紙の実寸ではなく、表示枠の幅に合わせたサイズを100%とします。
const zoomPercent = ref(100);
const minZoom = 50;
const maxZoom = 300;
const zoomStep = 25;
const loading = ref(false);
const rendering = ref(false);
const viewerError = ref("");

// PDF.jsのオブジェクトはVueのリアクティブなProxyにせず管理します。
let loadingTask: PDFDocumentLoadingTask | null = null;
let pdf: PDFDocumentProxy | null = null;
let renderTask: RenderTask | null = null;
let generation = 0;

async function renderPage(number: number, expectedGeneration = generation, targetZoom = zoomPercent.value) {
  if (!pdf || !canvas.value || !pageArea.value) return;
  rendering.value = true;
  viewerError.value = "";
  try {
    const page = await pdf.getPage(number);
    if (expectedGeneration !== generation) return;
    const baseViewport = page.getViewport({ scale: 1 });
    const availableWidth = Math.max(200, pageArea.value.clientWidth - 32);
    const fitScale = availableWidth / baseViewport.width;
    const viewport = page.getViewport({ scale: fitScale * targetZoom / 100 });
    // 高DPIに対応しつつ、極端に大きなCanvasの作成を抑えます。
    const outputScale = Math.min(window.devicePixelRatio || 1, 2,
      Math.sqrt(8_000_000 / (viewport.width * viewport.height)));
    const stagingCanvas = document.createElement("canvas");
    stagingCanvas.width = Math.max(1, Math.floor(viewport.width * outputScale));
    stagingCanvas.height = Math.max(1, Math.floor(viewport.height * outputScale));
    // 描き終わってから表示用Canvasへ移し、ページ切替中のちらつきを抑えます。
    renderTask = page.render({
      canvas: stagingCanvas,
      viewport,
      transform: [outputScale, 0, 0, outputScale, 0, 0],
    });
    await renderTask.promise;
    if (expectedGeneration !== generation || !canvas.value) return;
    const context = canvas.value.getContext("2d");
    if (!context) throw new Error("ページの描画領域を準備できませんでした。");
    canvas.value.width = stagingCanvas.width;
    canvas.value.height = stagingCanvas.height;
    // CSSの表示サイズとCanvasの画素数を分け、高DPIと拡大表示を両立します。
    canvas.value.style.width = `${viewport.width}px`;
    canvas.value.style.height = `${viewport.height}px`;
    context.drawImage(stagingCanvas, 0, 0);
    pageNumber.value = number;
    pageInput.value = String(number);
    pageInputError.value = "";
    zoomPercent.value = targetZoom;
    page.cleanup();
    return true;
  } catch (cause) {
    if (expectedGeneration === generation && !(cause instanceof RenderingCancelledException)) {
      viewerError.value = `ページを表示できませんでした：${String(cause)}`;
    }
  } finally {
    if (expectedGeneration === generation) {
      renderTask = null;
      rendering.value = false;
    }
  }
}

async function changePage(delta: number) {
  const next = pageNumber.value + delta;
  if (loading.value || rendering.value || next < 1 || next > pageCount.value) return;
  await renderPage(next);
}

async function jumpToPage() {
  if (loading.value || rendering.value || !pdf) return;
  const value = pageInput.value.trim();
  const target = Number(value);
  // parseIntだと「1.5」も1として扱うため、整数の表記と範囲を確認します。
  if (!/^\d+$/.test(value) || !Number.isSafeInteger(target) || target < 1 || target > pageCount.value) {
    pageInputError.value = `1〜${pageCount.value}の整数を入力してください。`;
    return;
  }
  pageInputError.value = "";
  const currentGeneration = generation;
  // renderPageは指定を省略すると、現在の表示倍率を使います。
  const rendered = await renderPage(target, currentGeneration);
  if (rendered && currentGeneration === generation && pageArea.value) {
    pageArea.value.scrollTop = 0;
    pageArea.value.scrollLeft = 0;
  }
}

async function setZoom(target: number) {
  if (loading.value || rendering.value || pageNumber.value < 1) return;
  const nextZoom = Math.min(maxZoom, Math.max(minZoom, target));
  // 100%へのリセットも描き直すため、ウィンドウ幅の変更後にも使えます。
  const rendered = await renderPage(pageNumber.value, generation, nextZoom);
  if (rendered && nextZoom === 100 && pageArea.value) {
    pageArea.value.scrollLeft = 0;
  }
}

watch(() => props.data, async (data) => {
  const currentGeneration = ++generation;
  renderTask?.cancel();
  renderTask = null;
  const previous = loadingTask;
  loadingTask = null;
  pdf = null;
  pageNumber.value = 0;
  pageCount.value = 0;
  pageInput.value = "";
  pageInputError.value = "";
  zoomPercent.value = 100;
  viewerError.value = "";
  rendering.value = false;
  loading.value = !!data;
  // 前の文書のWorkerや描画用メモリを解放します。
  if (previous) await previous.destroy().catch(() => {});
  if (currentGeneration !== generation || !data) return;
  try {
    // dataをWorkerへ渡して解析。補助フォント・文字マップもアプリ内から取得します。
    loadingTask = getDocument({
      data,
      cMapUrl: `${assetBase}cmaps/`,
      cMapPacked: true,
      standardFontDataUrl: `${assetBase}standard_fonts/`,
      wasmUrl: `${assetBase}wasm/`,
      iccUrl: `${assetBase}iccs/`,
    });
    const document = await loadingTask.promise;
    if (currentGeneration !== generation) return;
    pdf = document;
    pageCount.value = document.numPages;
    await renderPage(1, currentGeneration);
  } catch (cause) {
    if (currentGeneration !== generation) return;
    viewerError.value = cause instanceof PasswordException
      ? "このPDFにはパスワードが必要です。パスワード入力にはまだ対応していません。"
      : `PDFを開けませんでした。破損しているか、対応していない形式の可能性があります：${String(cause)}`;
    const failedTask = loadingTask;
    loadingTask = null;
    pdf = null;
    if (failedTask) await failedTask.destroy().catch(() => {});
  } finally {
    if (currentGeneration === generation) loading.value = false;
  }
}, { flush: "post" });

onBeforeUnmount(() => {
  generation++;
  renderTask?.cancel();
  void loadingTask?.destroy().catch(() => {});
});
</script>

<template>
  <div v-if="data" class="pdf-viewer" :aria-busy="loading || rendering">
    <nav v-if="pageCount" class="page-controls" aria-label="PDFのページ移動">
      <button type="button" class="secondary" :disabled="loading || rendering || pageNumber <= 1" @click="changePage(-1)">前のページ</button>
      <span role="status">{{ pageNumber || "—" }} / {{ pageCount }} ページ</span>
      <button type="button" class="secondary" :disabled="loading || rendering || pageNumber >= pageCount" @click="changePage(1)">次のページ</button>
    </nav>
    <form v-if="pageCount" class="page-jump" aria-label="ページ番号を指定して移動" novalidate @submit.prevent="jumpToPage">
      <label for="page-number-input">ページ番号</label>
      <div class="page-jump-actions">
        <input id="page-number-input" v-model="pageInput" type="text" inputmode="numeric" autocomplete="off" :disabled="loading || rendering" :aria-invalid="!!pageInputError" :aria-describedby="pageInputError ? 'page-jump-help page-jump-error' : 'page-jump-help'" @input="pageInputError = ''" />
        <button type="submit" class="secondary" :disabled="loading || rendering">移動</button>
      </div>
      <p id="page-jump-help" class="hint">1〜{{ pageCount }}を入力してEnterキーでも移動できます。PDFの先頭を1と数えます。</p>
      <p v-if="pageInputError" id="page-jump-error" class="error" role="alert">{{ pageInputError }}</p>
    </form>
    <div v-if="pageCount" class="zoom-controls" role="group" aria-label="PDFの表示倍率">
      <button type="button" class="secondary" aria-label="PDFを縮小" :disabled="loading || rendering || pageNumber < 1 || zoomPercent <= minZoom" @click="setZoom(zoomPercent - zoomStep)">− 縮小</button>
      <output aria-label="表示倍率" aria-live="polite">{{ zoomPercent }}%</output>
      <button type="button" class="secondary" aria-label="PDFを拡大" :disabled="loading || rendering || pageNumber < 1 || zoomPercent >= maxZoom" @click="setZoom(zoomPercent + zoomStep)">＋ 拡大</button>
      <button type="button" class="secondary" :disabled="loading || rendering || pageNumber < 1" @click="setZoom(100)">幅に合わせる（リセット）</button>
    </div>
    <p v-if="pageCount" class="hint zoom-hint">幅に合わせた表示が100%です。50〜300%で変更できます。</p>
    <p v-if="loading || rendering" role="status">{{ loading ? "PDFを解析しています…" : "ページを描画しています…" }}</p>
    <p v-if="viewerError" class="error" role="alert">{{ viewerError }}</p>
    <div ref="pageArea" class="pdf-page-area">
      <canvas ref="canvas" v-show="pageNumber > 0" role="img" :aria-label="`${fileName}の${pageNumber}ページ目`">
        PDFページの画像。テキスト選択と読み上げ用のテキスト表示は今後対応します。
      </canvas>
    </div>
    <p v-if="pageNumber > 0" class="hint">現在はページの画像表示です。テキスト選択・検索・注釈は今後追加します。</p>
  </div>
</template>

<style scoped>
.pdf-viewer { margin-top: 20px; }
.page-controls { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 16px; }
.page-controls span, .zoom-controls output { font-variant-numeric: tabular-nums; }
.page-jump { margin-bottom: 20px; }
.page-jump-actions { display: flex; align-items: center; gap: 12px; }
.page-jump-actions input { flex: 0 1 100px; width: 100px; font-variant-numeric: tabular-nums; }
.page-jump-actions input[aria-invalid="true"] { border-color: #a02b25; }
.zoom-controls { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.zoom-controls output { min-width: 4ch; text-align: center; }
.zoom-hint { margin: 12px 0 16px; }
.pdf-page-area { padding: 16px; background: #e5e9e3; border-radius: 8px; min-height: 48px; max-height: 70vh; overflow: auto; scrollbar-gutter: stable; }
canvas { display: block; margin-inline: auto; background: white; box-shadow: 0 2px 8px #0002; }
</style>
