"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import styles from "./ZoomPhoto.module.css";

// Mouse movement in pixels before a click counts as a drag.
const DRAG_THRESHOLD = 4;

// Shows the whole photo. Clicking zooms in on that spot, and clicking again zooms out.
// Fills its parent, which needs a size and `position: relative`.
export default function ZoomPhoto({ photo }) {
  const scrollerRef = useRef(null);
  const dragRef = useRef(null);
  // The spot to zoom in on, as fractions of the frame (0 to 1), or null when zoomed out.
  const [zoomPoint, setZoomPoint] = useState(null);
  const isZoomed = zoomPoint !== null;

  // Runs before paint, so the photo never appears zoomed in on the wrong spot.
  useLayoutEffect(() => {
    if (!zoomPoint) return;
    const scroller = scrollerRef.current;
    scroller.scrollLeft = zoomPoint.x * scroller.scrollWidth - scroller.clientWidth / 2;
    scroller.scrollTop = zoomPoint.y * scroller.scrollHeight - scroller.clientHeight / 2;
  }, [zoomPoint]);

  function handleClick(event) {
    const wasDragged = dragRef.current?.hasMoved;
    dragRef.current = null;
    if (isZoomed) {
      if (!wasDragged) setZoomPoint(null);
      return;
    }

    // `detail` is 0 when the click came from the keyboard, which has no position.
    if (event.detail === 0) {
      setZoomPoint({ x: 0.5, y: 0.5 });
      return;
    }
    const frame = scrollerRef.current.getBoundingClientRect();
    setZoomPoint({
      x: (event.clientX - frame.left) / frame.width,
      y: (event.clientY - frame.top) / frame.height,
    });
  }

  // Touch already scrolls the zoomed photo, so only the mouse needs dragging.
  function handlePointerDown(event) {
    dragRef.current = null;
    if (!isZoomed || event.pointerType !== "mouse" || event.button !== 0) return;
    // Without this, letting go outside the modal would count as a backdrop click and close it.
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      x: event.clientX,
      y: event.clientY,
      left: scrollerRef.current.scrollLeft,
      top: scrollerRef.current.scrollTop,
      hasMoved: false,
    };
  }

  function handlePointerMove(event) {
    const drag = dragRef.current;
    if (!drag || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const movedX = event.clientX - drag.x;
    const movedY = event.clientY - drag.y;
    if (Math.hypot(movedX, movedY) > DRAG_THRESHOLD) drag.hasMoved = true;
    if (!drag.hasMoved) return;
    scrollerRef.current.scrollLeft = drag.left - movedX;
    scrollerRef.current.scrollTop = drag.top - movedY;
  }

  return (
    <div ref={scrollerRef} className={`${styles.scroller} ${isZoomed ? styles.zoomed : ""}`}>
      <button
        type="button"
        className={styles.button}
        aria-label={`${isZoomed ? "Zoom out" : "Zoom in"}: ${photo.alt}`}
        onClick={handleClick}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
      >
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          sizes={
            isZoomed ? "(min-width: 880px) 1060px, 250vw" : "(min-width: 880px) 424px, 100vw"
          }
          draggable={false}
          className={styles.image}
        />
      </button>
    </div>
  );
}
