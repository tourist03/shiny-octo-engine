/* eslint-disable no-empty */
/* eslint-disable no-unused-vars */
import { useEffect, useRef, useCallback } from "react";

export default function useKeyNavigation(onHeroExpand, onHeroCollapse) {
  const sectionsRef = useRef([]);

  const registerSection = useCallback((index, element) => {
    if (element) {
      sectionsRef.current[index] = element;
    }
  }, []);

  useEffect(() => {
    let currentSection = 0;
    let currentItem = 0;
    let scrollTimer = null;
    let pendingScrollTarget = null;
    let featuredReturnFocus = null;

    function getItemsInSection(sectionIndex) {
      const section = sectionsRef.current[sectionIndex];
      if (!section) return [];
      return Array.from(section.querySelectorAll("[tabindex='0']"));
    }

    function scheduleScroll(el, options = {}) {
      pendingScrollTarget = el;
      if (scrollTimer) clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        if (pendingScrollTarget) {
          try {
            pendingScrollTarget.scrollIntoView({
              block: options.block || "nearest",
              inline: "nearest",
              behavior: options.behavior || "instant",
            });
          } catch (_) {}
          pendingScrollTarget = null;
        }
        scrollTimer = null;
      }, 80);
    }

    function focusItem(sectionIndex, itemIndex, options = {}) {
      const items = getItemsInSection(sectionIndex);
      if (items.length === 0) return false;
      const clampedItem = Math.max(0, Math.min(itemIndex, items.length - 1));
      currentSection = sectionIndex;
      currentItem = clampedItem;
      const el = items[clampedItem];
      el.focus({ preventScroll: true });
      scheduleScroll(el, options);
      return true;
    }

    function getFeaturedStage() {
      return document.querySelector("[data-featured-stage='true']");
    }

    function getFeaturedButtons() {
      const stage = getFeaturedStage();
      if (!stage) return [];
      return Array.from(stage.querySelectorAll("[data-featured-action='true']"));
    }

    function handleFeaturedNavigation(mappedKey, e) {
      const buttons = getFeaturedButtons();
      if (buttons.length === 0) return false;

      const activeEl = document.activeElement;
      const focusInFeatured = buttons.includes(activeEl);
      const mainContent = document.querySelector(".main-content");
      const focusInMainContent = activeEl && mainContent?.contains(activeEl);

      if (mappedKey === "ArrowUp" && !focusInFeatured && focusInMainContent) {
        try { e.preventDefault(); e.stopImmediatePropagation(); } catch (_) {}
        featuredReturnFocus = activeEl;
        buttons[0].focus({ preventScroll: true });
        scheduleScroll(buttons[0], { block: "nearest", behavior: "smooth" });
        return true;
      }

      if (!focusInFeatured) return false;

      if (mappedKey === "ArrowLeft" || mappedKey === "ArrowRight") {
        try { e.preventDefault(); e.stopImmediatePropagation(); } catch (_) {}
        const currentIndex = Math.max(0, buttons.indexOf(activeEl));
        const nextIndex = mappedKey === "ArrowRight"
          ? Math.min(buttons.length - 1, currentIndex + 1)
          : Math.max(0, currentIndex - 1);
        buttons[nextIndex]?.focus({ preventScroll: true });
        return true;
      }

      if (
        mappedKey === "ArrowDown" ||
        mappedKey === "Back" ||
        mappedKey === "Backspace" ||
        mappedKey === "Escape" ||
        mappedKey === "XF86Back"
      ) {
        try { e.preventDefault(); e.stopImmediatePropagation(); } catch (_) {}
        if (featuredReturnFocus && document.contains(featuredReturnFocus)) {
          featuredReturnFocus.focus({ preventScroll: true });
        }
        return true;
      }

      if (mappedKey === "Enter") {
        try { e.preventDefault(); e.stopImmediatePropagation(); } catch (_) {}
        activeEl.click();
        return true;
      }

      return false;
    }

    function handleKeyDown(e) {
      // If any overlay is open, do nothing — let the overlay handle all keys
      if (window.__detailPageOpen) return;
      if (document.getElementById("qr-modal-overlay")) return;
      if (document.getElementById("notif-popup-overlay")) return;

      const key = e.key;
      const tizenKeyMap = {
        37: "ArrowLeft",
        38: "ArrowUp",
        39: "ArrowRight",
        40: "ArrowDown",
        13: "Enter",
        10009: "Back",
        10182: "Exit",
      };

      const mappedKey = tizenKeyMap[e.keyCode] || key;

      if (handleFeaturedNavigation(mappedKey, e)) return;

      if (
        mappedKey === "Back" ||
        mappedKey === "Backspace" ||
        mappedKey === "Escape" ||
        mappedKey === "XF86Back"
      ) {
        try { e.preventDefault(); } catch (_) {}
        if (window.tizen && window.tizen.application) {
          window.tizen.application.getCurrentApplication().exit();
        } else {
          if (confirm("Exit the app?")) {
            window.close();
          }
        }
        return;
      }

      if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Enter"].includes(mappedKey)) return;

      try { e.preventDefault(); } catch (_) {}
      try { e.stopPropagation(); } catch (_) {}

      const totalSections = sectionsRef.current.filter(Boolean).length;

      switch (mappedKey) {
        case "ArrowRight": {
          const items = getItemsInSection(currentSection);
          if (currentItem < items.length - 1) {
            focusItem(currentSection, currentItem + 1, { block: "nearest", behavior: "instant" });
          }
          break;
        }
        case "ArrowLeft": {
          if (currentItem > 0) {
            focusItem(currentSection, currentItem - 1, { block: "nearest", behavior: "instant" });
          }
          break;
        }
        case "ArrowDown": {
          if (currentSection === 0 && onHeroCollapse) {
            onHeroCollapse();
          }
          for (let i = currentSection + 1; i < totalSections; i++) {
            const items = getItemsInSection(i);
            if (items.length > 0) {
              const targetItem = Math.min(currentItem, items.length - 1);
              focusItem(i, targetItem, { block: "center", behavior: "smooth" });
              break;
            }
          }
          break;
        }
        case "ArrowUp": {
          if (currentSection === 1 && onHeroExpand) {
            onHeroExpand();
          }
          if (currentSection === 0) {
            if (onHeroExpand) onHeroExpand();
            break;
          }
          for (let i = currentSection - 1; i >= 0; i--) {
            const items = getItemsInSection(i);
            if (items.length > 0) {
              const targetItem = Math.min(currentItem, items.length - 1);
              focusItem(i, targetItem, { block: "center", behavior: "smooth" });
              if (i === 0 && onHeroExpand) onHeroExpand();
              break;
            }
          }
          break;
        }
        case "Enter": {
          const items = getItemsInSection(currentSection);
          if (items[currentItem]) {
            items[currentItem].click();
          }
          break;
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown, true);

    if (window.tizen && window.tizen.tvinputdevice) {
      try {
        ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Enter", "Return"].forEach((k) => {
          try { window.tizen.tvinputdevice.registerKey(k); } catch (_) {}
        });
      } catch (_) {}
    }

    return () => {
      window.removeEventListener("keydown", handleKeyDown, true);
      if (scrollTimer) clearTimeout(scrollTimer);
    };
  }, [onHeroExpand, onHeroCollapse]);

  return { registerSection };
}
