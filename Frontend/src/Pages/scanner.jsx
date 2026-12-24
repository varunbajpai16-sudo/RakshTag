import React, { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { Phone, ShieldAlert, ShieldCheck, Heart, MapPin, ArrowUpRight, LockKeyhole, UserRound, CheckCircle2, Sparkles, Navigation, RefreshCw, LocateFixed } from "lucide-react";

function Brand() {
  return <a className="brand" href="/" aria-label="RakshTag home"><img src="/raksh-tag-shield-transparent.png" alt="RakshTag shield logo" /><span>Raksh<span className="brand-blue">Tag</span></span></a>;
}

const QRScanPage = () => {
  const { publicToken } = useParams();
  const API_BASE_URL = import.meta.env.VITE_API_URL || import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

  const [item, setItem] = useState({ name: "Verifying QR code...", owner: "RakshTag", type: "Safety profile" });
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
      // This assumes the tag router is mounted at /api/tags.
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
      setScanError(error.response?.data?.message || error.message || "Unable to register this QR scan.");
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
        setLocation({ ...capturedLocation, mapsUrl: `https://www.google.com/maps?q=${latitude},${longitude}` });
        setLocationStatus("success");
        submitScan(capturedLocation);
      },
      (error) => {
        setLocationStatus(error.code === error.PERMISSION_DENIED ? "denied" : "error");
        // The QR scan is still registered even if the scanner declines location access.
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

  const handleEmergency = () => { window.location.href = "tel:112"; };

  return <div className="qr-scan-page">
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
      .qr-scan-page{--navy:#101a39;--blue:#079be8;--blue-dark:#087fc0;--muted:#71809c;min-height:100vh;position:relative;overflow:hidden;isolation:isolate;color:var(--navy);background:radial-gradient(ellipse at 10% 10%,rgba(7,155,232,.10),transparent 35%),radial-gradient(ellipse at 90% 45%,rgba(7,155,232,.09),transparent 35%),#f7faff;font-family:Inter,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
      .qr-scan-page *{box-sizing:border-box}.ambient{position:absolute;z-index:-1;border-radius:50%;filter:blur(3px);pointer-events:none;animation:ambientFloat 12s ease-in-out infinite alternate}.ambient-one{width:350px;height:350px;background:rgba(7,155,232,.09);top:130px;left:-180px}.ambient-two{width:300px;height:300px;background:rgba(7,155,232,.10);right:-150px;top:500px;animation-delay:-5s}.ambient-three{width:200px;height:200px;background:rgba(8,127,192,.07);bottom:50px;left:15%;animation-delay:-8s}@keyframes ambientFloat{to{transform:translate(35px,-35px) scale(1.15)}}
      .brand{display:inline-flex;align-items:center;gap:10px;text-decoration:none;flex-shrink:0;min-width:max-content;color:var(--navy);font-size:clamp(22px,2.2vw,28px);font-weight:800;letter-spacing:-1px}.brand img{width:46px;height:46px;object-fit:contain;display:block}.brand-blue,.footer-brand span span{color:var(--blue)}
      .scan-header{min-height:76px;padding:10px 7%;display:flex;align-items:center;justify-content:space-between;background:rgba(255,255,255,.88);backdrop-filter:blur(18px);border-bottom:1px solid #e1eaf9;position:relative;z-index:5;animation:headerEnter .7s ease both}@keyframes headerEnter{from{opacity:0;transform:translateY(-18px)}to{opacity:1;transform:translateY(0)}}
      .verified-tag{display:flex;align-items:center;gap:7px;color:#087fc0;background:#e8f6ff;border:1px solid #ccecff;padding:8px 14px;border-radius:30px;font-size:13.5px;font-weight:700}.verified-tag svg{animation:verifiedSpin 5s linear infinite}@keyframes verifiedSpin{0%,85%,100%{transform:rotate(0)}90%{transform:rotate(-15deg)}95%{transform:rotate(15deg)}}
      .scan-main{padding:55px 20px 70px;position:relative}.scan-content{width:100%;max-width:590px;margin:auto}.scan-hero{text-align:center;margin-bottom:35px;animation:heroEnter .9s cubic-bezier(.2,.8,.2,1) both}@keyframes heroEnter{from{opacity:0;transform:translateY(35px)}to{opacity:1;transform:translateY(0)}}
      .scan-success-icon{width:72px;height:72px;border-radius:24px;background:linear-gradient(145deg,#e6f6ff,#d9efff);display:grid;place-items:center;margin:0 auto 22px;position:relative;box-shadow:0 10px 30px rgba(7,155,232,.12);animation:iconFloat 3s ease-in-out infinite}.scan-success-icon:before,.scan-success-icon:after{content:"";position:absolute;inset:-7px;border:1px solid rgba(7,155,232,.22);border-radius:29px;animation:iconRipple 3s ease-out infinite}.scan-success-icon:after{animation-delay:1.5s}.scan-shield-logo{width:100%;height:100%;object-fit:contain;display:block}@keyframes iconRipple{0%{transform:scale(.9);opacity:.8}100%{transform:scale(1.4);opacity:0}}@keyframes iconFloat{50%{transform:translateY(-7px) rotate(3deg)}}
      .scan-eyebrow,.section-label{color:var(--blue-dark);font-size:12.5px;font-weight:800;letter-spacing:1.7px}.scan-hero h1{font-size:clamp(32px,5vw,44px);line-height:1.2;letter-spacing:-1.7px;margin:13px 0;font-weight:800}.scan-hero h1 span{display:block;background:linear-gradient(90deg,#087fc0,#079be8,#087fc0);background-size:200% auto;-webkit-background-clip:text;background-clip:text;color:transparent;animation:gradientText 5s linear infinite}@keyframes gradientText{to{background-position:200% center}}.scan-hero>p{max-width:460px;margin:0 auto;color:var(--muted);font-size:16px;line-height:1.75}
      .found-profile{padding:21px;background:rgba(255,255,255,.9);backdrop-filter:blur(14px);border:1px solid #e1eaf9;border-radius:22px;box-shadow:0 15px 40px rgba(28,55,105,.055);margin-bottom:24px;animation:cardEnter .8s .15s both;transition:.3s ease}.found-profile:hover{transform:translateY(-4px);box-shadow:0 20px 45px rgba(28,55,105,.1)}@keyframes cardEnter{from{opacity:0;transform:translateY(25px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}.profile-top{display:flex;align-items:center;gap:14px}.profile-avatar{width:55px;height:55px;display:grid;place-items:center;border-radius:17px;background:linear-gradient(145deg,#eaf7ff,#d9efff);color:var(--blue-dark);transition:.3s}.found-profile:hover .profile-avatar{transform:rotate(-8deg) scale(1.06)}.profile-info{flex:1}.profile-info>span{font-size:11.5px;font-weight:800;letter-spacing:1px;color:#76849c}.profile-info h2{font-size:19px;margin:4px 0;font-weight:800}.profile-info p{margin:0;color:var(--muted);font-size:14px}.profile-verified{color:#087fc0;background:#e8f6ff;width:34px;height:34px;display:grid;place-items:center;border-radius:50%}.profile-divider{height:1px;background:#edf0f6;margin:18px 0}.profile-owner{display:flex;align-items:center;justify-content:space-between}.profile-owner span,.profile-owner strong{display:block}.profile-owner span{color:#76849c;font-size:13px;margin-bottom:4px}.profile-owner strong{font-size:15px}.profile-owner-icon{color:#8995a9}
      .finder-location{padding:19px;margin:0 0 34px;border:1px solid #cfeaff;border-radius:19px;background:linear-gradient(135deg,#fff,#edf8ff);box-shadow:0 10px 25px rgba(7,155,232,.05);animation:cardEnter .8s .3s both;transition:.3s}.finder-location:hover{transform:translateY(-3px);box-shadow:0 15px 30px rgba(7,155,232,.09)}.finder-location-header{display:flex;align-items:center;gap:13px}.finder-location-icon{width:45px;height:45px;display:grid;place-items:center;border-radius:14px;background:#e1f3ff;color:var(--blue-dark);animation:locationPulse 2s infinite;flex-shrink:0}@keyframes locationPulse{50%{box-shadow:0 0 0 8px rgba(7,155,232,0)}}.finder-location-info{flex:1}.finder-location-info h3{margin:0 0 5px;font-size:16px;font-weight:800}.finder-location-info p{margin:0;color:#71809c;font-size:13.5px}.location-success{display:flex;align-items:center;gap:5px;color:#159866!important}.location-error{color:#df554e!important}.location-details{margin-top:17px;padding-top:15px;border-top:1px solid #e4ebf7;animation:composerEnter .4s ease both}.coordinates{display:flex;justify-content:space-between;gap:10px;margin-bottom:10px}.coordinates span{color:#76849c;font-size:12px;font-weight:800;letter-spacing:.8px}.coordinates strong{color:#263653;font-size:14px;font-weight:700;text-align:right;overflow-wrap:anywhere}.accuracy-note{margin:8px 0 0;font-size:12px;color:#76849c}.view-map-btn{width:100%;display:flex;align-items:center;justify-content:center;gap:8px;margin-top:15px;padding:13px;border-radius:11px;text-decoration:none;background:var(--blue);color:white;font-size:14px;font-weight:700;transition:.25s}.view-map-btn:hover{background:var(--blue-dark);transform:translateY(-2px);box-shadow:0 8px 18px rgba(7,155,232,.2)}.retry-location{border:0;background:transparent;color:var(--blue-dark);display:flex;align-items:center;gap:7px;font:700 14px Inter,sans-serif;cursor:pointer;margin:15px 0 0;padding:5px 0}.retry-location:disabled{opacity:.65;cursor:wait}.spin-icon{animation:spin 1.2s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}
      .contact-section{margin-bottom:25px}.section-heading{margin-bottom:19px;animation:heroEnter .7s .3s both}.section-heading h2{font-size:25px;letter-spacing:-.6px;margin:7px 0 5px;font-weight:800}.section-heading p{color:var(--muted);font-size:15px;margin:0}.action-card{width:100%;min-height:94px;padding:17px;display:flex;align-items:center;gap:15px;text-align:left;border:1px solid #e5edf6;border-radius:18px;background:rgba(255,255,255,.94);margin-bottom:13px;cursor:pointer;font-family:inherit;position:relative;overflow:hidden;transition:transform .3s,box-shadow .3s,border-color .3s;opacity:0;animation:actionEnter .7s forwards}.action-card:nth-of-type(1){animation-delay:.4s}.action-card:nth-of-type(2){animation-delay:.55s}.action-card:nth-of-type(3){animation-delay:.7s}@keyframes actionEnter{from{opacity:0;transform:translateY(25px)}to{opacity:1;transform:translateY(0)}}.action-card:before{content:"";position:absolute;width:120px;height:120px;border-radius:50%;background:rgba(7,155,232,.045);right:-60px;top:-70px;transition:.4s}.action-card:hover:before{transform:scale(2.2)}.action-card:hover{transform:translateY(-5px) scale(1.01);box-shadow:0 16px 30px rgba(30,60,110,.09);border-color:#b9e3fa}.action-card:active{transform:scale(.985)}.action-icon{width:53px;height:53px;border-radius:16px;display:grid;flex-shrink:0;place-items:center;position:relative;z-index:1;transition:transform .35s}.action-card:hover .action-icon{transform:scale(1.12) rotate(-7deg)}.call-icon{background:#e4f4ff;color:var(--blue-dark)}.message-icon{background:#e9faf2;color:#159866}.emergency-icon{background:#fff0ee;color:#e34b43;animation:emergencyGlow 2.3s ease-in-out infinite}@keyframes emergencyGlow{50%{box-shadow:0 0 0 7px rgba(227,75,67,0)}}.action-details{flex:1;position:relative;z-index:1}.action-details h3{margin:0 0 5px;font-size:17px;font-weight:800;color:var(--navy)}.action-details p{margin:0;color:#687690;font-size:13.5px;line-height:1.5}.action-arrow{color:#9aa7bb;position:relative;z-index:1;transition:.3s}.action-card:hover .action-arrow{color:var(--blue-dark);transform:translate(4px,-4px)}
      .message-composer{padding:18px;background:rgba(255,255,255,.97);border:1px solid #dceaf7;border-radius:17px;margin:-2px 0 15px;animation:composerEnter .35s ease both;box-shadow:0 12px 25px rgba(30,60,110,.05)}@keyframes composerEnter{from{opacity:0;transform:translateY(-12px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}.message-composer label{display:block;font-size:12px;font-weight:700;margin-bottom:9px}.message-composer textarea{width:100%;resize:vertical;min-height:85px;border:1px solid #e2e8f2;border-radius:11px;padding:12px;outline:none;font:400 13px Inter,sans-serif;color:#263653;transition:.25s}.message-composer textarea:focus{border-color:var(--blue);box-shadow:0 0 0 4px rgba(7,155,232,.1)}.send-message-btn{width:100%;border:0;background:linear-gradient(120deg,var(--blue-dark),var(--blue));color:white;border-radius:11px;padding:13px;margin-top:11px;display:flex;justify-content:center;align-items:center;gap:9px;font-size:13px;font-weight:700;cursor:pointer;box-shadow:0 6px 15px rgba(7,155,232,.18);transition:.25s}.send-message-btn:hover:not(:disabled){transform:translateY(-2px);box-shadow:0 10px 22px rgba(7,155,232,.25)}.send-message-btn:disabled{opacity:.5;cursor:not-allowed}
      .location-card{display:flex;gap:14px;padding:19px;border-radius:18px;background:linear-gradient(120deg,#edf7ff,#f5faff);border:1px solid #d6ebfa;margin-top:25px;animation:cardEnter .8s .85s both;transition:.3s}.location-card:hover{transform:translateX(4px);box-shadow:0 10px 25px rgba(7,155,232,.07)}.location-icon{width:40px;height:40px;display:grid;flex-shrink:0;place-items:center;color:var(--blue-dark);background:white;border-radius:12px}.location-card h3{font-size:15px;margin:1px 0 6px;font-weight:800}.location-card p{color:#61718e;font-size:13.5px;line-height:1.65;margin:0}.privacy-note{display:flex;align-items:flex-start;gap:10px;margin:24px 5px 0;color:#6f7e98;animation:heroEnter .8s 1s both}.privacy-note svg{flex-shrink:0;margin-top:2px}.privacy-note p{font-size:13px;line-height:1.65;margin:0}.scan-thankyou{display:flex;align-items:center;justify-content:center;gap:8px;margin-top:30px;color:var(--blue-dark);font-size:14px;font-weight:700;animation:heroEnter .8s 1.1s both}.scan-thankyou svg{animation:heartBeat 1.8s ease-in-out infinite}@keyframes heartBeat{0%,100%{transform:scale(1)}15%{transform:scale(1.25)}30%{transform:scale(1)}45%{transform:scale(1.15)}}
      .scan-footer{padding:25px 15px;text-align:center;background:rgba(255,255,255,.9);backdrop-filter:blur(12px);border-top:1px solid #e5edf6;position:relative}.footer-brand{display:flex;align-items:center;justify-content:center;gap:8px;color:var(--navy);font-size:16px;font-weight:800;letter-spacing:-.4px}.footer-brand img{width:27px;height:27px;object-fit:contain}.scan-footer p{font-size:13px;color:#76849c;margin:8px 0}.scan-footer>span{color:#8c98ad;font-size:12px}
      @media(max-width:600px){.scan-header{min-height:65px;padding:8px 18px}.brand{font-size:21px;gap:8px}.brand img{width:40px;height:40px}.verified-tag{padding:7px 10px;font-size:10px}.scan-main{padding:38px 16px 50px}.scan-hero{margin-bottom:28px}.scan-hero h1{font-size:32px}.found-profile{padding:17px}.finder-location{padding:16px}.action-card{padding:14px;min-height:86px;gap:12px}.action-icon{width:47px;height:47px}.action-details h3{font-size:14px}.action-details p{font-size:10px}}
      @media(prefers-reduced-motion:reduce){.qr-scan-page *,.qr-scan-page *:before,.qr-scan-page *:after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}
    `}</style>

    <div className="ambient ambient-one" /><div className="ambient ambient-two" /><div className="ambient ambient-three" />
    <header className="scan-header"><Brand /><div className="verified-tag"><ShieldCheck size={15} />{scanStatus === "success" ? "Verified QR" : "QR Safety Check"}</div></header>
    <main className="scan-main"><div className="scan-content">
      <section className="scan-hero">
        <div className="scan-success-icon"><img src="/raksh-tag-shield-transparent.png" alt="RakshTag Safety" className="scan-shield-logo" /></div>
        <span className="scan-eyebrow"><Sparkles size={12} style={{display:"inline",verticalAlign:"middle"}} /> YOU SCANNED A SAFETY QR</span>
        <h1>You've found a way<span> to help someone.</span></h1>
        <p>This QR code is connected to a registered safety profile. Choose an option below to help contact their family.</p>
      </section>
      <section className="found-profile" aria-live="polite">
        <div className="profile-top">
          <div className="profile-avatar"><ShieldCheck size={26} /></div>
          <div className="profile-info">
            <span>QR SCAN STATUS</span>
            <h2>{scanStatus === "success" ? "Scan registered" : scanStatus === "loading" ? "Verifying QR code..." : scanStatus === "inactive" ? "Tag inactive" : "Unable to verify QR"}</h2>
            <p>{scanStatus === "success" ? "The registered family has been notified if their dashboard is connected." : scanStatus === "loading" ? "Please wait while we securely verify this tag." : scanError}</p>
          </div>
          <div className="profile-verified"><ShieldCheck size={19} /></div>
        </div>
      </section>
      {scanStatus === "success" && <section className="found-profile"><div className="profile-top">
        <div className="profile-avatar"><UserRound size={28} /></div><div className="profile-info"><span>REGISTERED PROFILE</span><h2>{item.name}</h2><p>{item.type}</p></div><div className="profile-verified"><ShieldCheck size={19} /></div>
      </div><div className="profile-divider" /><div className="profile-owner"><div><span>Registered with</span><strong>{item.owner}</strong></div><div className="profile-owner-icon"><LockKeyhole size={17} /></div></div></section>}
      <section className="finder-location"><div className="finder-location-header"><div className="finder-location-icon"><LocateFixed size={22} /></div><div className="finder-location-info"><h3>Your current location</h3>
        {locationStatus === "loading" && <p>Requesting location permission...</p>}
        {locationStatus === "success" && <p className="location-success"><CheckCircle2 size={14} />Location captured successfully</p>}
        {locationStatus === "denied" && <p className="location-error">Location access was denied. Tap “Share My Location” below and allow location access when your browser asks.</p>}
        {(locationStatus === "error" || locationStatus === "unsupported") && <p className="location-error">{locationStatus === "unsupported" ? "Your browser does not support location sharing." : "We couldn't access your location. Please try again."}</p>}
      </div></div>
        {locationStatus === "success" && location && <div className="location-details"><div className="coordinates"><span>LATITUDE</span><strong>{location.latitude.toFixed(6)}</strong></div><div className="coordinates"><span>LONGITUDE</span><strong>{location.longitude.toFixed(6)}</strong></div><p className="accuracy-note"><Navigation size={11} style={{display:"inline"}} /> Estimated accuracy: ±{Math.round(location.accuracy)} metres</p><a href={location.mapsUrl} target="_blank" rel="noopener noreferrer" className="view-map-btn"><MapPin size={16} />View on Google Maps<ArrowUpRight size={15} /></a></div>}
        {locationStatus !== "success" && locationStatus !== "unsupported" && <button className="retry-location" onClick={getLocation} disabled={locationStatus === "loading"}>{locationStatus === "loading" ? <><RefreshCw size={15} className="spin-icon" />Requesting permission...</> : <><MapPin size={15} />Share My Location</>}</button>}
        {locationStatus === "denied" && <p className="accuracy-note">If your browser has permanently blocked location access, enable Location for this site in your browser settings, then tap Share My Location again.</p>}
      </section>
      <section className="contact-section">
        <div className="section-heading"><span className="section-label">NEED URGENT HELP?</span><h2>Emergency assistance</h2><p>If someone is in immediate danger, contact emergency services.</p></div>
        <button className="action-card emergency-card" onClick={handleEmergency}><div className="action-icon emergency-icon"><ShieldAlert size={24} /></div><div className="action-details"><h3>Call Emergency Services</h3><p>Contact India's emergency response number 112.</p></div><div className="action-arrow"><ArrowUpRight size={21} /></div></button>
      </section>
      <section className="location-card"><div className="location-icon"><MapPin size={21} /></div><div><h3>Help them get home safely</h3><p>If possible, stay nearby in a safe public place until their family or the appropriate authorities arrive.</p></div></section>
      <section className="privacy-note"><LockKeyhole size={17} /><p>Your privacy matters. Your browser will ask for permission when you choose to share your location. Nothing is shared unless you allow it, and you can still register the scan without sharing your location.</p></section>
      <div className="scan-thankyou"><Heart size={17} /><span>A small action can make a big difference.</span></div>
    </div></main>
    <footer className="scan-footer"><div className="footer-brand"><img src="/raksh-tag-shield-transparent.png" alt="" /><span>Raksh<span>Tag</span></span></div><p>Helping people reconnect, one scan at a time.</p><span>© 2026 RakshTag</span></footer>
  </div>;
};

export default QRScanPage;
