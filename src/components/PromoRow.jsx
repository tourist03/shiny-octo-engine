import { useEffect, useRef, useState } from "react";
import DetailPage from "./DetailPage";

export default function PromoRow({
  title,
  items,
  sourcePage = "foryou",
  rowKey = "sponsored-row",
  immersiveState,
  onSponsoredFocus,
  onSponsoredBlur,
}) {
  const rowRef = useRef(null);
  const [detailCard, setDetailCard] = useState(null);
  const isActiveRow = immersiveState?.active && immersiveState.rowKey === rowKey;
  const activeItem = isActiveRow ? immersiveState?.item : null;
  const showBackgroundMedia = isActiveRow && immersiveState?.previewMode && activeItem;

  useEffect(() => {
    function onDetailNavigate(e) {
      setDetailCard({ card: e.detail.card, sourcePage: e.detail.sourcePage });
    }
    window.addEventListener("detail-navigate", onDetailNavigate);
    return () => window.removeEventListener("detail-navigate", onDetailNavigate);
  }, []);

  const handleRowBlur = (e) => {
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

  const openDetailPage = (item) => {
    onSponsoredBlur?.();
    setDetailCard({ card: item.qrData, sourcePage });
  };

  return (
    <>
      <div
        className={`section promo-row-shell ${isActiveRow ? "immersive-active" : ""} ${immersiveState?.previewMode && isActiveRow ? "preview-mode" : ""} ${immersiveState?.mediaMode && isActiveRow ? "media-mode" : ""}`}
        ref={rowRef}
        onBlurCapture={handleRowBlur}
      >
        {showBackgroundMedia && (
          <div className={`promo-row-bg-media ${immersiveState?.mediaMode ? "media-active" : ""}`} aria-hidden="true">
            <img
              src={activeItem.qrData?.image || activeItem.poster}
              alt=""
              loading="lazy"
            />
            <div className="promo-row-bg-media-wash" />
            <div className="promo-row-bg-media-label">
              {immersiveState?.mediaMode ? "Motion preview" : "Preview"}
            </div>
          </div>
        )}
        <div className="promo-row-stage-glow" />
        <div className="promo-row-stage-grid" />
        <div className="promo-row-stage-trace" />
        <div className="promo-row-content">
          <div className="section-header">
            <div className="section-title">{title}</div>
          </div>
          <div className={`content-row promo-content-row ${isActiveRow ? "immersive-active" : ""} ${immersiveState?.previewMode && isActiveRow ? "preview-mode" : ""}`}>
            {items.map((item, index) => {
              const isFocusedCard = isActiveRow && immersiveState?.item?.id === item.id;
              const stackIndex = isFocusedCard
                ? 0
                : items.filter((candidate) => candidate.id !== immersiveState?.item?.id).findIndex(
                    (candidate) => candidate.id === item.id
                  ) + 1;

              return (
                <div
                  key={item.id}
                  className={`promo-card ${isFocusedCard ? "immersive-card-active" : ""} ${isActiveRow ? "immersive-card" : ""}`}
                  tabIndex={0}
                  style={{
                    "--stack-order": stackIndex,
                    "--card-index": index,
                  }}
                  onFocus={(e) => {
                    onSponsoredFocus?.({ rowKey, sourcePage, item, itemIndex: index });
                    centerCardInRow(e.currentTarget);
                  }}
                  onClick={() => openDetailPage(item)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      openDetailPage(item);
                    }
                  }}
                >
                  <div className="promo-card-img-wrap">
                    <img className="promo-card-img" src={item.poster} alt={item.title} loading="lazy" />
                    <div className="promo-card-overlay" />
                    <div className="promo-badge">SPONSORED</div>
                  </div>
                  <div className="promo-card-info">
                    <div className="promo-card-title">{item.title}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      {detailCard && (
        <DetailPage
          card={detailCard.card}
          sourcePage={detailCard.sourcePage}
          onClose={() => setDetailCard(null)}
        />
      )}
    </>
  );
}
