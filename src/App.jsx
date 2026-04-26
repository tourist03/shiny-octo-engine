import { useState, useCallback, useEffect, useLayoutEffect, useRef } from "react";
import "./styles/global.css";
import Sidebar from "./components/Sidebar";
import HeroBanner from "./components/HeroBanner";
import TabBar from "./components/TabBar";
import SplitRow from "./components/SplitRow";
import ContentRow from "./components/ContentRow";
import AppStrip from "./components/AppStrip";
import ImdbTop10Row from "./components/ImdbTop10Row";
import LiveTab from "./components/LiveTab";
import MediaOutput from "./components/MediaOutput";
import useKeyNavigation from "./hooks/useKeyNavigation";
import {
  tvPlusRecommendation,
  recommendedForYou,
  searchTrends,
  primeVideoContent,
  imdbTop10,
  continuePlaying,
  comedyMovies,
  warMovies,
  dramaMovies,
  sciFiMovies,
} from "./data/content";
import AppsTab from "./components/AppsTab";
import DetailPage from "./components/DetailPage";
import PromoRow from "./components/PromoRow";
import { forYouPromos } from "./data/promoContent";

const PREVIEW_DELAY_MS = 5000;
const MEDIA_DELAY_MS = 6500;
const FEATURED_PROMO_DURATION_MS = 90000;
const JIOHOTSTAR_APP_ID = "fiZNCxMH9Y.Hotstar";

const IMMERSIVE_PALETTES = {
  Netflix: {
    accent: "#e50914",
    glow: "rgba(229, 9, 20, 0.42)",
    gradient: "radial-gradient(circle at 16% 18%, rgba(229, 9, 20, 0.32), transparent 38%), linear-gradient(135deg, rgba(12, 11, 26, 0.92), rgba(33, 10, 18, 0.9) 45%, rgba(14, 16, 37, 0.92))",
  },
  "Prime Video": {
    accent: "#3ba2ff",
    glow: "rgba(59, 162, 255, 0.36)",
    gradient: "radial-gradient(circle at 18% 18%, rgba(59, 162, 255, 0.28), transparent 40%), linear-gradient(135deg, rgba(5, 16, 30, 0.94), rgba(8, 46, 88, 0.88) 48%, rgba(6, 10, 24, 0.94))",
  },
  JioHotstar: {
    accent: "#7a5cff",
    glow: "rgba(122, 92, 255, 0.34)",
    gradient: "radial-gradient(circle at 20% 22%, rgba(122, 92, 255, 0.32), transparent 38%), linear-gradient(135deg, rgba(9, 11, 29, 0.94), rgba(37, 20, 74, 0.9) 46%, rgba(4, 17, 44, 0.92))",
  },
  BookMyShow: {
    accent: "#ff4c5e",
    glow: "rgba(255, 76, 94, 0.34)",
    gradient: "radial-gradient(circle at 18% 18%, rgba(255, 76, 94, 0.3), transparent 40%), linear-gradient(135deg, rgba(20, 11, 24, 0.94), rgba(78, 16, 27, 0.88) 44%, rgba(26, 18, 39, 0.94))",
  },
  Spotify: {
    accent: "#1db954",
    glow: "rgba(29, 185, 84, 0.3)",
    gradient: "radial-gradient(circle at 18% 18%, rgba(29, 185, 84, 0.28), transparent 40%), linear-gradient(135deg, rgba(7, 18, 14, 0.94), rgba(17, 44, 28, 0.88) 45%, rgba(14, 15, 23, 0.94))",
  },
  YouTube: {
    accent: "#ff3131",
    glow: "rgba(255, 49, 49, 0.32)",
    gradient: "radial-gradient(circle at 18% 18%, rgba(255, 49, 49, 0.28), transparent 40%), linear-gradient(135deg, rgba(18, 9, 12, 0.94), rgba(67, 13, 20, 0.9) 46%, rgba(15, 17, 29, 0.94))",
  },
  Samsung: {
    accent: "#3d83ff",
    glow: "rgba(61, 131, 255, 0.32)",
    gradient: "radial-gradient(circle at 18% 18%, rgba(61, 131, 255, 0.28), transparent 40%), linear-gradient(135deg, rgba(7, 13, 30, 0.94), rgba(11, 34, 69, 0.88) 46%, rgba(9, 12, 24, 0.94))",
  },
  Cricket: {
    accent: "#2ee66b",
    glow: "rgba(46, 230, 107, 0.34)",
    gradient: "radial-gradient(circle at 18% 18%, rgba(46, 230, 107, 0.28), transparent 38%), linear-gradient(135deg, rgba(6, 19, 16, 0.95), rgba(15, 54, 35, 0.9) 48%, rgba(8, 13, 28, 0.94))",
  },
};

function getImmersivePalette(item) {
  if (item?.type === "cricket") return IMMERSIVE_PALETTES.Cricket;
  return (
    IMMERSIVE_PALETTES[item?.qrData?.platform] ||
    IMMERSIVE_PALETTES[item?.platform] || {
      accent: "#59d0e4",
      glow: "rgba(89, 208, 228, 0.28)",
      gradient: "radial-gradient(circle at 18% 18%, rgba(89, 208, 228, 0.22), transparent 38%), linear-gradient(135deg, rgba(7, 13, 27, 0.94), rgba(15, 36, 58, 0.88) 48%, rgba(14, 13, 28, 0.94))",
    }
  );
}

function getPromoActionLabel(item) {
  const meta = item?.qrData?.meta || "";
  const title = item?.qrData?.title || item?.title || "";
  const platform = item?.qrData?.platform || item?.platform || "";

  if (item?.type === "cricket") {
    return "Live now: Open match center";
  }
  if (/ticket|stadium|tour|fifa|bookmyshow/i.test(`${title} ${meta} ${platform}`)) {
    return "Where to go: Open ticketing on your phone";
  }
  if (/netflix|prime video|jiohotstar|samsung tv plus|spotify/i.test(platform)) {
    return `Where to watch: ${platform}`;
  }
  if (/marvel|sony\+|theatrical|coming/i.test(`${title} ${meta} ${platform}`)) {
    return "What to do: Watch trailer and track release updates";
  }
  if (/samsung/i.test(platform)) {
    return "Where to explore: Open Samsung premium experiences";
  }

  return `Where to go: ${platform || "Open on your phone"}`;
}

function getPromoSupportCopy(item) {
  if (item?.type === "cricket") return item.target || item.timeLeft || "Live match";
  if (item?.qrData?.price) return item.qrData.price;
  if (item?.qrData?.platform) return item.qrData.platform;
  return "Featured now";
}

function getFeatureDescription(item) {
  if (item?.qrData?.featureDescription) return item.qrData.featureDescription;
  if (item?.type === "cricket") {
    return `${item.matchState}. Keep watching for live score movement, batting pair updates and the current match situation.`;
  }

  const title = item?.qrData?.title || item?.title || "this feature";
  const platform = item?.qrData?.platform;
  const price = item?.qrData?.price;
  const platformCopy = platform ? ` on ${platform}` : "";
  const priceCopy = price ? ` ${price}.` : "";

  return `A quick big-screen spotlight for ${title}${platformCopy}.${priceCopy} Open the full details page for the QR flow, complete description and app action.`;
}

function openJioHotstarFromFeatured(item) {
  console.log("[LiveMatchCenter]", {
    action: "open-jiohotstar",
    appId: JIOHOTSTAR_APP_ID,
    match: item?.matchTitle,
  });

  if (!window.tizen) {
    alert(`[Dev] Would open JioHotstar: ${JIOHOTSTAR_APP_ID}`);
    return;
  }

  try {
    const ac = new window.tizen.ApplicationControl(
      "http://tizen.org/appcontrol/operation/default",
      null,
      null,
      null,
      [],
      null
    );

    window.tizen.application.launchAppControl(
      ac,
      JIOHOTSTAR_APP_ID,
      () => console.log(`[LiveMatchCenter] Launched JioHotstar (${JIOHOTSTAR_APP_ID})`),
      (err) => console.log("[LiveMatchCenter] Failed to launch JioHotstar:", err?.message || err)
    );
  } catch (err) {
    console.log("[LiveMatchCenter] JioHotstar launch exception:", err?.message || err);
  }
}

function ImmersiveSponsoredStage({ immersiveState, onOpenDetails }) {
  if (!immersiveState.active || !immersiveState.item) return null;

  const { item, previewMode, mediaMode } = immersiveState;
  const palette = getImmersivePalette(item);
  const backdrop = item.qrData?.image || item.featuredBackdrop || item.backdrop || item.poster;
  const title = item.qrData?.title || item.matchTitle || item.title;
  const meta = item.qrData?.meta || (
    item.type === "cricket"
      ? `${item.subtitle} • ${item.venue} • ${item.platform}`
      : item.qrData?.platform || item.title
  );
  const summary = getFeatureDescription(item);
  const actionLabel = getPromoActionLabel(item);
  const supportCopy = getPromoSupportCopy(item);
  const isCricket = item.type === "cricket";

  const handlePrimaryAction = () => {
    if (isCricket) {
      openJioHotstarFromFeatured(item);
      return;
    }

    onOpenDetails?.(item, immersiveState.sourcePage);
  };

  return (
    <div
      className={`immersive-sponsored-stage ${isCricket ? "live-match-stage" : ""} ${previewMode ? "preview-mode" : ""}`}
      data-featured-stage="true"
      data-featured-source={immersiveState.sourcePage}
    >
      <div
        className="immersive-sponsored-stage-bg"
        style={{
          backgroundImage: `${palette.gradient}, url(${backdrop})`,
          "--immersive-accent": palette.accent,
          "--immersive-glow": palette.glow,
        }}
      />
      <div className="immersive-sponsored-stage-noise" />
      <div className="immersive-sponsored-stage-content">
        <div className="immersive-sponsored-copy">
          <div className="immersive-sponsored-kicker">
            {immersiveState.sourcePage === "live"
              ? "Live Match Center"
              : immersiveState.sourcePage === "apps"
                ? "Apps Spotlight"
                : "Featured Promo"}
          </div>
          <div className="immersive-sponsored-title">{title}</div>
          <div className="immersive-sponsored-meta">{meta}</div>
          <div className="immersive-sponsored-summary">{summary}</div>
          {isCricket && (
            <div className="live-match-scoreboard">
              <div className="live-match-score-main">
                <span>{item.innings}</span>
                <span>{item.overs}</span>
              </div>
              <div className="live-match-score-sub">{item.runRate}</div>
              <div className="live-match-player-grid">
                <div>
                  <span>Striker</span>
                  <strong>{item.striker}</strong>
                </div>
                <div>
                  <span>Non-striker</span>
                  <strong>{item.nonStriker}</strong>
                </div>
                <div>
                  <span>Bowler</span>
                  <strong>{item.bowler}</strong>
                </div>
                <div>
                  <span>Stand</span>
                  <strong>{item.partnership}</strong>
                </div>
              </div>
            </div>
          )}
          <div className="immersive-sponsored-actions">
            <button
              type="button"
              tabIndex={0}
              className="immersive-sponsored-action-pill"
              data-featured-action="true"
              onClick={handlePrimaryAction}
            >
              {isCricket ? "Watch live on JioHotstar" : actionLabel}
            </button>
            {!isCricket && (
              <button
                type="button"
                tabIndex={0}
                className="immersive-sponsored-support-pill"
                data-featured-action="true"
                onClick={() => onOpenDetails?.(item, immersiveState.sourcePage)}
              >
                More details • {supportCopy}
              </button>
            )}
          </div>
        </div>
        <div className={`immersive-sponsored-preview ${mediaMode ? "media-active" : ""}`}>
          <div className="immersive-sponsored-preview-frame">
            <img src={backdrop} alt={title} />
            <div className="immersive-sponsored-preview-overlay" />
            <div className="immersive-sponsored-preview-label">
              {isCricket
                ? mediaMode ? "Live Feed Preview" : item.timeLeft
                : mediaMode ? "Motion Preview" : "Featured Backdrop"}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [heroExpanded, setHeroExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState("For You");
  const [featuredPromos, setFeaturedPromos] = useState({
    foryou: null,
    apps: null,
    live: null,
  });
  const [featuredDetailCard, setFeaturedDetailCard] = useState(null);
  const [immersiveState, setImmersiveState] = useState({
    active: false,
    rowKey: null,
    sourcePage: null,
    item: null,
    itemIndex: -1,
    previewMode: false,
    mediaMode: false,
  });
  const forYouTopRef = useRef(null);
  const mainContentRef = useRef(null);
  const focusStabilizerRef = useRef(null);
  const previewTimerRef = useRef(null);
  const mediaTimerRef = useRef(null);
  const featuredPromoTimersRef = useRef({
    foryou: null,
    apps: null,
    live: null,
  });

  const handleHeroExpand = useCallback(() => setHeroExpanded(true), []);
  const handleHeroCollapse = useCallback(() => setHeroExpanded(false), []);

  const { registerSection } = useKeyNavigation(handleHeroExpand, handleHeroCollapse);

  const sectionRef = useCallback(
    (index) => (el) => registerSection(index, el),
    [registerSection]
  );

  const clearImmersiveTimers = useCallback(() => {
    if (previewTimerRef.current) {
      clearTimeout(previewTimerRef.current);
      previewTimerRef.current = null;
    }
    if (mediaTimerRef.current) {
      clearTimeout(mediaTimerRef.current);
      mediaTimerRef.current = null;
    }
  }, []);

  const clearFeaturedPromoTimer = useCallback((sourcePage) => {
    const existingTimer = featuredPromoTimersRef.current[sourcePage];
    if (existingTimer) {
      clearTimeout(existingTimer);
      featuredPromoTimersRef.current[sourcePage] = null;
    }
  }, []);

  const captureFocusedElementPosition = useCallback(() => {
    const scroller = mainContentRef.current;
    const focusedEl = document.activeElement;
    if (!scroller || !focusedEl || !scroller.contains(focusedEl)) return;

    focusStabilizerRef.current = {
      element: focusedEl,
      top: focusedEl.getBoundingClientRect().top,
    };
  }, []);

  const promoteFeaturedPromo = useCallback(({ sourcePage, rowKey, item }) => {
    captureFocusedElementPosition();
    clearFeaturedPromoTimer(sourcePage);
    setFeaturedPromos((prev) => ({
      ...prev,
      [sourcePage]: {
        sourcePage,
        rowKey,
        item,
        promotedAt: Date.now(),
      },
    }));

    featuredPromoTimersRef.current[sourcePage] = setTimeout(() => {
      captureFocusedElementPosition();
      setFeaturedPromos((prev) => {
        if (prev[sourcePage]?.item?.id !== item.id) return prev;
        return {
          ...prev,
          [sourcePage]: null,
        };
      });
      featuredPromoTimersRef.current[sourcePage] = null;
    }, FEATURED_PROMO_DURATION_MS);
  }, [captureFocusedElementPosition, clearFeaturedPromoTimer]);

  const resetSponsoredImmersive = useCallback(() => {
    clearImmersiveTimers();
    setImmersiveState({
      active: false,
      rowKey: null,
      sourcePage: null,
      item: null,
      itemIndex: -1,
      previewMode: false,
      mediaMode: false,
    });
  }, [clearImmersiveTimers]);

  const handleSponsoredFocus = useCallback(({ rowKey, sourcePage, item, itemIndex }) => {
    clearImmersiveTimers();
    setHeroExpanded(false);
    setImmersiveState({
      active: true,
      rowKey,
      sourcePage,
      item,
      itemIndex,
      previewMode: false,
      mediaMode: false,
    });

    previewTimerRef.current = setTimeout(() => {
      setImmersiveState((prev) => {
        if (!prev.active || prev.rowKey !== rowKey || prev.item?.id !== item.id) return prev;
        return { ...prev, previewMode: true };
      });
      promoteFeaturedPromo({ sourcePage, rowKey, item });
    }, PREVIEW_DELAY_MS);

    mediaTimerRef.current = setTimeout(() => {
      setImmersiveState((prev) => {
        if (!prev.active || prev.rowKey !== rowKey || prev.item?.id !== item.id) return prev;
        return { ...prev, previewMode: true, mediaMode: true };
      });
    }, MEDIA_DELAY_MS);
  }, [clearImmersiveTimers, promoteFeaturedPromo]);

  const openFeaturedDetails = useCallback((item, sourcePage) => {
    if (!item?.qrData) {
      console.log("[FeaturedDetails]", {
        action: "open-details",
        sourcePage,
        title: item?.matchTitle || item?.title,
      });
      return;
    }

    resetSponsoredImmersive();
    setFeaturedDetailCard({ card: item.qrData, sourcePage });
  }, [resetSponsoredImmersive]);

  useEffect(() => {
    resetSponsoredImmersive();
  }, [activeTab, resetSponsoredImmersive]);

  useEffect(() => () => {
    clearImmersiveTimers();
    clearFeaturedPromoTimer("foryou");
    clearFeaturedPromoTimer("apps");
    clearFeaturedPromoTimer("live");
  }, [clearFeaturedPromoTimer, clearImmersiveTimers]);

  const activeSourcePage = activeTab === "Apps"
    ? "apps"
    : activeTab === "Live"
      ? "live"
      : activeTab === "For You"
        ? "foryou"
        : null;
  const currentFeaturedPromo = activeSourcePage ? featuredPromos[activeSourcePage] : null;
  const stageState = currentFeaturedPromo
    ? {
        active: true,
        rowKey: currentFeaturedPromo.rowKey,
        sourcePage: currentFeaturedPromo.sourcePage,
        item: currentFeaturedPromo.item,
        previewMode:
          immersiveState.previewMode &&
          immersiveState.sourcePage === currentFeaturedPromo.sourcePage &&
          immersiveState.item?.id === currentFeaturedPromo.item.id,
        mediaMode:
          immersiveState.mediaMode &&
          immersiveState.sourcePage === currentFeaturedPromo.sourcePage &&
          immersiveState.item?.id === currentFeaturedPromo.item.id,
      }
    : {
        active: false,
        rowKey: null,
        sourcePage: null,
        item: null,
        previewMode: false,
        mediaMode: false,
      };

  useLayoutEffect(() => {
    const lock = focusStabilizerRef.current;
    const scroller = mainContentRef.current;
    if (!lock || !scroller || !document.contains(lock.element)) {
      focusStabilizerRef.current = null;
      return;
    }

    const nextTop = lock.element.getBoundingClientRect().top;
    scroller.scrollTop += nextTop - lock.top;
    focusStabilizerRef.current = null;
  }, [currentFeaturedPromo]);

  const scrollForYouToTop = () => {
    forYouTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="app-layout">
      <Sidebar />
      <div
        ref={mainContentRef}
        className={`main-content ${currentFeaturedPromo ? "immersive-sponsored-active" : ""}`}
      >
        <div
          ref={sectionRef(0)}
          className={`hero-shell ${currentFeaturedPromo ? "immersive-yielded" : ""}`}
        >
          <HeroBanner expanded={heroExpanded} />
        </div>
        <div ref={sectionRef(1)}>
          <TabBar activeTab={activeTab} onTabChange={setActiveTab} />
        </div>
        {(activeTab === "For You" || activeTab === "Apps" || activeTab === "Live") && (
          <ImmersiveSponsoredStage
            immersiveState={stageState}
            onOpenDetails={openFeaturedDetails}
          />
        )}

        {/* ─── For You Tab Content ─── */}
        {activeTab === "For You" && (
          <>
            <div ref={(el) => { forYouTopRef.current = el; registerSection(2, el); }}>
              <SplitRow tvPlusCard={tvPlusRecommendation} recommendedItems={recommendedForYou} />
            </div>
            <div ref={sectionRef(3)}>
              <AppStrip />
            </div>
            <div ref={sectionRef(4)}>
              <ContentRow title="Search Trends" items={searchTrends} showInfoOnHover={true} showMeta={true} />
            </div>
            <div ref={sectionRef(5)}>
              <ContentRow title="Prime Video" items={primeVideoContent} showInfoOnHover={true} boldTitle={false} showMeta={false} />
            </div>
            <div ref={sectionRef(6)} className="sponsored-section">
              <PromoRow
                title="Sponsered Row"
                items={forYouPromos}
                rowKey="for-you-sponsored"
                sourcePage="foryou"
                immersiveState={immersiveState}
                onSponsoredFocus={handleSponsoredFocus}
                onSponsoredBlur={resetSponsoredImmersive}
              />
            </div>
            <div ref={sectionRef(7)}>
              <ImdbTop10Row items={imdbTop10} />
            </div>
            <div ref={sectionRef(8)}>
              <ContentRow title="Continue Playing" items={continuePlaying} showProgress={true} showInfoOnHover={true} showMeta={false} />
            </div>
            <div ref={sectionRef(9)}>
              <ContentRow title="Comedy Movies" items={comedyMovies} showMeta={true} />
            </div>
            <div ref={sectionRef(10)}>
              <ContentRow title="War Movies" items={warMovies} showMeta={true} />
            </div>
            <div ref={sectionRef(11)}>
              <ContentRow title="Drama Movies" items={dramaMovies} showMeta={true} />
            </div>
            <div ref={sectionRef(12)}>
              <ContentRow title="Sci-Fi Movies" items={sciFiMovies} showMeta={true} />
            </div>
            <div ref={sectionRef(13)}>
              <MediaOutput />
            </div>
            <div className="scroll-top-section" ref={sectionRef(14)}>
              <div className="scroll-top-btn" tabIndex={0} onClick={scrollForYouToTop}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="18 15 12 9 6 15" />
                </svg>
                <span>Back to top</span>
              </div>
            </div>
          </>
        )}

        {/* ─── Live Tab Content ─── */}
        {activeTab === "Live" && (
          <LiveTab
            sectionRef={sectionRef}
            immersiveState={immersiveState}
            onSponsoredFocus={handleSponsoredFocus}
            onSponsoredBlur={resetSponsoredImmersive}
          />
        )}

        {/* ─── Apps Tab ─── */}
        {activeTab === "Apps" && (
          <AppsTab
            sectionRef={sectionRef}
            immersiveState={immersiveState}
            onSponsoredFocus={handleSponsoredFocus}
            onSponsoredBlur={resetSponsoredImmersive}
          />
        )}
        {featuredDetailCard && (
          <DetailPage
            card={featuredDetailCard.card}
            sourcePage={featuredDetailCard.sourcePage}
            onClose={() => setFeaturedDetailCard(null)}
          />
        )}
      </div>
    </div>
  );
}
