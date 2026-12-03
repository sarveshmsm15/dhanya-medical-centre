import { useEffect, useRef } from 'react';

interface Props {
  variant?: 'hero' | 'bubbles' | 'glass';
}

function drawGlossySphere(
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
    const g = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.35, r * 0.1, cx, cy, r);
    g.addColorStop(0, '#003e3d');
    g.addColorStop(0.65, '#002424');
    g.addColorStop(0.92, '#1f6466');
    g.addColorStop(1, '#7db5b8');
    ctx.fillStyle = g;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  } else if (mode === 'ice-dome') {
    const g = ctx.createRadialGradient(cx, cy + r * 0.25, r * 0.1, cx, cy, r);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.58, '#edf6f8');
    g.addColorStop(0.86, '#cde3e6');
    g.addColorStop(0.95, '#89b7ba');
    g.addColorStop(1, '#ffffff');
    ctx.fillStyle = g;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    // Chromatic dispersion inner wave rim (matches Image 1)
    ctx.beginPath();
    ctx.ellipse(cx, cy - r * 0.32, r * 0.84, r * 0.32, Math.sin(t * 0.5) * 0.04, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(0, 68, 67, 0.35)';
    ctx.lineWidth = Math.max(2, r * 0.018);
    ctx.stroke();
  } else {
    // Floating 3D glass bubble (matches Image 2)
    const g = ctx.createRadialGradient(cx - r * 0.28, cy - r * 0.28, r * 0.05, cx, cy, r);
    g.addColorStop(0, 'rgba(255, 255, 255, 0.26)');
    g.addColorStop(0.45, 'rgba(198, 236, 235, 0.08)');
    g.addColorStop(0.82, 'rgba(0, 44, 44, 0.28)');
    g.addColorStop(0.96, 'rgba(255, 255, 255, 0.65)');
    g.addColorStop(1, 'rgba(255, 255, 255, 0.1)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }

  // Top-left crisp specular gloss highlight
  const spec = ctx.createRadialGradient(cx - r * 0.38, cy - r * 0.42, 0, cx - r * 0.38, cy - r * 0.42, r * 0.52);
  spec.addColorStop(0, 'rgba(255, 255, 255, 0.38)');
  spec.addColorStop(0.5, 'rgba(255, 255, 255, 0.08)');
  spec.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = spec;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  ctx.restore();

  // Outer Fresnel rim stroke
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = mode === 'ice-dome' ? 'rgba(255, 255, 255, 0.92)' : 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = mode === 'ice-dome' ? 2.5 : 1.4;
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
      { x: 0.11, y: 0.28, r: 0.19, speed: 0.7 },
      { x: 0.43, y: 0.44, r: 0.095, speed: 1.0 },
      { x: 0.63, y: 0.5, r: 0.115, speed: 0.85 },
      { x: 0.51, y: 0.78, r: 0.085, speed: 1.1 },
      { x: 0.72, y: 0.29, r: 0.032, speed: 1.4 },
      { x: 0.36, y: 0.21, r: 0.025, speed: 1.3 },
      { x: 0.68, y: 0.08, r: 0.11, speed: 0.6 },
    ];

    const render = () => {
      t += 0.01;
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      if (variant === 'hero') {
        bg.addColorStop(0, '#002c2c');
        bg.addColorStop(0.45, '#2b6769');
        bg.addColorStop(0.78, '#95bec1');
        bg.addColorStop(1, '#dcebef');
      } else {
        bg.addColorStop(0, '#003434');
        bg.addColorStop(0.55, '#0b5c5b');
        bg.addColorStop(1, '#79aeb0');
      }
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      if (variant === 'hero') {
        const minDim = Math.min(width, height);
        const topR = minDim * 0.62;
        const bottomR = minDim * 0.56;
        drawGlossySphere(ctx, width * 0.5, height * 0.16 + Math.sin(t) * 6, topR, 'dark-teal', t);
        drawGlossySphere(ctx, width * 0.5, height * 1.12 + Math.cos(t * 0.9) * 6, bottomR, 'ice-dome', t);
      } else if (variant === 'bubbles') {
        for (let i = 0; i < bubbles.length; i++) {
          const b = bubbles[i];
          const bx = b.x * width + Math.sin(t * b.speed + i) * 10;
          const by = b.y * height + Math.cos(t * b.speed + i) * 12;
          drawGlossySphere(ctx, bx, by, b.r * Math.max(width, height * 1.1), 'bubble', t);
        }
      } else {
        drawGlossySphere(ctx, width * 0.18, height * 0.3 + Math.sin(t) * 12, height * 0.35, 'bubble', t);
        drawGlossySphere(ctx, width * 0.84, height * 0.72 + Math.cos(t) * 12, height * 0.42, 'bubble', t);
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
