import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import axiosInstance from "../services/axios.service.js";
import {
  socket,
  connectSocket,
  disconnectSocket,
} from "../services/socket.js";
import {
  ShieldCheck,
  LayoutDashboard,
  QrCode,
  Users,
  Activity,
  Settings,
  Bell,
  Search,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  Package,
  ShoppingBag,
  Backpack,
  Watch,
  KeyRound,
  Smartphone,
  MapPin,
  Clock,
  ChevronRight,
  ChevronDown,
  Menu,
  X,
  MoreHorizontal,
  Eye,
  Download,
  Pencil,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  UserRound,
  LogOut,
  CalendarDays,
  Shield,
  Heart,
  ScanLine,
  PawPrint,
  Luggage,
  Car,
} from "lucide-react";

// Keep Indian mobile numbers as 10 digits in form state and add +91 for API requests.
const getIndianMobileDigits = (value) => {
  let digits = String(value || "").replace(/\D/g, "");
  if (digits.startsWith("91") && digits.length > 10) digits = digits.slice(2);
  return digits.slice(0, 10);
};

const navItems = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "My QR Codes", icon: QrCode },
  { label: "Family Safety", icon: Users },
  { label: "Animal Safety", icon: PawPrint },
  { label: "Luggage Safety", icon: Luggage },
  { label: "Vehicle Safety", icon: Car },
  { label: "Scan Activity", icon: Activity },
  { label: "Location Map", icon: MapPin },
  { label: "Order a Band", icon: ShoppingBag },
];

function ThreeDLocationMap({ location, title }) {
  const mapNodeRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const [mapError, setMapError] = useState("");
  const [is3D, setIs3D] = useState(true);

  useEffect(() => {
    const latitude = Number(location?.latitude);
    const longitude = Number(location?.longitude);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || !mapNodeRef.current) return;

    let cancelled = false;
    let map;
    const loadMapLibre = () => new Promise((resolve, reject) => {
      if (window.maplibregl) return resolve(window.maplibregl);
      const existing = document.querySelector('script[data-maplibre-loader="findsatu"]');
      if (existing) {
        existing.addEventListener("load", () => resolve(window.maplibregl), { once: true });
        existing.addEventListener("error", reject, { once: true });
        return;
      }
      const style = document.createElement("link");
      style.rel = "stylesheet";
      style.href = "https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css";
      document.head.appendChild(style);
      const script = document.createElement("script");
      script.src = "https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js";
      script.async = true;
      script.dataset.maplibreLoader = "findsatu";
      script.onload = () => window.maplibregl ? resolve(window.maplibregl) : reject(new Error("Map library did not load."));
      script.onerror = () => reject(new Error("Could not load the 3D map. Check your internet connection."));
      document.head.appendChild(script);
    });

    loadMapLibre().then((maplibregl) => {
      if (cancelled || !mapNodeRef.current) return;
      map = new maplibregl.Map({
        container: mapNodeRef.current,
        style: "https://tiles.openfreemap.org/styles/liberty",
        center: [longitude, latitude],
        zoom: 15.5,
        pitch: 62,
        bearing: -18,
        maxPitch: 75,
        antialias: true,
      });
      mapInstanceRef.current = map;
      map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "top-right");
      map.addControl(new maplibregl.FullscreenControl(), "top-right");
      new maplibregl.Marker({ color: "#e11d48" }).setLngLat([longitude, latitude]).setPopup(
        new maplibregl.Popup({ offset: 24 }).setHTML(`<strong>${String(title || "QR scan location").replace(/[&<>"']/g, "")}</strong><br/>Location shared during scan`)
      ).addTo(map);

      map.on("load", () => {
        if (cancelled) return;
        try {
          const styleLayers = map.getStyle().layers || [];
          const buildingStyleLayer = styleLayers.find((layer) => layer["source-layer"] === "building" && layer.source);
          const vectorSourceId = buildingStyleLayer?.source || Object.keys(map.getStyle().sources || {}).find((id) => map.getStyle().sources[id].type === "vector");
          const labelLayer = styleLayers.find((layer) => layer.type === "symbol");
          if (vectorSourceId && !map.getLayer("findsatu-3d-buildings")) {
            map.addLayer({
              id: "findsatu-3d-buildings",
              source: vectorSourceId,
              "source-layer": "building",
              type: "fill-extrusion",
              minzoom: 13,
              filter: ["all", ["has", "render_height"]],
              paint: {
                "fill-extrusion-color": ["interpolate", ["linear"], ["coalesce", ["get", "render_height"], 8], 0, "#d7e4f1", 35, "#8ca9c7", 100, "#526f91"],
                "fill-extrusion-height": ["coalesce", ["get", "render_height"], ["get", "height"], 8],
                "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], ["get", "min_height"], 0],
                "fill-extrusion-opacity": 0.88,
              },
            }, labelLayer?.id);
          }
        } catch (error) {
          console.warn("3D building layer could not be added:", error);
        }
      });
      map.on("error", (event) => {
        if (event?.error) console.warn("Findsatu 3D map error:", event.error);
      });
    }).catch((error) => {
      if (!cancelled) setMapError(error.message || "The 3D map could not be loaded.");
    });

    return () => {
      cancelled = true;
      if (map) map.remove();
      mapInstanceRef.current = null;
    };
  }, [location?.latitude, location?.longitude, title]);

  const toggleView = () => {
    const next = !is3D;
    setIs3D(next);
    mapInstanceRef.current?.easeTo({ pitch: next ? 62 : 0, bearing: next ? -18 : 0, duration: 900 });
  };

  return (
    <div style={{ position: "relative", height: 430, width: "100%", overflow: "hidden", background: "#dce8f3" }}>
      <div ref={mapNodeRef} style={{ position: "absolute", inset: 0 }} />
      <div style={{ position: "absolute", left: 14, top: 14, zIndex: 2, display: "flex", alignItems: "center", gap: 8, padding: "9px 12px", borderRadius: 12, background: "rgba(10, 20, 38, .82)", color: "#fff", boxShadow: "0 8px 24px rgba(15,23,42,.2)", backdropFilter: "blur(12px)", pointerEvents: "none" }}>
        <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#fb7185", boxShadow: "0 0 0 4px rgba(251,113,133,.18)" }} />
        <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: ".02em" }}>FINDSATU · 3D CITY VIEW</span>
      </div>
      <button type="button" onClick={toggleView} style={{ position: "absolute", left: 14, bottom: 14, zIndex: 3, border: "1px solid rgba(255,255,255,.5)", borderRadius: 10, padding: "9px 13px", color: "#fff", background: "#172b4d", fontWeight: 800, fontSize: 11, cursor: "pointer", boxShadow: "0 5px 18px rgba(15,23,42,.2)" }}>
        {is3D ? "Switch to 2D" : "Enable 3D view"}
      </button>
      {mapError && <div role="status" style={{ position: "absolute", inset: "auto 12px 58px", zIndex: 4, padding: 12, borderRadius: 10, background: "#fff", color: "#334155", fontSize: 12, boxShadow: "0 5px 20px rgba(15,23,42,.15)" }}>{mapError} The location coordinates are still available in the scan record.</div>}
    </div>
  );
}

export default function Dashboard() {
  // Authenticated Google user from the Redux user slice.
  const { user } = useSelector((state) => state.user);
  const backendTags = useSelector((state) => state.tags?.tags || []);
  const backendMembers = useSelector((state) => state.members?.members || []);
  const backendScans = useSelector((state) => state.scans?.scans || []);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const displayName =
    user?.name?.trim() || user?.email?.split("@")[0] || "User";
  const userEmail = user?.email || "No email available";
  const profileImage = user?.avatar || user?.picture || user?.photoURL;
  const userInitials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "U";
  const activePage = location.state?.dashboardPage || "Overview";

  const setActivePage = (nextPage) => {
    if (!nextPage || nextPage === activePage) return;
    navigate(location.pathname + location.search, {
      state: { dashboardPage: nextPage },
    });
  };
  const itemTypeToUi = (value) => ({
    CHILD: "Child / Family", BAG: "Bag / Luggage", ELECTRONICS: "Electronics",
    KEYS: "Keys", ANIMAL: "Animal", OTHER: "Other",
  }[value] || "Other");
  const itemTypeToCategory = (value) => ({
    CHILD: "Family Safety", BAG: "Luggage & Bags", ANIMAL: "Animal Safety",
    ELECTRONICS: "Electronics", KEYS: "Personal Belongings", OTHER: "Other",
  }[value] || "Other");
  const getTagSafetyGroup = (tag) => {
    const details = tag?.itemDetails || {};
    const explicit = details.safetyGroup;
    const category = String(details.category || "").toLowerCase();
    const vehicleText = [
      tag?.itemName, details.itemName, details.description, details.vehicleType,
      details.vehicleNumber, details.registrationNumber, details.category,
      details.subCategory, details.assetType,
    ].filter(Boolean).join(" ").toLowerCase();
    if (explicit === "Vehicle" || category.includes("vehicle") ||
        /\b(vehicle|car|bike|motorcycle|scooter|auto-rickshaw|truck|van|helmet|rc book|registration|insurance|number plate|vehicle key|car key|bike key)\b/.test(vehicleText)) return "Vehicle";
    if (explicit === "Family" || explicit === "Animal" || explicit === "Luggage") return explicit;
    if (tag?.itemType === "CHILD" || Boolean(details.familyMemberId)) return "Family";
    if (tag?.itemType === "ANIMAL" || category === "animal safety" || category === "pet safety") return "Animal";
    if (tag?.itemType === "BAG" || category === "travel & luggage" || category === "luggage & bags") return "Luggage";
    return "Other";
  };
  const items = backendTags.map((tag) => {
    const safetyGroup = getTagSafetyGroup(tag);
    const categoryLabel =
      safetyGroup === "Animal"
        ? "Animal Safety"
        : safetyGroup === "Luggage"
        ? "Luggage & Bags"
        : safetyGroup === "Family"
        ? "Family Safety"
        : safetyGroup === "Vehicle"
        ? "Vehicle Safety"
        : itemTypeToCategory(tag.itemType);
    return {
      ...tag,
      id: tag._id,
      name: tag.itemName,
      safetyGroup,
      category: categoryLabel,
      type: itemTypeToUi(tag.itemType),
      code: tag.publicToken, // Keep publicToken for the actual QR URL.
      tagId: tag.tagId || "",
      status: tag.status === "ACTIVE" ? "Active" : tag.status === "INACTIVE" ? "Inactive" : "Lost",
      scans: tag.totalScans || 0,
      date: tag.createdAt ? new Date(tag.createdAt).toLocaleDateString() : "—",
      contactNumber: tag.itemDetails?.contactNumber || "",
      icon:
        safetyGroup === "Vehicle"
          ? Car
          : safetyGroup === "Animal"
          ? PawPrint
          : tag.itemType === "CHILD"
          ? Watch
          : tag.itemType === "BAG"
          ? Backpack
          : tag.itemType === "KEYS"
          ? KeyRound
          : tag.itemType === "ELECTRONICS"
          ? Smartphone
          : Package,
      color: "blue",
    };
  });
  const shortQrId = (value) => {
    const token = String(value || "");
    return token.length > 10 ? `${token.slice(0, 8)}…` : token || "—";
  };
  const relationshipLabel = (relationship) => ({
    CHILD: "Child",
    SPOUSE: "Spouse",
    PARENT: "Parent",
    SIBLING: "Sibling",
    OTHER: "Other",
  }[relationship] || "Other");
  const familyMembers = backendMembers.map((member) => {
    const linkedTag = backendTags.find((tag) =>
      String(
        tag.familyMemberId ||
        tag.itemDetails?.familyMemberId ||
        tag.itemDetails?.memberId ||
        tag.member?._id ||
        tag.member ||
        ""
      ) === String(member._id)
    );
    return {
      ...member,
      id: member._id,
      relation: relationshipLabel(member.relationship),
      qrTag: linkedTag || null,
      code: linkedTag?.publicToken ? `QR active · ${shortQrId(linkedTag.publicToken)}` : "QR not generated",
      tagId: linkedTag?.tagId || "",
      status: member.isActive ? "Protected" : "Inactive",
      color: "purple",
    };
  });
  // Shared Redux-backed scan history for Overview, Location Map and Scan Activity.
  const scanActivities = backendScans.map((scan) => {
    const tag = scan.tag && typeof scan.tag === "object" ? scan.tag : {};
    return {
      ...scan,
      id: scan._id || scan.scanId || scan.id,
      itemName: scan.itemName || tag.itemName || scan.tagName || "Your FINDSATU",
      publicToken: scan.publicToken || tag.publicToken || scan.qrId || "",
      scannedAt: scan.scannedAt || scan.createdAt || scan.timestamp,
      location: scan.location || scan.coordinates || null,
    };
  }).sort((a, b) => new Date(b.scannedAt || 0).getTime() - new Date(a.scannedAt || 0).getTime());
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [overviewTagFilter, setOverviewTagFilter] = useState("All");
  const [showCreate, setShowCreate] = useState(false);
  const [showRegisterExisting, setShowRegisterExisting] = useState(false);
  const [existingQrForm, setExistingQrForm] = useState({ code: "", name: "", category: "Child Safety", type: "Wristband", contactNumber: "", ownerPhone: "", alternatePhone: "" });
  const [cameraActive, setCameraActive] = useState(false);
  const scannerVideoRef = useRef(null);
  const scannerStreamRef = useRef(null);
  const scannerFrameRef = useRef(null);
  const [showSidebar, setShowSidebar] = useState(false);
  const [showMobileMore, setShowMobileMore] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [unreadScans, setUnreadScans] = useState(0);
  const [activeScanAlert, setActiveScanAlert] = useState(null);
  const [resolvingScanIds, setResolvingScanIds] = useState({});
  const [resolvingAllAlerts, setResolvingAllAlerts] = useState(false);
  const [socketConnected, setSocketConnected] = useState(socket.connected);

  // Persistent unresolved alerts (strictly resolved === false so legacy pre-feature scans don't flood the banner)
  const unresolvedScans = scanActivities.filter((scan) => scan.resolved === false);
  const latestUnresolvedScan = unresolvedScans[0] || null;
  const [locationSearch, setLocationSearch] = useState("");
  const [selectedLocationScanId, setSelectedLocationScanId] = useState(null);
  const seenScanEvents = useRef(new Map());
  const [selectedItem, setSelectedItem] = useState(null);
  const [alternatePhoneDraft, setAlternatePhoneDraft] = useState("");
  const [qrPreviewItem, setQrPreviewItem] = useState(null);
  const [qrPdfLoading, setQrPdfLoading] = useState(false);
  const [toast, setToast] = useState("");
  const [bandCart, setBandCart] = useState([]);
  const [showBandOrder, setShowBandOrder] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileNameDraft, setProfileNameDraft] = useState(user?.name || "");
  const [shareFinderLocation, setShareFinderLocation] = useState(true);
  const [scanNotificationsEnabled, setScanNotificationsEnabled] = useState(true);
  const [bandOrderForm, setBandOrderForm] = useState({ name: "", phone: "", address: "" });

  const [form, setForm] = useState({
    name: "",
    itemType: "BAG",
    safetyGroup: "Luggage",
    vehicleType: "Car",
    ownerPhone: "",
    alternatePhone: "",
  });
  const [showMemberForm, setShowMemberForm] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [memberForm, setMemberForm] = useState({
    name: "", relationship: "CHILD", age: "", phone: "", alternatePhone: "",
  });
  const [apiBusy, setApiBusy] = useState(false);
  const apiRequestCount = useRef(0);

  // Show the loader for every pending API request from this dashboard.
  // A counter is used so parallel requests cannot hide the loader too early.
  useEffect(() => {
    const startRequest = (config) => {
      apiRequestCount.current += 1;
      setApiBusy(true);
      config.__dashboardLoaderTracked = true;
      return config;
    };

    const finishRequest = (responseOrError) => {
      const config = responseOrError?.config || responseOrError?.response?.config;
      if (config?.__dashboardLoaderTracked) {
        apiRequestCount.current = Math.max(0, apiRequestCount.current - 1);
        setApiBusy(apiRequestCount.current > 0);
      }
      return responseOrError;
    };

    const requestInterceptor = axiosInstance.interceptors.request.use(startRequest);
    const responseInterceptor = axiosInstance.interceptors.response.use(
      (response) => {
        finishRequest(response);
        return response;
      },
      (error) => {
        finishRequest(error);
        return Promise.reject(error);
      }
    );

    return () => {
      axiosInstance.interceptors.request.eject(requestInterceptor);
      axiosInstance.interceptors.response.eject(responseInterceptor);
    };
  }, []);

  const overviewFilteredItems = items.filter((item) =>
    overviewTagFilter === "All" ? true : item.safetyGroup === overviewTagFilter
  );

  const familyTagCount = items.filter((item) => item.safetyGroup === "Family").length;
  const animalTagCount = items.filter((item) => item.safetyGroup === "Animal").length;
  const luggageTagCount = items.filter((item) => item.safetyGroup === "Luggage").length;
  const vehicleTagCount = items.filter((item) => item.safetyGroup === "Vehicle").length;

  const activeCount = items.filter(
    (item) => item.status === "Active"
  ).length;

  const totalScans = items.reduce(
    (sum, item) => sum + item.scans,
    0
  );

  const handleLogout = async () => {
    try {
      await axiosInstance.post("/auth/logout", {});
    } catch (error) {
      console.error("Logout request failed:", error);
    } finally {
      dispatch({ type: "user/clearUser" });
      localStorage.removeItem("user");
      localStorage.removeItem("google_token");
      localStorage.removeItem("token");
      disconnectSocket();
      navigate("/get-started", { replace: true });
    }
  };

  // Redirect to login if the refresh token expires or is revoked mid-session
  useEffect(() => {
    const handleAuthExpired = () => {
      dispatch({ type: "user/clearUser" });
      disconnectSocket();
      navigate("/get-started", { replace: true });
    };
    window.addEventListener("findsatu:auth-expired", handleAuthExpired);
    return () =>
      window.removeEventListener("findsatu:auth-expired", handleAuthExpired);
  }, [dispatch, navigate]);

  const saveProfileName = (event) => {
    event.preventDefault();
    const nextName = profileNameDraft.trim();
    if (!nextName) {
      notify("Name cannot be empty.");
      return;
    }
    dispatch({ type: "user/updateUser", payload: { name: nextName } });
    setEditingProfile(false);
    notify("Profile name updated.");
  };

  const handleResolveScan = async (scanId) => {
    if (!scanId) return;
    setResolvingScanIds((prev) => ({ ...prev, [scanId]: true }));
    try {
      const response = await axiosInstance.patch(`/tags/scans/${encodeURIComponent(scanId)}/resolve`);
      const updated = response?.data?.data || {};
      dispatch({
        type: "scans/updateScan",
        payload: {
          _id: scanId,
          resolved: true,
          resolvedAt: updated.resolvedAt || new Date().toISOString(),
        },
      });
      setActiveScanAlert((current) =>
        current && (current.id === scanId || current._id === scanId) ? null : current
      );
      notify("Scan alert resolved.");
    } catch (error) {
      notify(getErrorMessage(error));
    } finally {
      setResolvingScanIds((prev) => {
        const next = { ...prev };
        delete next[scanId];
        return next;
      });
    }
  };

  const handleResolveAllScans = async () => {
    if (unresolvedScans.length === 0) return;
    setResolvingAllAlerts(true);
    try {
      const response = await axiosInstance.patch("/tags/scans/resolve-all");
      const resolvedAt = response?.data?.data?.resolvedAt || new Date().toISOString();
      unresolvedScans.forEach((scan) => {
        const id = scan._id || scan.id;
        if (id) {
          dispatch({
            type: "scans/updateScan",
            payload: { _id: id, resolved: true, resolvedAt },
          });
        }
      });
      setActiveScanAlert(null);
      setUnreadScans(0);
      notify("All scan alerts resolved.");
    } catch (error) {
      notify(getErrorMessage(error));
    } finally {
      setResolvingAllAlerts(false);
    }
  };

  const notify = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2800);
  };

  // Listen for real-time QR scan events sent by the backend.
  useEffect(() => {
    const handleConnect = () => setSocketConnected(true);
    const handleDisconnect = () => setSocketConnected(false);

    const handleQRScan = (payload = {}) => {
      // Ignore duplicate deliveries of the same scan event.
      const eventTime = payload.scannedAt || "";
      const locationKey = payload.location
        ? `${payload.location.latitude},${payload.location.longitude}`
        : "no-location";
      const dedupeKey = payload.scanId
        ? String(payload.scanId)
        : `${payload.itemName || "tag"}|${locationKey}|${Math.floor(new Date(eventTime).getTime() / 2000)}`;

      if (seenScanEvents.current.has(dedupeKey)) {
        console.warn("⚠️ Duplicate QR scan event ignored:", dedupeKey);
        return;
      }
      seenScanEvents.current.set(dedupeKey, Date.now());
      if (seenScanEvents.current.size > 100) {
        const oldestKey = seenScanEvents.current.keys().next().value;
        seenScanEvents.current.delete(oldestKey);
      }

      console.log("🔔 QR SCAN EVENT RECEIVED:", payload);
      const scan = {
        ...payload,
        _id: payload._id || payload.scanId || `socket-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        tag: payload.tag?._id || payload.tag || payload.tagId || null,
        title: payload.title || "FINDSATU Alert",
        message: payload.message || "Someone scanned your QR code!",
        itemName: payload.itemName || payload.tag?.itemName || payload.tagName || "Your FINDSATU",
        publicToken: payload.publicToken || payload.tag?.publicToken || payload.qrId || "",
        scannedAt: payload.scannedAt || payload.createdAt || new Date().toISOString(),
        location: payload.location || null,
        resolved: false,
      };
      dispatch({ type: "scans/addScan", payload: scan });
      if (scanNotificationsEnabled) setActiveScanAlert(scan);
      if (scanNotificationsEnabled) {
        setUnreadScans((previous) => previous + 1);
        setToast(`${scan.itemName} was scanned!`);
        window.setTimeout(() => setToast(""), 3500);
      }

      // Show a native browser alert only if permission was already granted.
      if (
        scanNotificationsEnabled &&
        document.hidden &&
        "Notification" in window &&
        Notification.permission === "granted"
      ) {
        new Notification(scan.title, {
          body: scan.location
            ? `${scan.itemName} was scanned. Location received.`
            : `${scan.itemName} was scanned. Location was not shared.`,
        });
      }
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("qr-scanned", handleQRScan);

    connectSocket();
    setSocketConnected(socket.connected);

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("qr-scanned", handleQRScan);
      disconnectSocket();
    };
  }, [scanNotificationsEnabled]);

  const getResponseData = (response) => response?.data?.data ?? response?.data ?? {};
  const getErrorMessage = (error) =>
    error?.response?.data?.message || error?.response?.data?.error || error?.message || "Something went wrong.";

  // Fetch persisted scans once; subsequent Socket.IO events update the same slice.
  useEffect(() => {
    let mounted = true;
    const loadScans = async () => {
      dispatch({ type: "scans/setScansLoading", payload: true });
      dispatch({ type: "scans/setScansError", payload: null });
      try {
        const response = await axiosInstance.get("tags/get-scans");
        if (!mounted) return;
        const data = getResponseData(response);
        const scans = Array.isArray(data)
          ? data
          : data.scans || data.scanHistory || data.results || data.data?.scans || [];
          console.log("📥 Loaded scan history:", scans);
        dispatch({ type: "scans/setScans", payload: scans });
      } catch (error) {
        if (!mounted) return;
        dispatch({ type: "scans/setScansError", payload: getErrorMessage(error) });
        console.error("Could not load scan history:", error);
      } finally {
        if (mounted) dispatch({ type: "scans/setScansLoading", payload: false });
      }
    };
    loadScans();
    return () => { mounted = false; };
  }, [dispatch]);

  const mapItemType = (category, type) => {
    if (category === "Vehicle Safety") return type === "Keys" ? "KEYS" : "OTHER";
    if (category === "Child Safety" || category === "Family Safety") return "CHILD";
    if (type === "Bag" || category === "Travel & Luggage" || category === "Luggage & Bags") return "BAG";
    if (type === "Keys") return "KEYS";
    if (type === "Animal" || category === "Animal Safety" || category === "Pet Safety") return "ANIMAL";
    if (type === "Electronics" || category === "Electronics") return "ELECTRONICS";
    return "OTHER";
  };

  const mapCategoryToSafetyGroup = (category) => {
    if (category === "Vehicle Safety") return "Vehicle";
    if (category === "Child Safety" || category === "Family Safety") return "Family";
    if (category === "Animal Safety" || category === "Pet Safety") return "Animal";
    if (category === "Travel & Luggage" || category === "Luggage & Bags" || category === "Personal Belongings") return "Luggage";
    return "Other";
  };

  useEffect(() => {
    let mounted = true;
    const loadDashboardData = async () => {
      dispatch({ type: "tags/setTagsLoading", payload: true });
      dispatch({ type: "members/setMembersLoading", payload: true });
      try {
        const [tagResponse, memberResponse] = await Promise.all([
          axiosInstance.get("/tags/my-tags"),
          axiosInstance.get("/members"),
        ]);
        if (!mounted) return;
        const tagData = getResponseData(tagResponse);
        const memberData = getResponseData(memberResponse);
        const tags = Array.isArray(tagData) ? tagData : tagData.tags || tagData.data?.tags || [];
        const members = Array.isArray(memberData) ? memberData : memberData.members || memberData.data?.members || [];
        dispatch({ type: "tags/setTags", payload: tags });
        dispatch({ type: "members/setMembers", payload: members });
        dispatch({ type: "tags/setTagsError", payload: null });
        dispatch({ type: "members/setMembersError", payload: null });
      } catch (error) {
        if (!mounted) return;
        const message = getErrorMessage(error);
        dispatch({ type: "tags/setTagsError", payload: message });
        dispatch({ type: "members/setMembersError", payload: message });
        notify(`Could not load dashboard data: ${message}`);
      } finally {
        if (mounted) {
          dispatch({ type: "tags/setTagsLoading", payload: false });
          dispatch({ type: "members/setMembersLoading", payload: false });
        }
      }
    };
    loadDashboardData();
    return () => { mounted = false; };
  }, [dispatch]);

  const formatScanTime = (value) => {
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? "Just now"
      : date.toLocaleString();
  };

  const getScanMapUrl = (location) => {
    if (
      !location ||
      !Number.isFinite(Number(location.latitude)) ||
      !Number.isFinite(Number(location.longitude))
    ) {
      return null;
    }

    return `https://www.google.com/maps?q=${Number(location.latitude)},${Number(location.longitude)}`;
  };

  const getGoogleMapsDirectionsUrl = (location) => {
    if (
      !location ||
      !Number.isFinite(Number(location.latitude)) ||
      !Number.isFinite(Number(location.longitude))
    ) {
      return null;
    }

    return `https://www.google.com/maps/dir/?api=1&destination=${Number(location.latitude)},${Number(location.longitude)}`;
  };

  const getOSMEmbedUrl = (location) => {
    if (!location) return null;
    const lat = Number(location.latitude);
    const lon = Number(location.longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
    const delta = 0.008;
    const bbox = `${lon - delta}%2C${lat - delta}%2C${lon + delta}%2C${lat + delta}`;
    return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat}%2C${lon}`;
  };

  // Fetch the PDF already generated during tag creation and stored in MongoDB.
  // The getTagById endpoint returns the saved PDF as Base64 in data.pdf.
  const loadQrPdf = async (tagId, item, savedPdf = null) => {
    if (!tagId) {
      notify("The QR was created, but the server did not return its tag ID.");
      return;
    }

    setQrPdfLoading(true);
    setQrPreviewItem({ ...item, pdfUrl: null });

    try {
      let pdfBase64 = savedPdf;

      if (!pdfBase64) {
        const response = await axiosInstance.get(`/tags/${tagId}`);
        const responseData = getResponseData(response);
        pdfBase64 = responseData.pdf || responseData.data?.pdf || null;
      }

      if (!pdfBase64) {
        throw new Error("Saved QR PDF was not found for this tag.");
      }

      // Accept both raw Base64 and data-URI responses from the API.
      const normalizedPdfBase64 = String(pdfBase64)
        .replace(/^data:application\/pdf;base64,/i, "")
        .replace(/\s/g, "");
      if (!normalizedPdfBase64) {
        throw new Error("The saved QR PDF is empty.");
      }

      // Convert the Base64 PDF returned by the API into a browser Blob URL.
      const byteCharacters = window.atob(normalizedPdfBase64);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i += 1) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const pdfBlob = new Blob([new Uint8Array(byteNumbers)], {
        type: "application/pdf",
      });
      const pdfUrl = URL.createObjectURL(pdfBlob);

      setQrPreviewItem((current) =>
        current ? { ...current, pdfUrl } : current
      );
    } catch (error) {
      notify(`Could not load the saved QR PDF: ${getErrorMessage(error)}`);
    } finally {
      setQrPdfLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      notify("Enter an item or profile name.");
      return;
    }
    const ownerPhoneDigits = getIndianMobileDigits(form.ownerPhone);
    if (!/^[6-9][0-9]{9}$/.test(ownerPhoneDigits)) {
      notify("Enter a valid 10-digit Indian mobile number.");
      return;
    }
    const ownerPhone = `+91${ownerPhoneDigits}`;
    const alternatePhoneRaw = String(form.alternatePhone || "").trim();
    let alternatePhone = "";
    if (alternatePhoneRaw) {
      const altDigits = getIndianMobileDigits(alternatePhoneRaw);
      if (!/^[6-9][0-9]{9}$/.test(altDigits)) {
        notify("Enter a valid 10-digit Indian alternative mobile number.");
        return;
      }
      alternatePhone = `+91${altDigits}`;
    }

    const tagPayload = {
      itemName: form.name.trim(),
      itemType: form.itemType,
      ownerPhone,
      alternatePhone,
      itemDetails: form.safetyGroup === "Vehicle"
        ? form.itemType === "KEYS"
          ? { keyType: "Vehicle key", description: `Vehicle Safety | ${form.vehicleType} | Vehicle key` }
          : form.itemType === "ELECTRONICS"
          ? { description: `Vehicle Safety | ${form.vehicleType} | Vehicle electronics` }
          : { description: `Vehicle Safety | ${form.vehicleType} | Vehicle documents or accessories` }
        : {},
    };

    setApiBusy(true);
    try {
      // Load Razorpay Checkout only when the user starts a payment.
      if (!window.Razorpay) {
        await new Promise((resolve, reject) => {
          const existing = document.querySelector('script[data-razorpay-checkout="true"]');
          if (existing) {
            existing.addEventListener("load", resolve, { once: true });
            existing.addEventListener("error", () => reject(new Error("Could not load Razorpay checkout.")), { once: true });
            return;
          }
          const script = document.createElement("script");
          script.src = "https://checkout.razorpay.com/v1/checkout.js";
          script.async = true;
          script.dataset.razorpayCheckout = "true";
          script.onload = resolve;
          script.onerror = () => reject(new Error("Could not load Razorpay checkout. Check your internet connection."));
          document.body.appendChild(script);
        });
      }

      const orderResponse = await axiosInstance.post("/payment/create-order", tagPayload);
      const orderData = getResponseData(orderResponse);
      const order = orderData.order;
      if (!order?.id || !orderData.key) {
        throw new Error("Payment order could not be initialized. Check Razorpay configuration.");
      }

      setApiBusy(false);
      const checkout = new window.Razorpay({
        key: orderData.key,
        amount: order.amount,
        currency: order.currency || "INR",
        name: "Findsatu",
        description: `Create QR tag · ${tagPayload.itemName}`,
        order_id: order.id,
        prefill: {
          name: user?.name || "",
          email: user?.email || "",
          contact: ownerPhone,
        },
        theme: { color: "#0879e8" },
        modal: {
          ondismiss: () => notify("Payment window closed. Your QR tag has not been created."),
        },
        handler: async (checkoutResponse) => {
          setApiBusy(true);
          try {
            const verifyResponse = await axiosInstance.post("/payment/verify", checkoutResponse);
            const result = getResponseData(verifyResponse);
            const createdTag = result.tag || result.data?.tag;
            const pdfBase64 = result.pdf || result.data?.pdf || null;

            if (!createdTag?._id || !createdTag?.publicToken) {
              throw new Error("Payment was verified, but the QR tag response was incomplete. Please refresh your dashboard.");
            }

            dispatch({ type: "tags/addTag", payload: createdTag });
            await loadQrPdf(createdTag._id, {
              name: createdTag.itemName || tagPayload.itemName,
              code: createdTag.publicToken,
              tagId: createdTag.tagId || "",
              id: createdTag._id,
            }, pdfBase64);

            setShowCreate(false);
            setForm({ name: "", itemType: "BAG", safetyGroup: "Luggage", vehicleType: "Car", ownerPhone: "", alternatePhone: "" });
            setActivePage("My QR Codes");
            notify("Payment successful! Your Findsatu QR is ready.");
          } catch (verifyError) {
            notify(getErrorMessage(verifyError));
          } finally {
            setApiBusy(false);
          }
        },
      });

      checkout.on("payment.failed", (failure) => {
        notify(failure?.error?.description || "Payment failed. Your QR tag has not been created.");
      });
      checkout.open();
    } catch (error) {
      setApiBusy(false);
      notify(getErrorMessage(error));
    }
  };

  const extractPublicToken = (value) => {
    const raw = String(value || "").trim();
    if (!raw) return "";
    try {
      const url = new URL(raw);
      const parts = url.pathname.split("/").filter(Boolean);
      return decodeURIComponent(parts[parts.length - 1] || raw);
    } catch {
      return raw;
    }
  };

  const stopQrCamera = () => {
    if (scannerFrameRef.current) cancelAnimationFrame(scannerFrameRef.current);
    scannerFrameRef.current = null;
    scannerStreamRef.current?.getTracks().forEach((track) => track.stop());
    scannerStreamRef.current = null;
    if (scannerVideoRef.current) scannerVideoRef.current.srcObject = null;
    setCameraActive(false);
  };

  const startQrCamera = async () => {
    if (!("BarcodeDetector" in window)) {
      notify("Camera QR scanning is not supported in this browser. Enter the QR ID or URL manually.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      scannerStreamRef.current = stream;
      if (scannerVideoRef.current) {
        scannerVideoRef.current.srcObject = stream;
        await scannerVideoRef.current.play();
      }
      setCameraActive(true);
      const detector = new window.BarcodeDetector({ formats: ["qr_code"] });
      const scanFrame = async () => {
        if (!scannerVideoRef.current || !scannerStreamRef.current) return;
        try {
          const results = await detector.detect(scannerVideoRef.current);
          if (results.length) {
            const raw = String(results[0].rawValue || "").trim();
            const qrCode = raw.split(/[?#]/)[0].replace(/\/$/, "").split("/").pop() || raw;
            setExistingQrForm((previous) => ({ ...previous, code: qrCode }));
            stopQrCamera();
            notify("QR code captured. Add the details and register it.");
            return;
          }
        } catch (error) { /* Keep scanning while the camera is active. */ }
        scannerFrameRef.current = requestAnimationFrame(scanFrame);
      };
      scannerFrameRef.current = requestAnimationFrame(scanFrame);
    } catch (error) {
      notify("Could not access the camera. Check camera permission or enter the QR ID manually.");
    }
  };

  const handleRegisterExistingQr = async (event) => {
    event.preventDefault();
    const publicToken = extractPublicToken(existingQrForm.code);
    if (!publicToken || !existingQrForm.name.trim()) return;
    const ownerPhoneDigits = getIndianMobileDigits(existingQrForm.ownerPhone);
    if (!/^[6-9][0-9]{9}$/.test(ownerPhoneDigits)) {
      notify("Enter a valid 10-digit Indian mobile number.");
      return;
    }
    const ownerPhone = `+91${ownerPhoneDigits}`;
    const existingAltRaw = String(existingQrForm.alternatePhone || "").trim();
    let alternatePhone = "";
    if (existingAltRaw) {
      const altDigits = getIndianMobileDigits(existingAltRaw);
      if (!/^[6-9][0-9]{9}$/.test(altDigits)) {
        notify("Enter a valid 10-digit Indian alternative mobile number.");
        return;
      }
      alternatePhone = `+91${altDigits}`;
    }
    if (items.some((item) => String(item.code).toLowerCase() === publicToken.toLowerCase())) {
      notify("This QR code is already registered to your account.");
      return;
    }
    setApiBusy(true);
    try {
      const response = await axiosInstance.post("/tags/create", {
        itemName: existingQrForm.name.trim(),
        itemType: mapItemType(existingQrForm.category, existingQrForm.type),
        publicToken,
        ownerPhone,
        alternatePhone,
        // The controller accepts only description/keyType for KEYS,
        // description for OTHER, and its documented electronics fields.
        itemDetails: existingQrForm.category === "Vehicle Safety"
          ? mapItemType(existingQrForm.category, existingQrForm.type) === "KEYS"
            ? { keyType: "Vehicle key", description: `Vehicle Safety | ${existingQrForm.type || "Vehicle"} | Vehicle key` }
            : mapItemType(existingQrForm.category, existingQrForm.type) === "ELECTRONICS"
            ? { description: `Vehicle Safety | ${existingQrForm.type || "Vehicle"} | Vehicle electronics` }
            : { description: `Vehicle Safety | ${existingQrForm.type || "Vehicle"} | Vehicle documents or accessories` }
          : {},
      });
      const data = getResponseData(response);
      const createdTag = data.tag || data;
      if (createdTag?._id) dispatch({ type: "tags/addTag", payload: createdTag });
      else {
        const refreshed = await axiosInstance.get("/tags/my-tags");
        const result = getResponseData(refreshed);
        dispatch({ type: "tags/setTags", payload: Array.isArray(result) ? result : result.tags || [] });
      }
      setExistingQrForm({ code: "", name: "", category: "Child Safety", type: "Wristband", contactNumber: "", ownerPhone: "", alternatePhone: "" });
      stopQrCamera();
      setShowRegisterExisting(false);
      setActivePage("My QR Codes");
      notify("Existing FINDSATU QR registered successfully.");
    } catch (error) {
      notify(getErrorMessage(error));
    } finally {
      setApiBusy(false);
    }
  };

  const toggleStatus = async (id) => {
    const item = items.find((entry) => entry.id === id);
    if (!item) return;
    const nextStatus = item.status === "Active" ? "INACTIVE" : "ACTIVE";
    try {
      const response = await axiosInstance.put(`/tags/${id}`, { status: nextStatus });
      const data = getResponseData(response);
      const updatedTag = data.tag || data;
      if (updatedTag?._id) {
        dispatch({ type: "tags/updateTag", payload: updatedTag });
      } else {
        const refreshed = await axiosInstance.get("/tags/my-tags");
        const result = getResponseData(refreshed);
        dispatch({ type: "tags/setTags", payload: Array.isArray(result) ? result : result.tags || [] });
      }
      notify("QR status updated.");
    } catch (error) {
      notify(getErrorMessage(error));
    }
  };

  const deleteItem = async (id) => {
    try {
      await axiosInstance.delete(`/tags/${id}`);
      dispatch({ type: "tags/removeTag", payload: id });
      setSelectedItem(null);
      notify("QR tag deleted.");
    } catch (error) {
      notify(getErrorMessage(error));
    }
  };

  const createFamilyMemberQr = async (member) => {
    if (!member?._id) throw new Error("Family member ID was not returned by the server.");

    // Do not charge twice or create a duplicate QR for an already protected member.
    const existingTag = backendTags.find((tag) =>
      String(
        tag.familyMemberId ||
        tag.itemDetails?.familyMemberId ||
        tag.itemDetails?.memberId ||
        tag.member?._id ||
        tag.member ||
        ""
      ) === String(member._id)
    );
    if (existingTag?.publicToken) {
      await loadQrPdf(existingTag._id, {
        name: member.name,
        code: existingTag.publicToken,
        tagId: existingTag.tagId || "",
        id: existingTag._id,
      });
      notify("This family member already has an active QR.");
      return;
    }

    const phoneDigits = getIndianMobileDigits(member.phone || user?.phone || "");
    if (!/^[6-9][0-9]{9}$/.test(phoneDigits)) {
      throw new Error("Add a valid 10-digit family/parent phone number before generating the QR.");
    }
    const ownerPhone = `+91${phoneDigits}`;
    const itemType = member.relationship === "CHILD" ? "CHILD" : "OTHER";

    // These fields must match validateItemDetails() in tag.controller.js.
    // CHILD accepts family/guardian metadata; OTHER accepts description only.
    const itemDetails = itemType === "CHILD"
      ? {
          childName: member.name,
          familyMemberId: String(member._id),
          familyMemberName: member.name,
          relationship: "CHILD",
          ...(member.age !== undefined && member.age !== null && member.age !== ""
            ? { age: Number(member.age) }
            : {}),
          guardianName: user?.name || "",
          guardianPhone: ownerPhone,
          description: `Family safety QR for ${member.name}`,
        }
      : {
          description: `Family safety QR for ${member.name} (${member.relationship || "Family member"})`,
        };

    // Keep this request body limited to the fields accepted by validateTagPayload().
    const altDigits = getIndianMobileDigits(member.alternatePhone || "");
    const tagPayload = {
      itemName: `${member.name} - Family QR`,
      itemType,
      ownerPhone,
      alternatePhone: /^[6-9][0-9]{9}$/.test(altDigits) ? `+91${altDigits}` : "",
      itemDetails,
    };

    // Load Razorpay only when the user explicitly clicks Generate QR.
    if (!window.Razorpay) {
      await new Promise((resolve, reject) => {
        const existing = document.querySelector('script[data-razorpay-checkout="true"]');
        if (existing) {
          if (existing.dataset.loaded === "true") return resolve();
          existing.addEventListener("load", resolve, { once: true });
          existing.addEventListener("error", () => reject(new Error("Could not load Razorpay checkout.")), { once: true });
          return;
        }
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.async = true;
        script.dataset.razorpayCheckout = "true";
        script.onload = () => {
          script.dataset.loaded = "true";
          resolve();
        };
        script.onerror = () => reject(new Error("Could not load Razorpay checkout. Check your internet connection."));
        document.body.appendChild(script);
      });
    }

    const orderResponse = await axiosInstance.post("/payment/create-order", tagPayload);
    const orderData = getResponseData(orderResponse);
    const order = orderData.order;
    if (!order?.id || !orderData.key) {
      throw new Error("Payment order could not be initialized. Check Razorpay configuration.");
    }

    setApiBusy(false);
    const checkout = new window.Razorpay({
      key: orderData.key,
      amount: order.amount,
      currency: order.currency || "INR",
      name: "Findsatu",
      description: `Family safety QR · ${member.name}`,
      order_id: order.id,
      prefill: {
        name: user?.name || "",
        email: user?.email || "",
        contact: ownerPhone,
      },
      theme: { color: "#0879e8" },
      modal: {
        ondismiss: () => notify("Payment window closed. No QR code has been generated."),
      },
      handler: async (checkoutResponse) => {
        setApiBusy(true);
        try {
          const verifyResponse = await axiosInstance.post("/payment/verify", checkoutResponse);
          const result = getResponseData(verifyResponse);
          const createdTag = result.tag || result.data?.tag;
          const pdfBase64 = result.pdf || result.data?.pdf || null;

          if (!createdTag?._id || !createdTag?.publicToken) {
            throw new Error("Payment was verified, but the family QR response was incomplete. Please refresh and check your dashboard.");
          }

          dispatch({ type: "tags/addTag", payload: createdTag });
          await loadQrPdf(createdTag._id, {
            name: createdTag.itemName || tagPayload.itemName,
            code: createdTag.publicToken,
            tagId: createdTag.tagId || "",
            id: createdTag._id,
          }, pdfBase64);
          notify(`Payment successful! ${member.name}'s family QR is ready.`);
        } catch (verifyError) {
          notify(getErrorMessage(verifyError));
        } finally {
          setApiBusy(false);
        }
      },
    });

    checkout.on("payment.failed", (failure) => {
      notify(failure?.error?.description || "Payment failed. No family QR code has been generated.");
    });
    checkout.open();
  };

  const handleAddFamilyMember = async (event) => {
    event.preventDefault();
    if (!memberForm.name.trim()) return;
    setApiBusy(true);
    try {
      const phoneDigits = getIndianMobileDigits(memberForm.phone);
      if (!/^[6-9][0-9]{9}$/.test(phoneDigits)) {
        notify("Enter a valid 10-digit Indian family/guardian mobile number.");
        setApiBusy(false);
        return;
      }
      const phone = `+91${phoneDigits}`;
      const altRaw = String(memberForm.alternatePhone || "").trim();
      let alternatePhone = "";
      if (altRaw) {
        const altDigits = getIndianMobileDigits(altRaw);
        if (!/^[6-9][0-9]{9}$/.test(altDigits)) {
          notify("Enter a valid 10-digit Indian alternative mobile number.");
          setApiBusy(false);
          return;
        }
        alternatePhone = `+91${altDigits}`;
      }

      const payload = {
        name: memberForm.name.trim(),
        relationship: memberForm.relationship,
        age: memberForm.age === "" ? null : Number(memberForm.age),
        phone,
        alternatePhone,
      };
      const isEditing = Boolean(editingMember);
      const response = isEditing
        ? await axiosInstance.put(`/members/${editingMember._id}`, payload)
        : await axiosInstance.post("/members", payload);
      const data = getResponseData(response);
      const member = data.member || data;
      if (member?._id) {
        dispatch({ type: isEditing ? "members/updateMember" : "members/addMember", payload: member });
      } else {
        const refreshed = await axiosInstance.get("/members");
        const result = getResponseData(refreshed);
        dispatch({ type: "members/setMembers", payload: Array.isArray(result) ? result : result.members || [] });
      }

      setMemberForm({ name: "", relationship: "CHILD", age: "", phone: "", alternatePhone: "" });
      setEditingMember(null);
      setShowMemberForm(false);

      if (isEditing) {
        notify("Family member updated.");
      } else {
        notify("Family member added. Click Generate QR Code when you're ready to make the payment.");
      }
    } catch (error) {
      notify(getErrorMessage(error));
    } finally {
      setApiBusy(false);
    }
  };

  const handleDeleteFamilyMember = async (memberId) => {
    try {
      await axiosInstance.delete(`/members/${memberId}`);
      dispatch({ type: "members/removeMember", payload: memberId });
      notify("Family member removed.");
    } catch (error) {
      notify(getErrorMessage(error));
    }
  };

  const pageTitle = {
    Overview: "Dashboard Overview",
    "My QR Codes": "My QR Codes",
    "Family Safety": "Family Safety",
    "Animal Safety": "Animal Safety",
    "Luggage Safety": "Luggage Safety",
    "Vehicle Safety": "Vehicle Safety",
    "Scan Activity": "Scan Activity",
    "Location Map": "Child Scan Location Map",
    "Order a Band": "Shop Safety Bands",
    Settings: "Account Settings",
  };

  const renderItemTable = (lockedCategory = null) => {
    const activeCategory = lockedCategory || categoryFilter;
    const baseCategoryItems = lockedCategory
      ? items.filter((item) => item.safetyGroup === lockedCategory)
      : items;
    const tableItems = baseCategoryItems.filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.code.toLowerCase().includes(search.toLowerCase()) ||
        String(item.tagId || "").toLowerCase().includes(search.toLowerCase());
      const matchesFilter = filter === "All" || item.status === filter;
      const matchesCategory =
        activeCategory === "All" || item.safetyGroup === activeCategory;
      return matchesSearch && matchesFilter && matchesCategory;
    });

    return (
    <div className="dash-panel items-panel">
      <div className="panel-heading">
        <div>
          <h3>{lockedCategory ? `${lockedCategory} QR Codes` : "Registered QR Codes"}</h3>
          <p>
            {lockedCategory
              ? `Manage your registered ${lockedCategory.toLowerCase()} QR tags.`
              : "Manage all your registered items and profiles."}
          </p>
        </div>

        <button
          className="view-all-btn"
          onClick={() => { setCategoryFilter("All"); setActivePage("My QR Codes"); }}
        >
          View all <ChevronRight size={15} />
        </button>
      </div>

      {!lockedCategory && (
        <div className="tag-filter-tabs" role="tablist" aria-label="Filter QR codes by category">
          {["All", "Family", "Animal", "Luggage", "Vehicle"].map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={categoryFilter === tab}
              className={`tag-filter-tab ${categoryFilter === tab ? "active" : ""}`}
              onClick={() => setCategoryFilter(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
      )}

      <div className="table-toolbar">
        <div className="table-search">
          <Search size={16} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search QR codes..."
          />
        </div>

        <select
          className="filter-select"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="All">All statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </div>

      <div className="table-scroll">
        <table className="qr-table">
          <thead>
            <tr>
              <th>ITEM / PROFILE</th>
              <th>OFFLINE TAG ID</th>
              <th>SCANS</th>
              <th>STATUS</th>
            </tr>
          </thead>

          <tbody>
            {tableItems.map((item) => {
              const ItemIcon = item.icon;

              return (
                <tr
                  key={item.id}
                  className="qr-table-clickable-row"
                  onClick={() => setSelectedItem(item)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setSelectedItem(item);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`Manage ${item.name}`}
                >
                  <td>
                    <div className="item-cell">
                      <div className={`item-icon ${item.color}`}>
                        <ItemIcon size={19} />
                      </div>
                      <div>
                        <strong>{item.name}</strong>
                        <span>{item.category}</span>
                      </div>
                    </div>
                  </td>

                  <td>
                    <span className="code-text" title={item.tagId || "Offline Tag ID not assigned"}>
                      {item.tagId || "Pending"}
                    </span>
                  </td>

                  <td>
                    <strong className="scan-number">
                      {item.scans}
                    </strong>
                  </td>

                  <td>
                    <span
                      className={`status-pill ${
                        item.status === "Active" ? "active" : "inactive"
                      }`}
                    >
                      <span className="status-dot" />
                      {item.status}
                    </span>
                  </td>

                </tr>
              );
            })}

            {tableItems.length === 0 && (
              <tr>
                <td colSpan="4">
                  <div className="empty-state">
                    <QrCode size={28} />
                    <strong>No QR codes found</strong>
                    <span>Try another search or create a new QR code.</span>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="table-footer">
        Showing {tableItems.length} of {baseCategoryItems.length} registered items
      </div>
    </div>
    );
  };

  return (
    <div className="qr-dashboard">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap');

        .qr-dashboard {
          min-height: 100vh;
          background: #f7faff;
          color: #101a39;
          font-family: 'Manrope', sans-serif;
          display: flex;
          overflow: hidden;
        }

        .qr-dashboard * {
          box-sizing: border-box;
        }

        .dash-sidebar {
          width: 255px;
          background: #fff;
          border-right: 1px solid #e9edf5;
          min-height: 100vh;
          padding: 26px 17px 20px;
          display: flex;
          flex-direction: column;
          flex-shrink: 0;
          z-index: 30;
          transition: transform .3s ease;
        }

        .dash-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 0 12px;
          margin-bottom: 42px;
          font-family: 'Manrope', sans-serif;
          font-size: 24px;
          font-weight: 800;
          letter-spacing: -1px;
          color: #101a39;
          text-decoration: none;
        }

        .dash-brand > span span {
          color: #079be8;
        }

        .dash-brand-logo {
          display: block;
          width: 46px;
          height: 46px;
          object-fit: contain;
          flex: 0 0 46px;
        }

        .dash-brand span span {
          color: #079be8;
        }

        .brand-icon {
          width: 39px;
          height: 39px;
          display: grid;
          place-items: center;
          border-radius: 12px;
          color: #fff;
          background: linear-gradient(135deg,#079be8,#32b7f5);
          box-shadow: 0 6px 14px rgba(40,100,232,.22);
        }

        .nav-caption {
          color: #a0aabd;
          font-size: 11.5px;
          letter-spacing: 1.5px;
          font-weight: 800;
          padding: 0 13px;
          margin-bottom: 12px;
        }

        .dash-nav {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .nav-link {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 13px;
          border: none;
          background: transparent;
          color: #77849b;
          padding: 13px 14px;
          border-radius: 11px;
          font-family: inherit;
          font-size: 14.5px;
          font-weight: 600;
          cursor: pointer;
          text-align: left;
          transition: .25s ease;
        }

        .nav-link:hover {
          background: #f0f9ff;
          color: #079be8;
          transform: translateX(3px);
        }

        .nav-link.active {
          background: #eaf6ff;
          color: #079be8;
          font-weight: 800;
        }

        .nav-link.active svg {
          filter: drop-shadow(0 2px 3px rgba(40,100,232,.15));
        }

        .nav-count {
          margin-left: auto;
          font-size: 12px;
          color: #079be8;
          background: #d8f0ff;
          border-radius: 20px;
          padding: 3px 8px;
        }

        .sidebar-spacer {
          flex: 1;
          min-height: 35px;
        }

        .sidebar-help {
          padding: 17px;
          border-radius: 15px;
          background: linear-gradient(145deg,#eaf6ff,#f7fbff);
          border: 1px solid #d8f0ff;
          margin-bottom: 22px;
        }

        .help-icon {
          width: 35px;
          height: 35px;
          border-radius: 11px;
          background: #fff;
          color: #079be8;
          display: grid;
          place-items: center;
          margin-bottom: 12px;
        }

        .sidebar-help h4 {
          font-family: 'Manrope', sans-serif;
          font-size: 14px;
          margin: 0 0 5px;
        }

        .sidebar-help p {
          color: #7d8ba2;
          font-size: 12.5px;
          line-height: 1.55;
          margin: 0 0 12px;
        }

        .help-link {
          border: none;
          background: none;
          color: #079be8;
          font-family: inherit;
          font-size: 13px;
          font-weight: 800;
          padding: 0;
          cursor: pointer;
        }

        .sidebar-profile {
          border-top: 1px solid #edf0f6;
          padding: 18px 7px 0;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .profile-avatar {
          width: 39px;
          height: 39px;
          border-radius: 12px;
          display: grid;
          place-items: center;
          background: linear-gradient(135deg,#e3f5ff,#eaf6ff);
          color: #079be8;
          font-size: 13px;
          font-weight: 800;
        }

        .profile-meta {
          flex: 1;
          min-width: 0;
        }

        .profile-meta strong {
          display: block;
          font-size: 14px;
          white-space: nowrap;
        }

        .profile-meta span {
          display: block;
          color: #9aa5b7;
          font-size: 12px;
          margin-top: 3px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .profile-avatar,
        .top-user-avatar {
          overflow: hidden;
          flex-shrink: 0;
        }

        .profile-avatar img,
        .top-user-avatar img {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: cover;
          border-radius: inherit;
        }

        .sidebar-logout {
          border: 0;
          background: transparent;
          color: #8995a9;
          padding: 6px;
          cursor: pointer;
        }

        .dash-main {
          flex: 1;
          min-width: 0;
          min-height: 100vh;
        }

        .dash-topbar {
          height: 78px;
          background: rgba(255,255,255,.94);
          backdrop-filter: blur(14px);
          border-bottom: 1px solid #e9edf5;
          padding: 0 36px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          position: sticky;
          top: 0;
          z-index: 20;
        }

        .topbar-left {
          display: flex;
          align-items: center;
          gap: 13px;
        }

        .topbar-mobile-brand {
          display: none;
          align-items: center;
          gap: 8px;
          color: #142142;
          text-decoration: none;
          font-size: 19px;
          font-weight: 800;
          letter-spacing: -0.8px;
          white-space: nowrap;
        }
        .topbar-mobile-brand > span > span { color: #079be8; }
        .topbar-mobile-brand img {
          display: block; width: 37px; height: 37px;
          object-fit: contain; flex: 0 0 37px;
        }

        .topbar-left h1 {
          font-family: 'Manrope', sans-serif;
          font-size: 21px;
          letter-spacing: -.5px;
          margin: 0;
        }

        .topbar-left p {
          margin: 4px 0 0;
          color: #99a4b7;
          font-size: 13px;
        }

        .topbar-actions {
          display: flex;
          align-items: center;
          gap: 13px;
        }

        .top-search {
          display: flex;
          align-items: center;
          gap: 9px;
          height: 41px;
          width: 225px;
          padding: 0 12px;
          background: #f7f9fd;
          border: 1px solid #edf0f6;
          border-radius: 10px;
          color: #9aa6b8;
        }

        .top-search input {
          border: 0;
          outline: none;
          width: 100%;
          min-width: 0;
          background: transparent;
          font: inherit;
          font-size: 13.5px;
          color: #263653;
        }

        .notification-wrap {
          position: relative;
        }

        .icon-btn {
          width: 39px;
          height: 39px;
          border: 1px solid #edf0f6;
          background: #fff;
          border-radius: 11px;
          display: grid;
          place-items: center;
          color: #78869c;
          cursor: pointer;
          position: relative;
          transition: .2s;
        }

        .icon-btn:hover {
          color: #079be8;
          background: #eef8ff;
          border-color: #d8f0ff;
        }

        .notification-dot {
          position: absolute;
          width: 7px;
          height: 7px;
          border: 1.5px solid white;
          background: #f16a62;
          top: 8px;
          right: 8px;
          border-radius: 50%;
        }

        .notification-popover {
          position: absolute;
          right: 0;
          top: 49px;
          width: 270px;
          background: white;
          padding: 17px;
          border: 1px solid #e9edf5;
          border-radius: 14px;
          box-shadow: 0 15px 35px rgba(20,40,80,.12);
          z-index: 40;
        }

        .notification-popover strong {
          font-size: 14.5px;
        }

        .notification-popover p {
          font-size: 13px;
          color: #7d8ba2;
          line-height: 1.6;
          margin: 9px 0 0;
        }

        .top-user {
          display: flex;
          align-items: center;
          gap: 9px;
          padding-left: 13px;
          border-left: 1px solid #edf0f6;
        }

        .top-user-avatar {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: #e3f5ff;
          color: #079be8;
          display: grid;
          place-items: center;
          font-size: 13.5px;
          font-weight: 800;
        }

        .top-user strong {
          display: block;
          font-size: 13.5px;
        }

        .top-user span {
          display: block;
          color: #9aa5b7;
          font-size: 12px;
          margin-top: 2px;
        }

        .mobile-menu {
          display: none;
          border: 0;
          background: transparent;
          color: #52617a;
          cursor: pointer;
          padding: 4px;
        }

        .dash-content {
          max-width: 1550px;
          margin: 0 auto;
          padding: 31px 36px 50px;
          animation: contentEnter .6s ease both;
        }

        @keyframes contentEnter {
          from { opacity: 0; transform: translateY(13px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .welcome-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 27px;
        }

        .welcome-row h2 {
          font-family: 'Manrope', sans-serif;
          font-size: 24px;
          letter-spacing: -.8px;
          margin: 0 0 7px;
        }

        .welcome-row p {
          color: #8290a7;
          font-size: 14.5px;
          margin: 0;
        }

        .primary-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          border: 0;
          border-radius: 10px;
          padding: 13px 19px;
          background: linear-gradient(110deg,#079be8,#32b7f5);
          box-shadow: 0 6px 15px rgba(40,100,232,.19);
          color: white;
          font-family: inherit;
          font-size: 14px;
          font-weight: 800;
          cursor: pointer;
          transition: .25s ease;
          white-space: nowrap;
        }

        .primary-btn:hover {
          transform: translateY(-3px);
          box-shadow: 0 10px 23px rgba(40,100,232,.27);
        }

        .primary-btn:active {
          transform: scale(.98);
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4,minmax(0,1fr));
          gap: 17px;
          margin-bottom: 25px;
        }

        .stat-card {
          background: #fff;
          border: 1px solid #e9edf5;
          border-radius: 16px;
          padding: 19px;
          min-width: 0;
          position: relative;
          overflow: hidden;
          transition: .3s ease;
          animation: statEnter .65s ease both;
        }

        .stat-card:nth-child(2) { animation-delay: .08s; }
        .stat-card:nth-child(3) { animation-delay: .16s; }
        .stat-card:nth-child(4) { animation-delay: .24s; }

        @keyframes statEnter {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .stat-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 30px rgba(30,60,110,.07);
          border-color: #d9e4fa;
        }

        .stat-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 17px;
        }

        .stat-icon {
          width: 39px;
          height: 39px;
          border-radius: 12px;
          display: grid;
          place-items: center;
        }

        .stat-icon.blue { color: #079be8; background: #eaf6ff; }
        .stat-icon.green { color: #159866; background: #eafaf2; }
        .stat-icon.purple { color: #8661d5; background: #f2edff; }
        .stat-icon.orange { color: #dc8a35; background: #fff5e8; }

        .stat-trend {
          display: flex;
          align-items: center;
          gap: 3px;
          font-size: 12px;
          font-weight: 700;
          color: #159866;
          background: #eafaf2;
          padding: 5px 8px;
          border-radius: 7px;
        }

        .stat-label {
          color: #8491a7;
          font-size: 13.5px;
          font-weight: 600;
          margin-bottom: 7px;
        }

        .stat-value {
          font-family: 'Manrope', sans-serif;
          font-size: 30px;
          font-weight: 800;
          letter-spacing: -.8px;
        }

        .stat-description {
          color: #a0aabd;
          font-size: 12px;
          margin-top: 7px;
        }

        .overview-grid {
          display: grid;
          grid-template-columns: minmax(0,1.55fr) minmax(270px,.8fr);
          gap: 19px;
          margin-bottom: 20px;
        }

        .dash-panel {
          background: #fff;
          border: 1px solid #e9edf5;
          border-radius: 16px;
          overflow: hidden;
          min-width: 0;
        }

        .panel-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          padding: 20px 21px;
        }

        .panel-heading h3 {
          font-family: 'Manrope', sans-serif;
          font-size: 16.5px;
          margin: 0 0 5px;
        }

        .panel-heading p {
          color: #929eb1;
          font-size: 12.5px;
          margin: 0;
        }

        .view-all-btn {
          display: flex;
          align-items: center;
          gap: 4px;
          border: 0;
          background: none;
          color: #079be8;
          font-family: inherit;
          font-size: 13px;
          font-weight: 800;
          cursor: pointer;
          white-space: nowrap;
        }

        .table-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 0 20px 17px;
        }

        .table-search {
          display: flex;
          align-items: center;
          gap: 8px;
          height: 35px;
          width: 205px;
          padding: 0 10px;
          border: 1px solid #e9edf5;
          border-radius: 8px;
          color: #a0aabd;
        }

        .table-search input {
          width: 100%;
          min-width: 0;
          border: 0;
          outline: 0;
          background: transparent;
          color: #263653;
          font: inherit;
          font-size: 13px;
        }

        .filter-select {
          height: 37px;
          border: 1px solid #e9edf5;
          border-radius: 8px;
          padding: 0 11px;
          background: #fff;
          color: #66758e;
          font: inherit;
          font-size: 13px;
          outline: none;
        }

        .table-scroll {
          overflow-x: auto;
        }

        .qr-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
          white-space: nowrap;
        }

        .qr-table th {
          background: #f9faff;
          padding: 13px 17px;
          color: #9aa5b7;
          font-size: 11.5px;
          letter-spacing: .8px;
          font-weight: 800;
        }

        .qr-table td {
          padding: 14px 17px;
          border-bottom: 1px solid #f0f2f7;
          font-size: 13.5px;
        }

        .qr-table tbody tr {
          transition: background .2s ease;
        }

        .qr-table tbody tr:hover {
          background: #fafbff;
        }

        .item-cell {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .item-icon {
          width: 37px;
          height: 37px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 11px;
        }

        .item-icon.blue { color: #079be8; background: #eaf6ff; }
        .item-icon.purple { color: #8661d5; background: #f2edff; }
        .item-icon.orange { color: #dc8a35; background: #fff5e8; }
        .item-icon.green { color: #159866; background: #eafaf2; }

        .item-cell strong {
          display: block;
          font-size: 13.5px;
          font-weight: 700;
        }

        .item-cell span {
          display: block;
          color: #9aa5b7;
          font-size: 11.5px;
          margin-top: 4px;
        }

        .code-text {
          color: #8491a7;
          font-family: monospace;
          font-size: 12.5px;
        }

        .scan-number {
          color: #34445f;
          font-size: 14px;
        }

        .status-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 10px;
          border-radius: 20px;
          font-size: 11.5px;
          font-weight: 700;
        }

        .status-pill.active {
          color: #159866;
          background: #eafaf2;
        }

        .status-pill.inactive {
          color: #8c96a7;
          background: #f1f3f7;
        }

        .status-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: currentColor;
        }

        .more-btn {
          border: 0;
          background: transparent;
          color: #9ba7b9;
          cursor: pointer;
          display: grid;
          place-items: center;
          padding: 5px;
          border-radius: 7px;
        }

        .more-btn:hover {
          color: #079be8;
          background: #eaf6ff;
        }

        .table-footer {
          padding: 14px 20px;
          color: #a0aabd;
          font-size: 12.5px;
        }

        .empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          color: #9aa6b8;
          padding: 35px 15px;
        }

        .empty-state strong {
          color: #34445f;
          font-size: 14.5px;
        }

        .empty-state span {
          font-size: 12.5px;
        }
        .scan-empty-state {
          align-items: flex-start;
          padding: 22px 18px 25px;
          color: #8491a7;
          line-height: 1.55;
        }
        .scan-empty-state strong {
          color: #263653;
          font-size: 14.5px;
        }
        .scan-empty-state span {
          max-width: 290px;
          font-size: 12.5px;
        }

        /* Activity */

        .activity-list {
          padding: 0 20px 8px;
        }

        .activity-item {
          display: flex;
          gap: 11px;
          padding: 14px 0;
          border-bottom: 1px solid #f0f2f7;
        }

        .activity-item:last-child {
          border-bottom: 0;
        }

        .activity-icon {
          width: 35px;
          height: 35px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 11px;
          background: #eaf6ff;
          color: #079be8;
        }

        .activity-icon.success {
          background: #eafaf2;
          color: #159866;
        }

        .activity-info {
          flex: 1;
          min-width: 0;
        }

        .activity-info strong {
          display: block;
          font-size: 13.5px;
          margin-bottom: 4px;
        }

        .activity-info p {
          color: #929eb1;
          font-size: 12.5px;
          margin: 0 0 6px;
        }

        .activity-time {
          color: #a7b0bf;
          font-size: 11.5px;
        }

        .activity-status {
          font-size: 11.5px;
          color: #159866;
          font-weight: 700;
          margin-top: 5px;
        }

        /* Family */

        .family-grid {
          display: grid;
          grid-template-columns: repeat(2,minmax(0,1fr));
          gap: 13px;
          padding: 0 20px 20px;
        }

        .family-card {
          border: 1px solid #edf0f6;
          border-radius: 13px;
          padding: 14px;
          display: flex;
          align-items: center;
          gap: 11px;
          transition: .25s ease;
        }

        .family-card:hover {
          border-color: #d8f0ff;
          transform: translateY(-2px);
        }

        .family-avatar {
          width: 42px;
          height: 42px;
          border-radius: 13px;
          background: #f2edff;
          color: #8661d5;
          display: grid;
          place-items: center;
          flex-shrink: 0;
        }

        .family-avatar.blue {
          background: #eaf6ff;
          color: #079be8;
        }

        .family-meta {
          min-width: 0;
          flex: 1 1 120px;
          overflow: visible;
        }

        .family-meta strong {
          display: block;
          color: #17233e;
          font-family: 'Manrope', sans-serif;
          font-size: 13px;
          font-weight: 800;
          line-height: 1.45;
          letter-spacing: 0;
          white-space: normal;
          overflow-wrap: anywhere;
          opacity: 1;
          text-shadow: none;
          filter: none;
          transform: none;
          -webkit-font-smoothing: antialiased;
          text-rendering: geometricPrecision;
        }

        .family-meta span {
          display: block;
          color: #9aa5b7;
          font-size: 9px;
          margin-top: 4px;
        }

        .family-state {
          font-size: 9px;
          color: #159866;
          font-weight: 700;
          white-space: nowrap;
        }

        .family-state.pending {
          color: #d28a36;
        }

        /* Safety banner */

        .safety-banner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          padding: 21px 23px;
          border: 1px solid #d8f0ff;
          border-radius: 16px;
          background: linear-gradient(110deg,#eaf6ff,#f8faff);
          margin-top: 20px;
          overflow: hidden;
          position: relative;
        }

        .safety-banner::after {
          content: "";
          position: absolute;
          width: 170px;
          height: 170px;
          right: 10%;
          top: -105px;
          border-radius: 50%;
          background: rgba(40,100,232,.055);
        }

        .banner-left {
          display: flex;
          align-items: center;
          gap: 15px;
          position: relative;
          z-index: 1;
        }

        .banner-icon {
          width: 47px;
          height: 47px;
          display: grid;
          place-items: center;
          border-radius: 14px;
          background: white;
          color: #079be8;
          box-shadow: 0 5px 15px rgba(40,100,232,.08);
        }

        .banner-left h3 {
          font-family: 'Manrope', sans-serif;
          font-size: 16px;
          margin: 0 0 5px;
        }

        .banner-left p {
          color: #8190a9;
          font-size: 12.5px;
          margin: 0;
        }

        .banner-action {
          position: relative;
          z-index: 1;
          color: #079be8;
          background: #fff;
          border: 1px solid #d8f0ff;
          border-radius: 9px;
          padding: 11px 15px;
          font-family: inherit;
          font-size: 12.5px;
          font-weight: 800;
          cursor: pointer;
          white-space: nowrap;
        }

        /* Other pages */

        .simple-page-panel {
          background: white;
          border: 1px solid #e9edf5;
          border-radius: 16px;
          padding: 22px;
          margin-bottom: 20px;
        }

        .simple-page-panel h3 {
          font-family: 'Manrope', sans-serif;
          font-size: 17px;
          margin: 0 0 6px;
        }

        .simple-page-panel > p {
          color: #8995a9;
          font-size: 13.5px;
          margin: 0 0 20px;
        }

        .activity-full .activity-item {
          padding: 17px 0;
        }

        .activity-full .activity-info strong {
          font-size: 14.5px;
        }

        .family-add-card {
          min-height: 100px;
          border: 1px dashed #cbd9f5;
          border-radius: 13px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          color: #079be8;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
          background: #fafcff;
        }

        .settings-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          padding: 17px 0;
          border-bottom: 1px solid #f0f2f7;
        }

        .settings-row:last-child {
          border-bottom: 0;
        }

        .settings-row strong {
          display: block;
          font-size: 14.5px;
        }

        .settings-row span {
          display: block;
          font-size: 12.5px;
          color: #929eb1;
          margin-top: 5px;
        }

        /* Modal */

        .modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 100;
          background: rgba(15,27,54,.42);
          backdrop-filter: blur(5px);
          display: grid;
          place-items: center;
          padding: 18px;
          animation: fadeIn .2s ease both;
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .create-modal {
          width: 100%;
          max-width: 465px;
          background: #fff;
          border-radius: 20px;
          padding: 25px;
          box-shadow: 0 25px 80px rgba(15,27,54,.2);
          animation: modalEnter .3s cubic-bezier(.2,.8,.2,1) both;
        }

        @keyframes modalEnter {
          from { opacity: 0; transform: translateY(20px) scale(.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        .modal-top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 21px;
        }

        .modal-icon {
          width: 43px;
          height: 43px;
          display: grid;
          place-items: center;
          border-radius: 13px;
          color: #079be8;
          background: #eaf6ff;
          margin-bottom: 13px;
        }

        .modal-top h2 {
          font-family: 'Manrope', sans-serif;
          font-size: 21px;
          margin: 0 0 6px;
        }

        .modal-top p {
          color: #8995a9;
          font-size: 13.5px;
          margin: 0;
        }

        .close-modal {
          border: 0;
          background: #f3f5f9;
          color: #77849b;
          border-radius: 9px;
          width: 33px;
          height: 33px;
          display: grid;
          place-items: center;
          cursor: pointer;
        }

        .form-group {
          margin-bottom: 16px;
        }

        .form-group label {
          display: block;
          color: #34445f;
          font-size: 13.5px;
          font-weight: 700;
          margin-bottom: 8px;
        }

        .form-control {
          width: 100%;
          height: 45px;
          border: 1px solid #e3e9f3;
          border-radius: 9px;
          padding: 0 12px;
          background: #fff;
          outline: none;
          font-family: inherit;
          font-size: 14px;
          color: #263653;
          transition: .2s;
        }

        .form-control:focus {
          border-color: #7ba2f5;
          box-shadow: 0 0 0 3px rgba(40,100,232,.08);
        }

        .modal-note {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          background: #eef8ff;
          padding: 12px;
          border-radius: 9px;
          color: #71809c;
          font-size: 12.5px;
          line-height: 1.6;
          margin: 18px 0;
        }

        .modal-note svg {
          flex-shrink: 0;
          color: #079be8;
          margin-top: 1px;
        }

        .modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 9px;
        }

        .secondary-btn {
          border: 1px solid #e4e9f2;
          background: #fff;
          color: #66758e;
          border-radius: 9px;
          padding: 11px 16px;
          font-family: inherit;
          font-size: 13.5px;
          font-weight: 700;
          cursor: pointer;
        }

        /* Item action modal */

        .item-modal {
          max-width: 380px;
        }

        .item-modal-code {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 14px;
          border-radius: 12px;
          background: #f6f8fd;
          margin-bottom: 17px;
        }

        .item-modal-code > svg {
          color: #079be8;
        }

        .item-modal-code strong {
          display: block;
          font-size: 13.5px;
        }

        .item-modal-code span {
          display: block;
          color: #8995a9;
          font-size: 12px;
          margin-top: 4px;
        }

        .modal-option {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 11px;
          border: 0;
          border-bottom: 1px solid #f0f2f7;
          background: white;
          color: #52617a;
          padding: 14px 3px;
          font-family: inherit;
          font-size: 13.5px;
          font-weight: 600;
          text-align: left;
          cursor: pointer;
        }

        .modal-option:hover {
          color: #079be8;
        }

        .modal-option.danger {
          color: #e05454;
          border-bottom: 0;
        }

        /* QR code preview */
        .qr-preview-modal {
          width: min(560px, calc(100vw - 36px));
          max-width: 560px;
          padding: 28px;
          text-align: left;
          border-radius: 24px;
        }

        .qr-preview-modal .modal-top {
          align-items: flex-start;
          margin-bottom: 20px;
        }

        .qr-preview-modal .modal-top h2 {
          margin: 13px 0 5px;
          color: #142344;
          font-size: 23px;
          line-height: 1.2;
          letter-spacing: -.7px;
        }

        .qr-preview-modal .modal-top p {
          margin: 0;
          color: #8290a6;
          font-size: 13px;
          line-height: 1.5;
        }

        .qr-preview-modal .modal-icon {
          width: 43px;
          height: 43px;
          display: grid;
          place-items: center;
          border-radius: 13px;
          color: #079be8;
          background: #eaf7ff;
        }

        .qr-preview-actions {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 10px;
          flex-wrap: nowrap;
        }

        .qr-preview-actions .qr-download-btn {
          flex: 0 0 auto;
          min-width: 154px;
          min-height: 46px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          padding: 0 18px;
          border: 1px solid #dce6f1;
          border-radius: 12px;
          background: #fff;
          color: #40516d;
          font-family: inherit;
          font-size: 13px;
          font-weight: 700;
          line-height: 1;
          text-decoration: none;
          white-space: nowrap;
          box-shadow: 0 3px 10px rgba(26, 55, 94, .04);
          transition: border-color .2s ease, background .2s ease, color .2s ease, transform .2s ease;
        }

        .qr-preview-actions .qr-download-btn:hover {
          border-color: #a9d9f5;
          background: #f2faff;
          color: #087fc0;
          transform: translateY(-1px);
        }

        .qr-preview-actions .qr-download-btn svg {
          flex: 0 0 auto;
        }

        .qr-preview-card {
          background: #fff;
          border: 1px solid #e5ebf4;
          border-radius: 19px;
          padding: 16px;
          margin: 0 0 18px;
          box-shadow: 0 8px 24px rgba(24, 52, 92, .045);
          text-align: center;
        }

        .qr-preview-image {
          display: block;
          width: 240px;
          height: 240px;
          max-width: 100%;
          object-fit: contain;
          margin: 0 auto 14px;
          background: #fff;
          border-radius: 10px;
        }

        .qr-preview-pdf {
          display: block;
          width: 100%;
          height: min(500px, 58vh);
          min-height: 390px;
          border: 1px solid #edf1f6;
          border-radius: 13px;
          background: #f8fafc;
          margin: 0 auto 16px;
        }

        .qr-pdf-loading {
          min-height: 240px;
          display: grid;
          place-items: center;
          color: #079be8;
          font-size: 13px;
          font-weight: 700;
        }

        .qr-preview-card strong {
          display: block;
          font-size: 16px;
          color: #172746;
          font-weight: 800;
          margin-top: 3px;
        }

        .qr-preview-card .offline-tag-id {
          display: block;
          margin: 13px auto 0;
          max-width: 100%;
          width: fit-content;
          padding: 10px 13px;
          border: 1px solid #dceefa;
          border-radius: 11px;
          color: #14527b;
          background: #f1f9ff;
          font-size: 12px;
          line-height: 1.5;
          font-weight: 800;
          letter-spacing: .035em;
          overflow-wrap: anywhere;
        }

        .qr-preview-card small {
          display: block;
          max-width: 360px;
          margin: 10px auto 2px;
          color: #8793a7;
          font-size: 11.5px;
          line-height: 1.55;
        }

        .qr-preview-actions {
          display: flex;
          justify-content: flex-end;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }

        .qr-preview-actions .primary-btn,
        .qr-preview-actions .secondary-btn {
          min-height: 46px;
          padding: 0 19px;
          border-radius: 12px;
          justify-content: center;
        }

        .qr-preview-actions .primary-btn {
          box-shadow: 0 8px 18px rgba(7, 155, 232, .2);
        }

        /* Consistent actions for the QR preview */
        .qr-preview-actions > a,
        .qr-preview-actions > button {
          min-width: 116px;
          min-height: 46px;
          flex: 1 1 0;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          box-sizing: border-box;
          padding: 0 14px;
          border: 1px solid #dce5ef;
          border-radius: 12px;
          background: #fff;
          color: #40516d;
          font-family: inherit;
          font-size: 13px;
          font-weight: 700;
          line-height: 1.2;
          text-decoration: none;
          white-space: nowrap;
          cursor: pointer;
          box-shadow: 0 2px 7px rgba(24, 52, 92, .045);
          transition: background .18s ease, border-color .18s ease, color .18s ease, transform .18s ease, box-shadow .18s ease;
        }

        .qr-preview-actions > a:hover,
        .qr-preview-actions > button:hover {
          transform: translateY(-1px);
          border-color: #a9d9f5;
          background: #f3faff;
          color: #087fc0;
          box-shadow: 0 5px 12px rgba(7, 155, 232, .09);
        }

        .qr-preview-actions .qr-download-btn {
          border-color: #079be8;
          background: linear-gradient(135deg, #079be8, #087fc0);
          color: #fff;
          box-shadow: 0 6px 15px rgba(7, 155, 232, .2);
        }

        .qr-preview-actions .qr-download-btn:hover {
          border-color: #087fc0;
          background: linear-gradient(135deg, #078bd0, #066fae);
          color: #fff;
        }

        .qr-preview-actions svg { flex: 0 0 auto; }

        /* Toast */

        .dash-toast {
          position: fixed;
          z-index: 150;
          bottom: 25px;
          left: 50%;
          transform: translateX(-50%);
          display: flex;
          align-items: center;
          gap: 9px;
          background: #152443;
          color: #fff;
          padding: 12px 18px;
          border-radius: 11px;
          box-shadow: 0 10px 30px rgba(15,27,54,.2);
          font-size: 13.5px;
          font-weight: 600;
          animation: toastEnter .3s ease both;
          white-space: nowrap;
        }

        @keyframes toastEnter {
          from { opacity: 0; transform: translate(-50%,12px); }
          to { opacity: 1; transform: translate(-50%,0); }
        }

        @media (max-width: 1150px) {
          .dash-sidebar {
            width: 225px;
          }

          .dash-content {
            padding: 27px 23px 40px;
          }

          .dash-topbar {
            padding: 0 23px;
          }

          .stats-grid {
            gap: 11px;
          }

          .stat-card {
            padding: 15px;
          }

          .overview-grid {
            grid-template-columns: minmax(0,1.3fr) minmax(250px,.8fr);
          }
        }

        @media (max-width: 900px) {
          .dash-sidebar {
            position: fixed;
            top: 0;
            bottom: 0;
            left: 0;
            height: 100vh;
            transform: translateX(-105%);
            box-shadow: 15px 0 40px rgba(20,40,80,.08);
          }

          .dash-sidebar.open {
            transform: translateX(0);
          }

          .mobile-menu {
            display: grid;
            place-items: center;
          }

          .overview-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 650px) {
          .dash-topbar {
            height: 67px;
            padding: 0 15px;
          }

          .topbar-left h1 {
            font-size: 15px;
          }

          .topbar-left p {
            font-size: 9px;
          }

          .top-search {
            display: none;
          }

          .top-user {
            padding-left: 9px;
          }

          .top-user > div:last-child {
            display: none;
          }

          .dash-content {
            padding: 23px 14px 35px;
          }

          .welcome-row {
            align-items: flex-start;
            flex-direction: column;
            gap: 15px;
          }

          .welcome-row h2 {
            font-size: 21px;
          }

          .stats-grid {
            grid-template-columns: repeat(2,minmax(0,1fr));
            gap: 11px;
          }

          .stat-card {
            padding: 14px;
          }

          .stat-value {
            font-size: 24px;
          }

          .stat-top {
            margin-bottom: 13px;
          }

          .panel-heading {
            padding: 17px 15px;
          }

          .table-toolbar {
            padding: 0 14px 14px;
          }

          .table-search {
            width: 150px;
          }

          .qr-table th,
          .qr-table td {
            padding-left: 12px;
            padding-right: 12px;
          }

          .family-grid {
            grid-template-columns: 1fr;
            padding: 0 14px 15px;
          }

          .safety-banner {
            align-items: flex-start;
            flex-direction: column;
            padding: 17px;
          }

          .banner-left p {
            line-height: 1.5;
          }

          .banner-action {
            width: 100%;
          }
        }

        @media (max-width: 380px) {
          .stats-grid {
            grid-template-columns: 1fr;
          }

          .topbar-actions {
            gap: 7px;
          }
        }

 
       /* Band shop */
       .shop-hero { display:grid; grid-template-columns:1.1fr .9fr; min-height:300px; overflow:hidden; border-radius:25px; padding:34px 42px; color:#fff; background:linear-gradient(118deg,#10265a 0%,#174a9b 53%,#087f91 100%); position:relative; box-shadow:0 18px 42px rgba(22,66,143,.2); }
       .shop-hero-copy { position:relative; z-index:2; max-width:520px; }
       .shop-eyebrow,.shop-kicker { display:inline-flex; align-items:center; gap:7px; font-size:12px; font-weight:900; letter-spacing:1.5px; color:#69e7e1; }
       .shop-hero h2 { margin:15px 0 10px; font-size:clamp(29px,3.5vw,43px); line-height:1.08; letter-spacing:-1.6px; color:#fff; }
       .shop-hero h2 em { color:#78f0df; font-style:normal; }
       .shop-hero-copy>p { color:#d0e0ff; font-size:15.5px; line-height:1.7; max-width:460px; }
       .shop-hero-points { display:flex; flex-wrap:wrap; gap:18px; margin-top:22px; color:#e5f5ff; font-size:13.5px; font-weight:700; }
       .shop-hero-points span { display:flex; align-items:center; gap:7px; }
       .shop-hero-points svg { color:#6df0d9; }
       .shop-hero-art { position:relative; min-height:230px; display:grid; place-items:center; }
       .shop-orbit { position:absolute; border:1px solid rgba(255,255,255,.18); border-radius:50%; transform:rotate(-22deg); }
       .orbit-one { width:300px;height:180px; }.orbit-two { width:230px;height:140px;transform:rotate(32deg); }
       .band-visual { position:relative; width:210px;height:130px; transform:rotate(-18deg); filter:drop-shadow(0 24px 20px rgba(0,0,0,.28)); }
       .band-strap { position:absolute; left:15px;right:15px;top:42px;height:48px;border-radius:30px;background:linear-gradient(90deg,#101a36,#344b7d 22%,#111d3d 50%,#49618e 78%,#111a34);border:5px solid #263a67; }
       .band-face { position:absolute;left:74px;top:16px;width:64px;height:96px;border-radius:19px;background:linear-gradient(145deg,#fff,#dbe8ff);border:5px solid #a9c6ed;color:#173a79;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;box-shadow:inset 0 0 0 2px #fff; }
       .band-face small { font-size:6px;font-weight:900;letter-spacing:1px; }
       .floating-tag { position:absolute;right:1%;bottom:20px;padding:9px 13px;border:1px solid rgba(255,255,255,.28);border-radius:10px;background:rgba(255,255,255,.13);backdrop-filter:blur(8px);font-size:9px;font-weight:900;letter-spacing:1.3px;color:#fff; }
       .shop-section-heading { display:flex;align-items:end;justify-content:space-between;gap:15px;margin:32px 0 17px; }
       .shop-section-heading h2 { margin:6px 0 3px;color:#17284b;font-size:24px;letter-spacing:-.7px; }.shop-section-heading p { margin:0;color:#7888a5;font-size:14.5px; }
       .shop-cart-button { display:flex;align-items:center;gap:9px;padding:10px 14px;border:1px solid #d9e3f4;border-radius:12px;background:#fff;color:#21365f;font-weight:800;cursor:pointer; }.shop-cart-button b { display:grid;place-items:center;min-width:22px;height:22px;border-radius:7px;background:#e8efff;color:#2453b5;font-size:12.5px; }
       .band-product-grid { display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px; }
       .band-product-card { overflow:hidden;border:1px solid #e2e9f5;border-radius:20px;background:#fff;box-shadow:0 7px 24px rgba(25,48,91,.055);transition:transform .2s,box-shadow .2s; }.band-product-card:hover { transform:translateY(-4px);box-shadow:0 16px 34px rgba(25,48,91,.12); }
       .product-art { height:185px;position:relative;display:grid;place-items:center;overflow:hidden; }.product-art.sunset { background:radial-gradient(circle at 50% 50%,#fff0d8,#ffe4bd 58%,#ffddb0); }.product-art.ocean { background:radial-gradient(circle at 50% 50%,#e4efff,#cbdcff 60%,#b8d0ff); }.product-art.violet { background:radial-gradient(circle at 50% 50%,#f0eaff,#ded4ff 60%,#d2c4ff); }
       .product-tag { position:absolute;left:14px;top:13px;padding:6px 8px;border-radius:6px;background:rgba(255,255,255,.8);color:#34517f;font-size:8px;font-weight:900;letter-spacing:.8px; }
       .product-band { width:142px;height:80px;border-radius:45px;background:linear-gradient(100deg,color-mix(in srgb,var(--band-color),#172344 35%),var(--band-color),color-mix(in srgb,var(--band-color),#172344 25%));display:grid;place-items:center;transform:rotate(-13deg);box-shadow:0 15px 20px rgba(33,45,75,.2);border:7px solid rgba(255,255,255,.3); }
       .product-band-face { width:54px;height:62px;border-radius:14px;background:linear-gradient(145deg,#fff,#e4ecfa);border:4px solid #c4d2e9;color:#24447b;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;box-shadow:0 4px 8px rgba(20,40,80,.18); }.product-band-face small {font-size:7px;font-weight:900;letter-spacing:1px;}
       .product-stock { position:absolute;right:13px;bottom:12px;display:flex;align-items:center;gap:5px;font-size:11.5px;font-weight:800;color:#425678; }.product-stock i { width:6px;height:6px;border-radius:50%;background:#18ad79; }
       .product-details { padding:17px; }.product-title-row { display:flex;align-items:start;justify-content:space-between;gap:8px; }.product-title-row h3 { margin:0;color:#1b2c50;font-size:16.5px; }.product-title-row strong { color:#1648a1;font-size:17px;white-space:nowrap; }.product-details>p { min-height:38px;margin:8px 0 12px;color:#71809b;font-size:13.5px;line-height:1.6; }
       .product-meta { display:flex;gap:13px;padding:10px 0;border-top:1px solid #edf1f7;color:#687c9d;font-size:11.5px;font-weight:700; }.product-meta span { display:flex;align-items:center;gap:5px; }.product-meta svg {color:#268e9b;}
       .product-add-btn { width:100%;display:flex;align-items:center;justify-content:center;gap:8px;padding:12px;border:0;border-radius:10px;background:linear-gradient(100deg,#2459c2,#087f9c);color:#fff;font-size:13.5px;font-weight:850;cursor:pointer;box-shadow:0 6px 13px rgba(30,83,175,.16); }.product-add-btn svg:last-child {margin-left:auto;}
       .shop-trust-strip { display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:20px;padding:17px;border:1px solid #e2eafa;border-radius:16px;background:linear-gradient(110deg,#f7faff,#f0fbfc); }.shop-trust-strip>div {display:flex;align-items:center;gap:10px;color:#2458a9;}.shop-trust-strip span {display:flex;flex-direction:column;gap:3px;}.shop-trust-strip b {font-size:13px;color:#23375e;}.shop-trust-strip small {font-size:11.5px;color:#7888a3;}
       .cart-summary-panel {display:flex;justify-content:space-between;align-items:center;gap:15px;margin-top:18px;padding:19px 21px;border:1px solid #cbdafa;border-radius:16px;background:#f7fbff;}.cart-summary-panel h3 {margin:5px 0;color:#1b2d53;font-size:17px;}.cart-summary-panel p {margin:0;color:#7786a2;font-size:12.5px;}.cart-summary-total {display:flex;align-items:center;gap:17px;}.cart-summary-total>strong {font-size:21px;color:#1749a0;}.cart-summary-total .primary-btn {white-space:nowrap;}
       .order-lines {padding:12px 14px;margin:4px 0 17px;border:1px solid #e6ecf6;border-radius:13px;background:#f8faff;}.order-line {display:flex;align-items:center;gap:10px;padding:9px 0;color:#334666;font-size:14px;}.order-line span {flex:1;font-weight:700;}.order-line small {color:#8290a8;}.order-line strong {color:#1b4da5;}.order-line button {border:0;background:transparent;color:#9a5670;cursor:pointer;}.order-total {display:flex;justify-content:space-between;border-top:1px solid #e1e8f3;padding-top:12px;margin-top:5px;font-size:14px;font-weight:800;color:#24385e;}.order-total strong {font-size:18px;color:#164ba5;}.empty-cart {display:grid;justify-items:center;padding:25px;color:#6680a9;}.empty-cart strong {margin-top:10px;color:#263b62;}.empty-cart p {font-size:14px;}
       @media(max-width:900px){.shop-hero{grid-template-columns:1fr;padding:27px}.shop-hero-art{min-height:190px}.band-product-grid{grid-template-columns:repeat(2,minmax(0,1fr));}}
       @media(max-width:600px){.band-product-grid{grid-template-columns:1fr}.shop-section-heading{align-items:start}.shop-trust-strip{grid-template-columns:1fr}.cart-summary-panel,.cart-summary-total{align-items:stretch;flex-direction:column}.cart-summary-total{gap:10px}.shop-hero{padding:24px}.shop-hero-art{min-height:170px}}


       .location-map-layout { display:grid;grid-template-columns:minmax(0,1.7fr) minmax(260px,.8fr);gap:18px;margin-bottom:18px; }
       .location-map-panel,.location-summary-panel,.location-history-panel { min-width:0; }
       .map-live-label { display:flex;align-items:center;gap:7px;padding:7px 12px;border-radius:20px;background:#f1f6ff;color:#55719f;font-size:11.5px;font-weight:800;white-space:nowrap; }
       .map-live-label i { width:7px;height:7px;border-radius:50%;background:#e7a23b; }
       .map-empty-state { height:370px;position:relative;overflow:hidden;border:1px solid #dce8f7;border-radius:15px;background-color:#eaf2e8;background-image:linear-gradient(28deg,transparent 48%,rgba(255,255,255,.9) 49%,rgba(255,255,255,.9) 51%,transparent 52%),linear-gradient(112deg,transparent 47%,rgba(255,255,255,.85) 48%,rgba(255,255,255,.85) 50%,transparent 51%),linear-gradient(0deg,rgba(191,218,190,.24) 1px,transparent 1px),linear-gradient(90deg,rgba(191,218,190,.24) 1px,transparent 1px);background-size:100% 100%,100% 100%,42px 42px,42px 42px; }
       .map-road { position:absolute;height:13px;border:3px solid rgba(255,255,255,.9);background:#d7dfe5;border-left:0;border-right:0;border-radius:20px;transform-origin:center; }.map-road-one { width:120%;left:-10%;top:34%;transform:rotate(-12deg); }.map-road-two { width:110%;left:-5%;top:70%;transform:rotate(18deg); }.map-road-three { width:90%;left:5%;top:52%;transform:rotate(72deg); }
       .map-water { position:absolute;width:170px;height:520px;right:9%;top:-90px;border-radius:50%;background:rgba(169,211,232,.5);transform:rotate(27deg); }
       .map-empty-pin { position:absolute;left:50%;top:32%;transform:translate(-50%,-50%);display:grid;place-items:center;width:46px;height:46px;border:5px solid rgba(255,255,255,.85);border-radius:50% 50% 50% 5px;background:#4d7fd1;color:#fff;box-shadow:0 5px 15px rgba(36,76,139,.2);opacity:.5; }
       .map-empty-message { position:absolute;left:50%;top:56%;transform:translate(-50%,-50%);display:flex;align-items:center;flex-direction:column;gap:8px;width:min(340px,85%);padding:22px 20px;border:1px solid rgba(219,230,245,.95);border-radius:16px;background:rgba(255,255,255,.95);text-align:center;box-shadow:0 12px 30px rgba(41,67,103,.1); }
       .map-empty-icon,.location-empty-icon { display:grid;place-items:center;width:40px;height:40px;border-radius:12px;background:#eaf6ff;color:#3972c9; }
       .map-empty-message strong { color:#263b60;font-size:15px; }.map-empty-message span { color:#71809a;font-size:12.5px;line-height:1.6; }
       .map-attribution { position:absolute;right:10px;bottom:9px;color:#72829a;font-size:10px;background:rgba(255,255,255,.8);padding:4px 7px;border-radius:5px; }
       .location-empty-row { display:flex;align-items:center;gap:12px;padding:17px 0 20px;border-bottom:1px solid #edf1f7; }.location-empty-row>div:last-child { display:flex;flex-direction:column;gap:5px; }.location-empty-row strong { color:#293d62;font-size:13.5px; }.location-empty-row span { color:#8190a8;font-size:12px;line-height:1.5; }
       .location-privacy-note { display:flex;align-items:flex-start;gap:10px;margin-top:17px;padding:13px;border-radius:12px;background:#f1f7ff;color:#3970bd; }.location-privacy-note p {margin:0;color:#72829a;font-size:12px;line-height:1.65;}.location-privacy-note strong {color:#345a91;font-size:12.5px;}
       .location-history-panel { margin-bottom:4px; }.location-history-empty {display:flex;align-items:center;gap:10px;padding:17px;border:1px dashed #d9e4f3;border-radius:12px;background:#f9fbff;color:#7b8ca8;font-size:12.5px;line-height:1.6;}.location-history-empty svg {flex:none;color:#5783c6;}
       @media(max-width:850px){.location-map-layout{grid-template-columns:1fr}.map-empty-state{height:330px}}

       /* Refined family profile cards */
       .family-grid { grid-template-columns:repeat(2,minmax(0,1fr)); gap:16px; padding:4px 20px 22px; }
       .family-card { min-width:0; min-height:118px; display:grid; grid-template-columns:48px minmax(0,1fr) auto; grid-template-rows:auto 1fr; align-items:center; column-gap:13px; row-gap:12px; padding:17px; border:1px solid #e5ebf5; border-radius:17px; background:#fff; box-shadow:0 5px 18px rgba(25,48,91,.035); }
       .family-card:hover { border-color:#c9e8fb; box-shadow:0 12px 26px rgba(25,91,145,.08); transform:translateY(-2px); }
       .family-avatar { width:48px; height:48px; border-radius:15px; display:grid; place-items:center; background:linear-gradient(145deg,#f0eaff,#e9e1ff); color:#7955cb; }
       .family-meta { min-width:0; flex:initial; }
       .family-meta strong { color:#17233e; font-size:16px; line-height:1.3; overflow-wrap:anywhere; }
       .family-meta .family-relation { margin-top:4px; color:#8390a6; font-size:12.5px; }
       .family-meta .family-code { display:flex; align-items:center; gap:5px; margin-top:7px; color:#7182a0; font-size:12.5px; }
       .family-state { grid-column:3; grid-row:1; display:inline-flex; align-items:center; gap:6px; padding:6px 10px; border-radius:20px; background:#eafaf3; color:#07845f; font-size:11.5px; font-weight:800; }
       .family-state i { width:6px; height:6px; border-radius:50%; background:currentColor; }
       .family-state.pending { background:#fff5e8; color:#bd7b27; }
       .family-actions { grid-column:1 / -1; display:flex; align-items:center; gap:8px; padding-top:11px; border-top:1px solid #f0f3f8; }
       .family-action-btn { display:inline-flex; align-items:center; justify-content:center; gap:7px; min-height:36px; padding:0 13px; border:1px solid #e8edf5; border-radius:9px; background:#fff; color:#5f6e86; font:700 12.5px 'Manrope',sans-serif; cursor:pointer; transition:all .2s ease; }
       .family-action-btn.edit:hover { color:#087fbd; border-color:#cdeafa; background:#f1faff; }
       .family-action-btn.remove { margin-left:auto; color:#9b6870; }
       .family-action-btn.remove:hover { color:#c34e5a; border-color:#f4d8dc; background:#fff7f7; }
       .family-add-card { min-height:118px; padding:18px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:7px; border:1px dashed #b9d7ea; border-radius:17px; background:linear-gradient(145deg,#f8fcff,#f2f9ff); color:#167eaf; transition:all .22s ease; }
       .family-add-card:hover { border-color:#55b6e6; background:#eef8ff; transform:translateY(-2px); box-shadow:0 10px 22px rgba(24,137,190,.08); }
       .family-add-icon { width:34px; height:34px; display:grid; place-items:center; border-radius:11px; background:#e0f3ff; color:#078fce; }
       .family-add-card strong { color:#176f9b; font-size:13.5px; }
       .family-add-card small { color:#8a9bb0; font-size:11.5px; font-weight:500; }
       @media(max-width:700px) { .family-grid { grid-template-columns:minmax(0,1fr); padding:0 13px 15px; gap:11px; } .family-card { grid-template-columns:44px minmax(0,1fr); padding:14px; } .family-avatar { width:44px; height:44px; } .family-state { grid-column:2; grid-row:2; justify-self:start; } .family-actions { grid-column:1 / -1; } .family-add-card { min-height:112px; } }

       @media (prefers-reduced-motion: reduce) {
          .qr-dashboard *,
          .qr-dashboard *::before,
          .qr-dashboard *::after {
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: .01ms !important;
          }
        }
 

       /* ===== FINDSATU VISUAL REFRESH ===== */
       .qr-dashboard {
         font-family: 'Manrope', sans-serif;
         --ink: #101a39;
         --muted: #71809b;
         --blue: #079be8;
         --cyan: #32b7f5;
         background: #f7faff;
         color: var(--ink);
         background-image: radial-gradient(ellipse at 82% 0%, rgba(49,92,255,.10), transparent 34%), radial-gradient(ellipse at 15% 75%, rgba(22,198,213,.07), transparent 30%);
       }
       /* Pale blue sidebar to match the Findsatu homepage */
       .dash-sidebar {
         background: #EAF6FF;
         border-right: 1px solid #D8F0FF;
         color: #101A39;
         box-shadow: 4px 0 20px rgba(40,100,232,.04);
       }
       .dash-brand { color:#101A39; }
       .dash-brand span span { color:#079BE8; }
       .brand-icon { background:linear-gradient(135deg,#079BE8,#32B7F5); box-shadow:0 6px 14px rgba(40,100,232,.18); }
       .nav-caption { color:#8A9DB8; }
       .nav-link { color:#60738F; border:1px solid transparent; }
       .nav-link:hover { background:#F0F9FF; color:#079BE8; }
       .nav-link.active { color:#079BE8; background:#EAF6FF; border-color:#D8F0FF; box-shadow:inset 3px 0 #079BE8; }
       .nav-count { color:#079BE8; background:#EAF6FF; }
       .sidebar-help { background:#FFFFFF; border:1px solid #DFEAF8; }
       .help-icon { background:#EAF6FF; color:#079BE8; }
       .sidebar-help h4 { color:#101A39; }
       .sidebar-help p { color:#71809B; }
       .help-link { color:#079BE8; }
       .sidebar-profile { border-color:#D8F0FF; }
       .profile-avatar { background:linear-gradient(135deg,#EAF6FF,#EEF5FF); color:#079BE8; }
       .profile-meta strong { color:#101A39; }
       .profile-meta span,.sidebar-logout { color:#71809B; }
       .dash-topbar { background:rgba(255,255,255,.9); border-bottom:1px solid #dfe6f4; box-shadow:0 5px 22px rgba(22,38,75,.04); }
       .topbar-left h1 { color:#142142; }
       .topbar-left p { color:#7888a5; }
       .top-search { background:#f1f5ff; border-color:#dce5f7; }
       .icon-btn { border-color:#dfe6f4; color:#536586; box-shadow:0 3px 10px rgba(22,38,75,.04); }
       .icon-btn:hover { color:#079be8; background:#f0f9ff; }
       .top-user-avatar { background:linear-gradient(135deg,#079be8,#32b7f5); color:#fff; }
       .welcome-row h2 { color:#111d3b; font-size:27px; }
       .welcome-row p { color:#697b9b; }
       .primary-btn { background:linear-gradient(110deg,#079be8 0%,#32b7f5 52%,#32b7f5 100%); box-shadow:0 9px 22px rgba(49,92,255,.27); border-radius:12px; }
       .primary-btn:hover { box-shadow:0 13px 28px rgba(49,92,255,.34); }
       .stat-card { border:1px solid #e0e7f5; border-radius:19px; padding:21px; box-shadow:0 8px 24px rgba(23,42,82,.045); }
       .stat-card:nth-child(1) { background:linear-gradient(145deg,#fff 55%,#eaf6ff); }
       .stat-card:nth-child(2) { background:linear-gradient(145deg,#fff 55%,#eaf8ff); }
       .stat-card:nth-child(3) { background:linear-gradient(145deg,#fff 55%,#f0eaff); }
       .stat-card:nth-child(4) { background:linear-gradient(145deg,#fff 55%,#fff0e3); }
       .stat-card:hover { box-shadow:0 16px 35px rgba(30,55,110,.11); border-color:#cbd8f3; }
       .stat-icon { width:43px; height:43px; border-radius:14px; }
       .stat-icon.blue { color:#079be8; background:#e3f5ff; }
       .stat-icon.green { color:#079b70; background:#d8f8eb; }
       .stat-icon.purple { color:#8052dc; background:#e9ddff; }
       .stat-icon.orange { color:#d97819; background:#ffead3; }
       .stat-trend { color:#087f60; background:#d9f8eb; }
       .stat-label { color:#697b9b; }
       .stat-value { color:#142142; font-size:31px; }
       .stat-description { color:#7e8daa; }
       .dash-panel,.simple-page-panel { border:1px solid #dfe6f3; border-radius:19px; box-shadow:0 9px 28px rgba(23,42,82,.055); }
       .panel-heading h3,.simple-page-panel h3 { color:#172447; }
       .panel-heading p,.simple-page-panel > p { color:#7b8ba8; }
       .view-all-btn { color:#079be8; }
       .qr-table th { background:#f1f9ff; color:#687a9c; }
       .qr-table td { border-color:#edf1f8; }
       .qr-table tbody tr:hover { background:#f7fbff; }
       .item-icon.blue { color:#079be8; background:#e3f5ff; }
       .item-icon.purple { color:#8052dc; background:#eee5ff; }
       .item-icon.orange { color:#d97819; background:#ffead3; }
       .item-icon.green { color:#079b70; background:#d8f8eb; }
       .code-text { color:#607394; }
       .status-pill.active { color:#087f60; background:#d9f8eb; }
       .status-pill.inactive { color:#69758b; background:#e9edf4; }
       .more-btn:hover { color:#079be8; background:#eaf6ff; }
       .activity-icon { background:#e3f5ff; color:#079be8; }
       .activity-icon.success { background:#d9f8eb; color:#079b70; }
       .activity-info p { color:#7182a0; }
       .activity-status { color:#07845f; }
       .family-card { border-color:#e0e7f3; background:linear-gradient(145deg,#fff,#f8faff); border-radius:15px; }
       .family-avatar { background:#eee5ff; color:#8052dc; }
       .family-avatar.blue { background:#e3f5ff; color:#079be8; }
       .family-state { color:#07845f; }
       .family-add-card { border-color:#aebff0; color:#079be8; background:#f5fbff; }
       .safety-banner { border:1px solid #d8f0ff; border-radius:19px; background:linear-gradient(110deg,#172b59 0%,#244b9c 58%,#087f9c 100%); box-shadow:0 12px 28px rgba(27,65,145,.16); }
       .banner-icon { background:rgba(255,255,255,.15); color:#71edf0; box-shadow:none; }
       .banner-left h3 { color:#fff; }
       .banner-left p { color:#d1def8; }
       .banner-action { color:#17336e; background:#fff; border:0; border-radius:10px; }
       .settings-row { border-color:#e9eef7; }
       .settings-row strong { color:#182649; }
       .settings-row span { color:#7182a0; }
       .modal-backdrop { background:rgba(8,17,39,.68); backdrop-filter:blur(9px); }
       .create-modal { border:1px solid #e0e7f4; border-radius:23px; box-shadow:0 30px 90px rgba(5,15,40,.35); }
       .dash-toast { background:#142448; color:#fff; box-shadow:0 12px 35px rgba(10,24,55,.25); }
       .qr-preview-card { border:1px solid #e0e7f4; border-radius:18px; background:linear-gradient(145deg,#f7f9ff,#fff); }
       .secondary-btn { border-color:#dce4f3; color:#405477; }
       .filter-select,.table-search { border-color:#dce4f3; background:#fff; }
       .table-footer { color:#7586a4; }
       @media (max-width:900px) {
         .dash-sidebar { box-shadow:8px 0 28px rgba(40,100,232,.12); }
       }

       /* Band shop */
       .shop-hero { display:grid; grid-template-columns:1.1fr .9fr; min-height:300px; overflow:hidden; border-radius:25px; padding:34px 42px; color:#fff; background:linear-gradient(118deg,#10265a 0%,#174a9b 53%,#087f91 100%); position:relative; box-shadow:0 18px 42px rgba(22,66,143,.2); }
       .shop-hero-copy { position:relative; z-index:2; max-width:520px; }
       .shop-eyebrow,.shop-kicker { display:inline-flex; align-items:center; gap:7px; font-size:12px; font-weight:900; letter-spacing:1.5px; color:#69e7e1; }
       .shop-hero h2 { margin:15px 0 10px; font-size:clamp(29px,3.5vw,43px); line-height:1.08; letter-spacing:-1.6px; color:#fff; }
       .shop-hero h2 em { color:#78f0df; font-style:normal; }
       .shop-hero-copy>p { color:#d0e0ff; font-size:15.5px; line-height:1.7; max-width:460px; }
       .shop-hero-points { display:flex; flex-wrap:wrap; gap:18px; margin-top:22px; color:#e5f5ff; font-size:13.5px; font-weight:700; }
       .shop-hero-points span { display:flex; align-items:center; gap:7px; }
       .shop-hero-points svg { color:#6df0d9; }
       .shop-hero-art { position:relative; min-height:230px; display:grid; place-items:center; }
       .shop-orbit { position:absolute; border:1px solid rgba(255,255,255,.18); border-radius:50%; transform:rotate(-22deg); }
       .orbit-one { width:300px;height:180px; }.orbit-two { width:230px;height:140px;transform:rotate(32deg); }
       .band-visual { position:relative; width:210px;height:130px; transform:rotate(-18deg); filter:drop-shadow(0 24px 20px rgba(0,0,0,.28)); }
       .band-strap { position:absolute; left:15px;right:15px;top:42px;height:48px;border-radius:30px;background:linear-gradient(90deg,#101a36,#344b7d 22%,#111d3d 50%,#49618e 78%,#111a34);border:5px solid #263a67; }
       .band-face { position:absolute;left:74px;top:16px;width:64px;height:96px;border-radius:19px;background:linear-gradient(145deg,#fff,#dbe8ff);border:5px solid #a9c6ed;color:#173a79;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;box-shadow:inset 0 0 0 2px #fff; }
       .band-face small { font-size:6px;font-weight:900;letter-spacing:1px; }
       .floating-tag { position:absolute;right:1%;bottom:20px;padding:9px 13px;border:1px solid rgba(255,255,255,.28);border-radius:10px;background:rgba(255,255,255,.13);backdrop-filter:blur(8px);font-size:9px;font-weight:900;letter-spacing:1.3px;color:#fff; }
       .shop-section-heading { display:flex;align-items:end;justify-content:space-between;gap:15px;margin:32px 0 17px; }
       .shop-section-heading h2 { margin:6px 0 3px;color:#17284b;font-size:24px;letter-spacing:-.7px; }.shop-section-heading p { margin:0;color:#7888a5;font-size:14.5px; }
       .shop-cart-button { display:flex;align-items:center;gap:9px;padding:10px 14px;border:1px solid #d9e3f4;border-radius:12px;background:#fff;color:#21365f;font-weight:800;cursor:pointer; }.shop-cart-button b { display:grid;place-items:center;min-width:22px;height:22px;border-radius:7px;background:#e8efff;color:#2453b5;font-size:12.5px; }
       .band-product-grid { display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px; }
       .band-product-card { overflow:hidden;border:1px solid #e2e9f5;border-radius:20px;background:#fff;box-shadow:0 7px 24px rgba(25,48,91,.055);transition:transform .2s,box-shadow .2s; }.band-product-card:hover { transform:translateY(-4px);box-shadow:0 16px 34px rgba(25,48,91,.12); }
       .product-art { height:185px;position:relative;display:grid;place-items:center;overflow:hidden; }.product-art.sunset { background:radial-gradient(circle at 50% 50%,#fff0d8,#ffe4bd 58%,#ffddb0); }.product-art.ocean { background:radial-gradient(circle at 50% 50%,#e4efff,#cbdcff 60%,#b8d0ff); }.product-art.violet { background:radial-gradient(circle at 50% 50%,#f0eaff,#ded4ff 60%,#d2c4ff); }
       .product-tag { position:absolute;left:14px;top:13px;padding:6px 8px;border-radius:6px;background:rgba(255,255,255,.8);color:#34517f;font-size:8px;font-weight:900;letter-spacing:.8px; }
       .product-band { width:142px;height:80px;border-radius:45px;background:linear-gradient(100deg,color-mix(in srgb,var(--band-color),#172344 35%),var(--band-color),color-mix(in srgb,var(--band-color),#172344 25%));display:grid;place-items:center;transform:rotate(-13deg);box-shadow:0 15px 20px rgba(33,45,75,.2);border:7px solid rgba(255,255,255,.3); }
       .product-band-face { width:54px;height:62px;border-radius:14px;background:linear-gradient(145deg,#fff,#e4ecfa);border:4px solid #c4d2e9;color:#24447b;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;box-shadow:0 4px 8px rgba(20,40,80,.18); }.product-band-face small {font-size:7px;font-weight:900;letter-spacing:1px;}
       .product-stock { position:absolute;right:13px;bottom:12px;display:flex;align-items:center;gap:5px;font-size:11.5px;font-weight:800;color:#425678; }.product-stock i { width:6px;height:6px;border-radius:50%;background:#18ad79; }
       .product-details { padding:17px; }.product-title-row { display:flex;align-items:start;justify-content:space-between;gap:8px; }.product-title-row h3 { margin:0;color:#1b2c50;font-size:16.5px; }.product-title-row strong { color:#1648a1;font-size:17px;white-space:nowrap; }.product-details>p { min-height:38px;margin:8px 0 12px;color:#71809b;font-size:13.5px;line-height:1.6; }
       .product-meta { display:flex;gap:13px;padding:10px 0;border-top:1px solid #edf1f7;color:#687c9d;font-size:11.5px;font-weight:700; }.product-meta span { display:flex;align-items:center;gap:5px; }.product-meta svg {color:#268e9b;}
       .product-add-btn { width:100%;display:flex;align-items:center;justify-content:center;gap:8px;padding:12px;border:0;border-radius:10px;background:linear-gradient(100deg,#2459c2,#087f9c);color:#fff;font-size:13.5px;font-weight:850;cursor:pointer;box-shadow:0 6px 13px rgba(30,83,175,.16); }.product-add-btn svg:last-child {margin-left:auto;}
       .shop-trust-strip { display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:20px;padding:17px;border:1px solid #e2eafa;border-radius:16px;background:linear-gradient(110deg,#f7faff,#f0fbfc); }.shop-trust-strip>div {display:flex;align-items:center;gap:10px;color:#2458a9;}.shop-trust-strip span {display:flex;flex-direction:column;gap:3px;}.shop-trust-strip b {font-size:13px;color:#23375e;}.shop-trust-strip small {font-size:11.5px;color:#7888a3;}
       .cart-summary-panel {display:flex;justify-content:space-between;align-items:center;gap:15px;margin-top:18px;padding:19px 21px;border:1px solid #cbdafa;border-radius:16px;background:#f7fbff;}.cart-summary-panel h3 {margin:5px 0;color:#1b2d53;font-size:17px;}.cart-summary-panel p {margin:0;color:#7786a2;font-size:12.5px;}.cart-summary-total {display:flex;align-items:center;gap:17px;}.cart-summary-total>strong {font-size:21px;color:#1749a0;}.cart-summary-total .primary-btn {white-space:nowrap;}
       .order-lines {padding:12px 14px;margin:4px 0 17px;border:1px solid #e6ecf6;border-radius:13px;background:#f8faff;}.order-line {display:flex;align-items:center;gap:10px;padding:9px 0;color:#334666;font-size:14px;}.order-line span {flex:1;font-weight:700;}.order-line small {color:#8290a8;}.order-line strong {color:#1b4da5;}.order-line button {border:0;background:transparent;color:#9a5670;cursor:pointer;}.order-total {display:flex;justify-content:space-between;border-top:1px solid #e1e8f3;padding-top:12px;margin-top:5px;font-size:14px;font-weight:800;color:#24385e;}.order-total strong {font-size:18px;color:#164ba5;}.empty-cart {display:grid;justify-items:center;padding:25px;color:#6680a9;}.empty-cart strong {margin-top:10px;color:#263b62;}.empty-cart p {font-size:14px;}
       @media(max-width:900px){.shop-hero{grid-template-columns:1fr;padding:27px}.shop-hero-art{min-height:190px}.band-product-grid{grid-template-columns:repeat(2,minmax(0,1fr));}}
       @media(max-width:600px){.band-product-grid{grid-template-columns:1fr}.shop-section-heading{align-items:start}.shop-trust-strip{grid-template-columns:1fr}.cart-summary-panel,.cart-summary-total{align-items:stretch;flex-direction:column}.cart-summary-total{gap:10px}.shop-hero{padding:24px}.shop-hero-art{min-height:170px}}

       @media (prefers-reduced-motion: reduce) {
         .qr-dashboard *, .qr-dashboard *::before, .qr-dashboard *::after { animation-duration:.01ms !important; transition-duration:.01ms !important; }
       }


       /* ===== Overview layout: styles for the redesigned dashboard ===== */
       .overview-intro {
         display:flex; align-items:flex-end; justify-content:space-between; gap:24px;
         margin:0 0 22px; padding:2px 0 4px;
       }
       .overview-intro h2 { margin:7px 0 8px; color:#142142; font:800 clamp(22px,2.2vw,29px)/1.2 'Manrope',sans-serif; letter-spacing:-.9px; }
       .overview-intro p { margin:0; color:#71809b; font-size:13px; line-height:1.6; }
       .eyebrow { display:inline-flex; color:#168bd0; font-size:10px; font-weight:800; letter-spacing:1.35px; }
       .overview-intro .primary-btn { flex:none; }
       .safety-status-card {
         display:flex; align-items:center; gap:15px; margin:0 0 16px; padding:18px 20px;
         background:linear-gradient(110deg,#fff 0%,#f4faff 100%); border:1px solid #dfeaf6;
         border-radius:16px; box-shadow:0 5px 18px rgba(23,42,82,.035);
       }
       .safety-status-mark { display:grid; place-items:center; flex:none; width:44px; height:44px; border-radius:13px; background:#e5f7f1; color:#11966d; }
       .safety-status-copy { flex:1; min-width:0; }
       .safety-status-label { display:block; margin-bottom:4px; color:#8291a8; font-size:9px; font-weight:800; letter-spacing:1.1px; }
       .safety-status-copy h3 { margin:0; color:#18294b; font-size:15px; font-weight:800; }
       .safety-status-copy p { margin:5px 0 0; color:#7b8aa2; font-size:10px; line-height:1.5; }
       .status-manage { display:inline-flex; align-items:center; justify-content:center; gap:5px; flex:none; padding:9px 12px; border:1px solid #dce8f5; border-radius:9px; background:#fff; color:#267ab7; font:700 11px 'Manrope',sans-serif; cursor:pointer; }
       .status-manage:hover { background:#f0f8ff; border-color:#bcdcf3; }
       .overview-quick-stats { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:13px; margin:0 0 19px; }
       .quick-stat { display:flex; align-items:center; gap:12px; min-width:0; padding:14px 16px; border:1px solid #e4ebf5; border-radius:14px; background:#fff; box-shadow:0 4px 15px rgba(23,42,82,.025); }
       .quick-stat-icon { display:grid; place-items:center; flex:none; width:37px; height:37px; border-radius:11px; background:#e7f5ff; color:#159bd7; }
       .quick-stat-icon.green { background:#e3f8ef; color:#11966d; }
       .quick-stat-icon.purple { background:#f0eaff; color:#8660d5; }
       .quick-stat>div { display:flex; flex-direction:column; gap:3px; min-width:0; }
       .quick-stat strong { color:#18294b; font-size:19px; line-height:1; font-weight:800; }
       .quick-stat span:not(.quick-stat-icon) { color:#8491a7; font-size:10px; }
       .overview-main-grid { display:grid; grid-template-columns:minmax(0,1.45fr) minmax(280px,.85fr); gap:17px; align-items:start; margin:0 0 17px; }
       .overview-tags-panel,.overview-activity-panel { min-width:0; }
       .overview-tags-panel .panel-heading,.overview-activity-panel .panel-heading { padding:17px 19px 13px; }
       .overview-tag-list { padding:0 18px; }
       .overview-tag-row { display:flex; align-items:center; gap:12px; min-height:67px; padding:10px 0; border-top:1px solid #edf1f7; }
       .overview-tag-clickable { cursor:pointer; border-radius:10px; transition:background .18s ease, padding .18s ease; }
       .overview-tag-clickable:hover { background:#f5f9ff; padding-left:9px; padding-right:9px; }
       .overview-tag-clickable:focus-visible,.qr-table-clickable-row:focus-visible { outline:2px solid #2585bf; outline-offset:-2px; }
       .qr-table-clickable-row { cursor:pointer; }
       .qr-table-clickable-row:hover { background:#f6faff; }
       .overview-tag-row:first-child { border-top:0; }
       .overview-tag-row .item-icon { display:grid; place-items:center; flex:none; width:39px; height:39px; border-radius:12px; }
       .overview-tag-meta { display:flex; flex:1; flex-direction:column; gap:4px; min-width:0; }
       .overview-tag-meta strong { overflow:hidden; color:#253656; font-size:11px; font-weight:800; text-overflow:ellipsis; white-space:nowrap; }
       .overview-tag-meta span { color:#8a97aa; font-size:9px; }
       .status-pill { display:inline-flex; align-items:center; gap:5px; flex:none; padding:5px 8px; border-radius:20px; font-size:9px; font-weight:800; }
       .status-pill.active { color:#087f60; background:#e1f8ef; }
       .status-pill.inactive { color:#69758b; background:#eef1f5; }
       .status-dot { width:5px; height:5px; border-radius:50%; background:currentColor; }
       .more-btn { display:grid; place-items:center; flex:none; width:29px; height:29px; border:0; border-radius:8px; background:transparent; color:#8997aa; cursor:pointer; }
       .more-btn:hover { background:#eef7ff; color:#168bd0; }
       .overview-add-row { display:flex; align-items:center; justify-content:center; gap:7px; width:calc(100% - 36px); margin:4px 18px 15px; padding:10px; border:1px dashed #c9dced; border-radius:9px; background:#f8fbff; color:#2585bf; font:700 10px 'Manrope',sans-serif; cursor:pointer; }
       .overview-add-row:hover { background:#eff8ff; border-color:#8ec9eb; }
       .overview-empty { padding:20px 0; color:#8491a7; font-size:11px; }
       .overview-activity-panel .activity-list { padding:0 18px; }
       .overview-activity-panel .activity-item { display:flex; gap:10px; padding:12px 0; border-top:1px solid #edf1f7; }
       .overview-activity-panel .activity-item:first-child { border-top:0; }
       .overview-activity-panel .activity-icon { display:grid; place-items:center; flex:none; width:33px; height:33px; border-radius:10px; }
       .overview-activity-panel .activity-info { min-width:0; }
       .overview-activity-panel .activity-info strong { color:#293a5b; font-size:10px; }
       .overview-activity-panel .activity-info p { margin:3px 0; color:#8290a7; font-size:9px; line-height:1.4; }
       .overview-activity-panel .activity-time { color:#a0aabd; font-size:8px; }
       .scan-location-note { display:flex; align-items:center; gap:4px; margin-top:5px; color:#168b75; font-size:8px; }
       .activity-privacy-note { display:flex; align-items:flex-start; gap:7px; margin:5px 15px 14px; padding:10px; border-radius:9px; background:#f2f8ff; color:#6482a9; font-size:8px; line-height:1.5; }
       .activity-privacy-note svg { flex:none; color:#4388c7; }
       .overview-family-row { display:flex; align-items:center; justify-content:space-between; gap:18px; margin:0 0 12px; padding:17px 19px; border:1px solid #e1eaf5; border-radius:15px; background:#fff; }
       .overview-family-row h3 { margin:5px 0 4px; color:#1c2d4d; font-size:13px; }
       .overview-family-row p { margin:0; color:#8290a7; font-size:9px; }
       .overview-family-right { display:flex; align-items:center; gap:12px; flex:none; }
       .family-summary { color:#118364; font-size:10px; font-weight:800; }
       .overview-family-right .secondary-btn { display:inline-flex; align-items:center; gap:5px; padding:8px 10px; border:1px solid #dce6f3; border-radius:8px; background:#fff; font:700 9px 'Manrope',sans-serif; cursor:pointer; }
       .overview-demo-note { display:flex; align-items:center; gap:7px; margin:0; color:#9aa6b8; font-size:8px; line-height:1.5; }
       .overview-demo-note svg { flex:none; }
       @media(max-width:1050px) { .overview-main-grid { grid-template-columns:1fr; } }
       @media(max-width:700px) {
         .overview-intro { align-items:flex-start; flex-direction:column; gap:14px; }
         .overview-intro .primary-btn { width:100%; }
         .overview-quick-stats { grid-template-columns:1fr; gap:9px; }
         .quick-stat { padding:11px 13px; }
         .safety-status-card { align-items:flex-start; flex-wrap:wrap; padding:14px; }
         .safety-status-copy { flex:1 1 calc(100% - 60px); }
         .status-manage { margin-left:59px; }
         .overview-tag-row { gap:8px; }
         .overview-tag-meta strong { font-size:10px; }
         .overview-family-row { align-items:flex-start; flex-direction:column; }
         .overview-family-right { width:100%; justify-content:space-between; }
       }

       /* Mobile-first finishing pass: comfortable spacing, touch targets and no page overflow */
       .mobile-sidebar-backdrop { display:none; }
       @media (max-width: 900px) {
         .mobile-sidebar-backdrop {
           display:block; position:fixed; inset:0; z-index:29;
           border:0; background:rgba(13,25,48,.38); backdrop-filter:blur(2px);
         }
         .dash-sidebar { width:min(290px,86vw); padding:22px 16px; overflow-y:auto; }
         .dash-sidebar.open { box-shadow:18px 0 45px rgba(12,29,61,.18); }
         .dash-main { width:100%; }
         .dash-topbar { padding-left:20px; padding-right:20px; }
       }
       @media (max-width: 700px) {
         .qr-dashboard { min-height:100dvh; overflow-x:hidden; }
         .dash-main { min-width:0; width:100%; }
         .dash-topbar {
           height:68px; padding:0 16px; gap:10px;
           background:rgba(255,255,255,.96);
           border-bottom:1px solid #e7edf6;
           box-shadow:0 5px 22px rgba(22,38,75,.045);
         }
         .topbar-left { min-width:0; gap:8px; }
         .topbar-mobile-brand { display:flex; font-size:18px; }
         .topbar-mobile-brand img { width:39px; height:39px; flex-basis:39px; }
         .topbar-page-heading { display:none; }
         .mobile-menu { display:none !important; }
         .topbar-actions { gap:9px; }
         .top-search { display:none; }
         .top-user > div:last-of-type, .top-user > svg { display:none; }
         .top-user { padding:0; margin-left:1px; border:0; }
         .top-user-avatar {
           width:37px; height:37px; border:2px solid #e7f3ff;
           box-shadow:0 2px 8px rgba(22,100,180,.10);
         }
         .notification-wrap .icon-btn {
           width:39px; height:39px; min-width:39px;
           border-radius:12px; background:#f5f9ff;
           border:1px solid #e7eef8; color:#435675;
         }
         .icon-btn { width:40px; height:40px; min-width:40px; }
         .top-user { padding-left:7px; border-left:0; }
         .top-user-avatar { width:34px; height:34px; }
         .dash-content { width:100%; max-width:100%; padding:19px 13px calc(34px + env(safe-area-inset-bottom)); }
         .welcome-row { margin-bottom:19px; gap:13px; }
         .welcome-row h2 { font-size:clamp(20px,6vw,25px); line-height:1.2; }
         .welcome-row p { font-size:11px; line-height:1.6; }
         .primary-btn, .secondary-btn, .status-manage, .banner-action { min-height:44px; justify-content:center; }
         .stats-grid { grid-template-columns:repeat(2,minmax(0,1fr)); gap:9px; }
         .stat-card { min-width:0; padding:12px; border-radius:14px; }
         .stat-value { font-size:22px; }
         .stat-label { font-size:9px; line-height:1.4; }
         .stat-description { font-size:9px; line-height:1.4; }
         .stat-top { gap:6px; margin-bottom:10px; }
         .stat-icon { width:32px; height:32px; }
         .overview-grid, .overview-main-grid, .location-map-layout { grid-template-columns:minmax(0,1fr); gap:13px; }
         .dash-panel, .simple-page-panel { min-width:0; border-radius:15px; }
         .panel-heading { gap:8px; padding:15px 13px; }
         .panel-heading h3 { font-size:13px; }
         .panel-heading p { font-size:10px; line-height:1.45; }
         .view-all-btn { white-space:nowrap; font-size:10px; }
         .table-toolbar { display:flex; flex-wrap:wrap; gap:9px; padding:0 12px 13px; }
         .table-search { width:100%; min-width:0; height:42px; }
         .filter-select { min-height:40px; max-width:100%; }
         .table-scroll { width:100%; overflow-x:auto; -webkit-overflow-scrolling:touch; }
         .qr-table { min-width:650px; }
         .qr-table th, .qr-table td { padding:12px 10px; white-space:nowrap; }
         .table-footer { padding:12px; font-size:10px; }
         .activity-item { gap:10px; padding:13px 12px; }
         .activity-info { min-width:0; }
         .activity-info strong { font-size:11px; overflow-wrap:anywhere; }
         .activity-info p, .activity-time { font-size:10px; line-height:1.5; }
         .family-grid { grid-template-columns:minmax(0,1fr); gap:10px; padding:0 12px 13px; }
         .safety-banner { gap:13px; border-radius:15px; }
         .banner-action { width:100%; }
         .settings-row { align-items:flex-start; gap:12px; padding:15px 13px; }
         .settings-row > div { min-width:0; }
         .settings-row strong { font-size:12px; }
         .settings-row span { font-size:10px; line-height:1.5; }
         .shop-hero { grid-template-columns:minmax(0,1fr); padding:23px 19px; border-radius:18px; }
         .shop-hero h2 { font-size:30px; }
         .shop-hero-art { min-height:155px; }
         .shop-hero-points { gap:10px 14px; font-size:10px; }
         .shop-section-heading { align-items:flex-start; flex-direction:column; gap:12px; margin:24px 0 14px; }
         .shop-section-heading h2 { font-size:21px; }
         .shop-cart-button { width:100%; justify-content:center; min-height:44px; }
         .band-product-grid { grid-template-columns:minmax(0,1fr); gap:13px; }
         .band-product-card { border-radius:16px; }
         .product-art { height:165px; }
         .location-map-layout { margin-bottom:13px; }
         .map-empty-state { height:300px; }
         .map-live-label { white-space:normal; }
         .location-history-panel, .location-summary-panel, .location-map-panel { min-width:0; }
         .notification-popover { position:fixed; top:68px; right:10px; left:10px; width:auto; max-width:none; }
         .create-modal, .item-modal, .qr-preview-modal { width:calc(100vw - 24px); max-width:480px; max-height:calc(100dvh - 24px); overflow-y:auto; padding:19px; border-radius:18px; }
         .modal-backdrop { padding:12px; align-items:center; overflow-y:auto; }
         .modal-actions, .qr-preview-actions { flex-wrap:wrap; gap:9px; }
         .modal-actions > *, .qr-preview-actions > * { flex:1 1 130px; }
         .qr-preview-modal {
           position:relative;
           width:100%;
           max-width:560px;
           max-height:calc(100dvh - 20px - env(safe-area-inset-top) - env(safe-area-inset-bottom));
           overflow-y:auto;
           padding:16px;
           border-radius:20px;
           box-sizing:border-box;
         }
         .qr-preview-modal .modal-top { margin-bottom:14px; }
         .qr-preview-modal .modal-top h2 { font-size:20px; }
         .qr-preview-modal .modal-top p { font-size:12px; line-height:1.45; }
         /* On phones, keep the QR preview lightweight: offer only open/download actions. */
         .qr-preview-card { display:none !important; }
         .qr-preview-actions {
           display:grid;
           grid-template-columns:repeat(2, minmax(0, 1fr));
           align-items:stretch;
           justify-content:stretch;
           gap:10px;
           margin-top:8px;
         }
         .qr-preview-actions > button { display:none !important; }
         .qr-preview-actions > a,
         .qr-preview-actions > button {
           width:100%;
           min-width:0;
           min-height:48px;
           padding:0 10px;
           border-radius:12px;
           font-size:12px;
         }
         .qr-preview-actions .qr-download-btn,
         .qr-preview-actions .qr-open-btn { width:100%; min-width:0; flex:initial; }
         .form-control { min-height:44px; font-size:16px; }
         .dash-toast {
           left:50%;
           right:auto;
           bottom:calc(14px + env(safe-area-inset-bottom));
           width:calc(100vw - 32px);
           max-width:420px;
           min-width:0;
           box-sizing:border-box;
           padding:13px 16px;
           white-space:normal;
           overflow-wrap:anywhere;
           justify-content:center;
           text-align:center;
           font-size:12px;
           line-height:1.45;
           transform:translateX(-50%);
           animation:mobileToastEnter .3s ease both;
         }
         @keyframes mobileToastEnter {
           from { opacity:0; transform:translate(-50%,12px); }
           to { opacity:1; transform:translate(-50%,0); }
         }
       }
       @media (max-width: 420px) {
         .dash-content { padding-left:10px; padding-right:10px; }
         .dash-topbar { padding-left:12px; padding-right:12px; }
         .topbar-mobile-brand { font-size:17px; gap:6px; }
         .topbar-mobile-brand img { width:36px; height:36px; flex-basis:36px; }
         .topbar-actions { gap:6px; }
         .top-user { padding:0; }
         .stats-grid { gap:8px; }
         .stat-card { padding:10px; }
         .stat-value { font-size:20px; }
         .overview-tag-row { min-width:0; }
         .overview-tag-meta { min-width:0; }
         .overview-tag-meta strong { overflow-wrap:anywhere; }
         .overview-family-right { align-items:stretch; flex-direction:column; }
         .overview-family-right .secondary-btn { justify-content:center; min-height:42px; }
         .map-empty-state { height:260px; }
       }
       @media (max-width: 350px) {
         .top-user { display:none; }
         .stats-grid { grid-template-columns:1fr; }
         .welcome-row h2 { font-size:20px; }
       }

       /* Compact bottom navigation for phones */
       .mobile-bottom-nav, .mobile-more-menu { display:none; }
       @media (max-width: 700px) {
         .dash-sidebar { display:none !important; }
         .mobile-sidebar-backdrop, .mobile-menu { display:none !important; }
         .modal-backdrop:has(.qr-preview-modal) { z-index:220; padding:10px; padding-top:calc(10px + env(safe-area-inset-top)); padding-bottom:calc(10px + env(safe-area-inset-bottom)); }
         .mobile-bottom-nav {
           position:fixed; display:grid; grid-template-columns:repeat(6,minmax(0,1fr));
           left:0; right:0; bottom:0; z-index:60;
           padding:8px 5px calc(8px + env(safe-area-inset-bottom));
           background:rgba(255,255,255,.97); border-top:1px solid #e3eaf4;
           box-shadow:0 -8px 28px rgba(20,40,80,.09); backdrop-filter:blur(14px);
         }
         .mobile-bottom-nav button {
           min-width:0; min-height:51px; border:0; background:transparent;
           color:#8491a8; display:flex; flex-direction:column; align-items:center;
           justify-content:center; gap:4px; border-radius:11px;
           font:700 8px 'Manrope',sans-serif; cursor:pointer; padding:4px 1px;
         }
         .mobile-bottom-nav button.active { color:#1678df; background:#eef6ff; }
         .mobile-bottom-nav button svg { width:19px; height:19px; flex:none; }
         .mobile-bottom-nav button span { display:block; max-width:100%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
         .mobile-more-menu {
           display:flex; position:fixed; z-index:61; right:9px;
           bottom:calc(76px + env(safe-area-inset-bottom)); width:min(210px,65vw);
           flex-direction:column; padding:7px; border:1px solid #e2eaf5;
           border-radius:15px; background:#fff; box-shadow:0 12px 35px rgba(15,35,70,.17);
         }
         .mobile-more-menu button { display:flex; align-items:center; gap:10px; min-height:44px; padding:0 12px; border:0; border-radius:10px; background:#fff; color:#263653; font:700 12px 'Manrope',sans-serif; text-align:left; }
         .mobile-more-menu button:active { background:#f0f6ff; }
         .dash-content { padding-bottom:calc(100px + env(safe-area-inset-bottom)); }
         .dash-toast {
           bottom:calc(78px + env(safe-area-inset-bottom));
           width:calc(100vw - 28px);
           max-width:420px;
         }
       }


       /* ===== Premium Findsatu overview refresh ===== */
       .premium-welcome {
         min-height:188px; position:relative; display:flex; align-items:center; justify-content:space-between;
         gap:20px; overflow:hidden; margin:0 0 15px; padding:25px 30px;
         border:1px solid #cde7fb; border-radius:19px;
         background:linear-gradient(108deg,#e8f6ff 0%,#c9eaff 52%,#9bd9fb 100%);
         box-shadow:0 10px 28px rgba(33,116,183,.09);
       }
       .premium-welcome::before,.premium-welcome::after { content:""; position:absolute; border:1px solid rgba(255,255,255,.48); border-radius:50%; pointer-events:none; }
       .premium-welcome::before { width:360px;height:360px;right:13%;top:-230px; }
       .premium-welcome::after { width:260px;height:260px;right:22%;bottom:-205px; }
       .premium-welcome-copy { position:relative;z-index:3;max-width:610px; }
       .premium-eyebrow { display:flex;align-items:center;gap:10px;color:#0878bd;font-size:11.5px;font-weight:900;letter-spacing:1.5px; }
       .premium-eyebrow i { width:20px;height:1px;background:#168fd2; }
       .premium-welcome h2 { margin:8px 0 5px;color:#102a50;font:800 clamp(26px,2.5vw,35px)/1.15 'Manrope',sans-serif;letter-spacing:-1.1px; }
       .premium-welcome h2 em { color:#087fce;font-style:normal; }
       .premium-welcome-copy>p { margin:0;color:#365777;font-size:14.5px;line-height:1.6; }
       .premium-welcome-actions { display:flex;flex-wrap:wrap;gap:10px;margin-top:17px; }
       .premium-primary-btn,.premium-outline-btn { min-height:42px;display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:0 18px;border-radius:22px;font:800 12.5px 'Manrope',sans-serif;cursor:pointer;transition:transform .2s,box-shadow .2s,background .2s; }
       .premium-primary-btn { border:1px solid #0b4c91;background:linear-gradient(110deg,#123d79,#087ec2);color:#fff;box-shadow:0 7px 16px rgba(10,75,139,.2); }
       .premium-primary-btn:hover,.premium-outline-btn:hover { transform:translateY(-2px); }
       .premium-outline-btn { border:1px solid #1689d4;background:rgba(255,255,255,.45);color:#12558e; }
       .play-mark { display:grid;place-items:center;width:19px;height:19px;border-radius:50%;background:#087fce;color:white;font-size:8px;padding-left:1px; }
       .premium-hero-art { position:absolute;z-index:1;right:1.5%;top:0;bottom:0;width:43%;display:flex;align-items:flex-end;justify-content:flex-end;pointer-events:none; }
       .premium-hero-art>img { position:relative;z-index:2;display:block;height:108%;max-width:58%;object-fit:contain;object-position:bottom right;filter:drop-shadow(0 12px 13px rgba(20,75,120,.13)); }
       .premium-hero-shield { position:absolute;z-index:1;right:18%;top:12%;width:160px;height:145px;display:grid;place-items:center;color:rgba(255,255,255,.8);border:10px solid rgba(255,255,255,.34);border-radius:48% 48% 42% 42%;background:rgba(255,255,255,.18); }
       .premium-hero-orbit { position:absolute;border:1px solid rgba(255,255,255,.48);border-radius:50%; }
       .premium-hero-orbit.orbit-a { width:240px;height:150px;right:18%;top:18%;transform:rotate(-25deg); }
       .premium-hero-orbit.orbit-b { width:190px;height:115px;right:24%;top:27%;transform:rotate(28deg); }
       .premium-hero-note { position:absolute;z-index:3;right:42%;top:34%;color:#123d70;font-size:clamp(10px,1vw,14px);font-weight:800;font-style:italic;line-height:1.35;transform:rotate(-7deg); }
       .premium-stat-grid { display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:13px;margin-bottom:16px; }
       .premium-stat-card { position:relative;display:flex;align-items:center;gap:14px;min-height:83px;overflow:hidden;padding:14px 17px;border:1px solid #dbe8f7;border-radius:16px;background:#fff;box-shadow:0 5px 18px rgba(30,65,110,.045); }
       .premium-stat-card.stat-blue { background:linear-gradient(110deg,#fff 0%,#eaf7ff 100%);border-color:#cde7fb; }
       .premium-stat-card.stat-green { background:linear-gradient(110deg,#fff 0%,#eafaf5 100%);border-color:#d2eee4; }
       .premium-stat-card.stat-purple { background:linear-gradient(110deg,#fff 0%,#f3efff 100%);border-color:#e4dcfb; }
       .premium-stat-icon { display:grid;place-items:center;flex:none;width:48px;height:48px;border-radius:15px;background:#dff2ff;color:#078bd1; }
       .stat-green .premium-stat-icon { background:#d9f7ec;color:#079b72; }.stat-purple .premium-stat-icon { background:#e9e0ff;color:#8058d7; }
       .premium-stat-card>div:nth-child(2) { position:relative;z-index:2;display:flex;flex-direction:column;gap:3px; }
       .premium-stat-card strong { color:#132d55;font-size:28px;line-height:1;font-weight:850;letter-spacing:-.8px; }
       .premium-stat-card>div:nth-child(2)>span { color:#607795;font-size:13.5px;font-weight:600; }
       .premium-stat-spark { position:absolute;right:9px;bottom:12px;width:92px;height:30px;display:flex;align-items:flex-end;gap:5px;opacity:.72; }
       .premium-stat-spark i { display:block;flex:1;border-radius:9px 9px 2px 2px;background:#55b9f3; }
       .premium-stat-spark i:nth-child(1){height:30%}.premium-stat-spark i:nth-child(2){height:55%}.premium-stat-spark i:nth-child(3){height:42%}.premium-stat-spark i:nth-child(4){height:78%}.premium-stat-spark i:nth-child(5){height:95%}
       .spark-green i { background:#31c5a5; }.spark-purple i { background:#a78af1; }
       .premium-overview-grid { grid-template-columns:minmax(0,1.35fr) minmax(300px,1fr);gap:14px;margin-bottom:14px; }
       .premium-panel { border-color:#dce7f4;border-radius:17px;box-shadow:0 7px 22px rgba(23,52,91,.045); }
       .premium-panel .panel-heading { padding:17px 18px 13px; }
       .premium-panel-title { display:flex;align-items:center;gap:10px; }
       .premium-panel-icon { display:grid;place-items:center;flex:none;width:35px;height:35px;border-radius:12px;background:#e5f4ff;color:#078bd1; }
       .premium-panel-icon.green { background:#e1f8ef;color:#0c9a70; }
       .premium-panel-title h3 { margin:0 0 3px;font-size:16.5px; }.premium-panel-title p { margin:0;font-size:13px; }
       .premium-tag-list { padding:0 18px; }
       .premium-tag-row { min-height:60px;gap:11px;border-top:1px solid #edf2f8; }
       .premium-tag-row .item-icon { width:38px;height:38px;border-radius:12px; }
       .premium-tag-row .overview-tag-meta strong { color:#1b3155;font-size:14px; }.premium-tag-row .overview-tag-meta span { font-size:12px; }
       .premium-tag-row .more-btn { margin-left:1px;opacity:.75; }
       .premium-add-row { width:calc(100% - 36px);margin-top:4px;margin-bottom:13px;min-height:40px;border:1px dashed #9fcdf0;border-radius:9px;background:#f7fbff;color:#1878b5;font-size:13px; }
       .premium-timeline { position:relative;padding:0 17px 4px!important; }
       .premium-activity-item { position:relative;align-items:flex-start;gap:10px;min-height:64px;padding:11px 0!important;border-top:1px solid #edf2f8!important;border-bottom:0!important; }
       .premium-activity-item:first-child { border-top:0!important; }
       .premium-activity-item .activity-icon { width:33px;height:33px;border-radius:11px; }
       .premium-activity-item .activity-info { flex:1; }.premium-activity-item .activity-info strong { color:#1b3155;font-size:14px; }.premium-activity-item .activity-info p { color:#7889a5;font-size:12.5px;margin:3px 0 0; }
       .timeline-state { flex:none;margin-top:3px;padding:5px 10px;border-radius:18px;font-size:11.5px;font-weight:850; }.timeline-state.safe { color:#07845f;background:#e0f8ee; }.timeline-state.scanned { color:#0878bf;background:#e4f3ff; }
       .timeline-location-link { display:block;margin-top:4px;border:0;padding:0;background:none;color:#087eae;font:700 12px 'Manrope',sans-serif;cursor:pointer; }
       .premium-panel .activity-privacy-note { margin:5px 13px 12px;padding:9px 11px;background:#eff7ff;border-radius:8px;font-size:12px; }
       .premium-insights-panel { display:flex;align-items:center;gap:0;min-height:95px;margin:0 0 12px;padding:15px 18px;border:1px solid #dce8f5;border-radius:16px;background:linear-gradient(105deg,#fff 0%,#f5faff 70%,#e4f5ff 100%);box-shadow:0 7px 22px rgba(23,52,91,.04); }
       .premium-insights-heading { display:flex;align-items:center;gap:10px;flex:1.05;min-width:160px;padding-right:17px; }
       .premium-insights-heading .eyebrow { display:block;font-size:11px;letter-spacing:1px; }.premium-insights-heading h3 { margin:4px 0 0;color:#1b3155;font-size:17px; }
       .premium-insight-metric { display:flex;align-items:center;gap:9px;flex:1;min-width:0;padding:4px 16px;border-left:1px solid #dce6f2; }
       .insight-metric-icon { display:grid;place-items:center;flex:none;width:34px;height:34px;border-radius:11px;background:#e4f3ff;color:#138bd0; }.insight-metric-icon.amber {background:#fff1d8;color:#d88a12}.insight-metric-icon.green {background:#def7ed;color:#0a9870}
       .premium-insight-metric>div {display:flex;flex-direction:column;gap:3px;min-width:0}.premium-insight-metric small {color:#7587a2;font-size:12px}.premium-insight-metric strong {overflow:hidden;color:#1b3155;font-size:15px;text-overflow:ellipsis;white-space:nowrap}.premium-insight-metric strong span,.premium-insight-metric>div>span {color:#7587a2;font-size:12px;font-weight:600}
       .insight-family-btn {flex:none;min-height:38px;margin-left:8px;padding:0 14px;font-size:13px;background:#fff; }
       .connection-dot { width:7px;height:7px;flex:none;border-radius:50%;background:#d49a3b; }.connection-dot.connected {background:#17a778;box-shadow:0 0 0 3px rgba(23,167,120,.12)}
       @media(max-width:1100px) { .premium-hero-art {width:39%;right:0}.premium-hero-note{right:43%;font-size:10px}.premium-overview-grid{grid-template-columns:minmax(0,1.1fr) minmax(270px,.9fr)}.premium-stat-spark{opacity:.35} }
       @media(max-width:900px) { .premium-overview-grid{grid-template-columns:1fr}.premium-hero-art{width:42%}.premium-insights-panel{flex-wrap:wrap;gap:12px}.premium-insights-heading{flex:1 1 100%;padding:0}.premium-insight-metric{flex:1 1 28%;padding:7px 10px}.insight-family-btn{margin-left:auto} }
       @media(max-width:650px) {
         .premium-welcome{min-height:230px;align-items:flex-start;padding:22px 18px;border-radius:16px}.premium-welcome-copy{max-width:100%;padding-right:0}.premium-welcome h2{max-width:300px;font-size:25px}.premium-welcome-copy>p{max-width:270px;font-size:13px}.premium-welcome-actions{max-width:260px;gap:8px;margin-top:14px}.premium-primary-btn,.premium-outline-btn{min-height:38px;padding:0 13px;font-size:12px}.premium-hero-art{right:-4px;bottom:0;top:45px;width:48%;opacity:.88}.premium-hero-art>img{height:100%;max-width:75%}.premium-hero-shield{right:12%;top:16%;width:100px;height:100px;border-width:7px}.premium-hero-shield svg{width:48px}.premium-hero-note{display:none}.premium-hero-orbit.orbit-a{width:150px;height:100px;right:10%;top:26%}.premium-hero-orbit.orbit-b{width:120px;height:75px;right:18%;top:32%}
         .premium-stat-grid{grid-template-columns:1fr;gap:9px}.premium-stat-card{min-height:74px;padding:12px 14px}.premium-stat-icon{width:42px;height:42px}.premium-stat-card strong{font-size:24px}.premium-stat-spark{right:14px;opacity:.48}.premium-panel .panel-heading{padding:14px 13px 11px}.premium-tag-list{padding:0 13px}.premium-tag-row{min-height:58px;gap:8px}.premium-tag-row .more-btn{display:none}.premium-tag-row .status-pill{font-size:11px;padding:5px 8px}.premium-add-row{width:calc(100% - 26px);margin-left:13px;margin-right:13px}.premium-timeline{padding:0 13px 4px!important}.premium-activity-item{gap:8px}.timeline-state{font-size:10.5px;padding:5px 8px}.premium-insights-panel{align-items:stretch;flex-direction:column;padding:14px}.premium-insights-heading{flex:initial}.premium-insight-metric{flex:initial;border-left:0;border-top:1px solid #e4ebf4;padding:10px 0}.insight-family-btn{width:100%;margin:0}.overview-demo-note{font-size:11px;align-items:flex-start}
       }
       @media(max-width:380px) { .premium-welcome{min-height:245px;padding:18px 14px}.premium-welcome h2{font-size:22px}.premium-hero-art{width:44%;opacity:.65}.premium-welcome-actions{max-width:225px}.premium-primary-btn,.premium-outline-btn{font-size:11px;padding:0 10px}.premium-tag-row .overview-tag-meta strong{font-size:12.5px} }

       /* ===== Category quick cards, filter tabs & wave sparklines ===== */
       .hero-orbit-badge { position:absolute;z-index:2;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:#fff;box-shadow:0 6px 16px rgba(15,40,80,.12); }
       .hero-orbit-badge.badge-family { right:34%;top:14%;color:#1678df; }
       .hero-orbit-badge.badge-animal { right:36%;bottom:24%;color:#d97706; }
       .hero-orbit-badge.badge-luggage { right:17%;bottom:14%;color:#7c3aed; }
       .overview-category-strip { display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:0 0 15px; }
       .overview-cat-card { display:flex;align-items:center;gap:12px;padding:13px 15px;border-radius:15px;border:1px solid #dbe7f5;background:#fff;text-align:left;cursor:pointer;transition:transform .18s,box-shadow .18s,border-color .18s;font-family:'Manrope',sans-serif; }
       .overview-cat-card:hover { transform:translateY(-2px);box-shadow:0 8px 20px rgba(23,52,91,.07); }
       .overview-cat-card.cat-blue { background:linear-gradient(120deg,#f5faff 0%,#e9f3ff 100%);border-color:#d3e6fb; }
       .overview-cat-card.cat-amber { background:linear-gradient(120deg,#fffaf2 0%,#fff0db 100%);border-color:#f9e0bd; }
       .overview-cat-card.cat-purple { background:linear-gradient(120deg,#f9f7ff 0%,#efe9ff 100%);border-color:#e2d6fc; }
       .overview-cat-card.cat-coral { background:linear-gradient(120deg,#fff7f6 0%,#ffe8e6 100%);border-color:#fbd5d2; }
       .overview-cat-card.active { box-shadow:0 0 0 2px #1678df,0 8px 20px rgba(22,120,223,.12);border-color:#1678df; }
       .overview-cat-icon { width:38px;height:38px;border-radius:11px;display:grid;place-items:center;flex:none; }
       .cat-blue .overview-cat-icon { background:#dff2ff;color:#078bd1; }
       .cat-amber .overview-cat-icon { background:#ffedd5;color:#d97706; }
       .cat-purple .overview-cat-icon { background:#e9e0ff;color:#8058d7; }
       .cat-coral .overview-cat-icon { background:#ffe4e6;color:#e11d48; }
       .overview-cat-card > div { min-width:0;display:flex;flex-direction:column;gap:2px; }
       .overview-cat-card strong { color:#162d52;font-size:14px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis; }
       .overview-cat-card span { color:#647896;font-size:12px;font-weight:600; }
       .premium-stat-card small { color:#7589a6;font-size:12px;font-weight:600;margin-top:1px; }
       .premium-stat-wave { position:absolute;right:14px;bottom:16px;width:82px;height:32px;opacity:.9;pointer-events:none; }
       .wave-blue { color:#2389da; }
       .wave-green { color:#10a372; }
       .wave-purple { color:#8858e6; }
       .tag-filter-tabs { display:flex;align-items:center;gap:18px;padding:0 18px;border-bottom:1px solid #edf2f8;background:#fff;overflow-x:auto; }
       .tag-filter-tab { position:relative;padding:10px 2px;border:0;background:transparent;color:#6c7f9c;font:700 13.5px 'Manrope',sans-serif;cursor:pointer;white-space:nowrap;transition:color .15s; }
       .tag-filter-tab:hover { color:#1678df; }
       .tag-filter-tab.active { color:#1678df;font-weight:800; }
       .tag-filter-tab.active::after { content:"";position:absolute;left:0;right:0;bottom:-1px;height:2.5px;border-radius:3px;background:#1678df; }
       .item-icon.amber { background:#fff2dd;color:#d97706; }
       .item-icon.purple { background:#f1eaff;color:#7c3aed; }
       @media(max-width:1050px) { .overview-category-strip { grid-template-columns:repeat(2,minmax(0,1fr)); } }
       @media(max-width:650px) {
         .overview-category-strip { grid-template-columns:repeat(2,minmax(0,1fr));gap:8px; }
         .overview-cat-card { padding:10px 11px;gap:9px; }
         .overview-cat-icon { width:32px;height:32px;border-radius:9px; }
         .overview-cat-card strong { font-size:13px; }
         .overview-cat-card span { font-size:11.5px; }
         .hero-orbit-badge { display:none; }
         .tag-filter-tabs { padding:0 13px;gap:14px; }
         .premium-stat-wave { width:64px;right:10px; }
       }

       .sidebar-profile { cursor:pointer;transition:background .15s; }
       .sidebar-profile:hover { background:#f3f8ff; }
       .user-menu-wrap { position:relative; }
       button.top-user { border:1px solid transparent;background:#fff;cursor:pointer;text-align:left;font-family:'Manrope',sans-serif;border-radius:12px;padding:4px 8px 4px 4px;transition:background .15s,border-color .15s; }
       button.top-user:hover { background:#f5f9ff;border-color:#dce7f5; }
       .user-menu-popover { position:absolute;right:0;top:calc(100% + 10px);width:230px;background:#fff;border:1px solid #dce7f5;border-radius:15px;box-shadow:0 16px 38px rgba(15,35,70,.14);padding:8px;z-index:80; }
       .user-menu-head { padding:8px 10px 10px;border-bottom:1px solid #edf2f8;margin-bottom:6px; }
       .user-menu-head strong { display:block;color:#162d52;font-size:13px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis; }
       .user-menu-head span { display:block;color:#7587a2;font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px; }
       .user-menu-item { width:100%;display:flex;align-items:center;gap:9px;padding:9px 10px;border:0;border-radius:10px;background:transparent;color:#263653;font:700 12.5px 'Manrope',sans-serif;cursor:pointer;text-align:left;transition:background .15s; }
       .user-menu-item:hover { background:#f1f6ff; }
       .user-menu-item.danger { color:#dc4d55; }
       .user-menu-item.danger:hover { background:#fff2f3; }

       /* Handwritten-style callout notes */
       .dash-callout-note { display:flex;flex-direction:column;align-items:center;text-align:center;font:600 italic 14px/1.35 'Manrope',sans-serif;color:#152544;pointer-events:none; }
       .dash-callout-note svg { width:120px;height:11px;margin-top:3px;color:#2e7d32; }
       .sidebar-callout-note { margin:8px 8px 14px;padding:2px 4px;font-size:13px; }
       .topbar-callout-note { margin:0 16px;max-width:265px;font-size:14px; }
       .activity-callout-note { max-width:260px;margin-left:auto;margin-right:10px;font-size:13px; }
       @media(max-width:1180px) { .topbar-callout-note,.activity-callout-note { display:none; } }

     `}</style>

      {/* Sidebar */}
      <aside className={`dash-sidebar ${showSidebar ? "open" : ""}`}>
        <a href="/" className="dash-brand" aria-label="Findsatu home">
          <img
            className="dash-brand-logo"
            src="/raksh-tag-shield-transparent.png"
            alt="Findsatu shield logo"
          />
          <span>Find<span>satu</span></span>
        </a>

        <div className="dash-callout-note sidebar-callout-note" aria-hidden="true">
          <span>&ldquo;Safety for Your Loved Ones, Anywhere, Anytime&rdquo;</span>
          <svg viewBox="0 0 120 12" fill="none">
            <path d="M4 9C36 2 84 2 116 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        </div>

        <div className="nav-caption">MAIN MENU</div>

        <nav className="dash-nav">
          {navItems.map((nav) => {
            const Icon = nav.icon;

            return (
              <button
                key={nav.label}
                className={`nav-link ${
                  activePage === nav.label ? "active" : ""
                }`}
                onClick={() => {
                  if (nav.label === "My QR Codes") setCategoryFilter("All");
                  if (nav.label === "Animal Safety") setCategoryFilter("Animal");
                  if (nav.label === "Luggage Safety") setCategoryFilter("Luggage");
                  setActivePage(nav.label);
                  setShowSidebar(false);
                }}
              >
                <Icon size={18} />
                {nav.label}

                {nav.label === "My QR Codes" && (
                  <span className="nav-count">{items.length}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="nav-caption" style={{ marginTop: 32 }}>
          PREFERENCES
        </div>

        <button
          className={`nav-link ${
            activePage === "Settings" ? "active" : ""
          }`}
          onClick={() => {
            setActivePage("Settings");
            setShowSidebar(false);
          }}
        >
          <Settings size={18} />
          Settings
        </button>

        <div className="sidebar-spacer" />

        <div className="sidebar-help">
          <div className="help-icon">
            <Sparkles size={19} />
          </div>
          <h4>Need some help?</h4>
          <p>
            Learn how Findsatu keeps your belongings and family connected.
          </p>
          <button
            className="help-link"
            onClick={() => notify("Help center coming soon.")}
          >
            Visit Help Center →
          </button>
        </div>

        <div
          className="sidebar-profile"
          role="button"
          tabIndex={0}
          aria-label="Open profile and account settings"
          onClick={() => {
            setActivePage("Settings");
            setShowSidebar(false);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              setActivePage("Settings");
              setShowSidebar(false);
            }
          }}
        >
          <div className="profile-avatar">
            {profileImage ? (
              <img src={profileImage} alt={`${displayName} profile`} />
            ) : (
              userInitials
            )}
          </div>
          <div className="profile-meta">
            <strong>{displayName}</strong>
            <span title={userEmail}>{userEmail}</span>
          </div>
          <button
            className="sidebar-logout"
            onClick={(event) => {
              event.stopPropagation();
              handleLogout();
            }}
            title="Logout"
          >
            <LogOut size={16} />
          </button>
        </div>
      </aside>
      {showSidebar && (
        <button
          type="button"
          className="mobile-sidebar-backdrop"
          aria-label="Close navigation menu"
          onClick={() => setShowSidebar(false)}
        />
      )}

      {/* Main */}
      <main className="dash-main">
        {latestUnresolvedScan && (
          <div className="scan-alert-banner" role="alert" aria-live="assertive">
            <div className="scan-alert-banner-left">
              <span className="scan-alert-banner-icon" aria-hidden="true">
                <AlertCircle size={18} />
              </span>
              <div className="scan-alert-banner-copy">
                <strong>
                  {unresolvedScans.length > 1
                    ? `${unresolvedScans.length} QR Code Scan Alerts`
                    : "QR Code Scanned Alert"}
                </strong>
                <span>
                  {latestUnresolvedScan.itemName} was scanned · {formatScanTime(latestUnresolvedScan.scannedAt)}
                  {getScanMapUrl(latestUnresolvedScan.location) ? " · Location shared" : " · Location not shared"}
                </span>
              </div>
            </div>
            <div className="scan-alert-banner-actions">
              {getScanMapUrl(latestUnresolvedScan.location) && (
                <button
                  type="button"
                  className="scan-alert-btn ghost"
                  onClick={() => {
                    setSelectedLocationScanId(latestUnresolvedScan.id || latestUnresolvedScan._id);
                    setLocationSearch("");
                    setActivePage("Location Map");
                    setShowNotifications(false);
                  }}
                >
                  <MapPin size={14} /> View on Map
                </button>
              )}
              {unresolvedScans.length > 1 && (
                <button
                  type="button"
                  className="scan-alert-btn ghost"
                  disabled={resolvingAllAlerts}
                  onClick={handleResolveAllScans}
                >
                  {resolvingAllAlerts ? "Resolving..." : "Resolve all"}
                </button>
              )}
              <button
                type="button"
                className="scan-alert-btn resolve"
                disabled={Boolean(resolvingScanIds[latestUnresolvedScan._id || latestUnresolvedScan.id])}
                onClick={() => handleResolveScan(latestUnresolvedScan._id || latestUnresolvedScan.id)}
              >
                {resolvingScanIds[latestUnresolvedScan._id || latestUnresolvedScan.id] ? "Resolving..." : "Resolve"}
              </button>
            </div>
          </div>
        )}
        <header className="dash-topbar">
          <div className="topbar-left">
            <a href="/" className="topbar-mobile-brand" aria-label="Findsatu home">
              <img src="/raksh-tag-shield-transparent.png" alt="Findsatu" />
              <span>Find<span>satu</span></span>
            </a>
            <div className="topbar-page-heading">
              <h1>{pageTitle[activePage]}</h1>
              <p>Manage your family, animals, and luggage from one place.</p>
            </div>
          </div>

          <div className="dash-callout-note topbar-callout-note" aria-hidden="true">
            <span>SOS / Missing Mode: Toggle immediate alert with 1 tap</span>
            <svg viewBox="0 0 120 12" fill="none">
              <path d="M4 9C36 2 84 2 116 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
          </div>

          <div className="topbar-actions">

            <div className="notification-wrap">
              <button
                className="icon-btn"
                onClick={() => {
                  setShowUserMenu(false);
                  setShowNotifications((open) => !open);
                  setUnreadScans(0);
                }}
              >
                <Bell size={18} />
                {(unreadScans > 0 || unresolvedScans.length > 0) && <span className="notification-dot" />}
              </button>

              {showNotifications && (
                <div className="notification-popover">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                    <strong>Scan notifications</strong>
                    <span style={{ fontSize: 10, color: socketConnected ? "#159866" : "#d28a36" }}>
                      {socketConnected ? "● Live" : "● Reconnecting"}
                    </span>
                  </div>

                  {scanActivities.length === 0 ? (
                    <p>No QR scans received yet. New scans will appear here in real time.</p>
                  ) : (
                    <div style={{ maxHeight: 280, overflowY: "auto", marginTop: 10 }}>
                      {scanActivities.slice(0, 8).map((scan) => {
                        const mapUrl = shareFinderLocation ? getScanMapUrl(scan.location) : null;
                        const isUnresolved = scan.resolved === false;
                        const scanKey = scan._id || scan.id;
                        return (
                          <div key={scan.id || scan._id} style={{ padding: "11px 0", borderTop: "1px solid #edf0f6" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                              <strong style={{ display: "block" }}>{scan.itemName} scanned</strong>
                              {isUnresolved && (
                                <span style={{ fontSize: 9, fontWeight: 800, color: "#c92f2f", background: "#fff0ee", border: "1px solid #ffd5d0", borderRadius: 99, padding: "2px 7px", flexShrink: 0 }}>
                                  Alert
                                </span>
                              )}
                            </div>
                            <p style={{ margin: "4px 0" }}>
                              {scan.location ? "Scanner location received" : "Location not shared"}
                            </p>
                            <span style={{ fontSize: 9, color: "#a7b0bf" }}>
                              {formatScanTime(scan.scannedAt)}
                            </span>
                            <div style={{ display: "flex", gap: 12, alignItems: "center", marginTop: 6, flexWrap: "wrap" }}>
                              {mapUrl && (
                                <button type="button" onClick={() => { setSelectedLocationScanId(scan.id); setActivePage("Location Map"); setShowNotifications(false); }}
                                  style={{ border: 0, padding: 0, background: "none", color: "#079be8", fontSize: 10, fontWeight: 800, cursor: "pointer" }}>
                                  View on dashboard map
                                </button>
                              )}
                              {isUnresolved && (
                                <button
                                  type="button"
                                  disabled={Boolean(resolvingScanIds[scanKey])}
                                  onClick={() => handleResolveScan(scanKey)}
                                  style={{ border: 0, padding: 0, background: "none", color: "#c92f2f", fontSize: 10, fontWeight: 800, cursor: "pointer" }}
                                >
                                  {resolvingScanIds[scanKey] ? "Resolving..." : "Resolve"}
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="user-menu-wrap">
              <button
                type="button"
                className="top-user"
                aria-expanded={showUserMenu}
                aria-label="Open profile menu"
                onClick={() => {
                  setShowNotifications(false);
                  setShowUserMenu((open) => !open);
                }}
              >
                <div className="top-user-avatar">
                  {profileImage ? (
                    <img src={profileImage} alt={`${displayName} profile`} />
                  ) : (
                    userInitials
                  )}
                </div>
                <div>
                  <strong>{displayName}</strong>
                  <span>Account Owner</span>
                </div>
                <ChevronDown size={14} color="#9aa5b7" />
              </button>

              {showUserMenu && (
                <div className="user-menu-popover" role="menu">
                  <div className="user-menu-head">
                    <strong>{displayName}</strong>
                    <span title={userEmail}>{userEmail}</span>
                  </div>
                  <button
                    type="button"
                    className="user-menu-item"
                    role="menuitem"
                    onClick={() => {
                      setActivePage("Settings");
                      setShowUserMenu(false);
                    }}
                  >
                    <UserRound size={15} /> Profile &amp; Settings
                  </button>
                  <button
                    type="button"
                    className="user-menu-item"
                    role="menuitem"
                    onClick={() => {
                      setCategoryFilter("All");
                      setActivePage("My QR Codes");
                      setShowUserMenu(false);
                    }}
                  >
                    <QrCode size={15} /> My QR Codes
                  </button>
                  <button
                    type="button"
                    className="user-menu-item danger"
                    role="menuitem"
                    onClick={() => {
                      setShowUserMenu(false);
                      handleLogout();
                    }}
                  >
                    <LogOut size={15} /> Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="dash-content">
          {activePage === "Overview" && (
            <>
              <section className="premium-welcome">
                <div className="premium-welcome-copy">
                  <span className="premium-eyebrow">YOUR SAFETY SPACE <i /></span>
                  <h2>Welcome, <em>{displayName}!</em></h2>
                  <p>Manage your family, animals, and luggage tags from one place.</p>
                  <div className="premium-welcome-actions">
                    <button className="premium-primary-btn" onClick={() => setActivePage("Family Safety")}>
                      <ShieldCheck size={16} /> Register New Tag <ArrowUpRight size={15} />
                    </button>
                    <button className="premium-outline-btn" onClick={() => notify("How it works video will be available soon.")}>
                      <span className="play-mark">▶</span> Watch How It Works
                    </button>
                  </div>
                </div>
                <div className="premium-hero-art" aria-label="Safety illustration">
                  <div className="premium-hero-orbit orbit-a" />
                  <div className="premium-hero-orbit orbit-b" />
                  <div className="premium-hero-shield"><ShieldCheck size={70} strokeWidth={1.5} /></div>
                  <img src="/hero-child.png" alt="Child wearing a backpack" />
                  <span className="premium-hero-note">Because everything<br />that matters deserves<br />protection.</span>
                </div>
              </section>

              <section className="overview-category-strip" aria-label="Safety categories">
                <button
                  type="button"
                  className={`overview-cat-card cat-blue ${overviewTagFilter === "Family" ? "active" : ""}`}
                  onClick={() => { setOverviewTagFilter("All"); setCategoryFilter("All"); setActivePage("Family Safety"); }}
                >
                  <span className="overview-cat-icon"><Users size={18} /></span>
                  <div>
                    <strong>Family Safety</strong>
                    <span>{familyTagCount.toString().padStart(2, "0")} {familyTagCount === 1 ? "Tag" : "Tags"} Registered</span>
                  </div>
                </button>
                <button
                  type="button"
                  className={`overview-cat-card cat-amber ${overviewTagFilter === "Animal" ? "active" : ""}`}
                  onClick={() => { setOverviewTagFilter("All"); setCategoryFilter("All"); setActivePage("Animal Safety"); }}
                >
                  <span className="overview-cat-icon"><PawPrint size={18} /></span>
                  <div>
                    <strong>Animal Safety</strong>
                    <span>{animalTagCount.toString().padStart(2, "0")} Registered</span>
                  </div>
                </button>
                <button
                  type="button"
                  className={`overview-cat-card cat-purple ${overviewTagFilter === "Luggage" ? "active" : ""}`}
                  onClick={() => { setOverviewTagFilter("All"); setCategoryFilter("All"); setActivePage("Luggage Safety"); }}
                >
                  <span className="overview-cat-icon"><Luggage size={18} /></span>
                  <div>
                    <strong>Luggage &amp; Bags</strong>
                    <span>{luggageTagCount.toString().padStart(2, "0")} Registered</span>
                  </div>
                </button>
                <button
                  type="button"
                  className={`overview-cat-card cat-coral ${overviewTagFilter === "Vehicle" ? "active" : ""}`}
                  onClick={() => { setOverviewTagFilter("All"); setCategoryFilter("All"); setActivePage("Vehicle Safety"); }}
                >
                  <span className="overview-cat-icon"><Car size={18} /></span>
                  <div>
                    <strong>Vehicle Safety</strong>
                    <span>{vehicleTagCount.toString().padStart(2, "0")} Registered</span>
                  </div>
                </button>
              </section>

              <section className="premium-stat-grid">
                <div className="premium-stat-card stat-blue">
                  <span className="premium-stat-icon"><QrCode size={24}/></span>
                  <div>
                    <strong>{items.length.toString().padStart(2, "0")}</strong>
                    <span>Registered Tags</span>
                    <small>{activeCount} Active · {Math.max(0, items.length - activeCount)} Paused</small>
                  </div>
                  <svg className="premium-stat-wave wave-blue" viewBox="0 0 96 34" fill="none" aria-hidden="true">
                    <path d="M2 28C16 28 22 18 35 19C48 20 55 8 68 12C79 15 84 6 94 4" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"/>
                  </svg>
                </div>
                <div className="premium-stat-card stat-green">
                  <span className="premium-stat-icon"><ScanLine size={24}/></span>
                  <div>
                    <strong>{totalScans.toString().padStart(2, "0")}</strong>
                    <span>Total Scans</span>
                    <small>{scanActivities[0] ? `Last scan ${formatScanTime(scanActivities[0].scannedAt)}` : "Waiting for scans"}</small>
                  </div>
                  <svg className="premium-stat-wave wave-green" viewBox="0 0 96 34" fill="none" aria-hidden="true">
                    <path d="M2 27C15 24 23 14 37 16C50 18 56 24 70 13C80 6 87 8 94 4" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"/>
                  </svg>
                </div>
                <div className="premium-stat-card stat-purple">
                  <span className="premium-stat-icon"><Users size={24}/></span>
                  <div>
                    <strong>{familyMembers.length.toString().padStart(2, "0")}</strong>
                    <span>Family Profiles</span>
                    <small>{familyMembers.filter((member) => member.status === "Protected").length} Protected profiles</small>
                  </div>
                  <svg className="premium-stat-wave wave-purple" viewBox="0 0 96 34" fill="none" aria-hidden="true">
                    <path d="M2 24C16 28 27 22 39 14C52 6 63 23 76 17C85 13 89 8 94 6" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"/>
                  </svg>
                </div>
              </section>

              <section className="overview-main-grid premium-overview-grid">
                <div className="dash-panel overview-tags-panel premium-panel">
                  <div className="panel-heading">
                    <div className="premium-panel-title"><span className="premium-panel-icon blue"><QrCode size={19}/></span><div><h3>Your QR Tags</h3><p>Items and people connected to your account.</p></div></div>
                    <button className="view-all-btn" onClick={() => { setCategoryFilter("All"); setActivePage("My QR Codes"); }}>See all <ArrowUpRight size={15}/></button>
                  </div>
                  <div className="tag-filter-tabs" role="tablist" aria-label="Filter your QR tags">
                    {["All", "Family", "Animal", "Luggage", "Vehicle"].map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        role="tab"
                        aria-selected={overviewTagFilter === tab}
                        className={`tag-filter-tab ${overviewTagFilter === tab ? "active" : ""}`}
                        onClick={() => setOverviewTagFilter(tab)}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                  <div className="overview-tag-list premium-tag-list">
                    {overviewFilteredItems.slice(0, 4).map((item) => {
                      const ItemIcon = item.icon;
                      return (
                        <div
                          className="overview-tag-row overview-tag-clickable premium-tag-row"
                          key={item.id}
                          onClick={() => setSelectedItem(item)}
                          onKeyDown={(event) => {
                            if (event.key === "Enter" || event.key === " ") {
                              event.preventDefault();
                              setSelectedItem(item);
                            }
                          }}
                          role="button"
                          tabIndex={0}
                          aria-label={`Manage ${item.name}`}
                        >
                          <div className={`item-icon ${item.color}`}><ItemIcon size={21}/></div>
                          <div className="overview-tag-meta"><strong>{item.name}</strong><span>{item.category}</span></div>
                          <span className={`status-pill ${item.status === "Active" ? "active" : "inactive"}`}><span className="status-dot"/>{item.status}</span>
                          <button className="more-btn" aria-label={`More options for ${item.name}`} onClick={(event) => { event.stopPropagation(); setSelectedItem(item); }}><MoreHorizontal size={18}/></button>
                        </div>
                      );
                    })}
                    {overviewFilteredItems.length === 0 && (
                      <div className="overview-empty">
                        {overviewTagFilter === "All"
                          ? "No tags yet. Add your first QR tag to get started."
                          : `No ${overviewTagFilter.toLowerCase()} tags yet. Register one below.`}
                      </div>
                    )}
                  </div>
                </div>

                <div className="dash-panel overview-activity-panel premium-panel">
                  <div className="panel-heading">
                    <div className="premium-panel-title"><span className="premium-panel-icon green"><Clock size={19}/></span><div><h3>Recent Scans &amp; Activity</h3><p>Know who scans a tag and when.</p></div></div>
                    <div className="dash-callout-note activity-callout-note" aria-hidden="true">
                      <span>&ldquo;Real-time scan pinpoints exact location of lost loved ones&rdquo;</span>
                      <svg viewBox="0 0 120 12" fill="none">
                        <path d="M4 9C36 2 84 2 116 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                      </svg>
                    </div>
                    <button className="view-all-btn" onClick={() => setActivePage("Scan Activity")}>See all <ArrowUpRight size={15}/></button>
                  </div>
                  <div className="activity-list premium-timeline">
                    {scanActivities.length > 0 ? scanActivities.slice(0, 3).map((scan) => (
                      <div className="activity-item premium-activity-item" key={scan.id || scan._id}>
                        <div className={`activity-icon ${scan.location ? "success" : ""}`}>{scan.location ? <MapPin size={17}/> : <ScanLine size={17}/>}</div>
                        <div className="activity-info">
                          <strong>{scan.itemName}</strong>
                          <p>{scan.location ? "Location received" : "QR scanned · Location not shared"}</p>
                          <span className="activity-time">{formatScanTime(scan.scannedAt)}</span>
                          {getScanMapUrl(scan.location) && <button type="button" onClick={() => setActivePage("Location Map")} className="timeline-location-link">View shared location</button>}
                        </div>
                        <span className={`timeline-state ${scan.location ? "safe" : "scanned"}`}>{scan.location ? "Safe / Shared" : "Scanned"}</span>
                      </div>
                    )) : (
                      <div className="overview-empty scan-empty-state">
                        <ScanLine size={22} />
                        <strong>No scans yet</strong>
                        <span>Real QR scan activity will appear here when someone scans one of your tags.</span>
                      </div>
                    )}
                  </div>
                  <div className="activity-privacy-note"><ShieldCheck size={15}/> Location appears only when the person scanning chooses to share it.</div>
                </div>
              </section>

              <section className="premium-insights-panel">
                <div className="premium-insights-heading"><span className="premium-panel-icon blue"><Activity size={19}/></span><div><span className="eyebrow">YOUR ACCOUNT AT A GLANCE</span><h3>Safety Insights</h3></div></div>
                <div className="premium-insight-metric"><span className="insight-metric-icon"><CalendarDays size={19}/></span><div><small>All-time activity</small><strong>{totalScans} <span>total scans</span></strong></div></div>
                <div className="premium-insight-metric"><span className="insight-metric-icon amber"><Sparkles size={19}/></span><div><small>Most recent tag activity</small><strong>{scanActivities[0]?.itemName || "No activity yet"}</strong><span>{scanActivities[0] ? formatScanTime(scanActivities[0].scannedAt) : "Waiting for the first real scan"}</span></div></div>
                <div className="premium-insight-metric"><span className="insight-metric-icon green"><ShieldCheck size={20}/></span><div><small>Protected family profiles</small><strong>{familyMembers.filter((member) => member.status === "Protected").length} <span>protected</span></strong></div></div>
                <button className="premium-outline-btn insight-family-btn" onClick={() => setActivePage("Family Safety")}>View Family <ChevronRight size={15}/></button>
              </section>
              <p className="overview-demo-note"><span className={`connection-dot ${socketConnected ? "connected" : ""}`}/>{socketConnected ? "Live scan notifications are connected." : "Waiting for the real-time server connection. Keep this dashboard open to receive instant scan alerts."}</p>
            </>
          )}

          {activePage === "My QR Codes" && (
            <>
              <section className="welcome-row">
                <div>
                  <h2>All your QR codes</h2>
                  <p>Manage, search and control your registered QR codes.</p>
                </div>
                <div style={{ display: "flex", gap: 9, flexWrap: "wrap" }}>
                  <button className="secondary-btn" onClick={() => setShowRegisterExisting(true)}><ScanLine size={16}/> Register existing QR</button>
                  <button className="primary-btn" onClick={() => setShowCreate(true)}><Plus size={17} /> Create New QR</button>
                </div>
              </section>

              {renderItemTable()}
            </>
          )}

          {activePage === "Vehicle Safety" && (
            <>
              <section className="welcome-row">
                <div>
                  <h2>Vehicle Safety QR Tags</h2>
                  <p>Keep vehicle keys, documents, helmets and accessories connected to a secure QR identity.</p>
                </div>
                <button className="primary-btn" onClick={() => {
                  setForm((prev) => ({ ...prev, name: "", itemType: "OTHER", safetyGroup: "Vehicle", vehicleType: "Car" }));
                  setShowCreate(true);
                }}>
                  <Plus size={17} /> Add Vehicle QR
                </button>
              </section>
              <div className="dash-panel" style={{ padding: "16px 20px", marginBottom: 18 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                  <Car size={22} color="#1678df" />
                  <div style={{ flex: 1, minWidth: 220 }}>
                    <strong style={{ color: "#172b4d" }}>One place for vehicle-related belongings</strong>
                    <p style={{ margin: "4px 0 0", color: "#71809a", fontSize: 12 }}>
                      Add car or bike keys, RC and insurance papers, helmets, number-plate details, tools and other vehicle accessories.
                    </p>
                  </div>
                  <span className="status-pill active"><span className="status-dot" />{vehicleTagCount} Vehicle Tags</span>
                </div>
              </div>
              {renderItemTable("Vehicle")}
            </>
          )}

          {activePage === "Animal Safety" && (
            <>
              <section className="welcome-row">
                <div>
                  <h2>Animal Safety Tags</h2>
                  <p>Keep pets and animals protected with scannable QR collar tags.</p>
                </div>
                <div style={{ display: "flex", gap: 9, flexWrap: "wrap" }}>
                  <button className="primary-btn" onClick={() => { setForm((prev) => ({ ...prev, itemType: "ANIMAL", safetyGroup: "Animal" })); setShowCreate(true); }}>
                    <Plus size={17} /> Add Animal Tag
                  </button>
                </div>
              </section>

              {renderItemTable("Animal")}
            </>
          )}

          {activePage === "Luggage Safety" && (
            <>
              <section className="welcome-row">
                <div>
                  <h2>Luggage &amp; Bag Tags</h2>
                  <p>Track and recover bags, backpacks, and travel luggage.</p>
                </div>
                <div style={{ display: "flex", gap: 9, flexWrap: "wrap" }}>
                  <button className="primary-btn" onClick={() => { setForm((prev) => ({ ...prev, itemType: "BAG", safetyGroup: "Luggage" })); setShowCreate(true); }}>
                    <Plus size={17} /> Add Luggage Tag
                  </button>
                </div>
              </section>

              {renderItemTable("Luggage")}
            </>
          )}

          {activePage === "Family Safety" && (
            <>
              <section className="welcome-row">
                <div>
                  <h2>Your Family Profiles</h2>
                  <p>Manage the people connected to your safety network.</p>
                </div>
                <button
                  className="primary-btn"
                  onClick={() => { setEditingMember(null); setMemberForm({ name: "", relationship: "CHILD", age: "", phone: "" }); setShowMemberForm(true); }}
                >
                  <Plus size={17} /> Add Family Members
                </button>
              </section>

              <div className="dash-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Connected Profiles</h3>
                    <p>Family profiles and their QR registration status.</p>
                  </div>
                </div>

                <div className="family-grid">
                  {familyMembers.map((member) => (
                    <article className="family-card" key={member.id}>
                      <div className={`family-avatar ${member.color === "blue" ? "blue" : ""}`}>
                        <UserRound size={23} />
                      </div>
                      <div className="family-meta">
                        <strong>{member.name}</strong>
                        <span className="family-relation">{member.relation} profile</span>
                        <span className="family-code"><QrCode size={12} /> {member.code}</span>
                      </div>
                      <span className={`family-state ${member.status === "Setup needed" ? "pending" : ""}`}>
                        <i /> {member.status}
                      </span>
                      <div className="family-actions">
                        {member.qrTag?.publicToken ? (
                          <button
                            type="button"
                            className="family-action-btn edit"
                            onClick={() => loadQrPdf(member.qrTag._id, {
                              name: member.name,
                              code: member.qrTag.publicToken,
                              tagId: member.qrTag.tagId || "",
                              id: member.qrTag._id,
                            })}
                          >
                            <QrCode size={14} /> View QR
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="family-action-btn edit"
                            disabled={apiBusy}
                            onClick={async () => {
                              setApiBusy(true);
                              try {
                                await createFamilyMemberQr(member);
                                notify("Family QR code generated.");
                              } catch (error) {
                                notify(getErrorMessage(error));
                              } finally {
                                setApiBusy(false);
                              }
                            }}
                          >
                            <QrCode size={14} /> {apiBusy ? "Processing..." : "Generate QR Code"}
                          </button>
                        )}
                        <button
                          type="button"
                          className="family-action-btn edit"
                          onClick={() => {
                            setEditingMember(member);
                            setMemberForm({
                              name: member.name || "",
                              relationship: member.relationship || "OTHER",
                              age: member.age ?? "",
                              phone: getIndianMobileDigits(member.phone),
                              alternatePhone: getIndianMobileDigits(member.alternatePhone),
                            });
                            setShowMemberForm(true);
                          }}
                        >
                          <Pencil size={14} /> Edit
                        </button>
                        <button
                          type="button"
                          className="family-action-btn remove"
                          onClick={() => handleDeleteFamilyMember(member.id)}
                          aria-label={`Remove ${member.name}`}
                        >
                          <Trash2 size={14} /> Remove
                        </button>
                      </div>
                    </article>
                  ))}

                  <button
                    type="button"
                    className="family-add-card"
                    onClick={() => { setEditingMember(null); setMemberForm({ name: "", relationship: "CHILD", age: "", phone: "", alternatePhone: "" }); setShowMemberForm(true); }}
                  >
                    <span className="family-add-icon"><Plus size={20} /></span>
                    <strong>Add a family member</strong>
                    <small>Connect another person to your safety network</small>
                  </button>
                </div>
              </div>

              {renderItemTable("Family")}

              <div className="safety-banner">
                <div className="banner-left">
                  <div className="banner-icon">
                    <Heart size={22} />
                  </div>
                  <div>
                    <h3>Keep your family information up to date.</h3>
                    <p>
                      Make sure emergency contact details are correct.
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}

          {activePage === "Location Map" && (
            <>
              <section className="welcome-row">
                <div>
                  <h2>Find your child</h2>
                  <p>Search a child or QR tag and view the latest location shared when its QR code was scanned.</p>
                </div>
                <span className="status-pill active"><MapPin size={13} /> Scan-based location</span>
              </section>

              <div className="dash-panel" style={{ padding: 18, marginBottom: 18 }}>
                <label htmlFor="child-location-search" style={{ display: "block", fontSize: 12, fontWeight: 800, marginBottom: 9 }}>
                  Search child / QR tag
                </label>
                <div className="table-search" style={{ width: "100%", maxWidth: 460, height: 42 }}>
                  <Search size={16} />
                  <input
                    id="child-location-search"
                    value={locationSearch}
                    onChange={(e) => setLocationSearch(e.target.value)}
                    placeholder="Enter child name or tag name..."
                    aria-label="Search child or QR tag location"
                  />
                </div>
              </div>

              {(() => {
                const locatedScans = scanActivities.filter((scan) =>
                  shareFinderLocation &&
                  scan.location &&
                  Number.isFinite(Number(scan.location.latitude)) &&
                  Number.isFinite(Number(scan.location.longitude))
                );
                const matchingScans = locatedScans.filter((scan) =>
                  String(scan.itemName || "").toLowerCase().includes(locationSearch.trim().toLowerCase())
                );
                const selectedScan =
                  matchingScans.find((scan) => scan.id === selectedLocationScanId) ||
                  matchingScans[0] ||
                  null;
                const mapUrl = selectedScan ? getOSMEmbedUrl(selectedScan.location) : null;
                const googlePinUrl = selectedScan ? getScanMapUrl(selectedScan.location) : null;
                const googleDirectionsUrl = selectedScan ? getGoogleMapsDirectionsUrl(selectedScan.location) : null;

                return (
                  <div className="location-map-layout">
                    <div className="dash-panel location-map-panel">
                      <div className="panel-heading" style={{ flexWrap: "wrap", gap: 10 }}>
                        <div>
                          <h3>{selectedScan ? `Location: ${selectedScan.itemName}` : "Child scan location"}</h3>
                          <p>{selectedScan ? `Last shared ${formatScanTime(selectedScan.scannedAt)}` : "Select a child/tag with a shared scan location."}</p>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                          {googleDirectionsUrl && (
                            <a
                              href={googleDirectionsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="primary-btn"
                              style={{ minHeight: 36, padding: "0 13px", fontSize: 12, textDecoration: "none" }}
                            >
                              <MapPin size={14} /> Navigate in Google Maps <ArrowUpRight size={14} />
                            </a>
                          )}
                          <span className={`status-pill ${selectedScan ? "active" : "inactive"}`}>
                            {selectedScan ? "Location received" : "No location"}
                          </span>
                        </div>
                      </div>
                      {mapUrl ? (
                        <>
                          <ThreeDLocationMap location={selectedScan.location} title={selectedScan.itemName} />
                          {(googleDirectionsUrl || googlePinUrl) && (
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap", padding: "12px 16px", borderTop: "1px solid #e6eef8", background: "#f8fbff" }}>
                              <span style={{ fontSize: 12, color: "#475569", fontWeight: 600 }}>
                                Find the scanner&apos;s exact spot ({Number(selectedScan.location.latitude).toFixed(5)}, {Number(selectedScan.location.longitude).toFixed(5)})
                              </span>
                              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                                {googlePinUrl && (
                                  <a
                                    href={googlePinUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="secondary-btn"
                                    style={{ minHeight: 34, padding: "0 12px", fontSize: 12, textDecoration: "none" }}
                                  >
                                    View Pin <ArrowUpRight size={13} />
                                  </a>
                                )}
                                {googleDirectionsUrl && (
                                  <a
                                    href={googleDirectionsUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="primary-btn"
                                    style={{ minHeight: 34, padding: "0 13px", fontSize: 12, textDecoration: "none" }}
                                  >
                                    Get Directions <ArrowUpRight size={13} />
                                  </a>
                                )}
                              </div>
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="map-empty-state">
                          <div className="map-empty-pin"><MapPin size={25} /></div>
                          <div className="map-empty-message">
                            <div className="map-empty-icon"><Search size={22} /></div>
                            <strong>{locatedScans.length === 0 ? "No shared scan location yet" : "No matching child or QR tag"}</strong>
                            <span>{locatedScans.length === 0
                              ? "When someone scans the child's QR code and allows location access, the scan point will appear here."
                              : "Try another name or tag. Only scans with shared coordinates can be shown."}</span>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="dash-panel location-summary-panel">
                      <div className="panel-heading">
                        <div><h3>Children / tagged items</h3><p>{matchingScans.length} matching location record(s)</p></div>
                      </div>
                      {matchingScans.length === 0 ? (
                        <div className="location-history-empty"><MapPin size={18} /><span>No matching location records.</span></div>
                      ) : (
                        <div className="activity-list">
                          {matchingScans.map((scan) => {
                            const rowDirectionsUrl = getGoogleMapsDirectionsUrl(scan.location);
                            return (
                              <div
                                key={scan.id || scan._id}
                                style={{
                                  borderBottom: "1px solid #f0f2f7",
                                  background: selectedScan?.id === scan.id ? "#eef8ff" : "#fff",
                                  padding: "12px 8px",
                                  display: "flex",
                                  gap: 10,
                                  alignItems: "center",
                                }}
                              >
                                <button
                                  type="button"
                                  onClick={() => setSelectedLocationScanId(scan.id)}
                                  style={{
                                    flex: 1, minWidth: 0, textAlign: "left", border: 0,
                                    background: "transparent", padding: 0, display: "flex", gap: 10,
                                    alignItems: "center", cursor: "pointer", fontFamily: "inherit"
                                  }}
                                >
                                  <span className="activity-icon success"><MapPin size={17} /></span>
                                  <span style={{ flex: 1, minWidth: 0 }}>
                                    <strong style={{ display: "block", fontSize: 12 }}>{scan.itemName}</strong>
                                    <span className="activity-time">{formatScanTime(scan.scannedAt)}</span>
                                  </span>
                                </button>
                                {rowDirectionsUrl && (
                                  <a
                                    href={rowDirectionsUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    title="Navigate in Google Maps"
                                    style={{
                                      display: "inline-flex", alignItems: "center", gap: 4,
                                      padding: "5px 9px", borderRadius: 8, background: "#e6f2ff",
                                      color: "#0972bd", fontSize: 11, fontWeight: 800,
                                      textDecoration: "none", whiteSpace: "nowrap"
                                    }}
                                  >
                                    Maps <ArrowUpRight size={12} />
                                  </a>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                      <div className="location-privacy-note"><ShieldCheck size={18} /><p><strong>Privacy first</strong><br />This shows the location shared at the time of a QR scan. It is not continuous GPS tracking.</p></div>
                    </div>
                  </div>
                );
              })()}

              <div className="modal-note" style={{ marginTop: 18 }}>
                <AlertCircle size={15} /> Location is available only when the person scanning grants browser location permission. This map stays inside your dashboard; it does not redirect to Google Maps.
              </div>
            </>
          )}

          {activePage === "Scan Activity" && (
            <>
              <section className="welcome-row">
                <div>
                  <h2>Scan History</h2>
                  <p>Every QR scan received by your account appears here in real time.</p>
                </div>
                <button type="button" className="secondary-btn" onClick={() => setUnreadScans(0)}>
                  Mark notifications read
                </button>
              </section>

              <div className="dash-panel activity-full">
                <div className="panel-heading">
                  <div>
                    <h3>Recent Scan Activity</h3>
                    <p>{scanActivities.length} scan{scanActivities.length === 1 ? "" : "s"} in your scan history. New scans are added automatically.</p>
                  </div>
                  <span className={`status-pill ${socketConnected ? "active" : "inactive"}`}>
                    {socketConnected ? "Live connection" : "Disconnected"}
                  </span>
                </div>

                <div className="activity-list">
                  {scanActivities.length > 0 ? (
                    scanActivities.map((scan) => {
                      const hasLocation = Boolean(getScanMapUrl(scan.location));
                      return (
                        <div className="activity-item" key={scan.id || scan._id}>
                          <div className={`activity-icon ${hasLocation ? "success" : ""}`}>
                            {hasLocation ? <MapPin size={18} /> : <ScanLine size={18} />}
                          </div>
                          <div className="activity-info">
                            <strong>{scan.itemName || "FINDSATU"} was scanned</strong>
                            <p>{hasLocation ? "Finder shared their location" : "Finder did not share a location"}</p>
                            {scan.publicToken && <p>QR ID: {scan.publicToken}</p>}
                            <span className="activity-time">{formatScanTime(scan.scannedAt)}</span>
                            {hasLocation && (
                              <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 7 }}>
                                <button type="button" onClick={() => { setSelectedLocationScanId(scan.id); setActivePage("Location Map"); }}
                                  style={{ display: "inline-block", border: 0, padding: 0, background: "none", color: "#079be8", fontSize: 11, fontWeight: 800, cursor: "pointer" }}>
                                  View shared location on map
                                </button>
                                <a
                                  href={getGoogleMapsDirectionsUrl(scan.location)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  style={{ display: "inline-flex", alignItems: "center", gap: 3, color: "#0e9f6e", fontSize: 11, fontWeight: 800, textDecoration: "none" }}
                                >
                                  Navigate in Google Maps <ArrowUpRight size={12} />
                                </a>
                              </div>
                            )}
                          </div>
                          <span className="activity-status">{hasLocation ? "Location received" : "QR scanned"}</span>
                        </div>
                      );
                    })
                  ) : (
                    <div style={{ textAlign: "center", padding: "42px 18px", color: "#8290a5" }}>
                      <div style={{ width: 54, height: 54, borderRadius: 16, background: "#f0f6fc", display: "grid", placeItems: "center", margin: "0 auto 14px", color: "#4c8fc7" }}>
                        <ScanLine size={25} />
                      </div>
                      <strong style={{ display: "block", color: "#263653", marginBottom: 6 }}>No scans received yet</strong>
                      <p style={{ margin: 0, fontSize: 12, lineHeight: 1.6 }}>When someone scans one of your registered FINDSATU QR codes, the scan event will appear here.</p>
                      <span className={`status-pill ${socketConnected ? "active" : "inactive"}`} style={{ display: "inline-flex", marginTop: 14 }}>
                        {socketConnected ? "Listening for scan events" : "Waiting for connection"}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="modal-note" style={{ marginTop: 18 }}>
                <AlertCircle size={15} />
                Scan history is loaded from your account and updated in real time when a new QR scan is received.
              </div>
            </>
          )}

          {activePage === "Order a Band" && (
            <section className="band-launch-page" style={{ width: "100%", maxWidth: 1180, margin: "0 auto", padding: "clamp(12px, 2vw, 26px) 0 36px" }}>
              <style>{`
                .band-launch-page * { box-sizing: border-box; }
                .band-launch-shell { position:relative; isolation:isolate; overflow:hidden; min-height:570px; display:grid; grid-template-columns:minmax(0,1.15fr) minmax(300px,.85fr); align-items:center; gap:22px; padding:clamp(30px,5vw,66px); border-radius:28px; color:#fff; background:linear-gradient(122deg,#0c1935 0%,#102b55 58%,#075b83 100%); box-shadow:0 24px 65px rgba(13,37,75,.17); }
                .band-launch-shell:before { content:""; position:absolute; z-index:-1; width:540px; height:540px; right:-160px; top:-220px; border:1px solid rgba(255,255,255,.11); border-radius:50%; box-shadow:0 0 0 42px rgba(255,255,255,.025),0 0 0 90px rgba(255,255,255,.02); }
                .band-launch-copy { position:relative; z-index:2; max-width:660px; }
                .band-launch-kicker { display:inline-flex; align-items:center; gap:9px; margin-bottom:25px; color:#a8dfff; font-size:12px; font-weight:800; letter-spacing:2.2px; text-transform:uppercase; }
                .band-launch-kicker:before { content:""; width:26px; height:2px; background:#48c4f2; }
                .band-launch-title { margin:0; color:#fff; font-size:clamp(54px,8.2vw,104px); line-height:.91; font-weight:900; letter-spacing:-.075em; }
                .band-launch-title span { display:block; color:#69d0f5; }
                .band-launch-subtitle { max-width:490px; margin:25px 0 0; color:#d2deef; font-size:clamp(15px,1.5vw,18px); line-height:1.75; }
                .band-launch-divider { width:100%; max-width:430px; height:1px; margin:30px 0 22px; background:linear-gradient(90deg,rgba(255,255,255,.25),transparent); }
                .band-launch-note { display:flex; align-items:flex-start; gap:12px; max-width:470px; color:#dbe9f7; font-size:13px; line-height:1.65; }
                .band-launch-note-icon { flex:none; width:34px; height:34px; display:grid; place-items:center; border:1px solid rgba(125,213,250,.35); border-radius:10px; color:#83d9ff; background:rgba(76,184,230,.1); }
                .band-launch-art { position:relative; min-height:390px; display:grid; place-items:center; }
                .band-launch-halo { position:absolute; width:min(34vw,350px); aspect-ratio:1; border-radius:50%; border:1px solid rgba(147,220,255,.24); box-shadow:0 0 0 24px rgba(147,220,255,.035),0 0 0 58px rgba(147,220,255,.025),inset 0 0 65px rgba(100,197,244,.08); }
                .band-launch-band { position:relative; width:245px; height:300px; transform:rotate(-23deg); filter:drop-shadow(0 28px 24px rgba(0,0,0,.35)); }
                .band-launch-strap { position:absolute; left:73px; top:0; width:100px; height:300px; border-radius:48px; background:linear-gradient(90deg,#d7e2ec,#fff 22%,#b8c8d8 52%,#f8fbff 78%,#a9bdcf); box-shadow:inset 8px 0 13px rgba(26,53,82,.16),inset -7px 0 12px rgba(26,53,82,.18); }
                .band-launch-face { position:absolute; left:30px; top:96px; width:185px; height:112px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:5px; border:5px solid #d6e3ed; border-radius:22px; background:linear-gradient(145deg,#fff,#e8f1f8); color:#102d50; box-shadow:0 8px 18px rgba(7,23,48,.28),inset 0 0 0 1px #fff; }
                .band-launch-face svg { width:53px; height:53px; }
                .band-launch-face small { font-size:9px; font-weight:900; letter-spacing:2px; }
                .band-launch-art-label { position:absolute; right:0; bottom:25px; padding:11px 15px; border:1px solid rgba(255,255,255,.17); border-radius:12px; color:#e5f5ff; background:rgba(255,255,255,.08); backdrop-filter:blur(12px); font-size:10px; font-weight:800; letter-spacing:1.5px; }
                .band-launch-footer { display:flex; justify-content:space-between; align-items:center; gap:15px; margin-top:20px; padding:18px 4px 0; color:#8290a6; font-size:12px; }
                .band-launch-footer strong { color:#2b4163; font-weight:800; }
                .band-launch-footer button { border:0; background:transparent; color:#1768b7; font:inherit; font-weight:700; font-size:13px; cursor:pointer; }
                @media(max-width:820px){ .band-launch-shell { grid-template-columns:1fr; min-height:unset; padding:38px 30px 25px; } .band-launch-copy { max-width:100%; } .band-launch-art { min-height:300px; } .band-launch-halo { width:260px; } .band-launch-band { transform:scale(.83) rotate(-23deg); } .band-launch-art-label { right:5%; bottom:10px; } }
                @media(max-width:480px){ .band-launch-shell { padding:32px 22px 20px; border-radius:20px; } .band-launch-title { font-size:clamp(52px,15vw,72px); } .band-launch-subtitle { margin-top:18px; } .band-launch-art { min-height:255px; } .band-launch-band { transform:scale(.7) rotate(-23deg); } .band-launch-footer { align-items:flex-start; flex-direction:column; } }
                @media(prefers-reduced-motion:no-preference){ .band-launch-band { animation:band-launch-float 5s ease-in-out infinite; } @keyframes band-launch-float { 0%,100%{translate:0 0} 50%{translate:0 -10px} } }
              `}</style>

              <div className="band-launch-shell">
                <div className="band-launch-copy">
                  <div className="band-launch-kicker">FINDSATU WEARABLES</div>
                  <h1 className="band-launch-title">COMING<span>SOON.</span></h1>
                  <p className="band-launch-subtitle">A safer way to stay connected is on its way. Findsatu safety bands are being prepared for our first release.</p>
                  <div className="band-launch-divider" />
                  <div className="band-launch-note">
                    <span className="band-launch-note-icon"><ShieldCheck size={18}/></span>
                    <span>We’re getting the first batch ready. Band ordering will open here as soon as the launch is confirmed.</span>
                  </div>
                </div>
                <div className="band-launch-art" aria-label="Illustration of a Findsatu QR safety wristband">
                  <div className="band-launch-halo" />
                  <div className="band-launch-band"><div className="band-launch-strap"/><div className="band-launch-face"><QrCode/><small>FINDSATU</small></div></div>
                  <div className="band-launch-art-label">YOUR SAFETY. ALWAYS WITH YOU.</div>
                </div>
              </div>
              <div className="band-launch-footer">
                <span><strong>FINDSATU</strong> · Smart identification for safer moments</span>
                <button type="button" onClick={() => setActivePage("My QR Codes")}>Manage your QR codes <ArrowUpRight size={14}/></button>
              </div>
            </section>
          )}

          {activePage === "Settings" && (
            <>
              <section className="welcome-row">
                <div>
                  <h2>Account Settings</h2>
                  <p>Review your profile and manage your safety preferences.</p>
                </div>
              </section>
              <div className="simple-page-panel">
                <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 20 }}>
                  <div className="profile-avatar" style={{ width: 58, height: 58, borderRadius: "50%" }}>
                    {profileImage ? <img src={profileImage} alt={`${displayName} profile`} referrerPolicy="no-referrer" /> : userInitials}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <h3 style={{ marginBottom: 4 }}>{displayName}</h3>
                    <p style={{ margin: 0 }}>{userEmail}</p>
                  </div>
                </div>
                <h3>Personal Information</h3>
                <p>These details are associated with your signed-in account.</p>
                <div className="settings-row">
                  <div style={{ flex: 1 }}>
                    <strong>Account Name</strong>
                    {editingProfile ? (
                      <form onSubmit={saveProfileName} style={{ display: "flex", gap: 8, marginTop: 9, flexWrap: "wrap" }}>
                        <input className="form-control" style={{ maxWidth: 300 }} value={profileNameDraft}
                          onChange={(event) => setProfileNameDraft(event.target.value)} aria-label="Profile name" required />
                        <button className="primary-btn" type="submit">Save</button>
                        <button className="secondary-btn" type="button" onClick={() => { setProfileNameDraft(displayName); setEditingProfile(false); }}>Cancel</button>
                      </form>
                    ) : <span>{displayName}</span>}
                  </div>
                  {!editingProfile && (
                    <button className="secondary-btn" type="button" onClick={() => { setProfileNameDraft(displayName); setEditingProfile(true); }}>
                      <Pencil size={12} /> Edit
                    </button>
                  )}
                </div>
                <div className="settings-row">
                  <div><strong>Email Address</strong><span>{userEmail}</span></div>
                  <CheckCircle2 size={18} color="#159866" />
                </div>
                <div className="settings-row">
                  <div><strong>Profile Photo</strong><span>{profileImage ? "Synced from your sign-in provider." : "No profile photo is available for this account."}</span></div>
                </div>
              </div>
              <div className="simple-page-panel">
                <h3>Privacy & Notifications</h3>
                <p>Preferences apply to this dashboard session. Finder location is only available when the finder grants permission.</p>
                <div className="settings-row">
                  <div><strong>Show finder-shared location</strong><span>Display location coordinates shared during a QR scan.</span></div>
                  <input type="checkbox" checked={shareFinderLocation} onChange={(event) => setShareFinderLocation(event.target.checked)} aria-label="Show finder-shared location" />
                </div>
                <div className="settings-row">
                  <div><strong>Scan notifications</strong><span>Show in-app alerts when a QR scan event is received.</span></div>
                  <input type="checkbox" checked={scanNotificationsEnabled} onChange={(event) => setScanNotificationsEnabled(event.target.checked)} aria-label="Enable scan notifications" />
                </div>
              </div>
              <div className="simple-page-panel">
                <h3>Session</h3>
                <p>Sign out of Findsatu on this device.</p>
                <div className="settings-row">
                  <div><strong>Log out</strong><span>You will be returned to the login page.</span></div>
                  <button className="secondary-btn" type="button" onClick={handleLogout} style={{ color: "#dc4d55" }}>
                    <LogOut size={14} /> Logout
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </main>

      {/* Register an already printed / unregistered QR tag */}
      {showMemberForm && (
        <div className="modal-backdrop" onClick={() => setShowMemberForm(false)}>
          <div className="create-modal" onClick={(event) => event.stopPropagation()}>
            <div className="modal-top">
              <div>
                <div className="modal-icon"><Users size={22}/></div>
                <h2>{editingMember ? "Edit Family Member" : "Add Family Member"}</h2>
                <p>Create a family profile linked to your FINDSATU account.</p>
              </div>
              <button className="close-modal" onClick={() => { setShowMemberForm(false); setEditingMember(null); }}><X size={17}/></button>
            </div>
            <form onSubmit={handleAddFamilyMember}>
              <div className="form-group"><label>Full name</label><input className="form-control" value={memberForm.name} onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })} required /></div>
              <div className="form-group"><label>Relationship</label><select className="form-control" value={memberForm.relationship} onChange={(e) => setMemberForm({ ...memberForm, relationship: e.target.value })}><option value="CHILD">Child</option><option value="SPOUSE">Wife</option><option value="SPOUSE">Husband</option><option value="SIBLING">Brother</option><option value="SIBLING">Sister</option><option value="PARENT">Mom</option><option value="PARENT">Dad</option><option value="OTHER">Other</option></select></div>
              <div className="form-group"><label>Age (optional)</label><input className="form-control" type="number" min="0" value={memberForm.age} onChange={(e) => setMemberForm({ ...memberForm, age: e.target.value })} /></div>
              <div className="form-group">
                <label>Family / Parent Phone Number <span style={{ color: "#e11d48" }}>*</span></label>
                <div style={{ display: "flex", alignItems: "stretch", width: "100%" }}>
                  <span style={{ display: "flex", alignItems: "center", padding: "0 13px", border: "1px solid #dbe3ef", borderRight: 0, borderRadius: "10px 0 0 10px", background: "#f4f8fc", color: "#334155", fontWeight: 800 }}>+91</span>
                  <input
                    className="form-control"
                    style={{ borderTopLeftRadius: 0, borderBottomLeftRadius: 0, flex: 1, minWidth: 0 }}
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    maxLength={10}
                    value={memberForm.phone}
                    onChange={(e) => setMemberForm({ ...memberForm, phone: getIndianMobileDigits(e.target.value) })}
                    placeholder="9876543210"
                    pattern="[6-9][0-9]{9}"
                    title="Enter a valid 10-digit Indian mobile number"
                    required
                  />
                </div>
                <small style={{ display: "block", marginTop: 6, color: "#8290a7", fontSize: 11 }}>
                  This number is sent with the family QR for emergency contact.
                </small>
              </div>
              <div className="form-group">
                <label>Alternative Phone Number (optional)</label>
                <div style={{ display: "flex", alignItems: "stretch", width: "100%" }}>
                  <span style={{ display: "flex", alignItems: "center", padding: "0 13px", border: "1px solid #dbe3ef", borderRight: 0, borderRadius: "10px 0 0 10px", background: "#f4f8fc", color: "#334155", fontWeight: 800 }}>+91</span>
                  <input
                    className="form-control"
                    style={{ borderTopLeftRadius: 0, borderBottomLeftRadius: 0, flex: 1, minWidth: 0 }}
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    maxLength={10}
                    value={memberForm.alternatePhone}
                    onChange={(e) => setMemberForm({ ...memberForm, alternatePhone: getIndianMobileDigits(e.target.value) })}
                    placeholder="9876543210"
                    pattern="[6-9][0-9]{9}"
                    title="Enter a valid 10-digit Indian mobile number"
                  />
                </div>
              </div>
              <div className="modal-actions"><button type="button" className="secondary-btn" onClick={() => { setShowMemberForm(false); setEditingMember(null); }}>Cancel</button><button type="submit" className="primary-btn" disabled={apiBusy}>{apiBusy ? "Saving..." : editingMember ? "Save Changes" : "Add Member"}</button></div>
            </form>
          </div>
        </div>
      )}

      {showRegisterExisting && (
        <div className="modal-backdrop" onClick={() => { stopQrCamera(); setShowRegisterExisting(false); }}>
          <div className="create-modal" onClick={(event) => event.stopPropagation()}>
            <div className="modal-top">
              <div>
                <div className="modal-icon"><ScanLine size={22}/></div>
                <h2>Register an Existing QR</h2>
                <p>Already have a FINDSATU band? Scan its printed QR and link it to your account.</p>
              </div>
              <button className="close-modal" onClick={() => { stopQrCamera(); setShowRegisterExisting(false); }}><X size={17}/></button>
            </div>
            <div style={{ padding: 12, border: "1px solid #dceafa", background: "#f5faff", borderRadius: 12, marginBottom: 16 }}>
              <strong style={{ display: "block", fontSize: 11, marginBottom: 5, color: "#263653" }}>Scan the QR printed on your band</strong>
              <p style={{ margin: "0 0 10px", color: "#7b8ba8", fontSize: 10, lineHeight: 1.5 }}>Allow camera access and hold the QR code inside the camera frame. You can also type or paste its QR ID / URL below.</p>
              <button type="button" className="secondary-btn" onClick={cameraActive ? stopQrCamera : startQrCamera}><ScanLine size={15}/> {cameraActive ? "Stop camera" : "Open camera scanner"}</button>
              <video ref={scannerVideoRef} muted playsInline style={{ display: cameraActive ? "block" : "none", width: "100%", maxHeight: 190, objectFit: "cover", marginTop: 12, borderRadius: 10, background: "#101a39" }} />
            </div>
            <form onSubmit={handleRegisterExistingQr}>
              <div className="form-group"><label>Scanned QR ID or URL</label><input className="form-control" value={existingQrForm.code} onChange={(e) => setExistingQrForm({ ...existingQrForm, code: e.target.value })} placeholder="e.g. QRS-2026-025 or https://.../scan/ID" required /></div>
              <div className="form-group"><label>Person or item name</label><input className="form-control" value={existingQrForm.name} onChange={(e) => setExistingQrForm({ ...existingQrForm, name: e.target.value })} placeholder="e.g. Aarav's Safety Band" required /></div>
              <div className="form-group"><label>Category</label><select className="form-control" value={existingQrForm.category} onChange={(e) => setExistingQrForm({ ...existingQrForm, category: e.target.value })}><option>Family Safety</option><option>Child Safety</option><option>Animal Safety</option><option>Luggage &amp; Bags</option><option>Personal Belongings</option><option>Electronics</option><option>Travel &amp; Luggage</option><option>Vehicle Safety</option><option>Other</option></select></div>
              <div className="form-group"><label>Item type</label><select className="form-control" value={existingQrForm.type} onChange={(e) => setExistingQrForm({ ...existingQrForm, type: e.target.value })}><option>Wristband</option><option>Bag</option><option>Keys</option><option>Electronics</option><option>Other</option></select></div>
              <div className="form-group"><label>Owner / Parent Phone Number <span style={{ color: "#e11d48" }}>*</span></label><div style={{ display: "flex", alignItems: "stretch", width: "100%" }}><span style={{ display: "flex", alignItems: "center", padding: "0 13px", border: "1px solid #dbe3ef", borderRight: 0, borderRadius: "10px 0 0 10px", background: "#f4f8fc", color: "#334155", fontWeight: 800 }}>+91</span><input className="form-control" style={{ borderTopLeftRadius: 0, borderBottomLeftRadius: 0, flex: 1, minWidth: 0 }} type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={10} value={existingQrForm.ownerPhone} onChange={(e) => setExistingQrForm({ ...existingQrForm, ownerPhone: getIndianMobileDigits(e.target.value) })} placeholder="9876543210" pattern="[6-9][0-9]{9}" title="Enter a valid 10-digit Indian mobile number" required /></div><small style={{ display: "block", marginTop: 6, color: "#8290a7", fontSize: 11 }}>Required for emergency contact. It will not be exposed on the public scan page.</small></div>
              <div className="form-group"><label>Alternative Phone Number (optional)</label><div style={{ display: "flex", alignItems: "stretch", width: "100%" }}><span style={{ display: "flex", alignItems: "center", padding: "0 13px", border: "1px solid #dbe3ef", borderRight: 0, borderRadius: "10px 0 0 10px", background: "#f4f8fc", color: "#334155", fontWeight: 800 }}>+91</span><input className="form-control" style={{ borderTopLeftRadius: 0, borderBottomLeftRadius: 0, flex: 1, minWidth: 0 }} type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={10} value={existingQrForm.alternatePhone} onChange={(e) => setExistingQrForm({ ...existingQrForm, alternatePhone: getIndianMobileDigits(e.target.value) })} placeholder="9876543210" pattern="[6-9][0-9]{9}" title="Enter a valid 10-digit Indian mobile number" /></div></div>
              <div className="form-group"><label>Emergency contact number (optional)</label><input className="form-control" type="tel" value={existingQrForm.contactNumber} onChange={(e) => setExistingQrForm({ ...existingQrForm, contactNumber: e.target.value })} placeholder="Enter a reachable phone number" /></div>
              <div className="modal-note"><ShieldCheck size={15}/> Register only a QR tag that you own or are authorised to manage. In production, the server must verify that this QR ID is unclaimed before linking it.</div>
              <div className="modal-actions"><button type="button" className="secondary-btn" onClick={() => { stopQrCamera(); setShowRegisterExisting(false); }}>Cancel</button><button type="submit" className="primary-btn"><CheckCircle2 size={15}/> {apiBusy ? "Registering..." : "Register QR code"}</button></div>
            </form>
          </div>
        </div>
      )}

      {/* Create QR Modal */}
      {showCreate && (
        <div
          className="modal-backdrop"
          onClick={() => setShowCreate(false)}
        >
          <div
            className="create-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-top">
              <div>
                <div className="modal-icon">
                  <QrCode size={22} />
                </div>
                <h2>Create New QR Code</h2>
                <p>Add your details, complete secure payment, and your QR tag will be generated.</p>
              </div>

              <button
                className="close-modal"
                onClick={() => setShowCreate(false)}
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label>Item or profile name</label>
                <input
                  className="form-control"
                  placeholder="e.g. School Backpack"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Owner / Parent Phone Number <span style={{ color: "#e11d48" }}>*</span></label>
                <div style={{ display: "flex", alignItems: "stretch", width: "100%" }}>
                  <span style={{ display: "flex", alignItems: "center", padding: "0 13px", border: "1px solid #dbe3ef", borderRight: 0, borderRadius: "10px 0 0 10px", background: "#f4f8fc", color: "#334155", fontWeight: 800 }}>+91</span>
                  <input
                    className="form-control"
                    style={{ borderTopLeftRadius: 0, borderBottomLeftRadius: 0, flex: 1, minWidth: 0 }}
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    maxLength={10}
                    placeholder="9876543210"
                    value={form.ownerPhone}
                    onChange={(e) => setForm({ ...form, ownerPhone: getIndianMobileDigits(e.target.value) })}
                    pattern="[6-9][0-9]{9}"
                    title="Enter a valid 10-digit Indian mobile number"
                    required
                  />
                </div>
                <small style={{ display: "block", marginTop: 6, color: "#8290a7", fontSize: 11 }}>
                  This number is required for emergency contact and will not be shown publicly on the QR scan page.
                </small>
              </div>

              <div className="form-group">
                <label>Alternative Phone Number (optional)</label>
                <div style={{ display: "flex", alignItems: "stretch", width: "100%" }}>
                  <span style={{ display: "flex", alignItems: "center", padding: "0 13px", border: "1px solid #dbe3ef", borderRight: 0, borderRadius: "10px 0 0 10px", background: "#f4f8fc", color: "#334155", fontWeight: 800 }}>+91</span>
                  <input
                    className="form-control"
                    style={{ borderTopLeftRadius: 0, borderBottomLeftRadius: 0, flex: 1, minWidth: 0 }}
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    maxLength={10}
                    placeholder="9876543210"
                    value={form.alternatePhone}
                    onChange={(e) => setForm({ ...form, alternatePhone: getIndianMobileDigits(e.target.value) })}
                    pattern="[6-9][0-9]{9}"
                    title="Enter a valid 10-digit Indian mobile number"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Safety category</label>
                <select className="form-control" value={form.safetyGroup}
                  onChange={(e) => {
                    const safetyGroup = e.target.value;
                    setForm((prev) => ({
                      ...prev, safetyGroup,
                      itemType: safetyGroup === "Family" ? "CHILD"
                        : safetyGroup === "Animal" ? "ANIMAL"
                        : safetyGroup === "Luggage" ? "BAG"
                        : safetyGroup === "Vehicle" ? "OTHER" : "OTHER",
                    }));
                  }} required>
                  <option value="Family">Family Safety</option>
                  <option value="Animal">Animal Safety</option>
                  <option value="Luggage">Luggage &amp; Bags</option>
                  <option value="Vehicle">Vehicle Safety</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {form.safetyGroup === "Vehicle" && (
                <div className="form-group">
                  <label>Vehicle type</label>
                  <select className="form-control" value={form.vehicleType}
                    onChange={(e) => setForm((prev) => ({ ...prev, vehicleType: e.target.value }))}>
                    <option value="Car">Car</option>
                    <option value="Bike">Bike / Motorcycle</option>
                    <option value="Scooter">Scooter</option>
                    <option value="Commercial Vehicle">Commercial Vehicle</option>
                    <option value="Other Vehicle">Other Vehicle</option>
                  </select>
                </div>
              )}

              <div className="form-group">
                <label>Item type</label>
                <select
                  className="form-control"
                  value={form.itemType}
                  onChange={(e) => setForm({ ...form, itemType: e.target.value })}
                  required
                >
                  {form.safetyGroup === "Vehicle" ? (
                    <>
                      <option value="OTHER">Vehicle / Documents / Accessories</option>
                      <option value="KEYS">Vehicle Keys</option>
                      <option value="ELECTRONICS">Vehicle Electronics</option>
                    </>
                  ) : (
                    <>
                      <option value="CHILD">Child / Family</option>
                      <option value="BAG">Bag / Luggage</option>
                      <option value="ELECTRONICS">Electronics</option>
                      <option value="KEYS">Keys</option>
                      <option value="ANIMAL">Animal</option>
                      <option value="OTHER">Other</option>
                    </>
                  )}
                </select>
              </div>

              <div className="modal-note">
                <ShieldCheck size={15} />
                Your QR identity is generated only after your payment is successfully verified.
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => setShowCreate(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="primary-btn">
                  <Plus size={15} /> {apiBusy ? "Preparing payment..." : "Continue to Payment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Item action modal */}
      {selectedItem && (
        <div
          className="modal-backdrop"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="create-modal item-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-top">
              <div>
                <h2>{selectedItem.name}</h2>
                <p>Manage your registered item.</p>
              </div>
              <button
                className="close-modal"
                onClick={() => setSelectedItem(null)}
              >
                <X size={17} />
              </button>
            </div>

            <div className="item-modal-code">
              <QrCode size={25} />
              <div>
                <strong title={selectedItem.tagId || "Offline Tag ID not assigned"}>
                  {selectedItem.tagId || "Offline Tag ID pending"}
                </strong>
                <span>Offline emergency ID · {selectedItem.category}</span>
              </div>
            </div>

            <div style={{ padding: "10px 12px", borderRadius: 11, background: "#f7faff", border: "1px solid #e2ecf8", marginBottom: 12 }}>
              <div style={{ fontSize: 12, color: "#475569", marginBottom: 6 }}>
                <strong>Primary:</strong> {selectedItem.ownerPhone || "—"}
                {selectedItem.alternatePhone ? <> &nbsp;·&nbsp; <strong>Alternative:</strong> {selectedItem.alternatePhone}</> : null}
              </div>
              <form
                onSubmit={async (event) => {
                  event.preventDefault();
                  const raw = alternatePhoneDraft.trim();
                  let nextAlt = "";
                  if (raw) {
                    const digits = getIndianMobileDigits(raw);
                    if (!/^[6-9][0-9]{9}$/.test(digits)) {
                      notify("Enter a valid 10-digit Indian alternative mobile number.");
                      return;
                    }
                    nextAlt = `+91${digits}`;
                  }
                  setApiBusy(true);
                  try {
                    const response = await axiosInstance.put(`/tags/${selectedItem.id}`, { alternatePhone: nextAlt });
                    const data = getResponseData(response);
                    const updatedTag = data.tag || data;
                    if (updatedTag?._id) {
                      dispatch({ type: "tags/updateTag", payload: updatedTag });
                      setSelectedItem((prev) => (prev ? { ...prev, alternatePhone: updatedTag.alternatePhone || "" } : prev));
                    }
                    setAlternatePhoneDraft("");
                    notify("Alternative number updated.");
                  } catch (error) {
                    notify(getErrorMessage(error));
                  } finally {
                    setApiBusy(false);
                  }
                }}
                style={{ display: "flex", gap: 8, alignItems: "center" }}
              >
                <input
                  className="form-control"
                  style={{ flex: 1, minWidth: 0, minHeight: 36, fontSize: 12.5 }}
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder={selectedItem.alternatePhone ? `Update (${selectedItem.alternatePhone})` : "Add alternative 10-digit number"}
                  value={alternatePhoneDraft}
                  onChange={(e) => setAlternatePhoneDraft(getIndianMobileDigits(e.target.value))}
                />
                <button type="submit" className="primary-btn" style={{ minHeight: 36, padding: "0 14px", fontSize: 12 }} disabled={apiBusy}>
                  Save
                </button>
              </form>
            </div>

            <button
              className="modal-option"
              onClick={() => {
                toggleStatus(selectedItem.id);
                setSelectedItem(null);
              }}
            >
              <Shield size={16} />
              {selectedItem.status === "Active"
                ? "Deactivate QR code"
                : "Activate QR code"}
            </button>

            <button
              className="modal-option"
              onClick={() => {
                loadQrPdf(selectedItem.id, selectedItem);
                setSelectedItem(null);
              }}
            >
              <Eye size={16} /> View QR code
            </button>

            <button
              className="modal-option"
              onClick={() => {
                loadQrPdf(selectedItem.id, selectedItem);
                setSelectedItem(null);
              }}
            >
              <Download size={16} /> View & download QR code
            </button>

            <button
              className="modal-option danger"
              onClick={() => deleteItem(selectedItem.id)}
            >
              <Trash2 size={16} /> Remove item
            </button>
          </div>
        </div>
      )}

      {showBandOrder && (
        <div className="modal-backdrop" onClick={() => setShowBandOrder(false)}>
          <div className="create-modal band-order-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-top"><div><div className="modal-icon"><ShoppingBag size={21}/></div><h2>Complete your band order</h2><p>Review your selection and share delivery details.</p></div><button className="close-modal" onClick={() => setShowBandOrder(false)}><X size={17}/></button></div>
            {bandCart.length === 0 ? <div className="empty-cart"><ShoppingBag size={30}/><strong>Your cart is empty</strong><p>Add a safety band to get started.</p></div> : <>
              <div className="order-lines">{bandCart.map((item) => <div className="order-line" key={item.id}><span>{item.name} <small>× {item.qty}</small></span><strong>₹{item.price * item.qty}</strong><button onClick={() => setBandCart((prev) => prev.filter((x) => x.id !== item.id))} aria-label={`Remove ${item.name}`}><Trash2 size={14}/></button></div>)}<div className="order-total"><span>Estimated total</span><strong>₹{bandCart.reduce((n, x) => n + x.price * x.qty, 0)}</strong></div></div>
              <form onSubmit={(e) => { e.preventDefault(); notify("Order request submitted in demo mode. Connect your payment and order API to accept live orders."); setBandCart([]); setShowBandOrder(false); setBandOrderForm({ name: "", phone: "", address: "" }); }}>
                <div className="form-group"><label>Full name</label><input className="form-control" required placeholder="Name for delivery" value={bandOrderForm.name} onChange={(e) => setBandOrderForm({ ...bandOrderForm, name: e.target.value })}/></div>
                <div className="form-group"><label>Mobile number</label><input className="form-control" required type="tel" pattern="[0-9+() -]{8,}" placeholder="Your contact number" value={bandOrderForm.phone} onChange={(e) => setBandOrderForm({ ...bandOrderForm, phone: e.target.value })}/></div>
                <div className="form-group"><label>Delivery address</label><textarea className="form-control" required rows="3" placeholder="House, street, city, PIN code" value={bandOrderForm.address} onChange={(e) => setBandOrderForm({ ...bandOrderForm, address: e.target.value })}/></div>
                <div className="modal-note"><ShieldCheck size={15}/> Demo checkout only — connect inventory, shipping and payment APIs before accepting real orders.</div>
                <div className="modal-actions"><button type="button" className="secondary-btn" onClick={() => setShowBandOrder(false)}>Keep shopping</button><button type="submit" className="primary-btn">Place order request <ArrowUpRight size={15}/></button></div>
              </form>
            </>}
          </div>
        </div>
      )}

      {/* QR code preview modal */}
      {qrPreviewItem && (
        <div
          className="modal-backdrop qr-preview-backdrop"
          onClick={() => setQrPreviewItem(null)}
        >
          <div
            className="create-modal qr-preview-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-top">
              <div style={{ textAlign: "left" }}>
                <div className="modal-icon">
                  <QrCode size={22} />
                </div>
                <h2>Your QR Code</h2>
                <p>Scan this code to identify the registered item.</p>
              </div>
              <button
                className="close-modal"
                onClick={() => setQrPreviewItem(null)}
                aria-label="Close QR preview"
              >
                <X size={17} />
              </button>
            </div>

            <div className="qr-preview-card">
              {qrPdfLoading && !qrPreviewItem.pdfUrl ? (
                <div className="qr-pdf-loading">Generating your QR code…</div>
              ) : qrPreviewItem.pdfUrl ? (
                <iframe
                  className="qr-preview-pdf"
                  src={qrPreviewItem.pdfUrl}
                  title={`Generated QR PDF for ${qrPreviewItem.name}`}
                />
              ) : (
                <div className="qr-pdf-loading">QR PDF is not available.</div>
              )}
              <strong>{qrPreviewItem.name}</strong>
              <span className="offline-tag-id">
                OFFLINE EMERGENCY ID: {qrPreviewItem.tagId || "PENDING — update tag to receive ID"}
              </span>
              <small>Keep this ID visible so someone can call your emergency helpline without internet.</small>
            </div>

            <div className="qr-preview-actions">
              {qrPreviewItem.pdfUrl && (
                <a
                  className="secondary-btn qr-open-btn"
                  href={qrPreviewItem.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open QR code PDF in a new tab"
                >
                  <Eye size={16} strokeWidth={2.2} />
                  <span>Open PDF</span>
                </a>
              )}
              {qrPreviewItem.pdfUrl && (
                <a
                  className="secondary-btn qr-download-btn"
                  href={qrPreviewItem.pdfUrl}
                  download={`${qrPreviewItem.code || qrPreviewItem.id || "findsatu-qr"}.pdf`}
                  aria-label="Download QR code PDF"
                >
                  <Download size={16} strokeWidth={2.2} />
                  <span>Download PDF</span>
                </a>
              )}
              <button
                className="secondary-btn"
                onClick={() => setQrPreviewItem(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {showMobileMore && (
        <div className="mobile-more-menu" role="menu" aria-label="More dashboard sections">
          <button type="button" role="menuitem" onClick={() => { setCategoryFilter("Vehicle"); setActivePage("Vehicle Safety"); setShowMobileMore(false); }}>
            <Car size={17} /> Vehicle Safety
          </button>
          <button type="button" role="menuitem" onClick={() => { setCategoryFilter("Animal"); setActivePage("Animal Safety"); setShowMobileMore(false); }}>
            <PawPrint size={17} /> Animal Safety
          </button>
          <button type="button" role="menuitem" onClick={() => { setCategoryFilter("Luggage"); setActivePage("Luggage Safety"); setShowMobileMore(false); }}>
            <Luggage size={17} /> Luggage Safety
          </button>
          <button type="button" role="menuitem" onClick={() => { setActivePage("Order a Band"); setShowMobileMore(false); }}>
            <ShoppingBag size={17} /> Order a Band
          </button>
          <button type="button" role="menuitem" onClick={() => { setActivePage("Settings"); setShowMobileMore(false); }}>
            <Settings size={17} /> Settings
          </button>
        </div>
      )}

      <nav className="mobile-bottom-nav" aria-label="Mobile dashboard navigation">
        {[
          { label: "Overview", icon: LayoutDashboard },
          { label: "My QR Codes", icon: QrCode },
          { label: "Family Safety", icon: Users },
          { label: "Scan Activity", icon: Activity },
          { label: "Location Map", icon: MapPin },
        ].map((nav) => {
          const Icon = nav.icon;
          return (
            <button
              key={nav.label}
              className={activePage === nav.label ? "active" : ""}
              onClick={() => { setActivePage(nav.label); setShowMobileMore(false); }}
              aria-current={activePage === nav.label ? "page" : undefined}
            >
              <Icon />
              <span>{nav.label === "My QR Codes" ? "QR Codes" : nav.label === "Family Safety" ? "Family" : nav.label === "Scan Activity" ? "Activity" : nav.label === "Location Map" ? "Location" : "Home"}</span>
            </button>
          );
        })}
        <button
          className={showMobileMore || activePage === "Order a Band" || activePage === "Settings" ? "active" : ""}
          onClick={() => setShowMobileMore((value) => !value)}
          aria-expanded={showMobileMore}
        >
          <MoreHorizontal />
          <span>More</span>
        </button>
      </nav>

      {apiBusy && (
        <div
          role="status"
          aria-live="polite"
          aria-label="Loading dashboard data"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1100,
            display: "grid",
            placeItems: "center",
            padding: 20,
            background: "rgba(12, 25, 48, 0.28)",
            backdropFilter: "blur(3px)",
          }}
        >
          <style>{`
            @keyframes findsatu-dashboard-spin {
              to { transform: rotate(360deg); }
            }
            @keyframes findsatu-dashboard-pulse {
              0%, 100% { opacity: .55; }
              50% { opacity: 1; }
            }
            .sidebar-profile { cursor:pointer;transition:background .15s; }
       .sidebar-profile:hover { background:#f3f8ff; }
       .user-menu-wrap { position:relative; }
       button.top-user { border:1px solid transparent;background:#fff;cursor:pointer;text-align:left;font-family:'Manrope',sans-serif;border-radius:12px;padding:4px 8px 4px 4px;transition:background .15s,border-color .15s; }
       button.top-user:hover { background:#f5f9ff;border-color:#dce7f5; }
       .user-menu-popover { position:absolute;right:0;top:calc(100% + 10px);width:230px;background:#fff;border:1px solid #dce7f5;border-radius:15px;box-shadow:0 16px 38px rgba(15,35,70,.14);padding:8px;z-index:80; }
       .user-menu-head { padding:8px 10px 10px;border-bottom:1px solid #edf2f8;margin-bottom:6px; }
       .user-menu-head strong { display:block;color:#162d52;font-size:13px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis; }
       .user-menu-head span { display:block;color:#7587a2;font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px; }
       .user-menu-item { width:100%;display:flex;align-items:center;gap:9px;padding:9px 10px;border:0;border-radius:10px;background:transparent;color:#263653;font:700 12.5px 'Manrope',sans-serif;cursor:pointer;text-align:left;transition:background .15s; }
       .user-menu-item:hover { background:#f1f6ff; }
       .user-menu-item.danger { color:#dc4d55; }
       .user-menu-item.danger:hover { background:#fff2f3; }

       /* Handwritten-style callout notes */
       .dash-callout-note { display:flex;flex-direction:column;align-items:center;text-align:center;font:600 italic 14px/1.35 'Manrope',sans-serif;color:#152544;pointer-events:none; }
       .dash-callout-note svg { width:120px;height:11px;margin-top:3px;color:#2e7d32; }
       .sidebar-callout-note { margin:8px 8px 14px;padding:2px 4px;font-size:13px; }
       .topbar-callout-note { margin:0 16px;max-width:265px;font-size:14px; }
       .activity-callout-note { max-width:260px;margin-left:auto;margin-right:10px;font-size:13px; }
       @media(max-width:1180px) { .topbar-callout-note,.activity-callout-note { display:none; } }

     `}</style>
          <div
            style={{
              width: "min(270px, 100%)",
              padding: "27px 24px",
              borderRadius: 20,
              background: "#fff",
              boxShadow: "0 20px 60px rgba(10, 25, 55, .2)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 13,
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: "50%",
                border: "4px solid #e7efff",
                borderTopColor: "#2864e8",
                animation: "findsatu-dashboard-spin .8s linear infinite",
              }}
            />
            <strong style={{ color: "#172746", fontSize: 14 }}>
              Loading your dashboard
            </strong>
            <span
              style={{
                color: "#8290a5",
                fontSize: 11,
                textAlign: "center",
                animation: "findsatu-dashboard-pulse 1.4s ease-in-out infinite",
              }}
            >
              Fetching your latest safety information…
            </span>
          </div>
        </div>
      )}

      {activeScanAlert && (
        <div role="alertdialog" aria-modal="true" aria-labelledby="scan-alert-title"
          style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(12,25,48,.48)", display: "grid", placeItems: "center", padding: 18, backdropFilter: "blur(3px)" }}>
          <div style={{ width: "min(440px,100%)", background: "#fff", borderRadius: 20, padding: 25, boxShadow: "0 24px 70px rgba(10,25,55,.25)", border: "1px solid #ffe0dc" }}>
            <div style={{ width: 48, height: 48, borderRadius: 15, display: "grid", placeItems: "center", color: "#d93636", background: "#fff0ee", marginBottom: 15 }}>
              <AlertCircle size={25} />
            </div>
            <span style={{ display: "inline-block", color: "#c92f2f", background: "#fff0ee", borderRadius: 20, padding: "5px 10px", fontSize: 10, fontWeight: 800, letterSpacing: ".5px" }}>FINDSATU SAFETY ALERT</span>
            <h2 id="scan-alert-title" style={{ color: "#142142", fontSize: 21, margin: "13px 0 7px" }}>Your QR code was scanned</h2>
            <p style={{ color: "#53627b", fontSize: 13, lineHeight: 1.6, margin: 0 }}>
              <strong>{activeScanAlert.itemName}</strong> has just been scanned.
              {getScanMapUrl(activeScanAlert.location) ? " The scanner shared a location. Resolve this alert to view it on the map." : " The scanner has not shared a location, so a map point is not available."}
            </p>
            <p style={{ color: "#96a1b2", fontSize: 11, margin: "12px 0 20px" }}>{formatScanTime(activeScanAlert.scannedAt)}</p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              {getScanMapUrl(activeScanAlert.location) && (
                <button type="button" className="primary-btn" style={{ flex: 1 }}
                  disabled={Boolean(resolvingScanIds[activeScanAlert._id || activeScanAlert.id])}
                  onClick={async () => {
                    const id = activeScanAlert._id || activeScanAlert.id;
                    setSelectedLocationScanId(activeScanAlert.id || activeScanAlert._id);
                    setLocationSearch("");
                    setActivePage("Location Map");
                    setShowNotifications(false);
                    await handleResolveScan(id);
                  }}>
                  <MapPin size={16} /> Resolve · View live location
                </button>
              )}
              {!getScanMapUrl(activeScanAlert.location) && (
                <button type="button" className="primary-btn" style={{ flex: 1, background: "#dc2626", borderColor: "#dc2626" }}
                  disabled={Boolean(resolvingScanIds[activeScanAlert._id || activeScanAlert.id])}
                  onClick={() => handleResolveScan(activeScanAlert._id || activeScanAlert.id)}>
                  {resolvingScanIds[activeScanAlert._id || activeScanAlert.id] ? "Resolving..." : "Resolve Alert"}
                </button>
              )}
              <button type="button" className="secondary-btn" style={{ flex: 0 }}
                onClick={() => setActiveScanAlert(null)}>Dismiss</button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        /* Persistent top red QR scan alert banner */
        .scan-alert-banner {
          position: sticky;
          top: 0;
          z-index: 45;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
          padding: 12px 22px;
          background: linear-gradient(90deg, #dc2626 0%, #b91c1c 100%);
          color: #fff;
          box-shadow: 0 6px 20px rgba(185, 28, 28, 0.28);
          border-bottom: 1px solid rgba(255, 255, 255, 0.18);
          flex-wrap: wrap;
        }
        .scan-alert-banner-left {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
          flex: 1 1 240px;
        }
        .scan-alert-banner-icon {
          width: 34px;
          height: 34px;
          border-radius: 10px;
          background: rgba(255, 255, 255, 0.18);
          display: grid;
          place-items: center;
          flex-shrink: 0;
          animation: scan-alert-pulse 1.8s ease-in-out infinite;
        }
        .scan-alert-banner-copy {
          display: flex;
          flex-direction: column;
          gap: 2px;
          min-width: 0;
        }
        .scan-alert-banner-copy strong {
          font-size: 13.5px;
          font-weight: 800;
          letter-spacing: 0.1px;
        }
        .scan-alert-banner-copy span {
          font-size: 12px;
          color: rgba(255, 255, 255, 0.92);
          overflow-wrap: anywhere;
        }
        .scan-alert-banner-actions {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        .scan-alert-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          border-radius: 10px;
          padding: 8px 14px;
          font-size: 12px;
          font-weight: 800;
          cursor: pointer;
          border: 1px solid transparent;
          transition: transform .12s ease, opacity .12s ease, background .15s ease;
          white-space: nowrap;
        }
        .scan-alert-btn:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }
        .scan-alert-btn.ghost {
          background: rgba(255, 255, 255, 0.16);
          border-color: rgba(255, 255, 255, 0.35);
          color: #fff;
        }
        .scan-alert-btn.ghost:hover:not(:disabled) {
          background: rgba(255, 255, 255, 0.25);
        }
        .scan-alert-btn.resolve {
          background: #fff;
          color: #b91c1c;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
        }
        .scan-alert-btn.resolve:hover:not(:disabled) {
          background: #fef2f2;
        }
        @keyframes scan-alert-pulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(255, 255, 255, 0.35); }
          50% { box-shadow: 0 0 0 6px rgba(255, 255, 255, 0); }
        }
        @media (max-width: 700px) {
          .scan-alert-banner { padding: 11px 14px; gap: 10px; }
          .scan-alert-banner-actions { width: 100%; }
          .scan-alert-btn { flex: 1; justify-content: center; }
        }
        @media (prefers-reduced-motion: reduce) {
          .scan-alert-banner-icon { animation: none; }
        }

        /* Responsive page layout: keep every dashboard section readable on phones */
        .dash-content, .dash-main, .qr-dashboard { min-width: 0; }
        .dash-content { box-sizing: border-box; }
        .dash-content *, .dash-content *::before, .dash-content *::after { box-sizing: border-box; }
        .dash-panel, .premium-panel, .simple-page-panel, .band-launch-page,
        .location-map-layout, .location-map-panel, .location-summary-panel,
        .location-history-panel, .activity-full { min-width: 0; max-width: 100%; }
        .table-scroll { width: 100%; max-width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch; }
        .qr-table { min-width: 620px; }
        .table-toolbar { min-width: 0; flex-wrap: wrap; }
        .table-search { min-width: 0; max-width: 100%; }
        .table-search input { min-width: 0; width: 100%; }
        img, video, iframe, canvas { max-width: 100%; }
        @media (max-width: 700px) {
          .dash-content { padding: 16px 12px calc(96px + env(safe-area-inset-bottom)) !important; overflow-x: clip; }
          .dash-content > * { max-width: 100%; }
          .premium-stat-grid, .premium-overview-grid, .overview-main-grid,
          .overview-grid, .location-map-layout, .location-map-grid,
          .family-grid, .band-product-grid { grid-template-columns: minmax(0, 1fr) !important; }
          .overview-category-strip { display: grid !important; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; }
          .overview-cat-card { min-width: 0; padding: 12px 10px !important; gap: 8px; }
          .overview-cat-card > div { min-width: 0; }
          .overview-cat-card strong, .overview-cat-card span { overflow-wrap: anywhere; }
          .premium-stat-card, .dash-panel, .premium-insights-panel,
          .simple-page-panel, .location-map-panel, .location-summary-panel,
          .location-history-panel, .activity-full { width: 100%; min-width: 0; }
          .panel-heading { gap: 10px; flex-wrap: wrap; align-items: flex-start; }
          .panel-heading > div { min-width: 0; max-width: 100%; }
          .panel-heading h3, .panel-heading p { overflow-wrap: anywhere; }
          .table-toolbar { display: flex; align-items: stretch; gap: 9px; }
          .table-search { flex: 1 1 100%; width: 100% !important; }
          .filter-select { flex: 1 1 100%; width: 100%; min-width: 0; }
          .tag-filter-tabs { display: flex; max-width: 100%; overflow-x: auto; padding-bottom: 5px; -webkit-overflow-scrolling: touch; }
          .tag-filter-tab { flex: 0 0 auto; }
          .location-map-layout { display: flex; flex-direction: column; }
          .location-map-panel, .location-summary-panel, .location-history-panel { overflow: hidden; }
          .map-container, .map-wrapper, .location-map, .leaflet-container { max-width: 100%; }
          .dash-content button, .dash-content a { max-width: 100%; }
          .create-modal, .item-modal, .qr-preview-modal { width: calc(100vw - 24px) !important; max-width: 480px !important; max-height: calc(100dvh - 24px) !important; overflow-y: auto; }
          .form-group, .form-control { min-width: 0; max-width: 100%; }
          .form-control { width: 100%; }
          .modal-backdrop { align-items: flex-start !important; overflow-y: auto; }
          /* Keep the compact mobile QR dialog vertically and horizontally centered. */
          .modal-backdrop:has(.qr-preview-modal) {
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            min-height: 100dvh;
            padding: 16px 12px calc(16px + env(safe-area-inset-bottom)) !important;
            box-sizing: border-box;
          }
          .modal-backdrop:has(.qr-preview-modal) .qr-preview-modal {
            margin: auto !important;
            flex: 0 0 auto;
            max-height: calc(100dvh - 32px - env(safe-area-inset-top) - env(safe-area-inset-bottom)) !important;
          }
          .mobile-bottom-nav { grid-template-columns: repeat(6, minmax(0, 1fr)); }
          .mobile-bottom-nav button { min-width: 0; }
        }
        @media (max-width: 420px) {
          .dash-content { padding-left: 10px !important; padding-right: 10px !important; }
          .overview-category-strip { gap: 7px; }
          .overview-cat-card { padding: 10px 8px !important; }
          .overview-cat-icon { flex: 0 0 30px; width: 30px; height: 30px; }
          .overview-cat-card strong { font-size: 10px !important; line-height: 1.35; }
          .overview-cat-card div > span { font-size: 9px !important; line-height: 1.35; }
          .panel-heading { padding-left: 13px; padding-right: 13px; }
          .mobile-bottom-nav { padding-left: 3px; padding-right: 3px; }
          .mobile-bottom-nav button { font-size: 7px; }
        }
        /* QR preview: center independently of generic modal alignment rules. */
        @media (max-width: 700px) {
          .qr-preview-backdrop {
            position: fixed !important;
            inset: 0 !important;
            width: 100% !important;
            height: 100vh !important;
            height: 100dvh !important;
            min-height: 100dvh !important;
            display: grid !important;
            grid-template-columns: minmax(0, 1fr) !important;
            grid-template-rows: minmax(0, 1fr) !important;
            place-items: center !important;
            align-items: center !important;
            justify-items: center !important;
            padding: max(16px, env(safe-area-inset-top)) 12px max(16px, env(safe-area-inset-bottom)) !important;
            box-sizing: border-box !important;
            overflow-y: auto !important;
          }
          .qr-preview-backdrop > .qr-preview-modal {
            position: relative !important;
            inset: auto !important;
            align-self: center !important;
            justify-self: center !important;
            margin: 0 !important;
            flex: none !important;
            transform: none !important;
            width: min(480px, calc(100vw - 24px)) !important;
            max-height: calc(100dvh - 32px - env(safe-area-inset-top) - env(safe-area-inset-bottom)) !important;
          }
        }
      `}</style>

      {toast && (
        <div className="dash-toast">
          <CheckCircle2 size={16} color="#75dfaa" />
          {toast}
        </div>
      )}
    </div>
  );
}
