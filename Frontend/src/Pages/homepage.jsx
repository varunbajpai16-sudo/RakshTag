import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import FindsatuLoader from "./Loading.jsx";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { setUser, clearUser } from "../features/auth.slice.js";
import {
  ArrowRight,
  ShieldCheck,
  Users,
  Zap,
  QrCode,
  Backpack,
  KeyRound,
  Watch,
  Car,
  PawPrint,
  Luggage,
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
      aria-label="Findsatu home"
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
        alt="Findsatu shield logo"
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
        Find<span style={{ color: "#079be8" }}>satu</span>
      </span>
    </a>
  );
}


function NavbarAvatar({ user }) {
  const [imageFailed, setImageFailed] = useState(false);

  const avatarUrl =
    user?.avatar ||
    user?.picture ||
    user?.profilePicture;

  useEffect(() => {
    setImageFailed(false);
  }, [avatarUrl]);

  return (
    <div className="navbar-avatar-btn">
      {!imageFailed && avatarUrl ? (
        <img
          key={avatarUrl}
          src={avatarUrl}
          alt={user?.name || "User avatar"}
          className="navbar-avatar"
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <div className="navbar-avatar-fallback">
          {(user?.name || "U").charAt(0).toUpperCase()}
        </div>
      )}
    </div>
  );
}

const API_BASE_URL = import.meta.env.VITE_API_URL?.replace("/\\/+$/", "");

export default function HomePage() {
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector((state) => state.user);
  const [loader, setLoader] = useState(
    () => !localStorage.getItem("loaderShown")
  );
  const [sessionChecked, setSessionChecked] = useState(false);
  const navigate = useNavigate();
  const [showDemo, setShowDemo] = useState(false);

  // Restore the authenticated user from the HTTP-only session cookie.
  useEffect(() => {
    let cancelled = false;

    const restoreSession = async () => {
      try {
        if (!API_BASE_URL) return;

        const response = await axios.get(`${API_BASE_URL}/auth/me`, {
          withCredentials: true,
        });

        if (!cancelled && response.data?.user) {
          dispatch(setUser(response.data.user));
        }
      } catch (error) {
        if (!cancelled && error.response?.status === 401) {
          dispatch(clearUser());
        } else if (!cancelled) {
          console.error("Unable to restore Findsatu session:", error);
        }
      } finally {
        if (!cancelled) setSessionChecked(true);
      }
    };

    restoreSession();

    return () => {
      cancelled = true;
    };
  }, [dispatch]);

  // Run the intro loader in an effect, never during render.
  useEffect(() => {
    if (!loader) return undefined;

    const timer = setTimeout(() => {
      localStorage.setItem("loaderShown", "true");
      setLoader(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, [loader]);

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

  if (loader || !sessionChecked) {
    return <FindsatuLoader isComplete={sessionChecked} />;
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
          </nav>

          <div className="header-actions">
            {isAuthenticated && user ? (
              <button
                type="button"
                className="navbar-avatar-container"
                onClick={() => navigate("/dashboard")}
                title={user.name || "My Account"}
                aria-label="Open dashboard"
              >
                <NavbarAvatar user={user} />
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
                aria-label="Play Findsatu app demo"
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

            <div className="floating-label label-one">
              <span className="mini-icon">
                <Users size={22} />
              </span>
              <b>
                Family
                <br />
                Safety
              </b>
            </div>

            <div className="floating-label label-two">
              <span className="mini-icon emerald">
                <Car size={22} />
              </span>
              <b>
                Vehicle
                <br />
                Safety
              </b>
            </div>

            <div className="floating-label label-three">
              <span className="mini-icon amber">
                <PawPrint size={22} />
              </span>
              <b>
                Animal
                <br />
                Safety
              </b>
            </div>

            <div className="floating-label label-four">
              <span className="mini-icon violet">
                <Luggage size={22} />
              </span>
              <b>
                Luggage &amp;
                <br />
                Accessories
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

          <div className="hero-note note-top" aria-hidden="true">
            <span>&ldquo;Find lost loved ones anywhere, instantly&rdquo;</span>
            <svg className="hero-note-underline" viewBox="0 0 120 12" fill="none">
              <path d="M4 9C36 2 84 2 116 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
          </div>

          <div className="hero-note note-mid" aria-hidden="true">
            <span>&ldquo;Safety for Your Loved Ones, Anywhere, Anytime&rdquo;</span>
            <svg className="hero-note-underline" viewBox="0 0 120 12" fill="none">
              <path d="M4 9C36 2 84 2 116 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
          </div>

          <div className="hero-note note-bottom" aria-hidden="true">
            <span>&ldquo;If lost, anyone can scan QR to send instant GPS to family&rdquo;</span>
            <svg className="hero-note-underline" viewBox="0 0 120 12" fill="none">
              <path d="M4 9C36 2 84 2 116 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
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
            <a
              href="/features"
              className="text-link"
              onClick={(e) => {
                e.preventDefault();
                navigate("/features");
              }}
            >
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
          className="findsatu-demo-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setShowDemo(false);
          }}
        >
          <section
            className="findsatu-demo-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Findsatu app video demonstration"
          >
            <div className="findsatu-demo-heading">
              <div>
                <span className="findsatu-demo-kicker">FINDSATU IN ACTION</span>
                <h2>See how one scan can help.</h2>
              </div>
              <button
                className="findsatu-demo-close"
                type="button"
                onClick={() => setShowDemo(false)}
                aria-label="Close video"
              >
                &times;
              </button>
            </div>

            <div className="findsatu-demo-video-wrap">
              <video
                className="findsatu-demo-video"
                src="/raksh-tag-demo.mp4"
                controls
                autoPlay
                playsInline
                preload="metadata"
              >
                Your browser does not support HTML video.
              </video>
            </div>
            <p className="findsatu-demo-caption">
              Findsatu — helping families and belongings reconnect, one scan at
              a time.
            </p>
          </section>
        </div>
      )}

      <style>{`
        .findsatu-demo-backdrop {
          position: fixed;
          inset: 0;
          z-index: 9999;
          display: grid;
          place-items: center;
          padding: 24px;
          background: rgba(8, 17, 39, .58);
          -webkit-backdrop-filter: blur(13px);
          backdrop-filter: blur(13px);
          animation: findsatuDemoFade .22s ease both;
        }

        .findsatu-demo-modal {
          width: min(900px, 100%);
          max-height: min(90vh, 760px);
          overflow: auto;
          padding: clamp(16px, 3vw, 26px);
          border: 1px solid rgba(255,255,255,.72);
          border-radius: 24px;
          background: #fff;
          box-shadow: 0 28px 90px rgba(0,0,0,.32);
          animation: findsatuDemoPop .28s cubic-bezier(.2,.8,.2,1) both;
        }

        .findsatu-demo-heading {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 18px;
          margin-bottom: 18px;
        }

        .findsatu-demo-kicker {
          color: #079be8;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.7px;
        }

        .findsatu-demo-heading h2 {
          margin: 6px 0 0;
          color: #101a39;
          font-size: clamp(19px, 3vw, 26px);
          line-height: 1.2;
          font-weight: 800;
        }

        .findsatu-demo-close {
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

        .findsatu-demo-close:hover {
          color: #fff;
          background: #079be8;
          transform: rotate(90deg);
        }

        .findsatu-demo-video-wrap {
          overflow: hidden;
          border-radius: 16px;
          background: #071126;
          box-shadow: 0 12px 35px rgba(16,26,57,.18);
        }

        .findsatu-demo-video {
          display: block;
          width: 100%;
          max-height: 66vh;
          aspect-ratio: 16 / 9;
          object-fit: contain;
          background: #071126;
        }

        .findsatu-demo-caption {
          margin: 14px 2px 0;
          color: #71809c;
          font-size: 12px;
          line-height: 1.6;
          text-align: center;
        }

        @keyframes findsatuDemoFade {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes findsatuDemoPop {
          from { opacity: 0; transform: translateY(18px) scale(.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        @media (max-width: 600px) {
          .findsatu-demo-backdrop { padding: 13px; }
          .findsatu-demo-modal { padding: 15px; border-radius: 18px; }
          .findsatu-demo-video-wrap { border-radius: 11px; }
          .findsatu-demo-video { max-height: 58vh; }
        }

        @media (prefers-reduced-motion: reduce) {
          .findsatu-demo-backdrop,
          .findsatu-demo-modal { animation: none; }
        }

        .navbar-avatar-container {
          display: grid;
          place-items: center;
          padding: 0;
          border: 0;
          border-radius: 50%;
          background: transparent;
          cursor: pointer;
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
          transition: transform .2s ease, box-shadow .2s ease;
        }

        .navbar-avatar-container:hover .navbar-avatar-btn {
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

        .navbar-avatar-fallback {
          width: 100%;
          height: 100%;
          display: grid;
          place-items: center;
          border-radius: 50%;
          background: #e7f5fd;
          color: #079be8;
          font-size: 19px;
          font-weight: 800;
        }
      `}</style>
    </main>
  );
}
