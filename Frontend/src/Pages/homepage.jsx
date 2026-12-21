import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import RakshTagLoader from "./Loading.jsx";
import { useSelector } from "react-redux";
import {
  ArrowRight,
  ShieldCheck,
  Users,
  Zap,
  QrCode,
  Backpack,
  KeyRound,
  Watch,
  CheckCircle2,
  Play,
  ScanLine,
} from "lucide-react";

const benefits = [
  {
    icon: ShieldCheck,
    title: "Lost Item Recovery",
    description: "Help good people return what matters.",
  },
  {
    icon: Users,
    title: "Child Safety Tracker",
    description: "A trusted way to reconnect families.",
  },
  {
    icon: Zap,
    title: "Instant Notifications",
    description: "Get notified when someone scans.",
  },
];

const protectedItems = [
  {
    title: "Bags & Luggage",
    description: "Keep bags connected to you",
    icon: Backpack,
    tone: "blue",
  },
  {
    title: "Keys & Wallets",
    description: "Make lost items easier to return",
    icon: KeyRound,
    tone: "violet",
  },
  {
    title: "Kids Wristband",
    description: "A simple way to get help",
    icon: Watch,
    tone: "cyan",
  },
];

function Brand() {
  return (
    <a
      className="brand"
      href="#home"
      aria-label="RakshTag home"
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "flex-start",
        gap: "12px",
        textDecoration: "none",
        flexShrink: 0,
        minWidth: "max-content",
      }}
    >
      <img
        src="/raksh-tag-shield-transparent.png"
        alt="RakshTag shield logo"
        style={{
          display: "block",
          width: "58px",
          height: "58px",
          objectFit: "contain",
          flex: "0 0 58px",
        }}
      />
      <span
        style={{
          display: "inline-block",
          color: "#101a39",
          fontSize: "clamp(25px, 2.2vw, 32px)",
          lineHeight: 1,
          fontWeight: 750,
          letterSpacing: "-1.2px",
          whiteSpace: "nowrap",
        }}
      >
        Raksh<span style={{ color: "#079be8" }}>Tag</span>
      </span>
    </a>
  );
}

export default function HomePage() {
  const { isAuthenticated, user } = useSelector((state) => state.user);
  const [loader, setLoader] = useState(true);
  const navigate = useNavigate();
  const [showDemo, setShowDemo] = useState(false);

  useEffect(() => {
    if (!showDemo) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setShowDemo(false);
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [showDemo]);

  if (loader && !localStorage.getItem("loaderShown")) {
    setTimeout(() => {
      localStorage.setItem("loaderShown", "true");
      localStorage.getItem("google_token")
        ? navigate("/dashboard")
        : navigate("/");
      setLoader(false);
    }, 3000);
    return <RakshTagLoader />;
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#f7faff] text-[#101a39]">
      <div className="site-shell">
        <header className="site-header">
          <Brand />

          <nav className="nav-links" aria-label="Main navigation">
            <a
              className="active"
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                navigate("/");
              }}
            >
              Home
            </a>
            <a
              href="#features"
              onClick={(e) => {
                e.preventDefault();
                navigate("/features");
              }}
            >
              Features
            </a>
            <a
              href="#how-it-works"
              onClick={(e) => {
                e.preventDefault();
                navigate("/how-it-works");
              }}
            >
              How It Works
            </a>
            <a
              href="#pricing"
              onClick={(e) => {
                e.preventDefault();
                navigate("/pricing");
              }}
            >
              Pricing
            </a>
          </nav>

          <div className="header-actions">
            {isAuthenticated && user ? (
              <button
                type="button"
                className="navbar-avatar-btn"
                onClick={() => navigate("/dashboard")}
                title={user.name || "My Account"}
                aria-label="Open dashboard"
              >
                <img
                  src={user.avatar || user.picture || "/default-avatar.png"}
                  alt={user.name ? `${user.name}'s avatar` : "User avatar"}
                  className="navbar-avatar"
                  referrerPolicy="no-referrer"
                  onError={(event) => {
                    if (event.currentTarget.dataset.fallbackApplied) return;
                    event.currentTarget.dataset.fallbackApplied = "true";
                    event.currentTarget.src = "/default-avatar.png";
                  }}
                />
              </button>
            ) : (
              <a
                className="btn btn-primary"
                href="#get-started"
                onClick={(e) => {
                  e.preventDefault();
                  navigate("/get-started");
                }}
              >
                Get Started <ArrowRight size={17} />
              </a>
            )}
          </div>
        </header>

        <section className="hero-grid" id="home">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="eyebrow-dot" />
              SAFETY, ONE SCAN AWAY
            </div>

            <h1>
              One QR. Three Ways
              <br className="desktop-break" /> to <span>Get Help.</span>
            </h1>

            <p className="hero-description">
              Keep your loved ones and belongings safe, even in crowded places.
            </p>

            <div className="hero-actions">
              <a
                className="btn btn-primary btn-large"
                href="#get-started"
                onClick={(e) => {
                  e.preventDefault();
                  navigate(isAuthenticated ? "/dashboard" : "/get-started");
                }}
              >
                Generate Your QR <ArrowRight size={19} />
              </a>
              <button
                className="btn btn-demo btn-large"
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  setShowDemo(true);
                }}
                aria-haspopup="dialog"
                aria-label="Play RakshTag app demo"
              >
                <span className="play-icon">
                  <Play size={12} fill="currentColor" />
                </span>
                Watch Demo
              </button>
            </div>

            <div className="benefit-row" id="features">
              {benefits.map((benefit) => {
                const Icon = benefit.icon;

                return (
                  <div className="benefit" key={benefit.title}>
                    <span className="benefit-icon">
                      <Icon size={21} strokeWidth={2.6} />
                    </span>
                    <span>
                      <strong>{benefit.title}</strong>
                      <small>{benefit.description}</small>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div
            className="hero-art"
            aria-label="A child wearing a QR safety wristband"
          >
            <div className="art-orbit orbit-one" />
            <div className="art-orbit orbit-two" />

            <div className="floating-label label-top">
              <span className="mini-icon">
                <Backpack size={24} />
              </span>
              <b>
                Bags &amp;
                <br />
                Luggage
              </b>
            </div>

            <div className="floating-label label-mid">
              <span className="mini-icon violet">
                <KeyRound size={23} />
              </span>
              <b>
                Keys &amp;
                <br />
                Wallets
              </b>
            </div>

            <div className="floating-label label-bottom">
              <span className="mini-icon cyan">
                <Watch size={25} />
              </span>
              <b>
                Kids
                <br />
                Wristband
              </b>
            </div>

            <img
              className="child-photo"
              src="/hero-child.png"
              alt="Smiling child wearing a blue backpack and QR safety wristband"
              fetchPriority="high"
            />

            <div className="scan-bubble">
              <ScanLine size={17} />
              Scan. Connect. Help.
            </div>

            <div className="spark spark-a" aria-hidden="true">
              ✦
            </div>
            <div className="spark spark-b" aria-hidden="true">
              ✧
            </div>
            <div className="spark spark-c" aria-hidden="true">
              ✦
            </div>
          </div>
        </section>

        <section className="trust-strip" id="how-it-works">
          <div className="trust-intro">
            <span className="trust-check">
              <CheckCircle2 size={23} />
            </span>
            <div>
              <strong>One scan can make a difference.</strong>
              <p>Simple, secure connections when they matter most.</p>
            </div>
          </div>

          <div className="trust-stat">
            <strong>3</strong>
            <span>Ways to get help</span>
          </div>
          <div className="trust-stat">
            <strong>24/7</strong>
            <span>QR access</span>
          </div>
          <div className="trust-stat">
            <strong>100%</strong>
            <span>Peace-of-mind focus</span>
          </div>
        </section>

        <section className="items-section" id="get-started">
          <div className="section-heading">
            <div>
              <span className="eyebrow">PROTECT WHAT MATTERS</span>
              <h2>One QR for the things you care about.</h2>
            </div>
            <a href="#pricing" className="text-link">
              Explore features <ArrowRight size={16} />
            </a>
          </div>

          <div className="item-grid">
            {protectedItems.map((item) => {
              const Icon = item.icon;

              return (
                <article className={`item-card ${item.tone}`} key={item.title}>
                  <div className="item-icon">
                    <Icon size={30} />
                  </div>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </div>
                  <ArrowRight className="item-arrow" size={19} />
                </article>
              );
            })}
          </div>
        </section>
      </div>

      {showDemo && (
        <div
          className="raksh-demo-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setShowDemo(false);
          }}
        >
          <section
            className="raksh-demo-modal"
            role="dialog"
            aria-modal="true"
            aria-label="RakshTag app video demonstration"
          >
            <div className="raksh-demo-heading">
              <div>
                <span className="raksh-demo-kicker">RAKSHTAG IN ACTION</span>
                <h2>See how one scan can help.</h2>
              </div>
              <button
                className="raksh-demo-close"
                type="button"
                onClick={() => setShowDemo(false)}
                aria-label="Close video"
              >
                &times;
              </button>
            </div>

            <div className="raksh-demo-video-wrap">
              <video
                className="raksh-demo-video"
                src="/raksh-tag-demo.mp4"
                controls
                autoPlay
                playsInline
                preload="metadata"
              >
                Your browser does not support HTML video.
              </video>
            </div>
            <p className="raksh-demo-caption">
              RakshTag — helping families and belongings reconnect, one scan at
              a time.
            </p>
          </section>
        </div>
      )}

      <style>{`
        .raksh-demo-backdrop {
          position: fixed;
          inset: 0;
          z-index: 9999;
          display: grid;
          place-items: center;
          padding: 24px;
          background: rgba(8, 17, 39, .58);
          -webkit-backdrop-filter: blur(13px);
          backdrop-filter: blur(13px);
          animation: rakshDemoFade .22s ease both;
        }

        .raksh-demo-modal {
          width: min(900px, 100%);
          max-height: min(90vh, 760px);
          overflow: auto;
          padding: clamp(16px, 3vw, 26px);
          border: 1px solid rgba(255,255,255,.72);
          border-radius: 24px;
          background: #fff;
          box-shadow: 0 28px 90px rgba(0,0,0,.32);
          animation: rakshDemoPop .28s cubic-bezier(.2,.8,.2,1) both;
        }

        .raksh-demo-heading {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 18px;
          margin-bottom: 18px;
        }

        .raksh-demo-kicker {
          color: #079be8;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.7px;
        }

        .raksh-demo-heading h2 {
          margin: 6px 0 0;
          color: #101a39;
          font-size: clamp(19px, 3vw, 26px);
          line-height: 1.2;
          font-weight: 800;
        }

        .raksh-demo-close {
          display: grid;
          place-items: center;
          flex: 0 0 38px;
          width: 38px;
          height: 38px;
          border: 0;
          border-radius: 50%;
          background: #eef6fc;
          color: #101a39;
          font: 400 28px/1 Arial, sans-serif;
          cursor: pointer;
          transition: .2s ease;
        }

        .raksh-demo-close:hover {
          color: #fff;
          background: #079be8;
          transform: rotate(90deg);
        }

        .raksh-demo-video-wrap {
          overflow: hidden;
          border-radius: 16px;
          background: #071126;
          box-shadow: 0 12px 35px rgba(16,26,57,.18);
        }

        .raksh-demo-video {
          display: block;
          width: 100%;
          max-height: 66vh;
          aspect-ratio: 16 / 9;
          object-fit: contain;
          background: #071126;
        }

        .raksh-demo-caption {
          margin: 14px 2px 0;
          color: #71809c;
          font-size: 12px;
          line-height: 1.6;
          text-align: center;
        }

        @keyframes rakshDemoFade {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes rakshDemoPop {
          from { opacity: 0; transform: translateY(18px) scale(.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        @media (max-width: 600px) {
          .raksh-demo-backdrop { padding: 13px; }
          .raksh-demo-modal { padding: 15px; border-radius: 18px; }
          .raksh-demo-video-wrap { border-radius: 11px; }
          .raksh-demo-video { max-height: 58vh; }
        }

        @media (prefers-reduced-motion: reduce) {
          .raksh-demo-backdrop,
          .raksh-demo-modal { animation: none; }
        }

        .navbar-avatar-btn {
          display: grid;
          place-items: center;
          width: 44px;
          height: 44px;
          padding: 2px;
          border: 2px solid #079be8;
          border-radius: 50%;
          background: #fff;
          overflow: hidden;
          flex-shrink: 0;
          cursor: pointer;
          transition: transform .2s ease, box-shadow .2s ease;
        }

        .navbar-avatar-btn:hover {
          transform: scale(1.08);
          box-shadow: 0 4px 14px rgba(7, 155, 232, .25);
        }

        .navbar-avatar {
          display: block;
          width: 100%;
          height: 100%;
          border-radius: 50%;
          object-fit: cover;
        }
      `}</style>
    </main>
  );
}
