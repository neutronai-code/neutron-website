import React, { useEffect, useRef, useState } from "react";
import { sampleField, renderField } from "../art/field";

export default function Field() {
  const canvas = useRef(null),
    controller = useRef(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const pref = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPlaying(!pref.matches);
    sync();
    pref.addEventListener("change", sync);
    return () => pref.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    const el = canvas.current,
      ctx = el.getContext("2d");
    if (!ctx) return;
    const pts = sampleField();
    let image,
      raf = 0,
      time = 0,
      last = 0,
      mx = 0,
      my = 0,
      px = 0,
      py = 0,
      visible = false,
      active = false;
    const draw = () => {
      if (!image) return;
      renderField(pts, image.data, image.width, image.height, time, px, py);
      ctx.putImageData(image, 0, 0);
      el.parentNode.dataset.ready = "true";
    };
    const resize = () => {
      let box = el.getBoundingClientRect(),
        d = Math.min(devicePixelRatio, 1.75);
      el.width = Math.max(1, Math.round(box.width * d));
      el.height = Math.max(1, Math.round(box.height * d));
      image = ctx.createImageData(el.width, el.height);
      draw();
    };
    const frame = (t) => {
      if (t - last >= 42) {
        time += Math.min((t - last) / 1000, 0.07);
        last = t;
        px += (mx - px) * 0.1;
        py += (my - py) * 0.1;
        draw();
      }
      raf = requestAnimationFrame(frame);
    };
    const schedule = () => {
      cancelAnimationFrame(raf);
      if (active && visible && !document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    controller.current = (state) => {
      active = state;
      schedule();
    };
    const move = (e) => {
      let box = el.getBoundingClientRect();
      mx = ((e.clientX - box.left) / box.width) * 2 - 1;
      my = ((e.clientY - box.top) / box.height) * 2 - 1;
    };
    const reset = () => {
      mx = my = 0;
    };
    const ro = new ResizeObserver(resize),
      io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        schedule();
      });
    ro.observe(el);
    io.observe(el);
    resize();
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", reset);
    document.addEventListener("visibilitychange", schedule);
    return () => {
      controller.current = null;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", reset);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, []);
  useEffect(() => {
    controller.current?.(playing);
  }, [playing]);
  return (
    <figure className="field">
      <div className="plot">
        <span className="plot-code">Sparse field study</span>
        <span className="axis axis-x">x</span>
        <span className="axis axis-y">y</span>
        <img
          className="field-poster"
          src="/figures/particle-field.webp"
          alt=""
        />
        <canvas
          ref={canvas}
          role="img"
          aria-label="An animated toroidal field of charcoal and orange particles. The illustration is procedural and does not represent benchmark data."
        />
      </div>
      <figcaption>
        <span><b className="signal" />A procedural toroidal point field</span>
        <button
          onClick={() => setPlaying(!playing)}
          aria-label={playing ? "Pause particle field" : "Play particle field"}
        >
          <b>{playing ? "Ⅱ" : "▷"}</b> {playing ? "Pause" : "Play"}
        </button>
      </figcaption>
    </figure>
  );
}
