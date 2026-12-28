import React, { useEffect, useState } from "react";

export default function KavachTagLoader({ isComplete = false }) {
  const [progress, setProgress] = useState(4);

  useEffect(() => {
    // Progress is deliberately time-based, not tied to a guessed API duration.
    // It advances slowly and waits at 94% until the session API request finishes.
    const startedAt = Date.now();
    const timer = window.setInterval(() => {
      if (isComplete) {
        setProgress(100);
        window.clearInterval(timer);
        return;
      }

      const elapsed = (Date.now() - startedAt) / 1000;
      // Ease from 4% toward 94% over time; never report completion prematurely.
      const target = 4 + 90 * (1 - Math.exp(-elapsed / 9));
      setProgress(Math.min(94, Math.max(4, Math.floor(target))));
    }, 250);

    return () => window.clearInterval(timer);
  }, [isComplete]);

  return (
    <main className="rt-loader" role="status" aria-live="polite" aria-label="Loading KavachTag">
      <div className="rt-loader-glow rt-loader-glow-one" />
      <div className="rt-loader-glow rt-loader-glow-two" />

      <section className="rt-loader-content">
        <div className="rt-loader-mark">
          <span className="rt-loader-ring rt-loader-ring-outer" />
          <span className="rt-loader-ring rt-loader-ring-inner" />
          <img
            className="rt-loader-logo"
            src="/raksh-tag-shield-transparent.png"
            alt="KavachTag"
          />
          <span className="rt-loader-pulse" />
        </div>

        <div className="rt-loader-brand">
          <span>Kavach</span><span className="rt-loader-brand-blue">Tag</span>
        </div>
        <p className="rt-loader-tagline">Safety, one scan away.</p>

        <div className="rt-loader-progress">
          <div className="rt-loader-progress-track">
            <span style={{ width: `${progress}%` }} />
          </div>
          <div className="rt-loader-progress-meta">
            <span>Preparing your safer space</span>
            <span>{progress}%</span>
          </div>
        </div>

        <div className="rt-loader-foot">
          <span className="rt-loader-status-dot" />
          SECURE CONNECTION · KAVACHTAG
        </div>
      </section>

      <style>{`
        .rt-loader {
          --rt-blue: #079be8;
          --rt-navy: #101a39;
          position: fixed;
          inset: 0;
          z-index: 99999;
          display: grid;
          place-items: center;
          overflow: hidden;
          min-height: 100svh;
          padding: 24px;
          color: var(--rt-navy);
          background:
            radial-gradient(ellipse at 50% 42%, rgba(7,155,232,.09), transparent 34%),
            linear-gradient(145deg, #fbfdff 0%, #f3f8fd 52%, #edf6fc 100%);
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          isolation: isolate;
        }

        .rt-loader::before,
        .rt-loader::after {
          position: absolute;
          content: "";
          width: min(72vw, 720px);
          aspect-ratio: 1;
          border: 1px solid rgba(7,155,232,.075);
          border-radius: 50%;
          pointer-events: none;
          animation: rt-loader-orbit 18s linear infinite;
        }

        .rt-loader::before { transform: scale(.76); }
        .rt-loader::after {
          width: min(94vw, 940px);
          border-style: dashed;
          border-color: rgba(16,26,57,.055);
          animation-duration: 32s;
          animation-direction: reverse;
        }

        .rt-loader-glow {
          position: absolute;
          width: 300px;
          height: 300px;
          border-radius: 50%;
          filter: blur(70px);
          opacity: .45;
          pointer-events: none;
        }

        .rt-loader-glow-one {
          top: -170px;
          left: -100px;
          background: rgba(7,155,232,.22);
        }

        .rt-loader-glow-two {
          right: -150px;
          bottom: -190px;
          background: rgba(74,144,226,.16);
        }

        .rt-loader-content {
          position: relative;
          z-index: 1;
          display: flex;
          width: min(100%, 360px);
          flex-direction: column;
          align-items: center;
          text-align: center;
          animation: rt-loader-enter .8s cubic-bezier(.2,.75,.25,1) both;
        }

        .rt-loader-mark {
          position: relative;
          display: grid;
          width: 150px;
          height: 150px;
          place-items: center;
          margin-bottom: 23px;
        }

        .rt-loader-ring {
          position: absolute;
          border-radius: 50%;
          pointer-events: none;
        }

        .rt-loader-ring-outer {
          inset: 3px;
          border: 1px solid rgba(7,155,232,.22);
          border-top-color: var(--rt-blue);
          border-right-color: rgba(7,155,232,.58);
          animation: rt-loader-spin 3.2s linear infinite;
        }

        .rt-loader-ring-inner {
          inset: 13px;
          border: 1px dashed rgba(7,155,232,.25);
          animation: rt-loader-spin 12s linear infinite reverse;
        }

        .rt-loader-logo {
          position: relative;
          z-index: 2;
          display: block;
          width: 91px;
          height: 91px;
          object-fit: contain;
          filter: drop-shadow(0 9px 16px rgba(16,26,57,.12));
          animation: rt-loader-float 2.8s ease-in-out infinite;
        }

        .rt-loader-pulse {
          position: absolute;
          z-index: 1;
          width: 104px;
          height: 104px;
          border: 1px solid rgba(7,155,232,.28);
          border-radius: 50%;
          animation: rt-loader-pulse 2.2s ease-out infinite;
        }

        .rt-loader-brand {
          font-size: clamp(35px, 8vw, 43px);
          line-height: 1;
          font-weight: 800;
          letter-spacing: -2px;
          color: var(--rt-navy);
        }

        .rt-loader-brand-blue { color: var(--rt-blue); }

        .rt-loader-tagline {
          margin: 11px 0 0;
          color: #71809a;
          font-size: 13px;
          font-weight: 500;
          letter-spacing: .15px;
        }

        .rt-loader-progress {
          width: min(100%, 278px);
          margin-top: 42px;
          text-align: left;
        }

        .rt-loader-progress-track {
          height: 4px;
          overflow: hidden;
          border-radius: 99px;
          background: #dfeaf3;
          box-shadow: inset 0 1px 2px rgba(16,26,57,.05);
        }

        .rt-loader-progress-track span {
          display: block;
          height: 100%;
          border-radius: inherit;
          background: linear-gradient(90deg, #079be8, #55c4f6);
          box-shadow: 0 0 12px rgba(7,155,232,.35);
          transition: width .45s cubic-bezier(.2,.75,.25,1);
        }

        .rt-loader-progress-meta {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          margin-top: 11px;
          color: #71809a;
          font-size: 10px;
          font-weight: 600;
          letter-spacing: .2px;
        }

        .rt-loader-progress-meta span:last-child {
          color: #079be8;
          font-variant-numeric: tabular-nums;
        }

        .rt-loader-foot {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 37px;
          color: #9aa8ba;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 1.35px;
        }

        .rt-loader-status-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #21b889;
          box-shadow: 0 0 0 4px rgba(33,184,137,.1);
          animation: rt-loader-status 1.7s ease-in-out infinite;
        }

        @keyframes rt-loader-spin { to { transform: rotate(360deg); } }
        @keyframes rt-loader-orbit { to { transform: rotate(360deg); } }
        @keyframes rt-loader-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
        @keyframes rt-loader-pulse {
          0% { opacity: .65; transform: scale(.82); }
          100% { opacity: 0; transform: scale(1.45); }
        }
        @keyframes rt-loader-enter {
          from { opacity: 0; transform: translateY(14px) scale(.985); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes rt-loader-status {
          0%, 100% { opacity: 1; }
          50% { opacity: .35; }
        }

        @media (max-width: 480px) {
          .rt-loader-mark { width: 132px; height: 132px; }
          .rt-loader-logo { width: 80px; height: 80px; }
          .rt-loader-pulse { width: 94px; height: 94px; }
          .rt-loader-progress { margin-top: 35px; }
          .rt-loader-foot { margin-top: 31px; }
        }

        @media (prefers-reduced-motion: reduce) {
          .rt-loader::before, .rt-loader::after,
          .rt-loader-ring-outer, .rt-loader-ring-inner,
          .rt-loader-logo, .rt-loader-pulse,
          .rt-loader-content, .rt-loader-status-dot {
            animation: none !important;
          }
          .rt-loader-progress-track span { transition: none; }
        }
      `}</style>
    </main>
  );
}
