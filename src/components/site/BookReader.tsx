import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import { useI18n } from "@/lib/i18n/LocaleProvider";

const toolBtn =
  "inline-flex min-h-11 items-center justify-center rounded-lg border border-primary/50 px-3 text-sm text-primary transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40";

const pageArrow =
  "absolute z-10 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-primary/80 bg-black/70 text-primary shadow-[0_0_16px_color-mix(in_oklab,var(--primary)_55%,transparent)] disabled:cursor-not-allowed disabled:opacity-30";

const MIN_ZOOM = 0.7;
const MAX_ZOOM = 4;
const ZOOM_STEP = 0.2;

type Point = { x: number; y: number };
type PagePoint = { x: number; y: number };
type FocusRestore = { point: PagePoint; clientX: number; clientY: number };

function clampZoom(value: number) {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, value));
}

function settleZoom(value: number) {
  const next = clampZoom(value);
  return Math.abs(next - 1) < 0.06 ? 1 : Number(next.toFixed(3));
}

function pointerDistance(a: Point, b: Point) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function pointerMidpoint(a: Point, b: Point): Point {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

function isControlTarget(target: EventTarget | null) {
  return target instanceof HTMLElement && Boolean(target.closest("button, input, a"));
}

export function BookReader({ bookId }: { bookId: string }) {
  const { t, n } = useI18n();
  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const sizerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const swipeRef = useRef<{ x: number; y: number; id: number } | null>(null);
  const pointersRef = useRef(new Map<number, Point>());
  const pinchRef = useRef<{
    distance: number;
    zoom: number;
    point: PagePoint;
  } | null>(null);
  const pendingFocusRef = useRef<FocusRestore | null>(null);
  const liveZoomRef = useRef(1);
  const zoomRef = useRef(1);
  const renderedZoomRef = useRef(1);
  const commitLiveZoomRef = useRef<(clientX: number, clientY: number, point: PagePoint) => void>(
    () => undefined,
  );
  const pageCountRef = useRef(0);
  const busyRef = useRef(true);
  const pdfRef = useRef<PDFDocumentProxy | null>(null);
  const renderTaskRef = useRef<RenderTask | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  const [pageCount, setPageCount] = useState(0);
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [renderTick, setRenderTick] = useState(0);
  const [stageSize, setStageSize] = useState({ w: 0, h: 0 });
  const [pageDraft, setPageDraft] = useState("1");
  const [fullscreen, setFullscreen] = useState(false);
  const [fillBrowser, setFillBrowser] = useState(false);
  const [canFullscreen, setCanFullscreen] = useState(false);
  const expanded = fullscreen || fillBrowser;
  const zoomed = zoom > 1.01;

  zoomRef.current = zoom;
  pageCountRef.current = pageCount;
  busyRef.current = status !== "ready";

  useEffect(() => {
    setPageDraft(String(page));
  }, [page]);

  useEffect(() => {
    setCanFullscreen(document.fullscreenEnabled);
    const onChange = () => setFullscreen(document.fullscreenElement === stageRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    const frame = frameRef.current;
    if (!stage) return;
    const updateSize = () => {
      const w = frame?.clientWidth || stage.clientWidth;
      const h = stage.clientHeight;
      setStageSize((current) => (current.w === w && current.h === h ? current : { w, h }));
    };
    const observer = new ResizeObserver(updateSize);
    observer.observe(stage);
    if (frame) observer.observe(frame);
    updateSize();
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!fillBrowser) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFillBrowser(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [fillBrowser]);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    setStatus("loading");
    setPage(1);
    setPageDraft("1");
    setZoom(1);
    liveZoomRef.current = 1;
    zoomRef.current = 1;
    renderedZoomRef.current = 1;

    void (async () => {
      try {
        const response = await fetch(`/api/library/${bookId}`, {
          headers: { "x-khatir-reader": "1" },
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("book request failed");
        const data = await response.arrayBuffer();
        const pdfjs = await import("pdfjs-dist");
        const worker = await import("pdfjs-dist/build/pdf.worker.min.mjs?url");
        pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
        const loadingTask = pdfjs.getDocument({
          data,
          disableAutoFetch: true,
          disableStream: true,
          isEvalSupported: false,
        });
        const pdf = await loadingTask.promise;
        if (cancelled) {
          await pdf.destroy();
          return;
        }
        await pdfRef.current?.destroy();
        pdfRef.current = pdf;
        setPageCount(pdf.numPages);
        setStatus("ready");
      } catch {
        if (!cancelled) setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [bookId, attempt]);

  useEffect(() => {
    return () => {
      renderTaskRef.current?.cancel();
      void pdfRef.current?.destroy();
      pdfRef.current = null;
    };
  }, []);

  useEffect(() => {
    const pdf = pdfRef.current;
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    const frame = frameRef.current;
    if (status !== "ready" || !pdf || !canvas || !stage || !frame || stageSize.w <= 0) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    let cancelled = false;

    void (async () => {
      try {
        const pdfPage = await pdf.getPage(page);
        if (cancelled) {
          pdfPage.cleanup();
          return;
        }
        const base = pdfPage.getViewport({ scale: 1 });
        const availW = Math.max(expanded ? stage.clientWidth : frame.clientWidth, 1);
        const availH = Math.max(expanded ? stage.clientHeight : frame.clientHeight, 1);
        const fit = expanded
          ? Math.min(availW / base.width, availH / base.height)
          : availW / base.width;
        const viewport = pdfPage.getViewport({ scale: fit * zoom });
        const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(viewport.width * pixelRatio);
        canvas.height = Math.floor(viewport.height * pixelRatio);
        canvas.style.width = `${viewport.width}px`;
        canvas.style.height = `${viewport.height}px`;
        canvas.style.transform = "scale(1)";
        const task = pdfPage.render({
          canvasContext: context,
          viewport,
          transform: [pixelRatio, 0, 0, pixelRatio, 0, 0],
        });
        renderTaskRef.current = task;
        await task.promise;
        pdfPage.cleanup();
        if (!cancelled) {
          renderedZoomRef.current = zoom;
          setRenderTick((current) => current + 1);
        }
      } catch (error) {
        const name = error instanceof Error ? error.name : "";
        if (!cancelled && name !== "RenderingCancelledException") setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
      renderTaskRef.current?.cancel();
      renderTaskRef.current = null;
    };
  }, [expanded, page, stageSize.h, stageSize.w, status, zoom]);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const place = () => {
      const rect = frame.getBoundingClientRect();
      const top = Math.max(rect.top, 0);
      const bottom = Math.min(rect.bottom, window.innerHeight);
      if (bottom <= top) return;
      frame.style.setProperty("--page-arrow-top", `${(top + bottom) / 2 - rect.top}px`);
    };
    place();
    window.addEventListener("scroll", place, { passive: true });
    window.addEventListener("resize", place);
    frame.addEventListener("scroll", place, { passive: true });
    const observer = new ResizeObserver(place);
    observer.observe(frame);
    return () => {
      window.removeEventListener("scroll", place);
      window.removeEventListener("resize", place);
      frame.removeEventListener("scroll", place);
      observer.disconnect();
    };
  }, [status, page, zoom]);

  function pagePointFromClient(clientX: number, clientY: number): PagePoint {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0.5, y: 0.5 };
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return { x: 0.5, y: 0.5 };
    return {
      x: Math.min(1, Math.max(0, (clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (clientY - rect.top) / rect.height)),
    };
  }

  function keepPagePoint(point: PagePoint, clientX: number, clientY: number) {
    const frame = frameRef.current;
    const sizer = sizerRef.current;
    if (!frame || !sizer) return;
    const sizerRect = sizer.getBoundingClientRect();
    const pointX = sizerRect.left + point.x * sizerRect.width;
    const pointY = sizerRect.top + point.y * sizerRect.height;
    const dx = pointX - clientX;
    const dy = pointY - clientY;
    if (frame.scrollWidth > frame.clientWidth + 1) frame.scrollLeft += dx;
    else window.scrollBy(dx, 0);
    if (frame.scrollHeight > frame.clientHeight + 1) frame.scrollTop += dy;
    else window.scrollBy(0, dy);
  }

  function applyLiveZoom(nextZoom: number) {
    const canvas = canvasRef.current;
    const sizer = sizerRef.current;
    const frame = frameRef.current;
    if (!canvas || !sizer) return;
    liveZoomRef.current = nextZoom;
    const committed = Math.max(renderedZoomRef.current, 0.01);
    const scale = nextZoom / committed;
    const width = canvas.offsetWidth || Number.parseFloat(canvas.style.width) || 0;
    const height = canvas.offsetHeight || Number.parseFloat(canvas.style.height) || 0;
    sizer.style.width = `${width * scale}px`;
    sizer.style.height = `${height * scale}px`;
    canvas.style.transform = `scale(${scale})`;
    canvas.style.transformOrigin = "0 0";
    frame?.classList.toggle("is-zoomed", nextZoom > 1.01);
    frame?.classList.toggle("is-pinching", Boolean(pinchRef.current));
  }

  function commitLiveZoom(clientX: number, clientY: number, point: PagePoint) {
    const next = settleZoom(liveZoomRef.current);
    pendingFocusRef.current = { point, clientX, clientY };
    if (Math.abs(next - zoomRef.current) < 0.01) {
      applyLiveZoom(zoomRef.current);
      keepPagePoint(point, clientX, clientY);
      pendingFocusRef.current = null;
      return;
    }
    setZoom(next);
  }

  commitLiveZoomRef.current = commitLiveZoom;

  useLayoutEffect(() => {
    if (status !== "ready") return;
    if (!pinchRef.current) applyLiveZoom(zoom);
    const frame = frameRef.current;
    const pending = pendingFocusRef.current;
    const rendered = Math.abs(renderedZoomRef.current - zoom) < 0.01;
    if (pending) {
      keepPagePoint(pending.point, pending.clientX, pending.clientY);
      if (rendered) pendingFocusRef.current = null;
      return;
    }
    if (frame && zoom <= 1.01) {
      frame.scrollLeft = 0;
    }
  }, [renderTick, status, zoom, page]);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || status !== "ready") return;

    const readPointers = () => [...pointersRef.current.values()];

    const startPinch = () => {
      const points = readPointers();
      if (points.length < 2) return;
      const [first, second] = points;
      if (!first || !second) return;
      const mid = pointerMidpoint(first, second);
      swipeRef.current = null;
      pinchRef.current = {
        distance: Math.max(pointerDistance(first, second), 1),
        zoom: liveZoomRef.current,
        point: pagePointFromClient(mid.x, mid.y),
      };
      frame.classList.add("is-pinching");
    };

    const onPointerDown = (event: PointerEvent) => {
      if (isControlTarget(event.target)) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;
      pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
      try {
        frame.setPointerCapture(event.pointerId);
      } catch {
        // Capture can fail if the pointer is already gone.
      }
      if (pointersRef.current.size >= 2) {
        startPinch();
        event.preventDefault();
        return;
      }
      swipeRef.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!pointersRef.current.has(event.pointerId)) return;
      pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
      const pinch = pinchRef.current;
      if (!pinch || pointersRef.current.size < 2) return;
      const points = readPointers();
      const first = points[0];
      const second = points[1];
      if (!first || !second) return;
      event.preventDefault();
      const mid = pointerMidpoint(first, second);
      const next = clampZoom(pinch.zoom * (pointerDistance(first, second) / pinch.distance));
      applyLiveZoom(next);
      keepPagePoint(pinch.point, mid.x, mid.y);
    };

    const finishPointer = (event: PointerEvent) => {
      const start = swipeRef.current;
      const pinch = pinchRef.current;
      pointersRef.current.delete(event.pointerId);
      try {
        if (frame.hasPointerCapture(event.pointerId)) frame.releasePointerCapture(event.pointerId);
      } catch {
        // Ignore release when the pointer is already gone.
      }

      if (pinch) {
        if (pointersRef.current.size >= 2) {
          startPinch();
          return;
        }
        const point = pinch.point;
        pinchRef.current = null;
        frame.classList.remove("is-pinching");
        swipeRef.current = null;
        commitLiveZoomRef.current(event.clientX, event.clientY, point);
        return;
      }

      swipeRef.current = null;
      if (!start || start.id !== event.pointerId || busyRef.current) return;
      if (liveZoomRef.current > 1.01) return;
      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy)) return;
      setPage((current) =>
        Math.min(pageCountRef.current, Math.max(1, current + (dx > 0 ? 1 : -1))),
      );
    };

    const onTouchMove = (event: TouchEvent) => {
      if (event.touches.length >= 2) event.preventDefault();
    };

    const preventGesture = (event: Event) => {
      event.preventDefault();
    };

    frame.addEventListener("pointerdown", onPointerDown);
    frame.addEventListener("pointermove", onPointerMove);
    frame.addEventListener("pointerup", finishPointer);
    frame.addEventListener("pointercancel", finishPointer);
    frame.addEventListener("touchmove", onTouchMove, { passive: false });
    frame.addEventListener("gesturestart", preventGesture);
    frame.addEventListener("gesturechange", preventGesture);
    return () => {
      frame.removeEventListener("pointerdown", onPointerDown);
      frame.removeEventListener("pointermove", onPointerMove);
      frame.removeEventListener("pointerup", finishPointer);
      frame.removeEventListener("pointercancel", finishPointer);
      frame.removeEventListener("touchmove", onTouchMove);
      frame.removeEventListener("gesturestart", preventGesture);
      frame.removeEventListener("gesturechange", preventGesture);
    };
  }, [status]);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    frame.scrollTop = 0;
    frame.scrollLeft = 0;
  }, [page]);

  const busy = status !== "ready";

  function turnPage(direction: -1 | 1) {
    setPage((current) => Math.min(pageCount, Math.max(1, current + direction)));
  }

  function changeZoom(direction: -1 | 1) {
    const frame = frameRef.current;
    const next = clampZoom(Number((zoom + direction * ZOOM_STEP).toFixed(2)));
    if (frame) {
      const rect = frame.getBoundingClientRect();
      pendingFocusRef.current = {
        point: pagePointFromClient(rect.left + rect.width / 2, rect.top + rect.height / 2),
        clientX: rect.left + rect.width / 2,
        clientY: rect.top + rect.height / 2,
      };
    }
    liveZoomRef.current = next;
    setZoom(next);
  }

  async function enterFullscreen(element: HTMLElement) {
    if (document.fullscreenElement === element) {
      await document.exitFullscreen();
      return;
    }
    if (document.fullscreenElement) await document.exitFullscreen();
    await element.requestFullscreen();
  }

  async function toggleFullscreen() {
    const stage = stageRef.current;
    if (!stage) return;
    await enterFullscreen(stage);
  }

  function goToDraft(event: FormEvent) {
    event.preventDefault();
    const normalized = pageDraft.replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)));
    const next = Number(normalized);
    if (!Number.isInteger(next) || pageCount < 1) return;
    const target = Math.min(pageCount, Math.max(1, next));
    setPage(target);
    setPageDraft(String(target));
  }

  return (
    <section
      id="reader"
      ref={stageRef}
      aria-label={t("reader.label")}
      aria-busy={busy}
      className={`book-stage scroll-mt-24 ${expanded ? "is-expanded flex h-dvh w-full flex-col bg-black p-0" : "card-lux p-3 sm:p-5"} ${fillBrowser ? "fixed inset-0 z-[60]" : ""}`}
    >
      {expanded && (
        <button
          type="button"
          className={`${toolBtn} absolute left-4 top-4 z-20 bg-black`}
          onClick={() => {
            if (fillBrowser) setFillBrowser(false);
            else void toggleFullscreen();
          }}
        >
          {fillBrowser ? t("reader.exitBrowser") : t("reader.exitFullscreen")}
        </button>
      )}
      <div className="book-tools mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {status === "loading" && t("reader.loading")}
          {status === "error" && t("reader.error")}
          {status === "ready" && t("reader.pageOf", { page: n(page), total: n(pageCount) })}
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={toolBtn}
            disabled={busy || page <= 1}
            onClick={() => setPage((current) => current - 1)}
          >
            {t("reader.prev")}
          </button>
          <button
            type="button"
            className={toolBtn}
            disabled={busy || page >= pageCount}
            onClick={() => setPage((current) => current + 1)}
          >
            {t("reader.next")}
          </button>
          <button
            type="button"
            className={toolBtn}
            disabled={busy || zoom <= MIN_ZOOM}
            onClick={() => changeZoom(-1)}
          >
            {t("reader.zoomOut")}
          </button>
          <button
            type="button"
            className={toolBtn}
            disabled={busy || zoom >= MAX_ZOOM}
            onClick={() => changeZoom(1)}
          >
            {t("reader.zoomIn")}
          </button>
          {canFullscreen && (
            <button type="button" className={toolBtn} onClick={() => void toggleFullscreen()}>
              {fullscreen ? t("reader.exitFullscreen") : t("reader.fullscreen")}
            </button>
          )}
          <button
            type="button"
            className={toolBtn}
            onClick={() => setFillBrowser((current) => !current)}
          >
            {fillBrowser ? t("reader.exitBrowser") : t("reader.browserFullscreen")}
          </button>
          <Link to="/books" className={`${toolBtn} no-underline`}>
            {t("reader.back")}
          </Link>
        </div>
      </div>

      <form className="book-tools mb-4 flex flex-wrap items-center gap-2" onSubmit={goToDraft}>
        <label htmlFor="book-page" className="text-sm text-muted-foreground">
          {t("reader.goTo")}
        </label>
        <input
          id="book-page"
          value={pageDraft}
          onChange={(event) => setPageDraft(event.target.value)}
          inputMode="numeric"
          dir="ltr"
          className="h-11 w-20 rounded-lg border border-input bg-background px-3 text-center"
          aria-label={t("reader.pageNumber")}
        />
        <button type="submit" className={toolBtn} disabled={busy}>
          {t("reader.go")}
        </button>
      </form>

      <div
        ref={frameRef}
        className={`book-frame relative overflow-auto ${zoomed ? "is-zoomed" : ""} ${expanded ? "min-h-0 flex-1 bg-black" : "rounded-xl bg-white"}`}
      >
        {status === "loading" && (
          <p className="px-4 py-16 text-center text-sm text-neutral-600">
            {t("reader.loadingPages")}
          </p>
        )}
        {status === "error" && (
          <div className="px-4 py-16 text-center">
            <p className="text-sm text-neutral-700">{t("reader.loadFailed")}</p>
            <button
              type="button"
              className={`${toolBtn} mt-4`}
              onClick={() => setAttempt((current) => current + 1)}
            >
              {t("reader.retry")}
            </button>
          </div>
        )}
        <div className={expanded ? "relative" : "contents"}>
          <div ref={sizerRef} className="book-page-sizer">
            <canvas ref={canvasRef} className={status === "ready" ? "block" : "hidden"} />
          </div>
          {status === "ready" && (
            <>
              <button
                type="button"
                className={`${pageArrow} book-page-arrow right-3`}
                style={{ top: expanded ? "50%" : "var(--page-arrow-top, 50%)" }}
                aria-label={t("reader.prev")}
                disabled={page <= 1}
                onClick={() => turnPage(-1)}
              >
                <ChevronRight className="h-6 w-6" />
              </button>
              <button
                type="button"
                className={`${pageArrow} book-page-arrow left-3`}
                style={{ top: expanded ? "50%" : "var(--page-arrow-top, 50%)" }}
                aria-label={t("reader.next")}
                disabled={page >= pageCount}
                onClick={() => turnPage(1)}
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
