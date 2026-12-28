

import React from "react";
import {useNavigate} from "react-router-dom";
import {
  ArrowRight,
  ShieldCheck,
  QrCode,
  UserPlus,
  Smartphone,
  Bell,
  CheckCircle2,
  ScanLine,
  Package,
  Watch,
  Backpack,
  KeyRound,
  MapPin,
  HeartHandshake,
  LockKeyhole,
  MessageCircle,
  Sparkles,
  Search,
  Phone,
  Shield,
  CircleCheck,
  ArrowDown,
} from "lucide-react";

const steps = [
  {
    number: "01",
    icon: UserPlus,
    title: "Create Your Profile",
    description:
      "Add your basic details and emergency contact information. Choose what information you want to share when someone scans your QR.",
    color: "blue",
  },
  {
    number: "02",
    icon: QrCode,
    title: "Generate Your QR",
    description:
      "Create a unique QR code for your belongings or loved ones. Download it, print it, or attach it to a safety band.",
    color: "purple",
  },
  {
    number: "03",
    icon: Smartphone,
    title: "Scan & Get Connected",
    description:
      "When someone finds your item or wants to help, they simply scan the QR code and follow the secure contact instructions.",
    color: "green",
  },
];

const useCases = [
  {
    icon: Backpack,
    title: "Lost Bags & Luggage",
    description:
      "Attach a QR tag to your backpack, suitcase, or handbag. Anyone who finds it can scan and contact you.",
    tag: "For your belongings",
    color: "blue",
    points: ["Unique QR identity", "Finder contact option", "Instant scan notification"],
  },
  {
    icon: Watch,
    title: "Child Safety Wristband",
    description:
      "Give your child a wearable QR wristband for crowded places, trips, malls, and family outings.",
    tag: "For your loved ones",
    color: "purple",
    points: ["Parent contact details", "Quick emergency assistance", "Peace of mind in crowds"],
  },
  {
    icon: KeyRound,
    title: "Keys & Personal Items",
    description:
      "Make everyday essentials easier to recover with a small QR sticker or tag.",
    tag: "For everyday essentials",
    color: "green",
    points: ["Compact QR tags", "Easy to attach", "Simple recovery process"],
  },
];


export default function HowItWorks() {
  const navigate = useNavigate();
  return (
    <main className="how-page">
      <style>{`
        

        .how-page {
          --primary: #079be8;
          --dark: #101a39;
          --muted: #71809c;
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          background: #f7faff;
          color: var(--dark);
          min-height: 100vh;
          overflow: hidden;
        }

        .how-page * { box-sizing: border-box; }

        .how-shell {
          width: min(1220px, calc(100% - 48px));
          margin: auto;
        }

        .how-header {
          height: 88px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid #e8edf6;
        }

        .how-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          font-size: 21px;
          font-weight: 800;
          color: var(--dark);
          text-decoration: none;
        }

        .how-brand-icon {
          width: 43px;
          height: 43px;
          display: grid;
          place-items: center;
          border-radius: 13px;
          background: linear-gradient(135deg, #079be8, #087fc0);
          color: white;
          box-shadow: 0 7px 18px #079be83b;
        }

        .how-nav {
          display: flex;
          align-items: center;
          gap: 35px;
        }

        .how-nav a {
          color: #69758d;
          font-size: 15px;
          font-weight: 600;
          text-decoration: none;
          transition: .25s;
        }

        .how-nav a:hover,
        .how-nav a.active { color: var(--primary); }

        .how-btn {
          display: inline-flex;
          justify-content: center;
          align-items: center;
          gap: 9px;
          padding: 13px 22px;
          border-radius: 11px;
          text-decoration: none;
          font-weight: 700;
          font-size: 15px;
          transition: .25s;
        }

        .how-btn-primary {
          color: white;
          background: linear-gradient(110deg, #079be8, #087fc0);
          box-shadow: 0 7px 18px #079be82b;
        }

        .how-btn-primary:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 25px #079be844;
        }

        .how-hero {
          padding: 90px 0 95px;
          display: grid;
          grid-template-columns: 1fr .9fr;
          align-items: center;
          gap: 75px;
        }

        .how-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          padding: 9px 15px;
          border-radius: 30px;
          background: #e8f6ff;
          color: #079be8;
          font-size: 12.5px;
          font-weight: 800;
          letter-spacing: 1.2px;
        }

        .how-dot {
          width: 7px;
          height: 7px;
          background: #079be8;
          border-radius: 50%;
          box-shadow: 0 0 0 4px #079be820;
        }

        .how-hero h1 {
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          font-size: clamp(40px, 5vw, 62px);
          line-height: 1.13;
          letter-spacing: -2.7px;
          margin: 25px 0 20px;
          font-weight: 800;
        }

        .how-hero h1 span { color: #079be8; }

        .how-hero-copy > p {
          font-size: 18px;
          line-height: 1.75;
          color: var(--muted);
          max-width: 510px;
          margin-bottom: 28px;
        }

        .how-hero-actions {
          display: flex;
          align-items: center;
          gap: 20px;
          flex-wrap: wrap;
        }

        .how-text-link {
          display: inline-flex;
          gap: 8px;
          align-items: center;
          text-decoration: none;
          color: #079be8;
          font-size: 15px;
          font-weight: 700;
        }

        .how-visual {
          position: relative;
          min-height: 410px;
          display: grid;
          place-items: center;
        }

        .how-visual-bg {
          position: absolute;
          width: 360px;
          height: 360px;
          border-radius: 50%;
          background: radial-gradient(circle, #dff2ff 0%, #eef7ff 58%, #f7faff 72%);
        }

        .how-qr-card {
          position: relative;
          z-index: 2;
          width: 290px;
          padding: 26px;
          border: 1px solid white;
          background: #ffffffd9;
          backdrop-filter: blur(15px);
          border-radius: 25px;
          box-shadow: 0 25px 70px #315b9b20;
          text-align: center;
          animation: howFloat 4s ease-in-out infinite;
        }

        @keyframes howFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-12px); }
        }

        .how-qr-top {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          color: #079be8;
          font-weight: 800;
          font-size: 14px;
          margin-bottom: 20px;
        }

        .how-qr-pattern {
          width: 175px;
          height: 175px;
          padding: 12px;
          margin: auto;
          background: white;
          border: 1px solid #e5eaf2;
          border-radius: 14px;
          display: grid;
          grid-template-columns: repeat(9, 1fr);
          gap: 3px;
        }

        .how-qr-pattern span {
          background: #172b51;
          border-radius: 2px;
        }

        .how-qr-pattern span:nth-child(3n),
        .how-qr-pattern span:nth-child(7n) { opacity: .15; }

        .how-qr-pattern span:nth-child(2n) { background: #079be8; }

        .how-qr-caption {
          font-size: 13.5px;
          font-weight: 700;
          color: #70809a;
          margin-top: 17px;
        }

        .how-floating {
          position: absolute;
          z-index: 3;
          display: flex;
          align-items: center;
          gap: 10px;
          background: white;
          padding: 13px 16px;
          border-radius: 14px;
          box-shadow: 0 12px 35px #304b791c;
          font-size: 13.5px;
          font-weight: 700;
          animation: howFloat 4s ease-in-out infinite;
        }

        .how-floating svg { color: #079be8; }

        .how-floating.one { top: 55px; right: -5px; }
        .how-floating.two { bottom: 60px; left: -15px; animation-delay: 1s; }

        .how-section { padding: 85px 0; }

        .how-section-heading {
          text-align: center;
          max-width: 650px;
          margin: 0 auto 55px;
        }

        .how-section-heading h2 {
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          font-size: clamp(30px, 4vw, 42px);
          letter-spacing: -1.5px;
          line-height: 1.2;
          margin: 16px 0;
          font-weight: 800;
        }

        .how-section-heading p {
          color: var(--muted);
          line-height: 1.75;
          font-size: 17px;
        }

        .how-steps {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 25px;
          position: relative;
        }

        .how-step {
          background: white;
          padding: 31px;
          border: 1px solid #eaf0f8;
          border-radius: 20px;
          box-shadow: 0 10px 35px #304b7908;
          position: relative;
          transition: .3s;
        }

        .how-step:hover {
          transform: translateY(-8px);
          box-shadow: 0 20px 45px #304b7915;
        }

        .how-step-number {
          color: #b9e4fb;
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          font-size: 35px;
          font-weight: 800;
        }

        .how-step-icon {
          width: 65px;
          height: 65px;
          display: grid;
          place-items: center;
          border-radius: 17px;
          background: #edf3ff;
          color: #079be8;
          margin: 22px 0;
        }

        .how-step.purple .how-step-icon { background: #e8f6ff; color: #079be8; }
        .how-step.green .how-step-icon { background: #e8f6ff; color: #079be8; }

        .how-step h3 {
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          font-size: 21px;
          margin: 0 0 12px;
          font-weight: 800;
        }

        .how-step p {
          color: var(--muted);
          font-size: 15px;
          line-height: 1.75;
          margin: 0;
        }

        .how-usecases { background: white; }

        .how-usecase-list {
          display: grid;
          gap: 22px;
        }

        .how-usecase {
          display: grid;
          grid-template-columns: 100px 1fr auto;
          align-items: center;
          gap: 25px;
          padding: 28px 32px;
          border: 1px solid #eaf0f8;
          border-radius: 19px;
          transition: .3s;
        }

        .how-usecase:hover {
          transform: translateX(6px);
          box-shadow: 0 12px 35px #304b7910;
        }

        .how-usecase-icon {
          width: 82px;
          height: 82px;
          display: grid;
          place-items: center;
          background: #edf3ff;
          color: #079be8;
          border-radius: 21px;
        }

        .how-usecase.purple .how-usecase-icon { background: #e8f6ff; color: #079be8; }
        .how-usecase.green .how-usecase-icon { background: #e8f6ff; color: #079be8; }

        .how-usecase-tag {
          color: #079be8;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 1px;
          text-transform: uppercase;
        }

        .how-usecase h3 {
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          font-size: 22px;
          margin: 7px 0;
          font-weight: 800;
        }

        .how-usecase p {
          color: var(--muted);
          font-size: 15px;
          line-height: 1.7;
          max-width: 650px;
          margin: 0 0 12px;
        }

        .how-points {
          display: flex;
          gap: 17px;
          flex-wrap: wrap;
        }

        .how-points span {
          font-size: 13.5px;
          font-weight: 600;
          color: #556582;
          display: flex;
          align-items: center;
          gap: 5px;
        }

        .how-points svg { color: #079be8; }

        .how-usecase-arrow {
          color: #9aabc6;
        }

        .how-scan-section {
          display: grid;
          grid-template-columns: 1fr .85fr;
          gap: 75px;
          align-items: center;
        }

        .how-scan-section h2 {
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          font-size: 39px;
          letter-spacing: -1.5px;
          margin: 18px 0;
          font-weight: 800;
        }

        .how-scan-section p {
          color: var(--muted);
          font-size: 16px;
          line-height: 1.75;
        }

        .how-scan-list {
          display: grid;
          gap: 19px;
          margin-top: 28px;
        }

        .how-scan-item {
          display: flex;
          gap: 13px;
          align-items: flex-start;
        }

        .how-scan-check {
          width: 28px;
          height: 28px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          background: #e8f6ff;
          color: #079be8;
          border-radius: 50%;
        }

        .how-scan-item strong {
          font-size: 16px;
          display: block;
          margin-bottom: 4px;
        }

        .how-scan-item small {
          color: var(--muted);
          font-size: 14px;
          line-height: 1.6;
        }

        .how-notification {
          background: white;
          padding: 28px;
          border: 1px solid #eaf0f8;
          border-radius: 23px;
          box-shadow: 0 25px 65px #304b7910;
        }

        .how-notification-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 25px;
        }

        .how-notification-header strong { font-size: 15px; }
        .how-live {
          background: #e8f6ff;
          color: #079be8;
          padding: 6px 10px;
          border-radius: 30px;
          font-size: 10px;
          font-weight: 800;
        }

        .how-notification-body {
          display: flex;
          gap: 15px;
          padding: 19px;
          border-radius: 15px;
          background: #f5f8ff;
        }

        .how-notification-icon {
          width: 46px;
          height: 46px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          background: #e4edff;
          color: #079be8;
          border-radius: 13px;
        }

        .how-notification-body strong {
          display: block;
          font-size: 15px;
          margin-bottom: 6px;
        }

        .how-notification-body p {
          font-size: 13.5px;
          line-height: 1.6;
          margin: 0;
        }

        .how-notification-footer {
          display: flex;
          align-items: center;
          gap: 9px;
          color: #079be8;
          font-size: 14px;
          font-weight: 700;
          margin-top: 22px;
        }

        .how-privacy {
          background: linear-gradient(120deg, #101a39, #079be8);
          border-radius: 25px;
          padding: 50px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 35px;
          color: white;
        }

        .how-privacy h2 {
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          font-size: 32px;
          margin: 13px 0;
          font-weight: 800;
        }

        .how-privacy p {
          color: #d7e4ff;
          font-size: 15.5px;
          line-height: 1.75;
          max-width: 560px;
        }

        .how-privacy-icon {
          width: 110px;
          height: 110px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          background: #ffffff20;
          border: 1px solid #ffffff35;
          border-radius: 27px;
        }

        .how-final {
          text-align: center;
          padding: 100px 0 90px;
        }

        .how-final h2 {
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          font-size: clamp(32px, 4vw, 45px);
          letter-spacing: -1.5px;
          font-weight: 800;
          margin: 16px 0;
        }

        .how-final p {
          color: var(--muted);
          font-size: 16.5px;
          margin-bottom: 27px;
        }

        .how-footer {
          border-top: 1px solid #e7edf7;
          padding: 27px 0;
          display: flex;
          justify-content: space-between;
          gap: 20px;
          color: #6f7e99;
          font-size: 14px;
        }

        @media (max-width: 850px) {
          .how-nav { gap: 15px; }
          .how-hero { gap: 25px; }
          .how-steps { gap: 14px; }
          .how-step { padding: 23px; }
          .how-scan-section { gap: 35px; }
        }

        @media (max-width: 650px) {
          .how-shell { width: min(100% - 32px, 500px); }
          .how-header { height: 75px; }
          .how-nav { display: none; }
          .how-header > .how-btn { padding: 11px 13px; }
          .how-hero {
            grid-template-columns: 1fr;
            padding: 65px 0 60px;
            gap: 15px;
          }
          .how-hero h1 { font-size: 43px; letter-spacing: -1.8px; }
          .how-visual { min-height: 370px; }
          .how-visual-bg { width: 290px; height: 290px; }
          .how-qr-card { width: 255px; }
          .how-floating.one { right: 0; }
          .how-floating.two { left: 0; }
          .how-section { padding: 65px 0; }
          .how-section-heading { margin-bottom: 35px; }
          .how-steps { grid-template-columns: 1fr; }
          .how-usecase {
            grid-template-columns: 65px 1fr;
            gap: 15px;
            padding: 20px;
          }
          .how-usecase-icon { width: 62px; height: 62px; }
          .how-usecase-icon svg { width: 27px; }
          .how-usecase-arrow { display: none; }
          .how-points { gap: 9px; }
          .how-scan-section { grid-template-columns: 1fr; gap: 35px; }
          .how-scan-section h2 { font-size: 32px; }
          .how-privacy { padding: 30px; flex-direction: column; align-items: flex-start; }
          .how-privacy-icon { width: 75px; height: 75px; }
          .how-footer { flex-direction: column; text-align: center; }
        }

        /* KavachTag brand alignment */
        .how-page {
          --primary: #079be8;
          --dark: #101a39;
          --muted: #64748b;
          background: #f7faff;
          color: #101a39;
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        }
        .how-brand { color: #101a39; }
        .how-brand-wordmark {
          color: #101a39;
          font-size: clamp(25px, 2.2vw, 32px);
          line-height: 1;
          font-weight: 750;
          letter-spacing: -1.2px;
          white-space: nowrap;
        }
        .how-brand-wordmark span { color: #079be8; }
        .how-brand-icon {
          background: linear-gradient(135deg, #079be8, #087fc0);
          box-shadow: 0 7px 18px #079be83b;
        }
        .how-nav a:hover, .how-nav a.active,
        .how-text-link, .how-usecase-tag { color: #079be8; }
        .how-btn-primary {
          background: linear-gradient(110deg, #079be8, #087fc0);
          box-shadow: 0 7px 18px #079be82b;
        }
        .how-btn-primary:hover { box-shadow: 0 12px 25px #079be844; }
        .how-eyebrow { background: #e8f6ff; color: #079be8; }
        .how-dot { background: #079be8; box-shadow: 0 0 0 4px #079be820; }
        .how-hero h1 span { color: #079be8; }
        .how-visual-bg {
          background: radial-gradient(circle, #dff2ff 0%, #eef7ff 58%, #f7faff 72%);
        }
        .how-qr-top, .how-floating svg { color: #079be8; }
        .how-qr-pattern span:nth-child(2n) { background: #079be8; }
        .how-step-icon, .how-usecase-icon, .how-notification-icon {
          background: #e8f6ff;
          color: #079be8;
        }
        .how-step.purple .how-step-icon,
        .how-step.green .how-step-icon,
        .how-usecase.purple .how-usecase-icon,
        .how-usecase.green .how-usecase-icon {
          background: #e8f6ff;
          color: #079be8;
        }
        .how-step-number { color: #b9e4fb; }
        .how-points svg, .how-scan-check, .how-notification-footer,
        .how-live { color: #079be8; }
        .how-scan-check { background: #e8f6ff; }
        .how-live { background: #e8f6ff; }
        .how-notification-body { background: #f1f8ff; }
        .how-notification-icon { background: #e8f6ff; color: #079be8; }
        .how-privacy {
          background: linear-gradient(120deg, #101a39, #12345b);
        }
        .how-footer { border-color: #e2eaf4; }
        .how-footer-brand .how-brand-wordmark { font-size: 20px; }
        @media (max-width: 650px) {
          .how-brand-wordmark { font-size: 25px; }
          .how-header > .how-btn { background: linear-gradient(110deg, #079be8, #087fc0); }
        }

      `}</style>

      <div className="how-shell">
        {/* NAVBAR */}
        <header className="how-header">
          <a
            href="/"
            className="how-brand"
            aria-label="KavachTag home"
            style={{ gap: 12, textDecoration: "none", minWidth: "max-content" }}
          >
            <img
              src="/raksh-tag-shield-transparent.png"
              alt="KavachTag shield logo"
              style={{ width: 58, height: 58, objectFit: "contain", display: "block" }}
            />
            <span className="how-brand-wordmark">
              Kavach<span>Tag</span>
            </span>
          </a>

          <nav className="how-nav">
            <a href="/">Home</a>
            <a href="/features" onClick={(e) => { e.preventDefault(); navigate('/features'); }}>
              Features
            </a>
            <a href="/how-it-works" className="active" onClick={(e) => { e.preventDefault(); navigate('/how-it-works'); }}>
              How It Works
            </a>
            <a href="/pricing" onClick={(e) => { e.preventDefault(); navigate('/pricing'); }}>
              Pricing
            </a>
          </nav>

          <a href="/get-started" className="how-btn how-btn-primary" onClick={(e) => { e.preventDefault(); navigate('/get-started'); }}>
            Get Started <ArrowRight size={17} />
          </a>
        </header>

        {/* HERO */}
        <section className="how-hero">
          <div className="how-hero-copy">
            <span className="how-eyebrow">
              <span className="how-dot" />
              SIMPLE. SMART. SECURE.
            </span>

            <h1>
              Safety made
              <br /> simple with
              <br /><span>one QR scan.</span>
            </h1>

            <p>
              Protect the things and people that matter most. Create a unique
              QR code, attach it to your belongings or wristband, and stay
              connected whenever someone needs to help.
            </p>

            <div className="how-hero-actions">
              <a href="/get-started" className="how-btn how-btn-primary">
                Create Your QR <ArrowRight size={18} />
              </a>
              <a href="#steps" className="how-text-link">
                Explore the process <ArrowDown size={16} />
              </a>
            </div>
          </div>

          <div className="how-visual">
            <div className="how-visual-bg" />

            <div className="how-floating one">
              <ShieldCheck size={22} />
              Secure & Simple
            </div>

            <div className="how-qr-card">
              <div className="how-qr-top">
                <ShieldCheck size={22} />
                KavachTag
              </div>

              <div className="how-qr-pattern">
                {Array.from({ length: 81 }, (_, i) => (
                  <span key={i} />
                ))}
              </div>

              <div className="how-qr-caption">
                SCAN TO CONNECT
              </div>
            </div>

            <div className="how-floating two">
              <HeartHandshake size={23} />
              Help is one scan away
            </div>
          </div>
        </section>

        {/* THREE STEPS */}
        <section className="how-section" id="steps">
          <div className="how-section-heading">
            <span className="how-eyebrow">HOW IT WORKS</span>
            <h2>Three simple steps. One safer experience.</h2>
            <p>
              Getting started takes just a few minutes. No complicated setup,
              no special equipment required.
            </p>
          </div>

          <div className="how-steps">
            {steps.map((step) => {
              const Icon = step.icon;

              return (
                <article className={`how-step ${step.color}`} key={step.number}>
                  <div className="how-step-number">{step.number}</div>
                  <div className="how-step-icon">
                    <Icon size={30} />
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </article>
              );
            })}
          </div>
        </section>

        {/* USE CASES */}
        <section className="how-usecases">
          <div className="how-shell how-section">
            <div className="how-section-heading">
              <span className="how-eyebrow">ONE PLATFORM. MULTIPLE USES.</span>
              <h2>One QR. Protection for what matters.</h2>
              <p>
                Whether it's your child's wristband or your everyday essentials,
                KavachTag helps people reconnect.
              </p>
            </div>

            <div className="how-usecase-list">
              {useCases.map((item) => {
                const Icon = item.icon;

                return (
                  <article className={`how-usecase ${item.color}`} key={item.title}>
                    <div className="how-usecase-icon">
                      <Icon size={37} />
                    </div>

                    <div>
                      <span className="how-usecase-tag">{item.tag}</span>
                      <h3>{item.title}</h3>
                      <p>{item.description}</p>

                      <div className="how-points">
                        {item.points.map((point) => (
                          <span key={point}>
                            <CheckCircle2 size={14} /> {point}
                          </span>
                        ))}
                      </div>
                    </div>

                    <ArrowRight className="how-usecase-arrow" size={23} />
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* SCAN PROCESS */}
        <section className="how-section">
          <div className="how-scan-section">
            <div>
              <span className="how-eyebrow">THE MAGIC OF A SCAN</span>

              <h2>
                Found something?
                <br /><span style={{ color: "#079be8" }}>Help starts here.</span>
              </h2>

              <p>
                The finder doesn't need to download an app or create an
                account. They simply scan the QR code and follow the available
                contact options.
              </p>

              <div className="how-scan-list">
                <div className="how-scan-item">
                  <span className="how-scan-check"><CheckCircle2 size={17} /></span>
                  <div>
                    <strong>Scan the QR code</strong>
                    <small>Use any smartphone camera to open the secure profile.</small>
                  </div>
                </div>

                <div className="how-scan-item">
                  <span className="how-scan-check"><CheckCircle2 size={17} /></span>
                  <div>
                    <strong>View shared information</strong>
                    <small>See the contact details the owner has chosen to share.</small>
                  </div>
                </div>

                <div className="how-scan-item">
                  <span className="how-scan-check"><CheckCircle2 size={17} /></span>
                  <div>
                    <strong>Connect with the owner</strong>
                    <small>Use the available contact options to help reunite them.</small>
                  </div>
                </div>

                <div className="how-scan-item">
                  <span className="how-scan-check"><CheckCircle2 size={17} /></span>
                  <div>
                    <strong>Owner gets notified</strong>
                    <small>Receive a scan alert if notifications are enabled.</small>
                  </div>
                </div>
              </div>
            </div>

            <div className="how-notification">
              <div className="how-notification-header">
                <strong>Scan Activity</strong>
                <span className="how-live">DEMO PREVIEW</span>
              </div>

              <div className="how-notification-body">
                <div className="how-notification-icon">
                  <ScanLine size={24} />
                </div>
                <div>
                  <strong>Your QR was scanned!</strong>
                  <p>A person scanned the QR code attached to your registered item.</p>
                  <p style={{ marginTop: 8 }}>Example activity notification</p>
                </div>
              </div>

              <div className="how-notification-footer">
                <CheckCircle2 size={18} />
                Scan notification preview
              </div>
            </div>
          </div>
        </section>

        {/* PRIVACY */}
        <section className="how-section" style={{ paddingTop: 15 }}>
          <div className="how-privacy">
            <div>
              <span className="how-eyebrow" style={{ background: "#ffffff20", color: "white" }}>
                <LockKeyhole size={14} /> PRIVACY MATTERS
              </span>

              <h2>Your information. Your control.</h2>

              <p>
                KavachTag is designed around privacy. You choose the details
                you want to share on your QR profile. Only display information
                that is necessary for someone to contact you or help.
              </p>
            </div>

            <div className="how-privacy-icon">
              <ShieldCheck size={65} />
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="how-final">
          <span className="how-eyebrow">
            <Sparkles size={15} /> START PROTECTING TODAY
          </span>

          <h2>
            A little preparation.
            <br />A lot more peace of mind.
          </h2>

          <p>Create your first QR code and make reconnecting easier.</p>

          <a href="/get-started" className="how-btn how-btn-primary">
            Get Started Now <ArrowRight size={18} />
          </a>
        </section>

        {/* FOOTER */}
        <footer className="how-footer">
          <a href="/" className="how-brand how-footer-brand" aria-label="KavachTag home">
            <img
              src="/raksh-tag-shield-transparent.png"
              alt="KavachTag shield logo"
              style={{ width: 42, height: 42, objectFit: "contain", display: "block" }}
            />
            <span className="how-brand-wordmark">
              Kavach<span>Tag</span>
            </span>
          </a>

          <span>© {new Date().getFullYear()} KavachTag. All rights reserved.</span>
          <span>Made for a safer, more connected world.</span>
        </footer>
      </div>
    </main>
  );
}
