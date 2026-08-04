import React, { useEffect, useRef } from 'react';

/**
 * MonarcaEmblem — efecto dinámico de sombra animada para el rango exclusivo.
 * Usa CSS animations + canvas particle effect para las sombras que se mueven.
 */
export default function MonarcaEmblem({ size = 120, showTitle = true }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = size * 2;
    canvas.height = size * 2;

    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const particles = [];

    // Create shadow tendrils
    for (let i = 0; i < 28; i++) {
      const angle = (Math.PI * 2 * i) / 28;
      particles.push({
        angle,
        baseAngle: angle,
        length: 0,
        maxLength: size * 0.7 + Math.random() * size * 0.4,
        speed: 0.008 + Math.random() * 0.012,
        phase: Math.random() * Math.PI * 2,
        wobble: 0.08 + Math.random() * 0.12,
        width: 2 + Math.random() * 4,
        alpha: 0.5 + Math.random() * 0.5,
        growing: true,
        growSpeed: 0.6 + Math.random() * 0.8,
        purple: Math.random() > 0.4
      });
    }

    let t = 0;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Outer glow rings
      const glowRadius = size * 0.62;
      const grad = ctx.createRadialGradient(cx, cy, glowRadius * 0.5, cx, cy, glowRadius * 1.1);
      grad.addColorStop(0, 'rgba(124, 58, 237, 0.0)');
      grad.addColorStop(0.7, 'rgba(124, 58, 237, 0.12)');
      grad.addColorStop(0.9, 'rgba(88, 28, 135, 0.25)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.beginPath();
      ctx.arc(cx, cy, glowRadius * 1.1, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      // Animated shadow tendrils
      particles.forEach((p, idx) => {
        // Grow/shrink cycle
        if (p.growing) {
          p.length += p.growSpeed;
          if (p.length >= p.maxLength) p.growing = false;
        } else {
          p.length -= p.growSpeed * 0.6;
          if (p.length <= p.maxLength * 0.3) p.growing = true;
        }

        // Wobble angle
        const wobbleAngle = p.baseAngle + Math.sin(t * p.speed * 60 + p.phase) * p.wobble;

        const startX = cx + Math.cos(wobbleAngle) * size * 0.52;
        const startY = cy + Math.sin(wobbleAngle) * size * 0.52;
        const endX = cx + Math.cos(wobbleAngle) * (size * 0.52 + p.length);
        const endY = cy + Math.sin(wobbleAngle) * (size * 0.52 + p.length);

        // Tendril curve
        const midX = (startX + endX) / 2 + Math.sin(t * p.speed * 40 + p.phase + 1) * 12;
        const midY = (startY + endY) / 2 + Math.cos(t * p.speed * 40 + p.phase + 1) * 12;

        const tGrad = ctx.createLinearGradient(startX, startY, endX, endY);
        if (p.purple) {
          tGrad.addColorStop(0, `rgba(139, 92, 246, ${p.alpha * 0.9})`);
          tGrad.addColorStop(0.5, `rgba(109, 40, 217, ${p.alpha * 0.6})`);
          tGrad.addColorStop(1, 'rgba(88, 28, 135, 0)');
        } else {
          tGrad.addColorStop(0, `rgba(30, 10, 50, ${p.alpha})`);
          tGrad.addColorStop(0.5, `rgba(20, 5, 35, ${p.alpha * 0.6})`);
          tGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        }

        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.quadraticCurveTo(midX, midY, endX, endY);
        ctx.strokeStyle = tGrad;
        ctx.lineWidth = p.width * (p.length / p.maxLength);
        ctx.lineCap = 'round';
        ctx.stroke();
      });

      // Pulsing purple inner glow
      const pulseIntensity = 0.12 + Math.sin(t * 1.5) * 0.06;
      const innerGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, size * 0.55);
      innerGlow.addColorStop(0, `rgba(167, 139, 250, ${pulseIntensity})`);
      innerGlow.addColorStop(0.6, `rgba(124, 58, 237, ${pulseIntensity * 0.5})`);
      innerGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.55, 0, Math.PI * 2);
      ctx.fillStyle = innerGlow;
      ctx.fill();

      t += 0.016;
      animRef.current = requestAnimationFrame(draw);
    };

    draw();
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, [size]);

  return (
    <div style={{ position: 'relative', width: size, height: size, display: 'inline-block' }}>
      {/* Canvas for the shadow animation behind the emblem */}
      <canvas
        ref={canvasRef}
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: size * 2,
          height: size * 2,
          pointerEvents: 'none',
          zIndex: 0
        }}
      />

      {/* The emblem image on top */}
      <div style={{ position: 'relative', zIndex: 1, width: '100%', height: '100%' }}>
        <img
          src="http://localhost:5000/uploads/emblems/monarca.png"
          alt="Monarca de las Sombras"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            filter: `
              drop-shadow(0 0 12px rgba(124, 58, 237, 0.9))
              drop-shadow(0 0 24px rgba(88, 28, 135, 0.7))
              drop-shadow(0 0 40px rgba(67, 20, 108, 0.5))
            `,
            animation: 'monarcaPulse 3s ease-in-out infinite'
          }}
        />
      </div>

      {/* CSS pulse keyframe */}
      <style>{`
        @keyframes monarcaPulse {
          0%, 100% {
            filter:
              drop-shadow(0 0 10px rgba(124, 58, 237, 0.8))
              drop-shadow(0 0 22px rgba(88, 28, 135, 0.6))
              drop-shadow(0 0 38px rgba(67, 20, 108, 0.4));
          }
          50% {
            filter:
              drop-shadow(0 0 20px rgba(167, 139, 250, 1.0))
              drop-shadow(0 0 40px rgba(124, 58, 237, 0.9))
              drop-shadow(0 0 60px rgba(88, 28, 135, 0.7));
          }
        }
      `}</style>
    </div>
  );
}
