/* eslint-disable no-unused-vars */
import { useState, useRef } from "react";
import { platformLogos } from "../data/content";
import { triggerNotification } from "../utils/notify";
import {
  liveGenres,
  liveSports,
  onNowChannels,
  trendingChannels,
  newsChannels,
  entertainmentChannels,
  movieChannels,
} from "../data/liveContent";

function SportsCard({ item, isActiveRow, isFocusedCard, stackIndex, onFocus }) {
  return (
    <div
      className={`live-card live-sports-card ${isActiveRow ? "immersive-card" : ""} ${isFocusedCard ? "immersive-card-active" : ""}`}
      tabIndex={0}
      style={{
        "--stack-order": stackIndex,
      }}
      onFocus={onFocus}
      onClick={() => {
        console.log("[LiveMatchCenter]", {
          action: "click",
          match: item.matchTitle,
          score: item.innings,
          state: item.matchState,
        });
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          console.log("[LiveMatchCenter]", {
            action: "enter",
            match: item.matchTitle,
            score: item.innings,
            state: item.matchState,
          });
        }
      }}
    >
      <div className="live-card-img-wrap">
        <img className="live-card-img" src={item.backdrop} alt={item.matchTitle} loading="lazy" />
        <div className="live-card-overlay" />
        {item.isLive && <div className="live-badge">● LIVE</div>}
        {!item.isLive && <div className="live-badge upcoming-badge">UPCOMING</div>}
      </div>
      <div className="live-card-info">
        <div className="live-card-program">{item.teamA} vs {item.teamB}</div>
        <div className="live-card-time">{item.date} • {item.time} • {item.venue}</div>
        <div className="card-meta" style={{ marginTop: 6 }}>
          <span className="card-meta-free">Free with subscription</span>
          <span className="card-meta-separator">|</span>
          <span className="card-meta-item">{item.rating}</span>
          <span className="card-meta-separator">|</span>
          <span className="card-meta-item">{item.year}</span>
          <span className="card-meta-separator">|</span>
          <span className="card-meta-item">{item.resolution}</span>
        </div>
        <div className="card-platform-logo" style={{ marginTop: 4 }}>
          {platformLogos[item.platform] ? (
            <img src={platformLogos[item.platform]} alt={item.platform} style={{ height: 14, opacity: 0.9 }} />
          ) : (
            <span style={{ fontSize: 10, color: "rgba(255,255,255,0.5)" }}>{item.platform}</span>
          )}
        </div>
      </div>
    </div>
  );
}

function LiveCard({ item }) {
  return (
    <div className="live-card" tabIndex={0} onClick={() => triggerNotification(item.channel)}>
      <div className="live-card-img-wrap">
        <img className="live-card-img" src={item.backdrop} alt={item.program} loading="lazy" />
        <div className="live-card-overlay" />
        {item.logo && (
          <img
            className="live-card-channel-logo"
            src={item.logo}
            alt={item.channel}
            onError={(e) => { e.target.style.display = "none"; }}
          />
        )}
        <div className="live-badge">● LIVE</div>
        <div className="live-card-time-left">{item.timeLeft}</div>
        {item.progress !== undefined && (
          <div className="live-progress-track">
            <div className="live-progress-fill" style={{ width: `${item.progress}%` }} />
          </div>
        )}
      </div>
      <div className="live-card-info">
        <div className="live-card-channel-name">{item.channel} • {item.channelNo}</div>
        <div className="live-card-program">{item.program}</div>
        <div className="live-card-time">{item.time}</div>
      </div>
    </div>
  );
}

function LiveRow({ title, items, CardComponent = LiveCard }) {
  return (
    <div className="section">
      <div className="section-header">
        <div className="section-title">{title}</div>
      </div>
      <div className="content-row">
        {items.map((item) => (
          <CardComponent key={item.id} item={item} />
        ))}
      </div>
    </div>
  );
}

function LiveSportsRow({ items, immersiveState, onSponsoredFocus, onSponsoredBlur }) {
  const rowRef = useRef(null);
  const rowKey = "live-ipl-sponsored";
  const sourcePage = "live";
  const isActiveRow = immersiveState?.active && immersiveState.rowKey === rowKey;
  const activeItem = isActiveRow ? immersiveState?.item : null;
  const showScorePanel = isActiveRow && immersiveState?.previewMode && activeItem;

  const handleRowBlur = () => {
    requestAnimationFrame(() => {
      if (!rowRef.current?.contains(document.activeElement)) {
        onSponsoredBlur?.();
      }
    });
  };

  const centerCardInRow = (cardEl) => {
    const scroller = cardEl?.closest(".content-row");
    if (!scroller) return;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const scrollerRect = scroller.getBoundingClientRect();
        const cardRect = cardEl.getBoundingClientRect();
        const targetLeft =
          scroller.scrollLeft +
          (cardRect.left - scrollerRect.left) -
          (scrollerRect.width - cardRect.width) / 2;

        scroller.scrollTo({
          left: Math.max(0, targetLeft),
          behavior: "smooth",
        });
      });
    });
  };

  return (
    <div
      className={`section live-sports-row-shell ${isActiveRow ? "immersive-active" : ""} ${immersiveState?.previewMode && isActiveRow ? "preview-mode" : ""} ${immersiveState?.mediaMode && isActiveRow ? "media-mode" : ""}`}
      ref={rowRef}
      onBlurCapture={handleRowBlur}
    >
      <div className="promo-row-stage-glow" />
      <div className="promo-row-stage-grid" />
      <div className="promo-row-stage-trace" />
      <div className="promo-row-content">
        <div className="section-header">
          <div className="section-title"> Live Sports • TATA IPL 2026</div>
        </div>
        <div className={`content-row live-sports-content-row ${isActiveRow ? "immersive-active" : ""} ${immersiveState?.previewMode && isActiveRow ? "preview-mode" : ""}`}>
          {items.map((item, index) => {
            const isFocusedCard = isActiveRow && immersiveState?.item?.id === item.id;
            const stackIndex = isFocusedCard
              ? 0
              : items.filter((candidate) => candidate.id !== immersiveState?.item?.id).findIndex(
                  (candidate) => candidate.id === item.id
                ) + 1;

            return (
              <SportsCard
                key={item.id}
                item={item}
                isActiveRow={isActiveRow}
                isFocusedCard={isFocusedCard}
                stackIndex={stackIndex}
                onFocus={(e) => {
                  onSponsoredFocus?.({ rowKey, sourcePage, item, itemIndex: index });
                  centerCardInRow(e.currentTarget);
                }}
              />
            );
          })}
          {showScorePanel && (
            <div className="live-sports-inline-score" aria-hidden="true">
              <div className="live-sports-broadcast-topline">
                <span className="live-sports-onair-dot" />
                <span>Live score</span>
                <span>{activeItem.matchState}</span>
              </div>
              <div className="live-sports-score-strip">
                <div className="live-sports-score-primary">{activeItem.innings}</div>
                <div className="live-sports-score-secondary">
                  <span>{activeItem.overs}</span>
                  <span>{activeItem.runRate}</span>
                </div>
              </div>
              <div className="live-sports-chase-line">{activeItem.target}</div>
              <div className="live-sports-player-rail">
                <div className="live-sports-player-stat">
                  <span>On strike</span>
                  <strong>{activeItem.striker}</strong>
                </div>
                <div className="live-sports-player-stat">
                  <span>With</span>
                  <strong>{activeItem.nonStriker}</strong>
                </div>
                <div className="live-sports-player-stat">
                  <span>Bowler</span>
                  <strong>{activeItem.bowler}</strong>
                </div>
              </div>
              <div className="live-sports-partnership-line">
                <span>Partnership</span>
                <strong>{activeItem.partnership}</strong>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function LiveTab({ sectionRef, immersiveState, onSponsoredFocus, onSponsoredBlur }) {
  const [activeGenre, setActiveGenre] = useState("All");
  const topRef = useRef(null);

  const filterByGenre = (items) => {
    if (activeGenre === "All") return items;
    return items.filter((item) => item.genre === activeGenre);
  };

  const showSports = activeGenre === "All" || activeGenre === "Sports";
  const filteredOnNow = filterByGenre(onNowChannels);
  const filteredTrending = filterByGenre(trendingChannels);
  const filteredNews = activeGenre === "All" || activeGenre === "News" ? newsChannels : [];
  const filteredEntertainment = activeGenre === "All" || activeGenre === "Entertainment" ? entertainmentChannels : [];
  const filteredMovies = activeGenre === "All" || activeGenre === "Movies" ? movieChannels : [];

  const scrollToTop = () => {
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  let sIdx = 2;

  return (
    <div className="live-tab" ref={topRef}>
      {/* Genre filter chips */}
      {/* <div className="section" ref={sectionRef(sIdx++)}>
        <div className="genre-chips">
          {liveGenres.map((genre) => (
            <div
              key={genre}
              className={`genre-chip ${activeGenre === genre ? "active" : ""}`}
              onClick={() => setActiveGenre(genre)}
              tabIndex={0}
            >
              {genre}
            </div>
          ))}
        </div>
      </div> */}

      {filteredOnNow.length > 0 && (
        <div ref={sectionRef(sIdx++)}>
          <LiveRow title="On Now" items={filteredOnNow} />
        </div>
      )}

      {showSports && (
        <div ref={sectionRef(sIdx++)}>
          <LiveSportsRow
            items={liveSports}
            immersiveState={immersiveState}
            onSponsoredFocus={onSponsoredFocus}
            onSponsoredBlur={onSponsoredBlur}
          />
        </div>
      )}

      {filteredTrending.length > 0 && (
        <div ref={sectionRef(sIdx++)}>
          <LiveRow title="Trending Channels" items={filteredTrending} />
        </div>
      )}

      {filteredNews.length > 0 && (
        <div ref={sectionRef(sIdx++)}>
          <LiveRow title="News & Opinion" items={filteredNews} />
        </div>
      )}

      {filteredEntertainment.length > 0 && (
        <div ref={sectionRef(sIdx++)}>
          <LiveRow title="Entertainment" items={filteredEntertainment} />
        </div>
      )}

      {filteredMovies.length > 0 && (
        <div ref={sectionRef(sIdx++)}>
          <LiveRow title="TV Plus Movie Channels" items={filteredMovies} />
        </div>
      )}

      {/* Scroll to top arrow */}
      <div className="scroll-top-section" ref={sectionRef(sIdx++)}>
        <div className="scroll-top-btn" tabIndex={0} onClick={scrollToTop}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="18 15 12 9 6 15" />
          </svg>
          <span>Back to top</span>
        </div>
      </div>
    </div>
  );
}
