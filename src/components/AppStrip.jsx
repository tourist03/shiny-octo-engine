import { atfApps, btfApps } from "../data/content";

export default function AppStrip() {
  return (
    <div className="section">
      <div className="app-strip-container">
        <div className="app-strip-atf">
          {atfApps.map((app) => (
            <div key={app.id} className="app-icon atf" tabIndex={0}>
              <div className="app-icon-img" style={{
                background: app.color,
                overflow: "hidden",
                border: "1px solid rgba(255,255,255,0.08)"
              }}>
                <img
                  src={app.img}
                  alt={app.name}
                  style={{ width: "100%", height: "100%", objectFit: "contain", borderRadius: 0, filter: "brightness(1.3)" }}
                  onError={(e) => { e.target.style.display = "none"; e.target.parentElement.textContent = app.name[0]; }}
                />
              </div>
              <div className="app-icon-label">{app.name}</div>
            </div>
          ))}
        </div>
        <div className="app-strip-divider" />
        <div className="app-strip-btf-scroll">
          {btfApps.map((app) => (
            <div key={app.id} className="app-icon" tabIndex={0}>
              <div className="app-icon-img"
                style={{
                  background: app.color,
                  overflow: "hidden",
                  border: "1px solid rgba(255,255,255,0.08)"
                }}>
                <img
                  src={app.img}
                  alt={app.name}
                  style={{ width: "100%", height: "100%", objectFit: "contain", borderRadius: 0 }}
                  onError={(e) => { e.target.style.display = "none"; e.target.parentElement.textContent = app.name[0]; }}
                />
              </div>
              <div className="app-icon-label">{app.name}</div>
            </div>
          ))}
        </div>
      </div>
    </div >
  );
}
