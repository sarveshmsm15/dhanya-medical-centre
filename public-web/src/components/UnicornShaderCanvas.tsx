import { useEffect, useRef } from 'react';

interface Props {
  variant?: 'hero' | 'bubbles' | 'glass';
}

function drawStudioGlassLens(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  mode: 'dark-teal' | 'ice-dome' | 'bubble',
  t: number
) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  if (mode === 'dark-teal') {
    const g = ctx.createRadialGradient(cx - r * 0.2, cy - r * 0.35, r * 0.08, cx, cy, r);
    g.addColorStop(0, '#002c2c');
    g.addColorStop(0.55, '#014545');
    g.addColorStop(0.88, '#2d7274');
    g.addColorStop(1, '#9cc7c9');
    ctx.fillStyle = g;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  } else if (mode === 'ice-dome') {
    const g = ctx.createRadialGradient(cx, cy + r * 0.28, r * 0.08, cx, cy, r);
    g.addColorStop(0, '#f4fafb');
    g.addColorStop(0.62, '#d5eaed');
    g.addColorStop(0.88, '#95c1c4');
    g.addColorStop(0.96, '#487f81');
    g.addColorStop(1, '#ffffff');
    ctx.fillStyle = g;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    // Crisp chromatic dispersion inner refraction arc (matches minimal glossy reference image)
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx - r * 0.08, cy - r * 0.36, r * 0.72, r * 0.24, -0.35 + Math.sin(t * 0.3) * 0.03, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(0, 66, 65, 0.55)';
    ctx.lineWidth = Math.max(2.5, r * 0.02);
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(cx - r * 0.08, cy - r * 0.36, r * 0.72, r * 0.24, -0.35 + Math.sin(t * 0.3) * 0.03, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(22, 171, 169, 0.35)';
    ctx.lineWidth = Math.max(5, r * 0.038);
    ctx.stroke();
    ctx.restore();
  } else {
    // Minimal studio glass bubble (clean specular rim + transparent center)
    const g = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.25, r * 0.1, cx, cy, r);
    g.addColorStop(0, 'rgba(255, 255, 255, 0.04)');
    g.addColorStop(0.75, 'rgba(0, 50, 50, 0.14)');
    g.addColorStop(0.94, 'rgba(255, 255, 255, 0.42)');
    g.addColorStop(1, 'rgba(255, 255, 255, 0.08)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }

  ctx.restore();

  // Sharp glass rim
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = mode === 'ice-dome' ? 'rgba(255, 255, 255, 0.92)' : 'rgba(255, 255, 255, 0.36)';
  ctx.lineWidth = mode === 'ice-dome' ? 2 : 1.25;
  ctx.stroke();
}

export function UnicornShaderCanvas({ variant = 'hero' }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = canvas.offsetWidth || window.innerWidth);
    let height = (canvas.height = canvas.offsetHeight || window.innerHeight);

    const onResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth || window.innerWidth;
      height = canvas.height = canvas.offsetHeight || window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    let t = 0;
    const bubbles = [
      { x: 0.1, y: 0.24, r: 0.17, speed: 0.5 },
      { x: 0.72, y: 0.16, r: 0.12, speed: 0.6 },
      { x: 0.86, y: 0.76, r: 0.14, speed: 0.45 },
    ];

    const render = () => {
      t += 0.008;
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      if (variant === 'hero') {
        bg.addColorStop(0, '#002626');
        bg.addColorStop(0.42, '#2d686a');
        bg.addColorStop(0.76, '#a2c8ca');
        bg.addColorStop(1, '#e8f3f4');
      } else {
        bg.addColorStop(0, '#003232');
        bg.addColorStop(0.55, '#075251');
        bg.addColorStop(1, '#689ea0');
      }
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      if (variant === 'hero') {
        const minDim = Math.min(width, height);
        drawStudioGlassLens(ctx, width * 0.48, height * 0.16 + Math.sin(t) * 4, minDim * 0.62, 'dark-teal', t);
        drawStudioGlassLens(ctx, width * 0.52, height * 1.06 + Math.cos(t * 0.8) * 4, minDim * 0.58, 'ice-dome', t);
      } else if (variant === 'bubbles') {
        for (let i = 0; i < bubbles.length; i++) {
          const b = bubbles[i];
          const bx = b.x * width + Math.sin(t * b.speed + i) * 8;
          const by = b.y * height + Math.cos(t * b.speed + i) * 8;
          drawStudioGlassLens(ctx, bx, by, b.r * Math.max(width, height), 'bubble', t);
        }
      } else {
        drawStudioGlassLens(ctx, width * 0.15, height * 0.25 + Math.sin(t) * 8, height * 0.36, 'bubble', t);
        drawStudioGlassLens(ctx, width * 0.88, height * 0.78 + Math.cos(t) * 8, height * 0.4, 'bubble', t);
      }

      animId = requestAnimationFrame(render);
    };

    render();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
    };
  }, [variant]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        display: 'block',
        pointerEvents: 'none',
      }}
    />
  );
}
