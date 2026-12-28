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
    <a className="brand" href="/" aria-label="KavachTag home">
      {/* Keep the existing KavachTag logo asset unchanged. */}
      <img src="/raksh-tag-shield-transparent.png" alt="KavachTag shield logo" />
      <span>Kavach<span className="brand-blue">Tag</span></span>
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
    owner: "KavachTag",
    type: "Safety profile",
  });
  const [location, setLocation] = useState(null);
  const [locationStatus, setLocationStatus] = useState("loading");
  const [scanStatus, setScanStatus] = useState("loading");
  const [scanError, setScanError] = useState("");
  const scanSubmitted = useRef(false);

  // Both English and Hindi are shown together; there is no language picker.
  const t = {
    found: "FOUND A LOST PERSON?\nक्या आपको कोई बिछड़ा हुआ व्यक्ति मिला है?",
    thankScan: "Thank you for scanning! Let's get them home safely.\nस्कैन करने के लिए धन्यवाद! आइए, उन्हें सुरक्षित घर पहुँचाएँ।",
    registeredProfile: "KavachTag Profile\nरक्षाटैग प्रोफ़ाइल",
    safetyVerification: "Safety tag verification\nसुरक्षा टैग की जाँच",
    registered: "SCAN REGISTERED\nस्कैन दर्ज हो गया",
    pending: "VERIFYING QR CODE\nQR कोड की जाँच जारी है",
    inactive: "TAG INACTIVE\nटैग निष्क्रिय है",
    attention: "SCAN NEEDS ATTENTION\nस्कैन में ध्यान देने की आवश्यकता है",
    scanSuccess: "The scan has been registered. The guardian has been alerted if their dashboard is connected.\nस्कैन दर्ज हो गया है। अभिभावक का डैशबोर्ड कनेक्ट होने पर उन्हें सूचना भेज दी गई है।",
    scanPending: "Please wait while we securely verify this safety tag.\nकृपया प्रतीक्षा करें, हम इस सुरक्षा टैग की जाँच कर रहे हैं।",
    tryAgain: "Please try scanning this QR code again.\nकृपया इस QR कोड को दोबारा स्कैन करें।",
    callEmergency: "Call Parent\nGuardian\nमाता-पिता या अभिभावक को कॉल करें",
    emergencyDesc: "Call the registered parent directly\nरजिस्टर्ड अभिभावक को सीधे कॉल करें",
    callAlternate: "Call Alternative Number\nवैकल्पिक नंबर पर कॉल करें",
    alternateDesc: "Call the secondary emergency contact\nदूसरे आपातकालीन संपर्क पर कॉल करें",
    tapCall: "Tap to Call\nकॉल करें",
    shareLocation: "Share Live Location\nलाइव लोकेशन साझा करें",
    locationDesc: "Send your exact GPS location to the family\nपरिवार को अपनी सटीक GPS लोकेशन भेजें",
    shared: "Shared\nसाझा की गई",
    tapShare: "Tap to Share\nसाझा करें",
    currentLocation: "Your Current Location\nआपकी वर्तमान लोकेशन",
    requesting: "Requesting location permission…\nलोकेशन की अनुमति माँगी जा रही है…",
    captured: "Location captured successfully\nलोकेशन सफलतापूर्वक मिल गई",
    denied: "Location permission was denied. Please allow access in your browser.\nलोकेशन की अनुमति नहीं मिली। कृपया ब्राउज़र में अनुमति दें।",
    unsupported: "Your browser does not support location sharing.\nआपका ब्राउज़र लोकेशन साझा करने का समर्थन नहीं करता।",
    locationError: "We could not retrieve your location. Please try again.\nआपकी लोकेशन नहीं मिल सकी। कृपया दोबारा कोशिश करें।",
    latitude: "LATITUDE\nअक्षांश",
    longitude: "LONGITUDE\nदेशांतर",
    accuracy: "Estimated accuracy\nअनुमानित सटीकता",
    metres: "metres\nमीटर",
    viewMap: "View Location on Map\nमैप पर लोकेशन देखें",
    retryPermission: "Retry Location\nलोकेशन फिर से प्राप्त करें",
    enableLocation: "If location access is blocked, enable it in your browser settings.\nयदि लोकेशन की अनुमति ब्लॉक है, तो ब्राउज़र सेटिंग्स में इसे चालू करें।",
    tagline: "“Safety for Your Loved Ones,\n“अपने प्रियजनों की सुरक्षा,",
    taglineSecond: "Anywhere, Anytime”\nहर जगह, हर समय”",
    quickAction: "Your quick action can make a difference. Thank you for helping.\nआपकी छोटी-सी मदद किसी की ज़िंदगी बदल सकती है। मदद करने के लिए धन्यवाद।",
    needHelp: "Need help? Contact KavachTag Support.\nमदद चाहिए? KavachTag सपोर्ट से संपर्क करें।",
    privacy: "Your location is shared only with your permission.\nआपकी लोकेशन केवल आपकी अनुमति से साझा की जाती है।",
    footer: "A small effort to reunite people with their loved ones.\nलोगों को अपनों से फिर मिलाने की एक छोटी-सी कोशिश।",
  };

  const submitScan = async (capturedLocation) => {
    if (scanSubmitted.current || !publicToken) return;
    scanSubmitted.current = true;
    setScanStatus("loading");

    try {
      // Accept either a server origin or an API base URL ending in /api.
      // This avoids malformed URLs and accidental /api/api duplication.
      const normalizedBase = API_BASE_URL.trim().replace(/\/+$/, "");
      const apiBase = /\/api$/i.test(normalizedBase)
        ? normalizedBase
        : `${normalizedBase}/api`;
      const scanUrl = `${apiBase}/tags/scan/${encodeURIComponent(publicToken)}`;

      const response = await axios.post(
        scanUrl,
        { location: capturedLocation },
        { withCredentials: false }
      );

      const result = response.data;
      console.log("Scan result:", result);
      if (result.active === false) {
        setScanStatus("inactive");
        setScanError(result.message || "This KavachTag is inactive.");
        return;
      }

      const tag = result.data || {};
      setItem({
        name: tag.itemName || "Registered safety tag",
        owner: "Registered with KavachTag",
        type: tag.itemType || "Safety profile",
        ownerPhone: tag.ownerPhone || "",
        alternatePhone: tag.alternatePhone || "",
        childName: tag.childName || tag.memberName || "",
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
      setScanError("QR token is missing. Please scan a valid KavachTag QR code.");
      return;
    }
    getLocation();
    // Register once when this QR page is opened.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [publicToken]);

  const handleEmergency = () => {
    const phone = String(item.ownerPhone || "").replace(/[^+0-9]/g, "");

    if (!phone) {
      window.alert("The registered parent/owner phone number is not available. Please contact emergency services if someone is in immediate danger.");
      return;
    }

    // Opens the phone dialer with the registered owner's number.
    window.location.href = `tel:${phone}`;
  };

  const handleAlternateCall = () => {
    const phone = String(item.alternatePhone || "").replace(/[^+0-9]/g, "");
    if (!phone) return;
    window.location.href = `tel:${phone}`;
  };

  const handleWhatsApp = () => {
    const phone = String(item.guardianPhone || "").replace(/[^0-9]/g, "");
    if (phone) {
      window.open(`https://wa.me/${phone}`, "_blank", "noopener,noreferrer");
      return;
    }
    // If no guardian number is returned by the API, let the helper share the scan page.
    if (navigator.share) {
      navigator.share({ title: "KavachTag safety scan", text: "I scanned this KavachTag and need to contact the registered guardian." }).catch(() => {});
    } else {
      window.location.href = "https://wa.me/";
    }
  };

  const handleShareLocation = async () => {
    const shareCurrentLocation = async (coords) => {
      const url = `https://www.google.com/maps?q=${coords.latitude},${coords.longitude}`;
      const message = `My current location: ${url}`;
      if (navigator.share) {
        try { await navigator.share({ title: "My live location", text: message, url }); }
        catch (error) { if (error?.name !== "AbortError") console.error(error); }
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(message);
        window.alert("Location link copied.\nलोकेशन लिंक कॉपी हो गया।");
      } else {
        window.open(url, "_blank", "noopener,noreferrer");
      }
    };

    if (location) {
      await shareCurrentLocation(location);
      return;
    }
    if (!navigator.geolocation) {
      setLocationStatus("unsupported");
      return;
    }
    setLocationStatus("loading");
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const current = { latitude: coords.latitude, longitude: coords.longitude, accuracy: coords.accuracy };
        setLocation({ ...current, mapsUrl: `https://www.google.com/maps?q=${current.latitude},${current.longitude}` });
        setLocationStatus("success");
        await shareCurrentLocation(current);
      },
      (error) => setLocationStatus(error.code === error.PERMISSION_DENIED ? "denied" : "error"),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  const scanMessage =
    scanStatus === "success"
      ? t.scanSuccess
      : scanStatus === "loading"
      ? t.scanPending
      : scanError || t.tryAgain;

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
            radial-gradient(ellipse at 10% 10%, rgba(7,155,232,.10), transparent 35%),
            radial-gradient(ellipse at 90% 45%, rgba(7,155,232,.09), transparent 35%),
            #f8fbfa;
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
        .portal-pill { display:flex; align-items:center; gap:9px; padding:9px 14px; border-radius:10px; background:#e8f6ff; border:1px solid #ccecff; color:#344154; font-size:13px; font-weight:600; }
        .portal-dot { width:9px; height:9px; border-radius:50%; background:#e65b68; box-shadow:0 0 0 4px rgba(230,91,104,.1); }
        .scan-main { width:100%; max-width:590px; padding:32px 20px 42px; margin:0 auto; }
        .welcome-banner {
          display:flex; align-items:center; gap:15px; padding:18px 19px; margin-bottom:25px;
          border:1px solid #ccecff; border-radius:18px;
          background:linear-gradient(110deg,#ffffff,#eaf6ff);
          box-shadow:0 8px 22px rgba(7,127,192,.08);
          animation:enter .55s ease both;
        }
        .welcome-icon { width:52px; height:52px; flex:0 0 52px; display:grid; place-items:center; border-radius:15px; color:#087fc0; background:#e1f3ff; }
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
        .location-action { background:linear-gradient(105deg,#f05b42,#ffad32); }
        .whatsapp-action { background:linear-gradient(105deg,#10ad69,#31d77a); }
        .whatsapp-action .action-tag { color:#087847; }
        .welcome-banner { border-color:#f2d0a0; background:linear-gradient(110deg,#fff8ed,#fff0d9); box-shadow:0 8px 22px rgba(176,120,48,.10); }
        .welcome-icon { color:#d77c32; background:#ffead0; }
        .action-icon { width:57px; height:57px; flex:0 0 57px; display:grid; place-items:center; border-radius:16px; background:rgba(255,255,255,.2); border:1px solid rgba(255,255,255,.32); box-shadow:inset 0 1px 3px rgba(255,255,255,.18); }
        .action-copy { min-width:0; flex:1; position:relative; z-index:1; }
        .action-copy strong { display:block; margin-bottom:4px; font-size:18px; line-height:1.2; font-weight:800; letter-spacing:-.3px; }
        .action-copy span { display:block; color:rgba(255,255,255,.91); font-size:12.5px; line-height:1.45; }
        .action-tag { align-self:flex-start; flex-shrink:0; padding:6px 10px; border-radius:20px; background:rgba(255,255,255,.78); color:#15517b; font-size:11px; font-weight:800; white-space:nowrap; }
        .location-action .action-tag { color:#087fc0; }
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
        .language-screen { min-height:calc(100vh - 76px); display:grid; place-items:center; padding:28px 18px; }
        .language-card { width:min(100%,440px); padding:30px 24px; border:1px solid #e1eaf9; border-radius:24px; background:rgba(255,255,255,.94); box-shadow:0 18px 48px rgba(28,55,105,.10); text-align:center; animation:enter .5s ease both; }
        .language-logo { width:70px; height:70px; object-fit:contain; margin:0 auto 13px; }
        .language-card h1 { margin:0 0 8px; font-size:25px; font-weight:850; letter-spacing:-.7px; }
        .language-card p { margin:0 0 23px; color:#657286; font-size:14px; line-height:1.6; }
        .language-options { display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:18px; }
        .language-option { min-height:62px; border:1.5px solid #d9e8f5; border-radius:14px; background:#f7faff; color:#101a39; font:700 16px Inter,sans-serif; cursor:pointer; transition:.2s; }
        .language-option.selected { border-color:#079be8; background:#e8f6ff; box-shadow:0 0 0 3px rgba(7,155,232,.10); color:#087fc0; }
        .language-continue { width:100%; min-height:50px; border:0; border-radius:13px; background:linear-gradient(100deg,#087fc0,#079be8); color:#fff; font:800 15px Inter,sans-serif; cursor:pointer; box-shadow:0 8px 18px rgba(7,155,232,.18); }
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
          .welcome-banner h1 { font-size:15px; }
          .welcome-banner p { font-size:10.5px; }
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
        /* Compact, balanced layout: comfortable spacing without oversized cards. */
        .scan-main { max-width:620px; padding:30px 22px 38px; }
        .scan-header { padding-left:max(22px, calc((100% - 1040px)/2)); padding-right:max(22px, calc((100% - 1040px)/2)); }
        .qr-scan-page h1, .qr-scan-page h2, .qr-scan-page h3,
        .qr-scan-page p, .qr-scan-page span, .qr-scan-page strong { white-space:pre-line; }
        .welcome-banner { gap:14px; padding:16px 18px; margin-bottom:18px; }
        .welcome-icon { width:48px; height:48px; flex-basis:48px; }
        .welcome-icon svg { width:25px; height:25px; }
        .welcome-banner h1 { font-size:clamp(17px,2.5vw,21px); line-height:1.3; margin-bottom:5px; }
        .welcome-banner p { font-size:12.5px; line-height:1.55; }
        .profile-card { gap:16px; padding:17px; margin-bottom:19px; }
        .profile-avatar { width:76px; height:76px; flex-basis:76px; }
        .profile-info h2 { font-size:22px; line-height:1.25; margin-bottom:5px; }
        .profile-type { font-size:13px; line-height:1.45; margin-bottom:10px; }
        .scan-state { font-size:10px; padding:6px 9px; line-height:1.3; }
        .profile-note { font-size:12px; line-height:1.55; margin-top:8px; }
        .action-stack { gap:11px; margin-bottom:19px; }
        .action-card { min-height:76px; gap:13px; padding:13px 15px; border-radius:16px; }
        .alternate-action { background:linear-gradient(108deg,#0f9f76 0%,#16b981 100%); box-shadow:0 12px 26px rgba(15,159,118,.24); color:#fff; border:0; }
        .action-icon { width:46px; height:46px; flex-basis:46px; border-radius:13px; }
        .action-icon svg { width:23px; height:23px; }
        .action-copy strong { font-size:15px; line-height:1.3; margin-bottom:3px; }
        .action-copy span { font-size:11.5px; line-height:1.45; }
        .action-tag { font-size:10px; padding:6px 8px; }
        .location-panel { padding:15px 17px; margin-bottom:20px; }
        .location-heading { gap:12px; }
        .location-symbol { width:42px; height:42px; flex-basis:42px; }
        .location-copy h3 { font-size:14px; line-height:1.35; margin-bottom:4px; }
        .location-copy p { font-size:12px; line-height:1.5; }
        .coordinates { margin:8px 0; gap:12px; }
        .coordinates span { font-size:10px; }
        .coordinates strong { font-size:12px; }
        .accuracy-note, .map-link, .retry-location { font-size:11px; line-height:1.5; }
        .tagline { font-size:22px; line-height:1.4; margin-bottom:11px; }
        .support-message p { font-size:12px; line-height:1.6; margin-bottom:5px; }
        .privacy-note { font-size:11px; line-height:1.5; margin-top:15px; }
        .scan-footer { font-size:11px; line-height:1.6; padding:17px 15px 22px; }

        @media (max-width:600px) {
          .scan-header { min-height:62px; padding:8px 14px; gap:8px; }
          .brand { font-size:19px; }
          .brand img { width:34px; height:34px; }
          .portal-pill { max-width:58%; font-size:9px; line-height:1.35; padding:7px 8px; gap:6px; }
          .portal-dot { width:7px; height:7px; }
          .scan-main { max-width:100%; padding:19px 14px 27px; }
          .welcome-banner { align-items:flex-start; gap:10px; padding:13px 12px; margin-bottom:15px; border-radius:14px; }
          .welcome-icon { width:39px; height:39px; flex-basis:39px; border-radius:11px; }
          .welcome-icon svg { width:22px; height:22px; }
          .welcome-banner h1 { font-size:15px; line-height:1.35; margin-bottom:5px; }
          .welcome-banner p { font-size:10.5px; line-height:1.5; }
          .profile-card { align-items:center; gap:11px; padding:13px 12px; margin-bottom:15px; border-radius:16px; }
          .profile-avatar { width:58px; height:58px; flex-basis:58px; }
          .profile-avatar-inner svg { width:28px; height:28px; }
          .profile-info h2 { font-size:18px; line-height:1.3; }
          .profile-type { font-size:11px; line-height:1.45; margin-bottom:7px; }
          .scan-state { font-size:9px; padding:5px 7px; }
          .profile-note { font-size:10.5px; line-height:1.5; margin-top:6px; }
          .action-stack { gap:9px; margin-bottom:16px; }
          .action-card { min-height:66px; align-items:center; gap:9px; padding:10px 11px; border-radius:14px; }
          .action-icon { width:39px; height:39px; flex-basis:39px; border-radius:11px; }
          .action-icon svg { width:20px; height:20px; }
          .action-copy strong { font-size:13px; line-height:1.35; }
          .action-copy span { font-size:10px; line-height:1.4; }
          .action-tag { align-self:center; font-size:9px; padding:5px 6px; }
          .location-panel { padding:12px; margin-bottom:17px; border-radius:14px; }
          .location-symbol { width:37px; height:37px; flex-basis:37px; }
          .location-copy h3 { font-size:13px; }
          .location-copy p { font-size:10.5px; }
          .coordinates span { font-size:9px; }
          .coordinates strong { font-size:11px; }
          .accuracy-note, .map-link, .retry-location { font-size:10.5px; }
          .tagline { font-size:18px; line-height:1.4; }
          .support-message p { font-size:10.5px; line-height:1.55; }
          .privacy-note { font-size:10px; line-height:1.5; }
          .scan-footer { font-size:10px; padding:14px 12px 18px; }
        }
        @media (max-width:360px) {
          .portal-pill { font-size:8px; }
          .action-card { gap:8px; padding:9px; }
          .action-tag { font-size:8px; padding:4px 5px; }
          .action-copy strong { font-size:12px; }
          .action-copy span { font-size:9px; }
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
          Emergency Assistance Portal\nआपातकालीन सहायता पोर्टल
        </div>
      </header>

      <main className="scan-main">
        <section className="welcome-banner">
          <div className="welcome-icon"><ShieldAlert size={31} /></div>
          <div>
            <h1>{t.found}</h1>
            <p>{t.thankScan}</p>
          </div>
        </section>

        <section className="profile-card" aria-live="polite">
          <div className="profile-avatar">
            <div className="profile-avatar-inner">
              <UserRound size={43} />
            </div>
          </div>
          <div className="profile-info">
            <h2>{scanStatus === "success" ? item.name : t.registeredProfile}</h2>
            <p className="profile-type">
              {scanStatus === "success" ? item.type : t.safetyVerification}
            </p>
            <span className={`scan-state ${scanStatus === "success" ? "success" : scanStatus === "loading" ? "pending" : ""}`}>
              {scanStatus === "success" ? <><CheckCircle2 size={13} /> {t.registered}</> :
                scanStatus === "loading" ? <><RefreshCw size={12} className="spin" /> {t.pending}</> :
                <><ShieldAlert size={13} /> {scanStatus === "inactive" ? t.inactive : t.attention}</>}
            </span>
            <p className="profile-note">{scanMessage}</p>
          </div>
        </section>

        <section className="action-stack" aria-label="Emergency actions">
          <button
            className="action-card call-action"
            onClick={handleEmergency}
            disabled={scanStatus !== "success" || !item.ownerPhone}
          >
            <span className="action-icon"><Phone size={30} fill="currentColor" /></span>
            <span className="action-copy">
              <strong>{t.callEmergency}</strong>
              <span>{t.emergencyDesc}</span>
            </span>
            <span className="action-tag">{t.tapCall}</span>
          </button>

          {scanStatus === "success" && item.alternatePhone && (
            <button
              className="action-card alternate-action"
              onClick={handleAlternateCall}
            >
              <span className="action-icon"><Phone size={30} fill="currentColor" /></span>
              <span className="action-copy">
                <strong>{t.callAlternate}</strong>
                <span>{`${t.alternateDesc} (${item.alternatePhone})`}</span>
              </span>
              <span className="action-tag">{t.tapCall}</span>
            </button>
          )}

          <button
            className="action-card location-action"
            onClick={() => {
              if (location?.mapsUrl) {
                const text = `My current location: ${location.mapsUrl}`;
                if (navigator.share) navigator.share({ title: "My location", text, url: location.mapsUrl }).catch(() => {});
                else if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text);
                else window.open(location.mapsUrl, "_blank", "noopener,noreferrer");
              } else {
                getLocation();
              }
            }}
            disabled={locationStatus === "loading"}
          >
            <span className="action-icon"><MapPin size={30} fill="currentColor" /></span>
            <span className="action-copy">
              <strong>{t.shareLocation}</strong>
              <span>{t.locationDesc}</span>
            </span>
            <span className="action-tag">{locationStatus === "success" ? t.shared : t.tapShare}</span>
          </button>
        </section>

        <section className="location-panel">
          <div className="location-heading">
            <div className="location-symbol"><LocateFixed size={21} /></div>
            <div className="location-copy">
              <h3>{t.currentLocation}</h3>
              {locationStatus === "loading" && <p>{t.requesting}</p>}
              {locationStatus === "success" && <p className="location-success"><CheckCircle2 size={13} style={{display:"inline",verticalAlign:"-2px"}} /> {t.captured}</p>}
              {locationStatus === "denied" && <p className="location-error">{t.denied}</p>}
              {(locationStatus === "error" || locationStatus === "unsupported") && <p className="location-error">{locationStatus === "unsupported" ? t.unsupported : t.locationError}</p>}
            </div>
          </div>

          {locationStatus === "success" && location && (
            <div className="location-details">
              <div className="coordinates"><span>{t.latitude.toUpperCase()}</span><strong>{location.latitude.toFixed(6)}</strong></div>
              <div className="coordinates"><span>{t.longitude.toUpperCase()}</span><strong>{location.longitude.toFixed(6)}</strong></div>
              <p className="accuracy-note"><Navigation size={11} style={{display:"inline",verticalAlign:"-2px"}} /> {t.accuracy}: ±{Math.round(location.accuracy)} {t.metres}</p>
              <a href={location.mapsUrl} target="_blank" rel="noopener noreferrer" className="map-link">
                <MapPin size={14} /> {t.viewMap} <ArrowUpRight size={13} />
              </a>
            </div>
          )}

          {locationStatus !== "success" && locationStatus !== "unsupported" && (
            <button className="retry-location" onClick={getLocation} disabled={locationStatus === "loading"}>
              {locationStatus === "loading" ? <><RefreshCw size={13} className="spin" /> {t.requesting}</> : <><MapPin size={13} /> {t.retryPermission}</>}
            </button>
          )}
          {locationStatus === "denied" && (
            <p className="accuracy-note">{t.enableLocation}</p>
          )}
        </section>

        <section className="support-message">
          <h2 className="tagline">{t.tagline}<br /> {t.taglineSecond}</h2>
          <div className="tagline-underline" />
          <p>{t.quickAction}</p>
          <p>{t.needHelp}</p>
        </section>

        <div className="privacy-note">
          <LockKeyhole size={14} />
          <span>{t.privacy}</span>
        </div>
      </main>

      <footer className="scan-footer">
        <p>{t.footer}</p>
        <span>© 2026 KavachTag</span>
      </footer>
    </div>
  );
};

export default QRScanPage;
