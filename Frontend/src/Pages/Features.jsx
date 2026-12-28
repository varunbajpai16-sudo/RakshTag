
import React from "react";
import { useNavigate } from "react-router-dom";

import {
  ArrowRight,
  ShieldCheck,
  Bell,
  MapPin,
  QrCode,
  Backpack,
  KeyRound,
  Watch,
  LockKeyhole,
  Smartphone,
  UserCheck,
  ScanLine,
  HeartHandshake,
  CheckCircle2,
  Eye,
  Fingerprint,
} from "lucide-react";

const mainFeatures = [
  {
    icon: QrCode,
    title: "Smart QR Generation",
    description:
      "Create unique QR codes for your belongings and loved ones. Each code connects to a secure profile that helps people return lost items safely.",
    color: "blue",
    tag: "CORE FEATURE",
  },
  {
    icon: Bell,
    title: "Instant Scan Alerts",
    description:
      "Receive notifications whenever someone scans your QR code, so you know when someone is trying to help.",
    color: "blue",
    tag: "REAL-TIME",
  },
  {
    icon: ShieldCheck,
    title: "Privacy First",
    description:
      "Keep your personal information protected. Share only the details needed to help someone contact you.",
    color: "blue",
    tag: "SECURE",
  },
  {
    icon: MapPin,
    title: "Location Assistance",
    description:
      "When a finder chooses to share their location, you can receive useful location information to help recover your belongings.",
    color: "blue",
    tag: "SMART ASSISTANCE",
  },
];

const itemFeatures = [
  {
    icon: Backpack,
    title: "Bags & Luggage",
    description:
      "Attach a QR tag to your backpack, suitcase or handbag. Make it easier for someone to return your belongings.",
    tone: "blue",
    points: ["Unique QR identity", "Finder contact option", "Instant scan alert"],
  },
  {
    icon: KeyRound,
    title: "Keys & Wallets",
    description:
      "Never let a misplaced keychain or wallet become a permanent loss. A quick scan helps connect the finder with you.",
    tone: "blue",
    points: ["Compact QR tags", "No app required to scan", "Private contact details"],
  },
  {
    icon: Watch,
    title: "Kids Safety Band",
    description:
      "Give children a wearable QR identity for crowded places, trips and public gatherings. Help responsible finders contact parents.",
    tone: "blue",
    points: ["Child emergency profile", "Parent contact options", "Easy-to-wear design"],
  },
];

const steps = [
  {
    number: "01",
    icon: UserCheck,
    title: "Create your profile",
    description:
      "Add the important details and contact information you want to share.",
  },
  {
    number: "02",
    icon: QrCode,
    title: "Generate your QR",
    description:
      "Create a unique QR code and attach it to your bag, keys or wristband.",
  },
  {
    number: "03",
    icon: ScanLine,
    title: "Someone scans it",
    description:
      "The finder scans your QR code using their regular smartphone camera.",
  },
  {
    number: "04",
    icon: HeartHandshake,
    title: "Reconnect safely",
    description:
      "The finder gets appropriate contact options and you receive a scan alert.",
  },
];

const securityFeatures = [
  {
    icon: LockKeyhole,
    title: "Protected information",
    description: "Your sensitive details are not openly displayed.",
  },
  {
    icon: Eye,
    title: "Controlled visibility",
    description: "Choose which details are visible to people scanning your QR.",
  },
  {
    icon: Fingerprint,
    title: "Unique QR identity",
    description: "Every registered item gets its own unique QR identity.",
  },
  {
    icon: Smartphone,
    title: "No app needed to scan",
    description: "Finders can scan using their phone camera and browser.",
  },
];

function Brand() {
  return (
    <a
      className="brand"
      href="/"
      aria-label="KavachTag home"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "12px",
        textDecoration: "none",
        flexShrink: 0,
        minWidth: "max-content",
      }}
    >
      <img
        src="/raksh-tag-shield-transparent.png"
        alt="KavachTag shield logo"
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
        Kavach<span style={{ color: "#079be8" }}>Tag</span>
      </span>
    </a>
  );
}

function SectionTitle({ eyebrow, title, description }) {
  return (
    <div className="section-heading">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
    </div>
  );
}

export default function Features() {
  const navigate = useNavigate();
  return (
    <main className="site-shell features-page">
      {/* NAVBAR */}
      <header className="site-header">
        <Brand />

        <nav className="nav-links" aria-label="Main navigation">
          <a href="/" onClick={(e) => { e.preventDefault(); navigate('/'); }}>
            Home
          </a>
          <a href="/features" className="active" onClick={(e) => { e.preventDefault(); navigate('/features'); }}>
            Features
          </a>
          <a href="/how-it-works" onClick={(e) => { e.preventDefault(); navigate('/how-it-works'); }}>
            How It Works
          </a>
          <a href="/pricing" onClick={(e) => { e.preventDefault(); navigate('/pricing'); }}>
            Pricing
          </a>
        </nav>

        <div className="header-actions">
          <a href="/get-started" className="btn btn-primary" onClick={(e) => { e.preventDefault(); navigate('/get-started'); }}>
            Get Started <ArrowRight size={17} />
          </a>
        </div>
      </header>

      {/* HERO */}
      <section className="features-hero">
        <div className="features-glow" />

        <div className="features-hero-content">
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            SMARTER PROTECTION, SIMPLER CONNECTIONS
          </div>

          <h1>
            Everything you need
            <br />
            to stay <span>connected.</span>
          </h1>

          <p>
            From lost belongings to child safety, KavachTag brings
            simple technology and meaningful connections together.
          </p>

          <div className="features-actions">
            <a href="/get-started" className="btn btn-primary btn-large">
              Explore KavachTag <ArrowRight size={19} />
            </a>
            <a href="/#how-it-works" className="btn btn-demo btn-large">
              <span className="features-play">▶</span>
              How It Works
            </a>
          </div>

          <div className="features-checks">
            <span><CheckCircle2 size={17} /> Easy QR setup</span>
            <span><CheckCircle2 size={17} /> Simple scanning</span>
            <span><CheckCircle2 size={17} /> Privacy focused</span>
          </div>
        </div>
      </section>

      {/* MAIN FEATURES */}
      <section className="features-main">
        <SectionTitle
          eyebrow="POWERFUL FEATURES"
          title="Small scans. Big differences."
          description="Technology designed to make everyday safety easier."
        />

        <div className="features-main-grid">
          {mainFeatures.map((feature) => {
            const Icon = feature.icon;

            return (
              <article className="feature-card" key={feature.title}>
                <div className="feature-card-top">
                  <div className={`feature-icon ${feature.color}`}>
                    <Icon size={28} />
                  </div>
                  <span className="feature-tag">{feature.tag}</span>
                </div>

                <h3>{feature.title}</h3>
                <p>{feature.description}</p>

                <a href="/get-started" className="feature-learn">
                  Learn more <ArrowRight size={17} />
                </a>
              </article>
            );
          })}
        </div>
      </section>

      {/* PROTECTION TYPES */}
      <section className="protection-section">
        <div className="protection-heading">
          <span className="eyebrow">ONE PLATFORM, MANY POSSIBILITIES</span>
          <h2>Protect what matters most.</h2>
          <p>
            Different needs, one simple solution. Choose what you
            want to keep connected.
          </p>
        </div>

        <div className="protection-grid">
          {itemFeatures.map((item) => {
            const Icon = item.icon;

            return (
              <article className="protection-card" key={item.title}>
                <div className={`feature-icon ${item.tone}`}>
                  <Icon size={30} />
                </div>

                <h3>{item.title}</h3>
                <p>{item.description}</p>

                <ul className="protection-points">
                  {item.points.map((point) => (
                    <li key={point}>
                      <CheckCircle2 size={17} />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="features-process" id="how-it-works">
        <div className="process-heading">
          <span className="process-eyebrow">SIMPLE BY DESIGN</span>
          <h2>Four steps. One safer connection.</h2>
          <p>
            No complicated process. Just create, attach, scan and reconnect.
          </p>
        </div>

        <div className="process-grid">
          {steps.map((step) => {
            const Icon = step.icon;

            return (
              <article className="process-step" key={step.number}>
                <span className="process-number">{step.number}</span>

                <div className="process-icon">
                  <Icon size={27} />
                </div>

                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </article>
            );
          })}
        </div>
      </section>

      {/* SECURITY */}
      <section className="features-security">
        <div className="security-intro">
          <span className="eyebrow">YOUR PRIVACY MATTERS</span>
          <h2>
            Safety should never
            <span> compromise privacy.</span>
          </h2>
          <p>
            We believe helping someone should be simple, while
            personal information stays under your control.
          </p>

          <a href="/get-started" className="btn btn-primary btn-large">
            Get Started <ArrowRight size={19} />
          </a>
        </div>

        <div className="security-grid">
          {securityFeatures.map((feature) => {
            const Icon = feature.icon;

            return (
              <article className="security-card" key={feature.title}>
                <div className="security-icon">
                  <Icon size={24} />
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </article>
            );
          })}
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="features-cta">
        <div className="cta-glow cta-glow-one" />
        <div className="cta-glow cta-glow-two" />

        <div className="features-cta-content">
          <div className="cta-icon">
            <ShieldCheck size={35} />
          </div>

          <h2>A little scan can mean a lot.</h2>

          <p>
            Start protecting your belongings and creating safer connections
            with KavachTag.
          </p>

          <a href="/get-started" className="btn btn-cta">
            Create Your QR Code <ArrowRight size={19} />
          </a>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="features-footer">
        <Brand />

        <p>© 2026 KavachTag. Protect what matters.</p>

        <div className="footer-links">
          <a href="/">Home</a>
          <a href="/features">Features</a>
          <a href="/#how-it-works">How It Works</a>
        </div>
      </footer>
    </main>
  );
}