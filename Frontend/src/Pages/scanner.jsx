import React, { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import {
  Phone, ShieldAlert, ShieldCheck, Heart, MapPin, ArrowUpRight,
  LockKeyhole, UserRound, CheckCircle2, Navigation, RefreshCw,
  LocateFixed, Siren, MessageCircle, Sparkles
} from "lucide-react";

function Brand() {
  return (
    <a className="brand" href="/" aria-label="RakshTag home">
      {/* Keep the existing RakshTag logo asset unchanged. */}
      <img src="/raksh-tag-shield-transparent.png" alt="RakshTag shield logo" />
      <span>Raksh<span className="brand-blue">Tag</span></span>
    </a>
  );
}

const QRScanPage = () => {
  const { publicToken } = useParams();
  const API_BASE_URL =
    import.meta.env.VITE_API_URL ||
    import.meta.env.VITE_BACKEND_URL ||
    "http://localhost:5000";

  const [item, setItem] = useState({
    name: "Verifying QR code...",
    owner: "RakshTag",
    type: "Safety profile",
  });
  const [location, setLocation] = useState(null);
  const [locationStatus, setLocationStatus] = useState("loading");
  const [scanStatus, setScanStatus] = useState("loading");
  const [scanError, setScanError] = useState("");
  const scanSubmitted = useRef(false);

  const submitScan = async (capturedLocation) => {
    if (scanSubmitted.current || !publicToken) return;
    scanSubmitted.current = true;
    setScanStatus("loading");

    try {
      const response = await axios.post(
        `${API_BASE_URL}tags/scan/${encodeURIComponent(publicToken)}`,
        { location: capturedLocation },
        { withCredentials: false }
      );

      const result = response.data;
      if (result.active === false) {
        setScanStatus("inactive");
        setScanError(result.message || "This RakshTag is inactive.");
        return;
      }

      const tag = result.data || {};
      setItem({
        name: tag.itemName || "Registered safety tag",
        owner: "Registered with RakshTag",
        type: tag.itemType || "Safety profile",
      });
      setScanStatus("success");
    } catch (error) {
      scanSubmitted.current = false;
      setScanStatus("error");
      setScanError(
        error.response?.data?.message ||
        error.message ||
        "Unable to register this QR scan."
      );
    }
  };

  const getLocation = () => {
    if (!navigator.geolocation) {
      setLocationStatus("unsupported");
      submitScan(null);
      return;
    }

    setLocationStatus("loading");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const { latitude, longitude, accuracy } = coords;
        const capturedLocation = { latitude, longitude, accuracy };
        setLocation({
          ...capturedLocation,
          mapsUrl: `https://www.google.com/maps?q=${latitude},${longitude}`,
        });
        setLocationStatus("success");
        submitScan(capturedLocation);
      },
      (error) => {
        setLocationStatus(
          error.code === error.PERMISSION_DENIED ? "denied" : "error"
        );
        // The scan is still registered when location permission is declined.
        submitScan(null);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  useEffect(() => {
    if (!publicToken) {
      setScanStatus("error");
      setScanError("QR token is missing. Please scan a valid RakshTag QR code.");
      return;
    }
    getLocation();
    // Register once when this QR page is opened.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [publicToken]);

  const handleEmergency = () => {
    window.location.href = "tel:112";
  };

  const scanMessage =
    scanStatus === "success"
      ? "The scan has been registered. The guardian has been alerted if their dashboard is connected."
      : scanStatus === "loading"
      ? "Please wait while we securely verify this safety tag."
      : scanError || "Please try scanning this QR code again.";

  return (
    <div className="qr-scan-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');

        .qr-scan-page {
          --navy: #142238;
          --muted: #657286;
          --blue: #079be8;
          min-height: 100vh;
          color: var(--navy);
          background:
            radial-gradient(ellipse at 0% 8%, rgba(255, 205, 135, .16), transparent 34%),
            radial-gradient(ellipse at 100% 72%, rgba(7, 155, 232, .13), transparent 35%),
            linear-gradient(145deg, #fffaf0 0%, #f5fbff 56%, #eaf8ff 100%);
          font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          position: relative;
          overflow: hidden;
          isolation: isolate;
        }
        .qr-scan-page * { box-sizing: border-box; }
        .ambient { position:absolute; z-index:-1; border-radius:50%; border:20px solid rgba(7,155,232,.07); pointer-events:none; }
        .ambient-one { width:270px; height:270px; top:-130px; right:-80px; }
        .ambient-two { width:360px; height:360px; bottom:-220px; left:-170px; }
        .scan-header {
          min-height:76px; padding:12px max(22px, calc((100% - 1040px)/2));
          display:flex; align-items:center; justify-content:space-between; gap:16px;
          background:rgba(255,255,255,.88); border-bottom:1px solid rgba(25,54,83,.09);
          backdrop-filter:blur(16px);
        }
        .brand { display:inline-flex; align-items:center; gap:9px; text-decoration:none; color:var(--navy); font-size:25px; font-weight:800; letter-spacing:-1px; white-space:nowrap; }
        .brand img { width:43px; height:43px; object-fit:contain; display:block; }
        .brand-blue { color:#079be8; }
        .portal-pill { display:flex; align-items:center; gap:9px; padding:9px 14px; border-radius:10px; background:#f0f3f7; color:#344154; font-size:13px; font-weight:600; }
        .portal-dot { width:9px; height:9px; border-radius:50%; background:#e65b68; box-shadow:0 0 0 4px rgba(230,91,104,.1); }
        .scan-main { width:100%; max-width:590px; padding:32px 20px 42px; margin:0 auto; }
        .welcome-banner {
          display:flex; align-items:center; gap:15px; padding:18px 19px; margin-bottom:25px;
          border:1px solid #f0c98f; border-radius:18px;
          background:linear-gradient(110deg,#fff2dc,#fff8ec);
          box-shadow:0 8px 22px rgba(151,103,39,.09);
          animation:enter .55s ease both;
        }
        .welcome-icon { width:52px; height:52px; flex:0 0 52px; display:grid; place-items:center; border-radius:15px; color:#dc7c37; background:#ffe6c5; }
        .welcome-banner h1 { margin:0 0 5px; font-size:clamp(19px,4vw,25px); line-height:1.2; font-weight:900; letter-spacing:-.7px; }
        .welcome-banner p { margin:0; color:#554a3c; font-size:13.5px; line-height:1.5; }
        .profile-card {
          display:flex; align-items:center; gap:17px; padding:19px; margin-bottom:24px;
          border:1px solid rgba(255,255,255,.95); border-radius:23px;
          background:rgba(255,255,255,.88); box-shadow:0 12px 32px rgba(30,56,85,.10);
          animation:enter .65s .08s ease both;
        }
        .profile-avatar {
          width:112px; height:112px; flex:0 0 112px; display:grid; place-items:center;
          border-radius:50%; padding:5px; background:linear-gradient(140deg,#4cc5e8,#fff,#ed8d9e);
          box-shadow:0 5px 16px rgba(7,155,232,.13);
        }
        .profile-avatar-inner { width:100%; height:100%; display:grid; place-items:center; border-radius:50%; background:linear-gradient(145deg,#eaf7ff,#dcefff); color:#087fc0; border:3px solid white; }
        .profile-info { min-width:0; flex:1; }
        .profile-info h2 { margin:0 0 4px; font-size:27px; line-height:1.15; font-weight:850; letter-spacing:-.8px; overflow-wrap:anywhere; }
        .profile-type { margin:0 0 12px; font-size:14px; color:#28364a; }
        .scan-state {
          display:inline-flex; align-items:center; gap:6px; padding:7px 11px;
          border-radius:30px; color:#fff; background:linear-gradient(100deg,#ed5b57,#f28b42);
          box-shadow:0 4px 12px rgba(231,100,75,.2); font-size:11px; font-weight:800; letter-spacing:.25px;
        }
        .scan-state.success { background:linear-gradient(100deg,#14a96d,#29c985); box-shadow:0 4px 12px rgba(20,169,109,.18); }
        .scan-state.pending { background:linear-gradient(100deg,#328bdc,#13b4d4); }
        .profile-note { margin:9px 0 0; color:#5d6878; font-size:12.5px; line-height:1.45; }
        .action-stack { display:grid; gap:15px; margin-bottom:25px; }
        .action-card {
          width:100%; min-height:91px; display:flex; align-items:center; gap:15px;
          padding:15px 17px; border:0; border-radius:19px; color:#fff; text-align:left;
          font-family:inherit; cursor:pointer; position:relative; overflow:hidden;
          box-shadow:0 9px 20px rgba(22,67,110,.18), inset 0 1px 0 rgba(255,255,255,.35);
          transition:transform .2s ease, box-shadow .2s ease;
        }
        .action-card:hover { transform:translateY(-3px); box-shadow:0 13px 25px rgba(22,67,110,.22), inset 0 1px 0 rgba(255,255,255,.35); }
        .action-card:active { transform:scale(.985); }
        .action-card:disabled { opacity:.72; cursor:wait; }
        .action-card:before { content:""; position:absolute; width:150px; height:150px; border-radius:50%; border:1px solid rgba(255,255,255,.15); right:-70px; top:-75px; }
        .call-action { background:linear-gradient(105deg,#2765e9,#06b9d9); }
        .location-action { background:linear-gradient(105deg,#f05b3f,#ffad2f); }
        .action-icon { width:57px; height:57px; flex:0 0 57px; display:grid; place-items:center; border-radius:16px; background:rgba(255,255,255,.2); border:1px solid rgba(255,255,255,.32); box-shadow:inset 0 1px 3px rgba(255,255,255,.18); }
        .action-copy { min-width:0; flex:1; position:relative; z-index:1; }
        .action-copy strong { display:block; margin-bottom:4px; font-size:18px; line-height:1.2; font-weight:800; letter-spacing:-.3px; }
        .action-copy span { display:block; color:rgba(255,255,255,.91); font-size:12.5px; line-height:1.45; }
        .action-tag { align-self:flex-start; flex-shrink:0; padding:6px 10px; border-radius:20px; background:rgba(255,255,255,.78); color:#15517b; font-size:11px; font-weight:800; white-space:nowrap; }
        .location-action .action-tag { color:#92501f; }
        .location-panel {
          margin:0 0 23px; padding:15px 17px; border:1px solid #d9eaf6; border-radius:17px;
          background:rgba(255,255,255,.76); box-shadow:0 7px 20px rgba(32,69,101,.05);
        }
        .location-heading { display:flex; align-items:center; gap:11px; }
        .location-symbol { width:42px; height:42px; flex:0 0 42px; display:grid; place-items:center; border-radius:13px; color:#087fc0; background:#e5f5ff; }
        .location-copy { flex:1; min-width:0; }
        .location-copy h3 { margin:0 0 4px; font-size:14px; font-weight:800; }
        .location-copy p { margin:0; color:#718096; font-size:12px; line-height:1.45; }
        .location-success { color:#14966b!important; }
        .location-error { color:#d6534e!important; }
        .location-details { padding-top:13px; margin-top:13px; border-top:1px solid #e7eef5; }
        .coordinates { display:flex; justify-content:space-between; gap:12px; margin:6px 0; }
        .coordinates span { color:#718096; font-size:11px; font-weight:800; letter-spacing:.6px; }
        .coordinates strong { color:#26364b; font-size:12px; text-align:right; overflow-wrap:anywhere; }
        .accuracy-note { margin:9px 0 0; color:#758297; font-size:11px; }
        .map-link { display:inline-flex; align-items:center; gap:7px; margin-top:10px; color:#087fc0; font-size:12px; font-weight:800; text-decoration:none; }
        .retry-location { display:inline-flex; align-items:center; gap:7px; margin-top:12px; padding:0; border:0; background:none; color:#087fc0; font:700 12px Inter,sans-serif; cursor:pointer; }
        .retry-location:disabled { opacity:.6; cursor:wait; }
        .spin { animation:spin 1s linear infinite; }
        .support-message { text-align:center; padding:3px 10px 0; }
        .tagline { margin:0 auto 10px; max-width:440px; font-size:23px; line-height:1.35; font-weight:800; font-style:italic; letter-spacing:-.7px; }
        .tagline-underline { width:150px; height:7px; margin:0 auto 19px; border-top:4px solid #188451; border-radius:50%; transform:rotate(-4deg); }
        .support-message p { margin:0; color:#58677a; font-size:12.5px; line-height:1.7; }
        .privacy-note { display:flex; align-items:flex-start; justify-content:center; gap:7px; margin:15px auto 0; max-width:470px; color:#778397; font-size:11px; line-height:1.55; }
        .privacy-note svg { flex-shrink:0; margin-top:1px; }
        .scan-footer { padding:17px 15px 22px; text-align:center; color:#8290a2; font-size:11px; }
        .scan-footer p { margin:0 0 4px; }
        @keyframes enter { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
        @keyframes spin { to { transform:rotate(360deg); } }
        @media (min-width:760px) {
          .scan-main { padding-top:43px; }
          .welcome-banner { padding:20px 23px; }
          .profile-card { padding:22px; }
        }
        @media (max-width:480px) {
          .scan-header { min-height:66px; padding:9px 15px; }
          .brand { font-size:21px; gap:7px; }
          .brand img { width:37px; height:37px; }
          .portal-pill { padding:7px 9px; gap:6px; font-size:10px; }
          .scan-main { padding:22px 14px 28px; }
          .welcome-banner { padding:14px 13px; gap:11px; border-radius:15px; margin-bottom:17px; }
          .welcome-icon { width:43px; height:43px; flex-basis:43px; border-radius:13px; }
          .welcome-banner h1 { font-size:18px; }
          .welcome-banner p { font-size:11.5px; }
          .profile-card { gap:12px; padding:14px; border-radius:19px; margin-bottom:18px; }
          .profile-avatar { width:88px; height:88px; flex-basis:88px; }
          .profile-info h2 { font-size:23px; }
          .profile-type { font-size:12px; margin-bottom:9px; }
          .scan-state { font-size:9px; padding:6px 8px; }
          .profile-note { font-size:10.5px; }
          .action-stack { gap:12px; margin-bottom:19px; }
          .action-card { min-height:82px; padding:12px; gap:11px; border-radius:16px; }
          .action-icon { width:48px; height:48px; flex-basis:48px; border-radius:14px; }
          .action-copy strong { font-size:15px; }
          .action-copy span { font-size:10.5px; }
          .action-tag { font-size:9px; padding:5px 7px; }
          .location-panel { padding:13px; margin-bottom:19px; }
          .tagline { font-size:20px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .qr-scan-page *, .qr-scan-page *:before, .qr-scan-page *:after {
            animation-duration:.01ms!important; animation-iteration-count:1!important; transition-duration:.01ms!important;
          }
        }
      `}</style>

      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      <header className="scan-header">
        <Brand />
        <div className="portal-pill">
          <span className="portal-dot" />
          Emergency Assistance Portal
        </div>
      </header>

      <main className="scan-main">
        <section className="welcome-banner">
          <div className="welcome-icon"><ShieldAlert size={31} /></div>
          <div>
            <h1>FOUND A LOST PERSON?</h1>
            <p>Thank you for scanning! Let’s get them home safely.</p>
          </div>
        </section>

        <section className="profile-card" aria-live="polite">
          <div className="profile-avatar">
            <div className="profile-avatar-inner">
              <UserRound size={43} />
            </div>
          </div>
          <div className="profile-info">
            <h2>{scanStatus === "success" ? item.name : "RakshTag Profile"}</h2>
            <p className="profile-type">
              {scanStatus === "success" ? item.type : "Safety tag verification"}
            </p>
            <span className={`scan-state ${scanStatus === "success" ? "success" : scanStatus === "loading" ? "pending" : ""}`}>
              {scanStatus === "success" ? <><CheckCircle2 size={13} /> SCAN REGISTERED</> :
                scanStatus === "loading" ? <><RefreshCw size={12} className="spin" /> VERIFYING QR CODE</> :
                <><ShieldAlert size={13} /> {scanStatus === "inactive" ? "TAG INACTIVE" : "SCAN NEEDS ATTENTION"}</>}
            </span>
            <p className="profile-note">{scanMessage}</p>
          </div>
        </section>

        <section className="action-stack" aria-label="Emergency actions">
          <button className="action-card call-action" onClick={handleEmergency}>
            <span className="action-icon"><Phone size={30} fill="currentColor" /></span>
            <span className="action-copy">
              <strong>Call Emergency Services</strong>
              <span>Connect directly to India’s emergency number 112</span>
            </span>
            <span className="action-tag">Tap to Call</span>
          </button>

          <button
            className="action-card location-action"
            onClick={getLocation}
            disabled={locationStatus === "loading"}
          >
            <span className="action-icon"><MapPin size={30} fill="currentColor" /></span>
            <span className="action-copy">
              <strong>Share Live Location</strong>
              <span>Send the exact GPS pin with this scan to the family</span>
            </span>
            <span className="action-tag">{locationStatus === "success" ? "Shared" : "Tap to Share"}</span>
          </button>
        </section>

        <section className="location-panel">
          <div className="location-heading">
            <div className="location-symbol"><LocateFixed size={21} /></div>
            <div className="location-copy">
              <h3>Your current location</h3>
              {locationStatus === "loading" && <p>Requesting location permission…</p>}
              {locationStatus === "success" && <p className="location-success"><CheckCircle2 size={13} style={{display:"inline",verticalAlign:"-2px"}} /> Location captured successfully</p>}
              {locationStatus === "denied" && <p className="location-error">Location permission was denied. Tap Share Live Location and allow access when prompted.</p>}
              {(locationStatus === "error" || locationStatus === "unsupported") && <p className="location-error">{locationStatus === "unsupported" ? "This browser does not support location sharing." : "We couldn’t access your location. Please try again."}</p>}
            </div>
          </div>

          {locationStatus === "success" && location && (
            <div className="location-details">
              <div className="coordinates"><span>LATITUDE</span><strong>{location.latitude.toFixed(6)}</strong></div>
              <div className="coordinates"><span>LONGITUDE</span><strong>{location.longitude.toFixed(6)}</strong></div>
              <p className="accuracy-note"><Navigation size={11} style={{display:"inline",verticalAlign:"-2px"}} /> Estimated accuracy: ±{Math.round(location.accuracy)} metres</p>
              <a href={location.mapsUrl} target="_blank" rel="noopener noreferrer" className="map-link">
                <MapPin size={14} /> View shared location on map <ArrowUpRight size={13} />
              </a>
            </div>
          )}

          {locationStatus !== "success" && locationStatus !== "unsupported" && (
            <button className="retry-location" onClick={getLocation} disabled={locationStatus === "loading"}>
              {locationStatus === "loading" ? <><RefreshCw size={13} className="spin" /> Requesting permission…</> : <><MapPin size={13} /> Try location permission again</>}
            </button>
          )}
          {locationStatus === "denied" && (
            <p className="accuracy-note">If access was permanently blocked, enable Location for this site in your browser settings, then try again.</p>
          )}
        </section>

        <section className="support-message">
          <h2 className="tagline">“Safety for Your Loved Ones,<br /> Anywhere, Anytime”</h2>
          <div className="tagline-underline" />
          <p>Your quick action can make a difference. Thank you for helping.</p>
          <p>Need help? Contact RakshTag Support.</p>
        </section>

        <div className="privacy-note">
          <LockKeyhole size={14} />
          <span>Your location is shared only with your permission. The scan can still be registered if you decline location access.</span>
        </div>
      </main>

      <footer className="scan-footer">
        <p>Helping people reconnect, one scan at a time.</p>
        <span>© 2026 RakshTag</span>
      </footer>
    </div>
  );
};

export default QRScanPage;
