import { useRef } from "react";
import MediaOutput from "./MediaOutput";
import PromoRow from "./PromoRow";
import { appsPromos } from "../data/promoContent";
import {
  samsungRecommended,
  editorsChoice,
  lifestyleApps,
  sportsApps,
  popularThisWeek,
  whatsNew,
  genreCategories,
} from "../data/appsContent";
import { triggerNotification } from "../utils/notify";

function RecommendedRow({ items }) {
  return (
    <div className="section">
      <div className="recommended-row">
        <div className="recommended-label">Recommended</div>
        <div className="recommended-apps">
          {items.slice(0, 3).map((app) => (
            <div key={app.id} className="app-icon" tabIndex={0}>
              {/* Relies on .app-icon-img from global.css for the circle shape */}
              <div className="app-icon-img" style={{ background: app.color || "transparent" }}>
              <img
                src={app.icon}
                alt={app.name}
                style={{ width: "70%", height: "70%", objectFit: "contain", borderRadius: 0, filter: "brightness(1.3)" }}
                onError={(e) => {
                  e.target.style.display = "none";
                  e.target.parentElement.textContent = app.name[0];
                }}
              />
              </div>
              <div className="app-icon-label">{app.name}</div>
            </div>
          ))}
        </div>

        <div className="recommended-divider" />

        <div className="recommended-provider">Provided by Samsung</div>
        <div className="recommended-samsung-apps">
          {items.slice(4).map((app) => (
            <div key={app.id} className="app-icon" tabIndex={0}>
               {/* Relies on .app-icon-img from global.css for the circle shape */}
              <div className="app-icon-img" style={{ background: app.color || "transparent" }}>
                <img
                  src={app.icon}
                  alt={app.name}
                  style={{ width: "70%", height: "70%", objectFit: "contain", borderRadius: 0, filter: "brightness(1.3)" }}
                  onError={(e) => {
                    e.target.style.display = "none";
                    e.target.parentElement.textContent = app.name[0];
                  }}
                />
              </div>
              <div className="app-icon-label">{app.name}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ScreenshotCardRow({ title, items }) {
  return (
    <div className="section">
      <div className="section-header">
        <div className="section-title">{title}</div>
      </div>
      <div className="content-row">
        {items.map((app) => (
          <div key={app.id} className="ec-card" tabIndex={0} onClick={() => triggerNotification(app.name)}>
            <div className="ec-card-img-wrap">
              <img className="ec-card-img" src={app.screenshot} alt={app.name} loading="lazy" />
              <div className="ec-card-overlay" />
            </div>
            <div className="ec-card-bottom">
              {app.logo && (
                <img
                  className="ec-card-logo"
                  src={app.logo}
                  alt={app.name}
                  onError={(e) => { e.target.style.display = "none"; }}
                />
              )}
              <span className="ec-card-name">{app.name}</span>
              {app.type && <span className="ec-card-type">{app.type}</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CircularIconRow({ title, items }) {
  return (
    <div className="section">
      <div className="section-header">
        <div className="section-title">{title}</div>
      </div>
      <div className="content-row">
        {items.map((app) => (
          <div key={app.id} className="app-icon" tabIndex={0}>
            <div className="app-icon-img" style={{ background: app.color || "#0a0a1e", overflow: "hidden" }}>
              <img
                src={app.icon}
                alt={app.name}
                style={{ width: "70%", height: "70%", objectFit: "contain", borderRadius: 0, filter: "brightness(1.3)" }}
                onError={(e) => { e.target.style.display = "none"; e.target.parentElement.textContent = app.name[0]; }}
              />
            </div>
            <div className="app-icon-label">{app.name}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function GenreRow({ items }) {
  return (
    <div className="section">
      <div className="section-header">
        <div className="section-title">Genre</div>
      </div>
      <div className="content-row">
        {items.map((genre) => (
          <div key={genre.id} className="genre-card" tabIndex={0} style={{ background: genre.color }}>
            <div className="genre-card-name">{genre.name}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AppsTab({ sectionRef, immersiveState, onSponsoredFocus, onSponsoredBlur }) {
  const topRef = useRef(null);
  let sIdx = 2;

  const scrollToTop = () => {
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="apps-tab" ref={topRef}>
      <div ref={sectionRef(sIdx++)}>
        <RecommendedRow items={samsungRecommended} />
      </div>
      <div ref={sectionRef(sIdx++)} className="sponsored-section">
        <PromoRow
          title="Sponsored Row"
          items={appsPromos}
          sourcePage="apps"
          rowKey="apps-sponsored"
          immersiveState={immersiveState}
          onSponsoredFocus={onSponsoredFocus}
          onSponsoredBlur={onSponsoredBlur}
        />
      </div>
      <div ref={sectionRef(sIdx++)}>
        <ScreenshotCardRow title="Editor's Choice" items={editorsChoice} />
      </div>
      <div ref={sectionRef(sIdx++)}>
        <ScreenshotCardRow title="Sports" items={sportsApps} />
      </div>
      <div ref={sectionRef(sIdx++)}>
        <ScreenshotCardRow title="Lifestyle" items={lifestyleApps} />
      </div>
      <div ref={sectionRef(sIdx++)}>
        <CircularIconRow title="Popular This Week" items={popularThisWeek} />
      </div>
      <div ref={sectionRef(sIdx++)}>
        <ScreenshotCardRow title="What's New" items={whatsNew} />
      </div>
      <div ref={sectionRef(sIdx++)}>
        <GenreRow items={genreCategories} />
      </div>
      <div ref={sectionRef(sIdx++)}>
        <MediaOutput />
      </div>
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
