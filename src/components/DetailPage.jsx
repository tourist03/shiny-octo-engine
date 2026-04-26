import { useEffect, useRef, useState, useCallback } from "react";
import { forYouPromos, appsPromos } from "../data/promoContent";

const PLATFORM_APP_IDS = {
    "Netflix": "org.tizen.netflix-app",
    "Prime Video": "org.tizen.primevideo",
    "JioHotstar": "fiZNCxMH9Y.Hotstar",
    "YouTube": "9Ur5IzDKqV.TizenYouTube",
    "Spotify": "rJeHak5zRg.Spotify",
    "Apple TV": "com.apple.appletv",
    "Sony+": "com.sony.sonyliv",
    "BookMyShow": "3201512006314",
    "Samsung": "com.samsung.tv.store",
};

const BROWSER_APP_ID = "org.tizen.browser";
const STORE_APP_ID = "com.samsung.tv.store";

// ─── Not Installed Modal ─────────────────────────────────────
function NotInstalledModal({ platform, onClose, onGoToStore }) {
    const cancelRef = useRef(null);
    const installRef = useRef(null);
    const [focusIdx, setFocusIdx] = useState(1);

    useEffect(() => {
        const btns = [cancelRef.current, installRef.current];
        btns[focusIdx]?.focus();
    }, [focusIdx]);

    useEffect(() => {
        const tizenKeyMap = {
            37: "ArrowLeft", 38: "ArrowUp", 39: "ArrowRight", 40: "ArrowDown",
            13: "Enter", 10009: "Back", 27: "Escape", 8: "Backspace",
        };
        function onKey(e) {
            const key = tizenKeyMap[e.keyCode] || e.key;
            try { e.stopImmediatePropagation(); e.preventDefault(); } catch (_) { }
            if (key === "ArrowLeft" || key === "ArrowRight") setFocusIdx(i => i === 0 ? 1 : 0);
            if (key === "Enter") { if (focusIdx === 0) onClose(); else onGoToStore(); }
            if (key === "Back" || key === "Escape" || key === "Backspace" || key === "XF86Back") onClose();
        }
        window.addEventListener("keydown", onKey, true);
        return () => window.removeEventListener("keydown", onKey, true);
    }, [focusIdx, onClose, onGoToStore]);

    return (
        <div style={{
            position: "fixed", inset: 0, zIndex: 999999,
            background: "rgba(0,0,0,0.72)",
            backdropFilter: "blur(18px)",
            WebkitBackdropFilter: "blur(18px)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontFamily: "'Inter', sans-serif",
        }}>
            <div style={{
                background: "linear-gradient(145deg, #0d0d28 0%, #161630 100%)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "20px",
                padding: "40px 48px",
                maxWidth: "480px", width: "90%",
                textAlign: "center",
                boxShadow: "0 24px 80px rgba(0,0,0,0.7)",
            }}>
                <div style={{
                    width: "64px", height: "64px", borderRadius: "50%",
                    background: "linear-gradient(135deg, #ff6b35, #f7c59f)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    margin: "0 auto 20px",
                    boxShadow: "0 0 30px rgba(255,107,53,0.35)",
                }}>
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="12" />
                        <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                </div>
                <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.4)", letterSpacing: "2px", textTransform: "uppercase", marginBottom: "10px" }}>
                    App Not Found
                </div>
                <div style={{ fontSize: "22px", fontWeight: "700", color: "#fff", marginBottom: "10px" }}>
                    {platform} is not installed
                </div>
                <div style={{ fontSize: "15px", color: "rgba(255,255,255,0.55)", lineHeight: "1.5", marginBottom: "32px" }}>
                    This app isn't installed on your TV. You can find it in the Samsung TV App Store.
                </div>
                <div style={{ display: "flex", gap: "14px", justifyContent: "center" }}>
                    <div ref={cancelRef} tabIndex={0} onClick={onClose} style={{
                        padding: "13px 32px", borderRadius: "12px",
                        border: "1px solid rgba(255,255,255,0.18)",
                        background: focusIdx === 0 ? "rgba(255,255,255,0.15)" : "rgba(255,255,255,0.06)",
                        color: focusIdx === 0 ? "#fff" : "rgba(255,255,255,0.6)",
                        fontSize: "15px", fontWeight: "600", cursor: "pointer", outline: "none",
                        transition: "all 0.12s ease",
                        transform: focusIdx === 0 ? "scale(1.04)" : "scale(1)",
                    }}>
                        Cancel
                    </div>
                    <div ref={installRef} tabIndex={0} onClick={onGoToStore} style={{
                        padding: "13px 32px", borderRadius: "12px",
                        background: focusIdx === 1
                            ? "linear-gradient(135deg, #1428A0, #0070CC)"
                            : "linear-gradient(135deg, rgba(20,40,160,0.7), rgba(0,112,204,0.7))",
                        border: "1px solid rgba(255,255,255,0.2)",
                        color: "#fff", fontSize: "15px", fontWeight: "600",
                        cursor: "pointer", outline: "none",
                        transition: "all 0.12s ease",
                        transform: focusIdx === 1 ? "scale(1.04)" : "scale(1)",
                        boxShadow: focusIdx === 1 ? "0 0 20px rgba(20,40,160,0.5)" : "none",
                    }}>
                        Install on this TV
                    </div>
                </div>
            </div>
        </div>
    );
}

// ─── Detail Page ─────────────────────────────────────────────
export default function DetailPage({ card, onClose, sourcePage }) {
    const allPromos = sourcePage === "apps" ? appsPromos : forYouPromos;
    const otherPromos = allPromos.filter(p => p.qrData?.title !== card.title);

    const [notInstalledModal, setNotInstalledModal] = useState(null);
    const [focusZone, setFocusZone] = useState("watch");
    const [currentCard, setCurrentCard] = useState(card);

    const watchRef = useRef(null);
    const webRef = useRef(null);
    const promoRefs = useRef([]);

    // ─── Set global flag so useKeyNavigation backs off ──────
    useEffect(() => {
        window.__detailPageOpen = true;
        return () => { window.__detailPageOpen = false; };
    }, []);

    // ─── Focus management ────────────────────────────────────
    useEffect(() => {
        if (focusZone === "watch") watchRef.current?.focus();
        else if (focusZone === "web") webRef.current?.focus();
        else if (focusZone.startsWith("promo-")) {
            const idx = parseInt(focusZone.split("-")[1], 10);
            promoRefs.current[idx]?.focus();
        }
    }, [focusZone]);

    useEffect(() => {
        setTimeout(() => watchRef.current?.focus(), 120);
    }, []);

    // ─── Bottom row card replace ─────────────────────────────
    useEffect(() => {
        function onDetailNavigate(e) {
            setCurrentCard(e.detail.card);
            setNotInstalledModal(null);
            setFocusZone("watch");
        }
        window.addEventListener("detail-navigate", onDetailNavigate);
        return () => window.removeEventListener("detail-navigate", onDetailNavigate);
    }, []);

    // ─── Deep link: platform ─────────────────────────────────
    const openPlatformApp = useCallback(() => {
        const platform = currentCard.platform;
        const appId = PLATFORM_APP_IDS[platform];
        console.log(`[DEEPLINK] Platform: "${platform}", appId: "${appId}"`);
        if (!window.tizen) {
            console.log(`[DEEPLINK] No tizen (Chrome dev mode)`);
            alert(`[Dev] Would open: ${appId || platform}`);
            return;
        }
        if (!appId) {
            console.log(`[DEEPLINK] No app ID for "${platform}" — skipping`);
            return;
        }
        try {
            const ac = new window.tizen.ApplicationControl(
                "http://tizen.org/appcontrol/operation/default",
                null, null, null, [], null
            );
            window.tizen.application.launchAppControl(
                ac,
                appId,
                () => console.log(`[DEEPLINK] ✅ Launched "${platform}" (${appId})`),
                (err) => console.log(`[DEEPLINK] ❌ Failed "${platform}" (${appId}):`, err?.message || err)
            );
        } catch (err) {
            console.log(`[DEEPLINK] ❌ Exception for "${platform}":`, err?.message || err);
        }
    }, [currentCard.platform]);

    // ─── Deep link: browser ──────────────────────────────────
    const openBrowser = useCallback(() => {
        console.log(`[BROWSER] Opening ${BROWSER_APP_ID}`);
        if (!window.tizen) { alert(`[Dev] Would open TV browser`); return; }
        try {
            const ac = new window.tizen.ApplicationControl("http://tizen.org/appcontrol/operation/view", null, null, null, [], null);
            window.tizen.application.launchAppControl(ac, BROWSER_APP_ID,
                () => console.log(`[BROWSER] ✅ Launched`),
                (err) => {
                    console.log(`[BROWSER] ❌ Failed, trying next-browser:`, err?.message || err);
                    try {
                        window.tizen.application.launchAppControl(ac, "org.tizen.next-browser",
                            () => console.log(`[BROWSER] ✅ next-browser launched`),
                            (e2) => console.log(`[BROWSER] ❌ next-browser failed:`, e2?.message || e2)
                        );
                    } catch (e2) { console.log(`[BROWSER] ❌ next-browser exception:`, e2); }
                }
            );
        } catch (err) { console.log(`[BROWSER] ❌ Exception:`, err?.message || err); }
    }, []);

    // ─── Go to store ─────────────────────────────────────────
    const goToStore = useCallback(() => {
        console.log(`[STORE] Opening ${STORE_APP_ID}`);
        setNotInstalledModal(null);
        if (!window.tizen) { alert(`[Dev] Would open TV App Store`); return; }
        try {
            const ac = new window.tizen.ApplicationControl("http://tizen.org/appcontrol/operation/default", null, null, null, [], null);
            window.tizen.application.launchAppControl(ac, STORE_APP_ID,
                () => console.log(`[STORE] ✅ Opened`),
                (err) => console.log(`[STORE] ❌ Failed:`, err?.message || err)
            );
        } catch (err) { console.log(`[STORE] ❌ Exception:`, err?.message || err); }
    }, []);

    // ─── Key navigation ──────────────────────────────────────
    useEffect(() => {
        if (notInstalledModal) return;
        const tizenKeyMap = {
            37: "ArrowLeft", 38: "ArrowUp", 39: "ArrowRight", 40: "ArrowDown",
            13: "Enter", 10009: "Back", 27: "Escape", 8: "Backspace",
        };
        function onKey(e) {
            const key = tizenKeyMap[e.keyCode] || e.key;
            try { e.preventDefault(); e.stopImmediatePropagation(); } catch (_) { }
            if (key === "Back" || key === "Escape" || key === "Backspace" || key === "XF86Back") {
                onClose();
                return;
            }
            if (key === "Enter") {
                if (focusZone === "watch") openPlatformApp();
                else if (focusZone === "web") openBrowser();
                else if (focusZone.startsWith("promo-")) {
                    const idx = parseInt(focusZone.split("-")[1], 10);
                    promoRefs.current[idx]?.click();
                }
                return;
            }
            if (key === "ArrowRight") {
                if (focusZone === "watch") setFocusZone("web");
                else if (focusZone.startsWith("promo-")) {
                    const idx = parseInt(focusZone.split("-")[1], 10);
                    if (idx < otherPromos.length - 1) setFocusZone(`promo-${idx + 1}`);
                }
            }
            if (key === "ArrowLeft") {
                if (focusZone === "web") setFocusZone("watch");
                else if (focusZone.startsWith("promo-")) {
                    const idx = parseInt(focusZone.split("-")[1], 10);
                    if (idx > 0) setFocusZone(`promo-${idx - 1}`);
                }
            }
            if (key === "ArrowDown") {
                if (focusZone === "watch" || focusZone === "web") setFocusZone("promo-0");
            }
            if (key === "ArrowUp") {
                if (focusZone.startsWith("promo-")) setFocusZone("watch");
            }
        }
        window.addEventListener("keydown", onKey, true);
        return () => window.removeEventListener("keydown", onKey, true);
    }, [focusZone, notInstalledModal, onClose, openPlatformApp, openBrowser, otherPromos.length]);

    const watchFocused = focusZone === "watch";
    const webFocused = focusZone === "web";
    const platformLabel = currentCard.platform === "BookMyShow" ? "Buy Tickets Here" : currentCard.platform ? `Rent on ${currentCard.platform}` : "Rent Now";
    const currentOtherPromos = allPromos.filter(p => p.qrData?.title !== currentCard.title);

    return (
        <>
            <div style={{
                position: "fixed", inset: 0, zIndex: 9999,
                background: "var(--bg-primary, #060614)",
                overflowY: "auto",
                fontFamily: "'Inter', sans-serif",
                color: "#fff",
                animation: "detailFadeIn 0.3s ease",
            }}>
                {/* ─── Main content ─── */}
                <div style={{
                    display: "flex", alignItems: "flex-start",
                    gap: "40px", padding: "52px 60px 40px",
                }}>
                    {/* Left 65% */}
                    <div style={{ flex: "0 0 65%", maxWidth: "65%" }}>
                        <div style={{ display: "flex", gap: "32px", alignItems: "flex-start", marginBottom: "32px" }}>
                            {/* Poster */}
                            {currentCard.image && (
                                <div style={{
                                    flexShrink: 0, width: "600px", height: "320px",
                                    borderRadius: "14px", overflow: "hidden",
                                    boxShadow: "0 12px 40px rgba(0,0,0,0.6)",
                                    border: "1px solid rgba(255,255,255,0.08)",
                                    background: "#0d0d20",
                                }}>
                                    <img
                                        src={currentCard.image} alt={currentCard.title}
                                        style={{ width: "100%", height: "auto", display: "block" }}
                                        onError={(e) => { e.target.style.display = "none"; }}
                                    />
                                </div>
                            )}
                            {/* Title + meta */}
                            <div style={{ flex: 1, paddingTop: "8px" }}>
                                {currentCard.platform && (
                                    <div style={{
                                        display: "inline-block", padding: "4px 12px", borderRadius: "20px",
                                        background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)",
                                        fontSize: "12px", fontWeight: "600", color: "rgba(255,255,255,0.6)",
                                        letterSpacing: "0.5px", marginBottom: "14px",
                                    }}>
                                        {currentCard.platform}
                                    </div>
                                )}
                                <div style={{ fontSize: "34px", fontWeight: "800", lineHeight: "1.1", marginBottom: "16px", color: "#fff", letterSpacing: "-0.5px" }}>
                                    {currentCard.title}
                                </div>
                                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "16px" }}>
                                    {["U/A 13+", "4K UHD", "HDR10+", "Dolby Atmos", "2026"].map(badge => (
                                        <span key={badge} style={{
                                            padding: "4px 10px", borderRadius: "6px",
                                            background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)",
                                            fontSize: "12px", fontWeight: "500", color: "rgba(255,255,255,0.55)",
                                        }}>{badge}</span>
                                    ))}
                                </div>
                                {currentCard.price && (
                                    <div style={{ fontSize: "20px", fontWeight: "700", color: "#4caf50", marginBottom: "8px" }}>
                                        {currentCard.price}
                                    </div>
                                )}
                                {currentCard.meta && (
                                    <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.4)", lineHeight: "1.5" }}>
                                        {currentCard.meta}
                                    </div>
                                )}
                            </div>
                        </div>
                        {/* Buttons */}
                        <div style={{ display: "flex", gap: "16px", marginBottom: "36px" }}>
                            <button ref={watchRef} tabIndex={0} onClick={openPlatformApp} style={{
                                display: "flex", alignItems: "center", gap: "10px",
                                padding: "16px 28px", borderRadius: "14px",
                                background: watchFocused ? "linear-gradient(135deg, #1428A0, #0070CC)" : "rgba(255,255,255,0.08)",
                                border: watchFocused ? "1px solid rgba(255,255,255,0.3)" : "1px solid rgba(255,255,255,0.1)",
                                color: "#fff", fontSize: "16px", fontWeight: "600",
                                cursor: "pointer", outline: "none", transition: "all 0.12s ease",
                                transform: watchFocused ? "scale(1.03)" : "scale(1)",
                                boxShadow: watchFocused ? "0 0 24px rgba(20,40,160,0.45)" : "none",
                            }}>
                                {platformLabel}
                            </button>
                            <button ref={webRef} tabIndex={0} onClick={openBrowser} style={{
                                display: "flex", alignItems: "center", gap: "10px",
                                padding: "16px 28px", borderRadius: "14px",
                                background: webFocused ? "rgba(255,255,255,0.15)" : "rgba(255,255,255,0.05)",
                                border: webFocused ? "1px solid rgba(255,255,255,0.4)" : "1px solid rgba(255,255,255,0.1)",
                                color: webFocused ? "#fff" : "rgba(255,255,255,0.7)",
                                fontSize: "16px", fontWeight: "600",
                                cursor: "pointer", outline: "none", transition: "all 0.12s ease",
                                transform: webFocused ? "scale(1.03)" : "scale(1)",
                            }}>
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <circle cx="12" cy="12" r="10" />
                                    <line x1="2" y1="12" x2="22" y2="12" />
                                    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                                </svg>
                                Open in Web
                            </button>
                        </div>
                        {/* Description */}
                        {currentCard.subtitle && (
                            <div>
                                <div style={{ fontSize: "13px", fontWeight: "600", color: "rgba(255,255,255,0.35)", letterSpacing: "1.5px", textTransform: "uppercase", marginBottom: "12px" }}>
                                    About
                                </div>
                                <div style={{ fontSize: "17px", color: "rgba(255,255,255,0.72)", lineHeight: "1.7", maxWidth: "1000px" }}>
                                    {currentCard.subtitle}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right: QR */}
                    <div style={{ flex: "0 0 30%", display: "flex", flexDirection: "column", alignItems: "center", gap: "16px", paddingTop: "8px" }}>
                        <div style={{ fontSize: "13px", fontWeight: "600", color: "rgba(255,255,255,0.4)", letterSpacing: "1px", textTransform: "uppercase", marginBottom: "4px" }}>
                            Scan to Purchase
                        </div>
                        <div style={{ width: "200px", height: "200px", background: "#fff", borderRadius: "16px", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 40px rgba(0,0,0,0.5)" }}>
                            <svg viewBox="0 0 180 180" width="170" height="170">
                                <rect x="10" y="10" width="50" height="50" rx="4" fill="#000" />
                                <rect x="120" y="10" width="50" height="50" rx="4" fill="#000" />
                                <rect x="10" y="120" width="50" height="50" rx="4" fill="#000" />
                                <rect x="18" y="18" width="34" height="34" rx="2" fill="#fff" />
                                <rect x="128" y="18" width="34" height="34" rx="2" fill="#fff" />
                                <rect x="18" y="128" width="34" height="34" rx="2" fill="#fff" />
                                <rect x="26" y="26" width="18" height="18" rx="1" fill="#000" />
                                <rect x="136" y="26" width="18" height="18" rx="1" fill="#000" />
                                <rect x="26" y="136" width="18" height="18" rx="1" fill="#000" />
                                <rect x="70" y="10" width="10" height="10" fill="#000" />
                                <rect x="90" y="10" width="10" height="10" fill="#000" />
                                <rect x="70" y="30" width="10" height="10" fill="#000" />
                                <rect x="100" y="30" width="10" height="10" fill="#000" />
                                <rect x="80" y="50" width="10" height="10" fill="#000" />
                                <rect x="70" y="70" width="10" height="10" fill="#000" />
                                <rect x="90" y="70" width="10" height="10" fill="#000" />
                                <rect x="110" y="70" width="10" height="10" fill="#000" />
                                <rect x="130" y="70" width="10" height="10" fill="#000" />
                                <rect x="150" y="70" width="10" height="10" fill="#000" />
                                <rect x="10" y="80" width="10" height="10" fill="#000" />
                                <rect x="30" y="80" width="10" height="10" fill="#000" />
                                <rect x="50" y="80" width="10" height="10" fill="#000" />
                                <rect x="80" y="80" width="10" height="10" fill="#000" />
                                <rect x="100" y="80" width="10" height="10" fill="#000" />
                                <rect x="70" y="100" width="10" height="10" fill="#000" />
                                <rect x="90" y="100" width="10" height="10" fill="#000" />
                                <rect x="120" y="100" width="10" height="10" fill="#000" />
                                <rect x="150" y="100" width="10" height="10" fill="#000" />
                                <rect x="120" y="120" width="10" height="10" fill="#000" />
                                <rect x="140" y="120" width="10" height="10" fill="#000" />
                                <rect x="160" y="120" width="10" height="10" fill="#000" />
                                <rect x="120" y="140" width="10" height="10" fill="#000" />
                                <rect x="150" y="140" width="10" height="10" fill="#000" />
                                <rect x="130" y="160" width="10" height="10" fill="#000" />
                                <rect x="160" y="160" width="10" height="10" fill="#000" />
                            </svg>
                        </div>
                        <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.4)", textAlign: "center", maxWidth: "180px", lineHeight: "1.5" }}>
                            Scan with your phone to complete the purchase
                        </div>
                    </div>
                </div>

                {/* Divider */}
                <div style={{ height: "1px", background: "rgba(255,255,255,0.08)", margin: "0 60px 36px" }} />

                {/* More Sponsored */}
                {currentOtherPromos.length > 0 && (
                    <div style={{ padding: "0 60px 60px" }}>
                        <div style={{ fontSize: "14px", fontWeight: "600", color: "rgba(255,255,255,0.35)", letterSpacing: "1.5px", textTransform: "uppercase", marginBottom: "20px" }}>
                            More Sponsored
                        </div>
                        <div style={{ display: "flex", gap: "20px", overflowX: "auto", paddingBottom: "8px" }}>
                            {currentOtherPromos.map((promo, idx) => {
                                const isFocused = focusZone === `promo-${idx}`;
                                return (
                                    <div
                                        key={promo.id}
                                        ref={el => promoRefs.current[idx] = el}
                                        tabIndex={0}
                                        onClick={() => {
                                            window.dispatchEvent(new CustomEvent("detail-navigate", { detail: { card: promo.qrData, sourcePage } }));
                                        }}
                                        style={{
                                            flexShrink: 0, width: "300px", cursor: "pointer",
                                            borderRadius: "12px", overflow: "hidden", outline: "none",
                                            transition: "transform 0.12s ease, box-shadow 0.12s ease",
                                            transform: isFocused ? "scale(1.05)" : "scale(1)",
                                            boxShadow: isFocused ? "0 0 0 2px rgba(255,255,255,0.6), 0 12px 40px rgba(0,0,0,0.5)" : "0 4px 20px rgba(0,0,0,0.4)",
                                            border: isFocused ? "1px solid rgba(255,255,255,0.3)" : "1px solid rgba(255,255,255,0.06)",
                                            willChange: "transform",
                                        }}
                                    >
                                        <div style={{ position: "relative", aspectRatio: "16/9", overflow: "hidden" }}>
                                            <img src={promo.poster} alt={promo.title} loading="lazy"
                                                style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", background: "#1a1a2e" }}
                                                onError={(e) => { e.target.style.display = "none"; }}
                                            />
                                            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(0deg, rgba(0,0,0,0.7) 0%, transparent 60%)" }} />
                                            <div style={{ position: "absolute", top: "10px", left: "10px", background: "rgba(255,193,7,0.9)", color: "#000", fontSize: "9px", fontWeight: "800", padding: "3px 8px", borderRadius: "4px", letterSpacing: "1px" }}>
                                                SPONSORED
                                            </div>
                                        </div>
                                        <div style={{ padding: "12px 14px", background: "#0d0d20" }}>
                                            <div style={{ fontSize: "14px", fontWeight: "600", color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                                {promo.title}
                                            </div>
                                            {promo.qrData?.platform && (
                                                <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)", marginTop: "4px" }}>
                                                    {promo.qrData.platform}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>
            {notInstalledModal && (
                <NotInstalledModal
                    platform={notInstalledModal.platform}
                    onClose={() => setNotInstalledModal(null)}
                    onGoToStore={goToStore}
                />
            )}
            <style>{`
        @keyframes detailFadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
        </>
    );
}
