import React, { useState, useEffect, useRef } from 'react';

/**
 * ResizableSplitter - Premiere Pro style draggable divider
 * @param {string} direction - 'vertical' (col-resize) or 'horizontal' (row-resize)
 * @param {function} onResize - callback receiving the delta or new percentage
 * @param {function} onReset - callback when double-clicked to reset to default
 * @param {string} title - tooltip label
 */
export function ResizableSplitter({
  direction = 'vertical',
  onResize,
  onReset,
  title = 'Drag to resize (Double-click to reset)',
  style = {},
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const startPosRef = useRef(0);

  const isVertical = direction === 'vertical';

  const handlePointerDown = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
    startPosRef.current = isVertical ? e.clientX : e.clientY;

    const onPointerMove = (moveEvent) => {
      moveEvent.preventDefault();
      const currentPos = isVertical ? moveEvent.clientX : moveEvent.clientY;
      const delta = currentPos - startPosRef.current;
      startPosRef.current = currentPos;
      if (onResize) {
        onResize(delta, moveEvent);
      }
    };

    const onPointerUp = (upEvent) => {
      upEvent.preventDefault();
      setIsDragging(false);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };

    document.body.style.cursor = isVertical ? 'col-resize' : 'row-resize';
    document.body.style.userSelect = 'none';
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  };

  return (
    <div
      onPointerDown={handlePointerDown}
      onDoubleClick={(e) => {
        e.preventDefault();
        if (onReset) onReset();
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      title={title}
      style={{
        width: isVertical ? 8 : '100%',
        height: isVertical ? '100%' : 8,
        cursor: isVertical ? 'col-resize' : 'row-resize',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        zIndex: 20,
        flexShrink: 0,
        userSelect: 'none',
        touchAction: 'none',
        backgroundColor: isDragging
          ? 'rgba(250, 181, 13, 0.45)'
          : isHovered
          ? 'rgba(250, 181, 13, 0.25)'
          : 'transparent',
        transition: 'background-color 0.15s ease',
        ...style,
      }}
    >
      {/* Visual Indicator Bar */}
      <div
        style={{
          width: isVertical ? (isDragging ? 3 : isHovered ? 2 : 1) : '100%',
          height: isVertical ? '100%' : (isDragging ? 3 : isHovered ? 2 : 1),
          backgroundColor: isDragging
            ? '#fab50d'
            : isHovered
            ? 'rgba(250, 181, 13, 0.8)'
            : 'rgba(250, 181, 13, 0.18)',
          boxShadow: isDragging
            ? '0 0 10px rgba(250, 181, 13, 0.9)'
            : isHovered
            ? '0 0 6px rgba(250, 181, 13, 0.5)'
            : 'none',
          transition: 'all 0.15s ease',
          borderRadius: 2,
        }}
      />

      {/* Grip dots / handle in center */}
      <div
        style={{
          position: 'absolute',
          width: isVertical ? 6 : 28,
          height: isVertical ? 28 : 6,
          backgroundColor: isDragging ? '#fab50d' : isHovered ? '#fab50d' : '#222222',
          border: isDragging || isHovered ? '1px solid #fab50d' : '1px solid #333333',
          borderRadius: 4,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
          boxShadow: isDragging ? '0 0 8px rgba(250, 181, 13, 0.8)' : 'none',
          transition: 'all 0.15s ease',
        }}
      >
        <div
          style={{
            width: isVertical ? 2 : 14,
            height: isVertical ? 14 : 2,
            backgroundColor: isDragging || isHovered ? '#000000' : '#888888',
            borderRadius: 1,
          }}
        />
      </div>
    </div>
  );
}
export default ResizableSplitter;
