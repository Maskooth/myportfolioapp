import {useEffect, useRef} from "react";
import "./AnimatedBackground.scss";

const AnimatedBackground = ({isDark}) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!context) {
      return undefined;
    }

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const pointer = {x: -1000, y: -1000};
    const colors = isDark
      ? ["164, 132, 255", "73, 213, 255", "255, 126, 190"]
      : ["101, 75, 210", "38, 157, 210", "218, 92, 157"];
    let particles = [];
    let animationFrame;
    let width = 0;
    let height = 0;
    let frame = 0;
    let isVisible = !document.hidden;

    const makeParticle = () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.24,
      vy: (Math.random() - 0.5) * 0.24,
      radius: Math.random() * 1.5 + 0.55,
      phase: Math.random() * Math.PI * 2,
      color: Math.floor(Math.random() * colors.length)
    });

    const resize = () => {
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      const count = Math.min(
        width < 600 ? 54 : 112,
        Math.max(42, Math.round((width * height) / 14500))
      );
      particles = Array.from({length: count}, makeParticle);
      window.cancelAnimationFrame(animationFrame);
      if (reducedMotion) {
        draw();
      } else if (isVisible) {
        animationFrame = window.requestAnimationFrame(draw);
      }
    };

    const drawFlowLines = time => {
      const colorAlpha = isDark ? 0.13 : 0.095;
      for (let line = 0; line < 4; line += 1) {
        const baseY = height * (0.18 + line * 0.2);
        const amplitude = Math.min(70, height * 0.08);
        const phase = time * 0.00022 + line * 1.7;
        const color = colors[line % colors.length];
        const gradient = context.createLinearGradient(0, 0, width, height);
        gradient.addColorStop(0, `rgba(${color}, 0)`);
        gradient.addColorStop(0.48, `rgba(${color}, ${colorAlpha})`);
        gradient.addColorStop(1, `rgba(${color}, 0)`);

        context.beginPath();
        context.moveTo(0, baseY + Math.sin(phase) * amplitude);
        context.bezierCurveTo(
          width * 0.28,
          baseY + Math.sin(phase + 1.2) * amplitude * 1.5,
          width * 0.68,
          baseY + Math.cos(phase + 0.8) * amplitude * 1.4,
          width,
          baseY + Math.sin(phase + 2) * amplitude
        );
        context.strokeStyle = gradient;
        context.lineWidth = line % 2 === 0 ? 1.2 : 0.75;
        context.stroke();
      }
    };

    const draw = time => {
      context.clearRect(0, 0, width, height);
      drawFlowLines(time || frame * 16);

      if (!reducedMotion) {
        const pointerGlow = context.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          180
        );
        pointerGlow.addColorStop(0, `rgba(${colors[0]}, 0.12)`);
        pointerGlow.addColorStop(1, `rgba(${colors[0]}, 0)`);
        context.fillStyle = pointerGlow;
        context.fillRect(pointer.x - 180, pointer.y - 180, 360, 360);
      }

      const linkDistance = width < 600 ? 112 : 158;
      particles.forEach((particle, index) => {
        if (!reducedMotion) {
          const dx = particle.x - pointer.x;
          const dy = particle.y - pointer.y;
          const distanceToPointer = Math.hypot(dx, dy);
          if (distanceToPointer > 0 && distanceToPointer < 165) {
            const force = (165 - distanceToPointer) / 15500;
            particle.vx += (dx / distanceToPointer) * force;
            particle.vy += (dy / distanceToPointer) * force;
          }

          particle.vx = Math.max(-0.48, Math.min(0.48, particle.vx * 0.995));
          particle.vy = Math.max(-0.48, Math.min(0.48, particle.vy * 0.995));
          particle.x += particle.vx;
          particle.y += particle.vy;
          if (particle.x < -8) particle.x = width + 8;
          if (particle.x > width + 8) particle.x = -8;
          if (particle.y < -8) particle.y = height + 8;
          if (particle.y > height + 8) particle.y = -8;
        }

        const pulse = reducedMotion
          ? 0
          : (Math.sin(frame / 48 + particle.phase) + 1) * 0.35;
        const rgb = colors[particle.color];
        for (let nextIndex = index + 1; nextIndex < particles.length; nextIndex += 1) {
          const next = particles[nextIndex];
          const distance = Math.hypot(particle.x - next.x, particle.y - next.y);
          if (distance < linkDistance) {
            const opacity = (1 - distance / linkDistance) * (isDark ? 0.22 : 0.16);
            context.beginPath();
            context.moveTo(particle.x, particle.y);
            context.lineTo(next.x, next.y);
            context.strokeStyle = `rgba(${rgb}, ${opacity})`;
            context.lineWidth = 0.75;
            context.stroke();
          }
        }

        context.beginPath();
        context.arc(
          particle.x,
          particle.y,
          particle.radius + pulse,
          0,
          Math.PI * 2
        );
        context.fillStyle = `rgba(${rgb}, ${isDark ? 0.76 : 0.56})`;
        context.shadowBlur = 8;
        context.shadowColor = `rgba(${rgb}, ${isDark ? 0.75 : 0.42})`;
        context.fill();
        context.shadowBlur = 0;
      });

      frame += 1;
      if (!reducedMotion && isVisible) {
        animationFrame = window.requestAnimationFrame(draw);
      }
    };

    const trackPointer = event => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
    };
    const clearPointer = () => {
      pointer.x = -1000;
      pointer.y = -1000;
    };
    const handleVisibilityChange = () => {
      isVisible = !document.hidden;
      window.cancelAnimationFrame(animationFrame);
      if (isVisible && !reducedMotion) {
        animationFrame = window.requestAnimationFrame(draw);
      }
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", trackPointer, {passive: true});
    window.addEventListener("pointerleave", clearPointer);
    window.addEventListener("blur", clearPointer);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", trackPointer);
      window.removeEventListener("pointerleave", clearPointer);
      window.removeEventListener("blur", clearPointer);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [isDark]);

  return (
    <canvas
      ref={canvasRef}
      className={`animated-background${isDark ? " animated-background-dark" : ""}`}
      aria-hidden="true"
    />
  );
};

export default AnimatedBackground;
