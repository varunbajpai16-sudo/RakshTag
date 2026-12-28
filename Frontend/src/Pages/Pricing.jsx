
import React, { useState } from "react";
import {
  ArrowRight,
  ShieldCheck,
  Check,
  X,
  QrCode,
  Backpack,
  Watch,
  KeyRound,
  Bell,
  Headphones,
  Sparkles,
  HeartHandshake,
  LockKeyhole,
  ChevronDown,
  Star,
  Shield,
  Zap,
  CheckCircle2,
  HelpCircle,
} from "lucide-react";

const plans = [
  {
    name: "Free",
    subtitle: "Start protecting what matters.",
    monthly: 0,
    yearly: 0,
    description: "Perfect for trying KavachTag.",
    color: "basic",
    features: [
      "Up to 2 QR codes",
      "Basic QR profile",
      "Finder contact options",
      "Basic scan notifications",
      "Privacy controls",
      "Community support",
    ],
    unavailable: [
      "Advanced scan history",
      "Multiple family profiles",
      "Priority support",
    ],
    button: "Get Started Free",
    popular: false,
  },
  {
    name: "Family",
    subtitle: "Safety for your entire family.",
    monthly: 149,
    yearly: 119,
    description: "Everything your family needs.",
    color: "popular",
    features: [
      "Up to 10 QR codes",
      "Unlimited profile updates",
      "Child safety profiles",
      "Multiple emergency contacts",
      "Instant scan notifications",
      "Scan activity history",
      "Advanced privacy controls",
      "Family member management",
      "Priority support",
    ],
    unavailable: [],
    button: "Choose Family",
    popular: true,
  },
  {
    name: "Premium",
    subtitle: "Complete protection without limits.",
    monthly: 299,
    yearly: 249,
    description: "For maximum peace of mind.",
    color: "premium",
    features: [
      "Unlimited QR codes",
      "Everything in Family",
      "Unlimited family profiles",
      "Advanced scan analytics",
      "Extended scan history",
      "Advanced emergency contacts",
      "Custom QR designs",
      "Premium support",
      "Exclusive features",
    ],
    unavailable: [],
    button: "Go Premium",
    popular: false,
  },
];

const faqs = [
  {
    question: "What happens when someone scans my QR code?",
    answer:
      "The finder is redirected to your secure QR profile. They can view the information you have chosen to share and use the available contact options without installing an app.",
  },
  {
    question: "Can I use one account for my entire family?",
    answer:
      "Yes! The Family and Premium plans allow you to create profiles for family members and manage their QR safety identities from one account.",
  },
  {
    question: "Can I change my plan later?",
    answer:
      "Yes. You can upgrade or change your subscription whenever you want, depending on the available billing options.",
  },
  {
    question: "Do I need to buy a physical QR wristband separately?",
    answer:
      "The subscription covers digital QR features. Physical wristbands, stickers, and other accessories may be offered separately.",
  },
  {
    question: "Is my personal information safe?",
    answer:
      "You control what information appears on your QR profile. Only the details you choose to share are displayed to someone scanning your QR code.",
  },
  {
    question: "Does the QR code require an internet connection?",
    answer:
      "The finder needs an internet connection to open your online QR profile. Scanning itself can be done using a regular smartphone camera.",
  },
];

export default function Pricing() {
  const [yearly, setYearly] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <main className="pricing-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');

        .pricing-page {
          --primary: #079be8;
          --dark: #101a39;
          --muted: #71809c;
          font-family: 'Inter', sans-serif;
          background: #f7faff;
          color: var(--dark);
          min-height: 100vh;
          overflow: hidden;
        }

        .pricing-page * { box-sizing: border-box; }

        .price-shell {
          width: min(1220px, calc(100% - 48px));
          margin: auto;
        }

        .price-header {
          height: 88px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid #e8edf6;
        }

        .price-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          font-family: 'Inter', sans-serif;
          font-size: 21px;
          font-weight: 800;
          color: var(--dark);
          text-decoration: none;
        }

        .price-brand-icon {
          width: 43px;
          height: 43px;
          display: grid;
          place-items: center;
          border-radius: 13px;
          background: linear-gradient(135deg, #079be8, #087fc0);
          color: white;
          box-shadow: 0 7px 18px #079be83b;
        }

        .price-nav {
          display: flex;
          align-items: center;
          gap: 35px;
        }

        .price-nav a {
          color: #69758d;
          font-size: 15px;
          font-weight: 600;
          text-decoration: none;
          transition: .25s;
        }

        .price-nav a:hover,
        .price-nav a.active { color: var(--primary); }

        .price-btn {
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
          border: none;
          cursor: pointer;
          font-family: inherit;
        }

        .price-btn-primary {
          color: white;
          background: linear-gradient(110deg, #079be8, #087fc0);
          box-shadow: 0 7px 18px #079be82b;
        }

        .price-btn-primary:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 25px #079be844;
        }

        .price-hero {
          padding: 85px 0 35px;
          text-align: center;
        }

        .price-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          padding: 9px 15px;
          border-radius: 30px;
          background: #e8f6ff;
          color: #079be8;
          font-size: 12.5px;
          font-weight: 800;
          letter-spacing: 1.1px;
        }

        .price-hero h1 {
          font-family: 'Inter', sans-serif;
          font-size: clamp(40px, 5vw, 58px);
          line-height: 1.15;
          letter-spacing: -2.2px;
          margin: 23px 0 17px;
          font-weight: 800;
        }

        .price-hero h1 span { color: #079be8; }

        .price-hero > p {
          max-width: 600px;
          margin: auto;
          color: var(--muted);
          font-size: 17px;
          line-height: 1.75;
        }

        .price-toggle-wrap {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 14px;
          margin-top: 34px;
          flex-wrap: wrap;
        }

        .price-toggle-label {
          font-size: 15px;
          font-weight: 700;
          color: #8290a8;
          cursor: pointer;
        }

        .price-toggle-label.selected { color: var(--dark); }

        .price-toggle {
          width: 54px;
          height: 29px;
          background: #079be8;
          border-radius: 30px;
          padding: 4px;
          cursor: pointer;
          border: none;
          display: flex;
          align-items: center;
          transition: .25s;
        }

        .price-toggle span {
          width: 21px;
          height: 21px;
          border-radius: 50%;
          background: white;
          transition: .25s;
          transform: translateX(0);
        }

        .price-toggle.yearly span { transform: translateX(25px); }

        .price-save {
          padding: 6px 11px;
          border-radius: 20px;
          background: #e5f8ed;
          color: #159c63;
          font-size: 12px;
          font-weight: 800;
        }

        .price-plans {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 23px;
          align-items: stretch;
          padding: 40px 0 90px;
        }

        .price-card {
          background: white;
          border: 1px solid #e7edf7;
          border-radius: 22px;
          padding: 30px;
          position: relative;
          box-shadow: 0 12px 35px #304b7908;
          transition: .3s;
        }

        .price-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 22px 50px #304b7916;
        }

        .price-card.popular {
          border: 2px solid #079be8;
          box-shadow: 0 18px 50px #079be81a;
        }

        .price-popular-tag {
          position: absolute;
          top: -14px;
          left: 50%;
          transform: translateX(-50%);
          white-space: nowrap;
          background: linear-gradient(110deg, #079be8, #087fc0);
          color: white;
          padding: 8px 18px;
          border-radius: 30px;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: .6px;
          box-shadow: 0 5px 15px #079be844;
        }

        .price-plan-icon {
          width: 52px;
          height: 52px;
          display: grid;
          place-items: center;
          border-radius: 15px;
          background: #e8f6ff;
          color: #079be8;
          margin-bottom: 22px;
        }

        .price-card.popular .price-plan-icon {
          background: #e8f6ff;
        }

        .price-card.premium .price-plan-icon {
          background: #e8f6ff;
          color: #087fc0;
        }

        .price-card h3 {
          font-family: 'Inter', sans-serif;
          font-size: 23px;
          font-weight: 800;
          margin: 0 0 7px;
        }

        .price-subtitle {
          color: var(--muted);
          font-size: 14.5px;
          line-height: 1.65;
          min-height: 44px;
        }

        .price-amount {
          display: flex;
          align-items: baseline;
          gap: 4px;
          margin: 25px 0 7px;
        }

        .price-amount strong {
          font-family: 'Inter', sans-serif;
          font-size: 42px;
          letter-spacing: -2px;
          font-weight: 800;
        }

        .price-amount span {
          color: #70809a;
          font-size: 14px;
          font-weight: 600;
        }

        .price-billing {
          color: #7f8fa8;
          font-size: 13px;
          min-height: 18px;
        }

        .price-divider {
          border: 0;
          border-top: 1px solid #edf0f6;
          margin: 23px 0;
        }

        .price-features-title {
          font-size: 14px;
          font-weight: 800;
          margin-bottom: 17px;
        }

        .price-features {
          display: grid;
          gap: 15px;
          margin-bottom: 27px;
        }

        .price-feature {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          font-size: 14.5px;
          color: #4f5d78;
          line-height: 1.5;
        }

        .price-feature svg {
          color: #16a36b;
          flex-shrink: 0;
        }

        .price-feature.disabled {
          color: #b5bdcb;
        }

        .price-feature.disabled svg {
          color: #c5ccd7;
        }

        .price-card .price-btn {
          width: 100%;
          padding: 14px;
        }

        .price-btn-outline {
          border: 1px solid #d8e9f5;
          background: white;
          color: #079be8;
        }

        .price-btn-outline:hover {
          background: #e8f6ff;
          border-color: #079be8;
        }

        .price-assurance {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 27px;
          flex-wrap: wrap;
          padding: 0 0 80px;
        }

        .price-assurance span {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          font-weight: 700;
          color: #637390;
        }

        .price-assurance svg { color: #16a36b; }

        .price-section {
          padding: 85px 0;
        }

        .price-heading {
          text-align: center;
          max-width: 650px;
          margin: 0 auto 48px;
        }

        .price-heading h2 {
          font-family: 'Inter', sans-serif;
          font-size: clamp(29px, 4vw, 41px);
          letter-spacing: -1.5px;
          line-height: 1.2;
          margin: 16px 0;
          font-weight: 800;
        }

        .price-heading p {
          color: var(--muted);
          line-height: 1.75;
          font-size: 16.5px;
        }

        .price-use-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
        }

        .price-use-card {
          background: white;
          border: 1px solid #eaf0f8;
          border-radius: 19px;
          padding: 28px;
          transition: .3s;
        }

        .price-use-card:hover {
          transform: translateY(-6px);
          box-shadow: 0 15px 40px #304b7912;
        }

        .price-use-icon {
          width: 55px;
          height: 55px;
          display: grid;
          place-items: center;
          border-radius: 16px;
          background: #e8f6ff;
          color: #079be8;
          margin-bottom: 20px;
        }

        .price-use-card:nth-child(2) .price-use-icon {
          background: #e8f6ff;
          color: #087fc0;
        }

        .price-use-card:nth-child(3) .price-use-icon {
          background: #e8f9f0;
          color: #16a36b;
        }

        .price-use-card h3 {
          font-family: 'Inter', sans-serif;
          font-size: 19px;
          font-weight: 800;
          margin: 0 0 10px;
        }

        .price-use-card p {
          color: var(--muted);
          font-size: 14.5px;
          line-height: 1.7;
          margin: 0;
        }

        .price-faq-section { background: white; }

        .price-faq-list {
          max-width: 790px;
          margin: auto;
          display: grid;
          gap: 13px;
        }

        .price-faq {
          border: 1px solid #e9eef6;
          border-radius: 15px;
          overflow: hidden;
          transition: .25s;
        }

        .price-faq.open {
          border-color: #b9e3f8;
          box-shadow: 0 8px 25px #079be80b;
        }

        .price-faq-question {
          width: 100%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          text-align: left;
          padding: 20px 22px;
          border: none;
          background: white;
          color: var(--dark);
          font-family: inherit;
          font-size: 15.5px;
          font-weight: 700;
          cursor: pointer;
          gap: 15px;
        }

        .price-faq-question svg {
          color: #079be8;
          flex-shrink: 0;
          transition: .25s;
        }

        .price-faq.open .price-faq-question svg {
          transform: rotate(180deg);
        }

        .price-faq-answer {
          padding: 0 22px 20px;
          color: var(--muted);
          font-size: 14.5px;
          line-height: 1.75;
        }

        .price-cta {
          padding: 15px 0 95px;
        }

        .price-cta-inner {
          background: linear-gradient(120deg, #101a39, #079be8);
          border-radius: 25px;
          padding: 55px 35px;
          text-align: center;
          color: white;
          position: relative;
          overflow: hidden;
        }

        .price-cta-inner::before,
        .price-cta-inner::after {
          content: "";
          position: absolute;
          width: 220px;
          height: 220px;
          border-radius: 50%;
          border: 1px solid #ffffff20;
        }

        .price-cta-inner::before {
          top: -120px;
          left: -50px;
        }

        .price-cta-inner::after {
          bottom: -150px;
          right: -30px;
        }

        .price-cta-inner h2 {
          font-family: 'Inter', sans-serif;
          font-size: clamp(29px, 4vw, 40px);
          letter-spacing: -1.3px;
          margin: 18px 0 12px;
          font-weight: 800;
          position: relative;
          z-index: 1;
        }

        .price-cta-inner p {
          color: #d7e4ff;
          font-size: 16px;
          margin-bottom: 25px;
          position: relative;
          z-index: 1;
        }

        .price-cta-inner .price-btn {
          background: white;
          color: #079be8;
          position: relative;
          z-index: 1;
        }

        .price-footer {
          border-top: 1px solid #e7edf7;
          padding: 27px 0;
          display: flex;
          justify-content: space-between;
          gap: 20px;
          color: #6f7e99;
          font-size: 14px;
        }

        @media (max-width: 850px) {
          .price-nav { gap: 15px; }
          .price-plans { gap: 13px; }
          .price-card { padding: 23px 19px; }
          .price-amount strong { font-size: 36px; }
        }

        @media (max-width: 650px) {
          .price-shell {
            width: min(100% - 32px, 500px);
          }

          .price-header { height: 75px; }
          .price-nav { display: none; }

          .price-header > .price-btn {
            padding: 11px 13px;
          }

          .price-hero { padding: 65px 0 25px; }
          .price-hero h1 { letter-spacing: -1.7px; }
          .price-plans {
            grid-template-columns: 1fr;
            gap: 28px;
            padding-top: 35px;
          }

          .price-card { padding: 28px; }
          .price-assurance { gap: 15px; padding-bottom: 60px; }
          .price-section { padding: 65px 0; }
          .price-use-grid { grid-template-columns: 1fr; }
          .price-cta-inner { padding: 42px 23px; }
          .price-footer {
            flex-direction: column;
            text-align: center;
          }
        }


        /* KavachTag homepage brand alignment */
        .pricing-page {
          --primary: #079be8;
          --dark: #101a39;
          --muted: #71809c;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          background: #f7faff;
        }
        .price-brand {
          gap: 9px;
          font-family: 'Inter', sans-serif;
          font-size: 21px;
          font-weight: 800;
          letter-spacing: -0.7px;
        }
        .price-brand-logo {
          display: block;
          width: 48px;
          height: 48px;
          object-fit: contain;
          flex-shrink: 0;
        }
        .price-brand-name { display: inline-flex; }
        .price-brand-name span:first-child { color: #101a39; }
        .price-brand-name span:last-child { color: #079be8; }
        .price-brand .footer-logo { width: 36px; height: 36px; }
        .price-btn-primary {
          background: linear-gradient(110deg, #079be8, #087fc0);
          box-shadow: 0 7px 18px #079be82b;
        }
        .price-btn-primary:hover { box-shadow: 0 12px 25px #079be844; }
        .price-hero h1 span, .price-nav a:hover,
        .price-nav a.active { color: #079be8; }
        .price-toggle { background: #079be8; }
        .price-card.popular {
          border-color: #079be8;
          box-shadow: 0 18px 50px #079be81a;
        }
        .price-popular-tag {
          background: linear-gradient(110deg, #079be8, #087fc0);
          box-shadow: 0 5px 15px #079be844;
        }
        .price-plan-icon, .price-card.popular .price-plan-icon,
        .price-use-icon, .price-card.premium .price-plan-icon,
        .price-use-card:nth-child(2) .price-use-icon,
        .price-use-card:nth-child(3) .price-use-icon {
          background: #e8f6ff;
          color: #079be8;
        }
        .price-btn-outline { color: #087fc0; }
        .price-btn-outline:hover {
          background: #e8f6ff;
          border-color: #079be8;
        }
        .price-faq.open {
          border-color: #b9e3f8;
          box-shadow: 0 8px 25px #079be80b;
        }
        .price-faq-question svg { color: #079be8; }
        .price-cta-inner {
          background: linear-gradient(120deg, #101a39, #087fc0 65%, #079be8);
        }
        .price-cta-inner .price-btn { color: #087fc0; }
        .price-eyebrow {
          background: #e8f6ff;
          color: #087fc0;
        }
        @media (max-width: 650px) {
          .price-brand-logo { width: 42px; height: 42px; }
          .price-brand { font-size: 19px; }
        }

      `}</style>

      <div className="price-shell">

        {/* NAVBAR */}
        <header className="price-header">
          <a href="/" className="price-brand">
            <img
              src="/raksh-tag-shield-transparent.png"
              alt=""
              className="price-brand-logo"
            />
            <span className="price-brand-name">
              <span>Raksh</span><span>Tag</span>
            </span>
          </a>

          <nav className="price-nav">
            <a href="/">Home</a>
            <a href="/features">Features</a>
            <a href="/how-it-works">How It Works</a>
            <a href="/pricing" className="active">Pricing</a>
          </nav>

          <a href="/get-started" className="price-btn price-btn-primary">
            Get Started <ArrowRight size={17} />
          </a>
        </header>

        {/* HERO */}
        <section className="price-hero">
          <span className="price-eyebrow">
            <Sparkles size={14} /> SIMPLE & TRANSPARENT PRICING
          </span>

          <h1>
            Safety shouldn't be
            <br />
            <span>complicated or expensive.</span>
          </h1>

          <p>
            Choose a plan that fits your needs. Whether you're protecting
            your everyday essentials or your entire family, we've got you covered.
          </p>

          <div className="price-toggle-wrap">
            <span
              className={`price-toggle-label ${!yearly ? "selected" : ""}`}
              onClick={() => setYearly(false)}
            >
              Monthly
            </span>

            <button
              className={`price-toggle ${yearly ? "yearly" : ""}`}
              onClick={() => setYearly(!yearly)}
              aria-label="Toggle yearly billing"
            >
              <span />
            </button>

            <span
              className={`price-toggle-label ${yearly ? "selected" : ""}`}
              onClick={() => setYearly(true)}
            >
              Yearly
            </span>

            <span className="price-save">SAVE UP TO 20%</span>
          </div>
        </section>

        {/* PRICING CARDS */}
        <section className="price-plans">
          {plans.map((plan) => (
            <article
              className={`price-card ${plan.color}`}
              key={plan.name}
            >
              {plan.popular && (
                <span className="price-popular-tag">
                  <Star size={11} fill="white" /> MOST POPULAR
                </span>
              )}

              <div className="price-plan-icon">
                {plan.name === "Free" && <QrCode size={25} />}
                {plan.name === "Family" && <HeartHandshake size={25} />}
                {plan.name === "Premium" && <ShieldCheck size={25} />}
              </div>

              <h3>{plan.name}</h3>
              <div className="price-subtitle">{plan.subtitle}</div>

              <div className="price-amount">
                <strong>
                  ₹{yearly ? plan.yearly : plan.monthly}
                </strong>
                <span>/ month</span>
              </div>

              <div className="price-billing">
                {plan.monthly === 0
                  ? "Free forever"
                  : yearly
                    ? `₹${plan.yearly * 12} billed annually`
                    : "Billed monthly"}
              </div>

              <hr className="price-divider" />

              <div className="price-features-title">
                What's included
              </div>

              <div className="price-features">
                {plan.features.map((feature) => (
                  <div className="price-feature" key={feature}>
                    <CheckCircle2 size={16} />
                    {feature}
                  </div>
                ))}

                {plan.unavailable.map((feature) => (
                  <div
                    className="price-feature disabled"
                    key={feature}
                  >
                    <X size={16} />
                    {feature}
                  </div>
                ))}
              </div>

              <a
                href="/get-started"
                className={`price-btn ${
                  plan.popular
                    ? "price-btn-primary"
                    : "price-btn-outline"
                }`}
              >
                {plan.button} <ArrowRight size={16} />
              </a>
            </article>
          ))}
        </section>

        {/* ASSURANCE */}
        <div className="price-assurance">
          <span><CheckCircle2 size={17} /> Easy to get started</span>
          <span><LockKeyhole size={17} /> Privacy-focused</span>
          <span><ShieldCheck size={17} /> Secure QR profiles</span>
          <span><HeartHandshake size={17} /> Built for families</span>
        </div>
      </div>

      {/* USE CASES */}
      <section className="price-section">
        <div className="price-shell">
          <div className="price-heading">
            <span className="price-eyebrow">ONE PLAN. MANY POSSIBILITIES.</span>
            <h2>Protect more than just your belongings.</h2>
            <p>
              From everyday essentials to the people you love,
              KavachTag makes reconnecting easier.
            </p>
          </div>

          <div className="price-use-grid">
            <article className="price-use-card">
              <div className="price-use-icon">
                <Backpack size={28} />
              </div>
              <h3>Bags & Luggage</h3>
              <p>
                Attach a unique QR identity to backpacks, handbags
                and suitcases to make lost belongings easier to recover.
              </p>
            </article>

            <article className="price-use-card">
              <div className="price-use-icon">
                <Watch size={28} />
              </div>
              <h3>Child Safety</h3>
              <p>
                Create a QR safety profile for your child and
                attach it to a wristband for family outings and trips.
              </p>
            </article>

            <article className="price-use-card">
              <div className="price-use-icon">
                <KeyRound size={28} />
              </div>
              <h3>Everyday Essentials</h3>
              <p>
                Keep your keys and other personal belongings
                connected to a secure contact profile.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="price-section price-faq-section">
        <div className="price-shell">
          <div className="price-heading">
            <span className="price-eyebrow">
              <HelpCircle size={14} /> GOT QUESTIONS?
            </span>
            <h2>Frequently asked questions.</h2>
            <p>
              Everything you need to know about KavachTag plans and subscriptions.
            </p>
          </div>

          <div className="price-faq-list">
            {faqs.map((faq, index) => (
              <div
                className={`price-faq ${
                  openFaq === index ? "open" : ""
                }`}
                key={faq.question}
              >
                <button
                  className="price-faq-question"
                  onClick={() =>
                    setOpenFaq(openFaq === index ? -1 : index)
                  }
                >
                  {faq.question}
                  <ChevronDown size={19} />
                </button>

                {openFaq === index && (
                  <div className="price-faq-answer">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="price-cta">
        <div className="price-shell">
          <div className="price-cta-inner">
            <span className="price-eyebrow">
              <Sparkles size={14} /> YOUR SAFETY STARTS HERE
            </span>

            <h2>
              One small step.
              <br />
              A safer everyday life.
            </h2>

            <p>
              Create your first QR profile today. It's simple, quick and easy.
            </p>

            <a href="/get-started" className="price-btn">
              Get Started for Free <ArrowRight size={17} />
            </a>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="price-shell price-footer">
        <a href="/" className="price-brand" style={{ fontSize: 16 }}>
          <img
            src="/raksh-tag-shield-transparent.png"
            alt=""
            className="price-brand-logo footer-logo"
          />
          <span className="price-brand-name">
            <span>Raksh</span><span>Tag</span>
          </span>
        </a>

        <span>© {new Date().getFullYear()} KavachTag. All rights reserved.</span>
        <span>Made for a safer, more connected world.</span>
      </footer>
    </main>
  );
}
