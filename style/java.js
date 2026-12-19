/* Stredneba Records — independent, non-blocking page enhancements. */
(() => {
  "use strict";

  function listenMedia(query, listener) {
    if (query.addEventListener) query.addEventListener("change", listener);
    else query.addListener(listener);
  }

  function initTheme() {
    const root = document.documentElement;
    const base = document.getElementById("theme-style");
    const responsive = document.getElementById("theme-responsive");
    const meta = document.querySelector('meta[name="theme-color"]');

    function updateTheme() {
      const hour = new Date().getHours();
      const dark = hour >= 20 || hour < 8;
      const theme = dark ? "dark" : "light";
      if (root.dataset.theme === theme) return;
      base.setAttribute("href", dark ? "style/style-dark.css" : "style/style.css");
      responsive.setAttribute("href", dark ? "style/responsive-dark.css" : "style/responsive.css");
      meta.content = dark ? "#0a0a0a" : "#fafafa";
      root.dataset.theme = theme;
    }
    updateTheme();
    window.setInterval(updateTheme, 60000);
    window.addEventListener("focus", updateTheme);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) updateTheme();
    });
  }

  function initNavigation() {
    const button = document.getElementById("menuButton");
    const links = document.getElementById("navLinks");
    const mobile = window.matchMedia("(max-width: 850px)");
    if (!button || !links) return;

    function setOpen(open, returnFocus = false) {
      links.classList.toggle("open", open);
      button.classList.toggle("active", open);
      button.setAttribute("aria-expanded", String(open));
      button.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
      if (returnFocus) button.focus();
    }
    button.addEventListener("click", () => setOpen(!links.classList.contains("open")));
    links.querySelectorAll("a").forEach(link => link.addEventListener("click", () => setOpen(false)));
    document.addEventListener("click", event => {
      if (links.classList.contains("open") && !links.contains(event.target) && !button.contains(event.target)) setOpen(false);
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && links.classList.contains("open")) setOpen(false, true);
    });
    listenMedia(mobile, () => setOpen(false));
    setOpen(false);
    document.documentElement.classList.add("nav-ready");
  }

  function initMarquee(trackSelector, groupId, durationProperty) {
    const track = document.querySelector(trackSelector);
    const group = document.getElementById(groupId);
    if (!track || !group) return;
    const copy = group.cloneNode(true);
    copy.removeAttribute("id");
    copy.classList.add("clone");
    copy.setAttribute("aria-hidden", "true");
    track.appendChild(copy);

    function measure() {
      const width = group.getBoundingClientRect().width;
      if (width > 0) track.style.setProperty(durationProperty, Math.max(12, width / 35) + "s");
    }
    if ("ResizeObserver" in window) new ResizeObserver(measure).observe(group);
    else window.addEventListener("resize", measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    track.classList.add("marquee-ready");
    measure();
  }

  function initCatalogue() {
    const grid = document.getElementById("catalogueGrid");
    const archive = document.querySelector(".release-grid-archive");
    const accordion = document.querySelector(".release-accordion");
    const controls = document.querySelector(".catalogue-controls");
    if (!grid || !archive || !accordion || !controls) return;
    const archiveCards = Array.from(archive.children);
    const prev = controls.querySelector(".catalogue-prev");
    const next = controls.querySelector(".catalogue-next");
    const position = controls.querySelector(".catalogue-position");
    const mobile = window.matchMedia("(max-width: 700px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let desktopOpen = accordion.open;
    let isMobile = false;

    const cards = () => Array.from(grid.children).filter(el => el.classList.contains("release-card"));
    const offset = card => card.getBoundingClientRect().left - grid.getBoundingClientRect().left + grid.scrollLeft;
    const maxScroll = () => Math.max(0, grid.scrollWidth - grid.clientWidth);

    function currentIndex() {
      const items = cards();
      if (maxScroll() > 0 && grid.scrollLeft >= maxScroll() - 3) return items.length - 1;
      return items.reduce((best, item, i) => Math.abs(offset(item) - grid.scrollLeft) < Math.abs(offset(items[best]) - grid.scrollLeft) ? i : best, 0);
    }

    function updateControls() {
      if (!isMobile) return;
      const index = currentIndex();
      const label = (index + 1) + " / " + cards().length;
      if (position.textContent !== label) position.textContent = label;
      prev.disabled = grid.scrollLeft <= 3;
      next.disabled = grid.scrollLeft >= maxScroll() - 3;
    }
    let scrollTimer;
    grid.addEventListener("scroll", () => {
      window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(updateControls, 100);
    }, {
      passive: true
    });

    function goTo(index) {
      const items = cards();
      const target = items[Math.max(0, Math.min(index, items.length - 1))];
      if (!target) return;
      grid.scrollTo({
        left: Math.min(maxScroll(), offset(target)),
        behavior: reduced.matches ? "auto" : "smooth"
      });
    }
    prev.addEventListener("click", () => goTo(currentIndex() - 1));
    next.addEventListener("click", () => goTo(currentIndex() + 1));
    grid.addEventListener("keydown", event => {
      if (!isMobile || event.target !== grid) return;
      const indexes = {
        ArrowLeft: currentIndex() - 1,
        ArrowRight: currentIndex() + 1,
        Home: 0,
        End: cards().length - 1
      };
      if (Object.prototype.hasOwnProperty.call(indexes, event.key)) {
        event.preventDefault();
        goTo(indexes[event.key]);
      }
    });

    function updateLayout() {
      if (mobile.matches) {
        if (!isMobile) desktopOpen = accordion.open;
        archiveCards.forEach(card => grid.appendChild(card));
        grid.tabIndex = 0;
        grid.setAttribute("role", "region");
        grid.setAttribute("aria-label", "Music releases. Use left and right arrow keys to browse.");
        controls.hidden = false;
        isMobile = true;
      } else {
        archiveCards.forEach(card => archive.appendChild(card));
        accordion.open = desktopOpen;
        grid.removeAttribute("tabindex");
        grid.removeAttribute("role");
        grid.setAttribute("aria-label", "Music releases");
        controls.hidden = true;
        isMobile = false;
        grid.scrollLeft = 0;
      }
      requestAnimationFrame(updateControls);
    }
    accordion.addEventListener("toggle", () => {
      if (!isMobile) {
        desktopOpen = accordion.open;
        accordion.querySelector("summary span").textContent = accordion.open ? "Show fewer releases" : "View all releases";
      }
    });
    updateLayout();
    document.documentElement.classList.add("catalogue-ready");
    listenMedia(mobile, updateLayout);
    if ("ResizeObserver" in window) new ResizeObserver(updateControls).observe(grid);
    else window.addEventListener("resize", updateControls);
  }

  function initFAQ() {
    document.querySelectorAll(".faq-item").forEach(item => {
      const question = item.querySelector(".faq-question");
      const answer = item.querySelector(".faq-answer");
      if (!question || !answer) return;
      answer.setAttribute("aria-hidden", "true");
      question.addEventListener("click", () => {
        const open = item.classList.toggle("active");
        question.setAttribute("aria-expanded", String(open));
        answer.setAttribute("aria-hidden", String(!open));
      });
    });
    document.documentElement.classList.add("faq-ready");
  }

  function initPricing() {
    const card = document.querySelector(".services-offer-card");
    if (!card) return;
    const plans = {
      essential: {
        price: "€120",
        period: "/ month",
        caption: "Creative support for independent artists",
        title: "Build your musical foundation",
        subtitle: "Up to 3 hours of creative support monthly",
        progress: "30%",
        terms: "Includes up to 3 hours of creative support per month. Additional work can be arranged separately.",
        button: "Get started",
        subject: "Essential Membership Inquiry",
        features: [
          "Creative consultation and direction",
          "Songwriting feedback and development",
          "Recording guidance",
          "Release planning and support",
          "Digital distribution guidance"
        ]
      },

      studio: {
        price: "€35",
        period: "/ hour",
        caption: "Flexible studio and production services",
        title: "Your music. Your session.",
        subtitle: "Pay only for the time you book",
        progress: "60%",
        terms: "Hourly service. Session scope and availability are agreed upon before booking.",
        button: "Book a session",
        subject: "Studio Session Inquiry",
        features: [
          "Recording sessions",
          "Vocal and instrumental tracking",
          "Music production and arrangement",
          "Editing and sound design",
          "Mixing and mastering",
          "Individual studio consultation"
        ]
      },

      complete: {
        price: "€350",
        period: "/ month",
        caption: "One complete creative partnership",
        title: "Everything your music needs",
        subtitle: "Up to 10 hours of creative work monthly",
        progress: "100%",
        terms: "Includes up to 10 hours of combined creative and production work per month. Additional work can be arranged separately.",
        button: "Let's work",
        subject: "Complete Membership Inquiry",
        features: [
          "Songwriting and composition",
          "Recording and studio sessions",
          "Music production and arrangement",
          "Mixing and mastering",
          "Visual identity and artwork",
          "Digital distribution and release support",
          "Creative direction and collaboration"
        ]
      }
    };

    const buttons = Array.from(card.querySelectorAll(".services-plan-option"));
    const price = card.querySelector(".services-price-value");
    const period = card.querySelector(".services-period");
    const caption = card.querySelector(".services-price-caption");
    const title = card.querySelector(".services-plan-title");
    const subtitle = card.querySelector(".services-plan-subtitle");
    const progress = card.querySelector(".services-progress span");
    const includes = card.querySelector(".services-offer-includes");
    const terms = card.querySelector(".services-offer-terms");
    const contact = card.querySelector(".services-offer-button");

    function selectPlan(name) {
      const plan = plans[name];
      if (!plan) return;
      const index = buttons.findIndex(button => button.dataset.plan === name);
      card.querySelector(".services-plan-switch").style.setProperty("--active-index", index);
      buttons.forEach(button => {
        const selected = button.dataset.plan === name;
        button.classList.toggle("is-active", selected);
        button.setAttribute("aria-pressed", String(selected));
      });
      price.textContent = plan.price;
      period.textContent = plan.period;
      caption.textContent = plan.caption;
      title.textContent = plan.title;
      subtitle.textContent = plan.subtitle;
      progress.style.width = plan.progress;
      terms.textContent = plan.terms;

      const items = plan.features.map(feature => {
        const row = document.createElement("div");
        row.className = "services-offer-item";
        const mark = document.createElement("span");
        mark.className = "services-check";
        mark.setAttribute("aria-hidden", "true");
        const label = document.createElement("span");
        label.textContent = feature;
        row.append(mark, label);
        return row;
      });
      includes.replaceChildren(...items);
      contact.textContent = plan.button;
      contact.href = "mailto:strednebarecords@gmail.com?subject=" + encodeURIComponent(plan.subject);
    }
    buttons.forEach(button => {
      button.addEventListener("click", () => selectPlan(button.dataset.plan));
    });
    selectPlan("complete");
    document.documentElement.classList.add("pricing-ready");
  }

  // Each enhancement runs once, independently of externally hosted fonts and icons.
  function init() {
    initTheme();
    initNavigation();
    initCatalogue();
    initFAQ();
    initPricing();
    initMarquee(".distribution-track", "distributionLogos", "--marquee-duration");
    initMarquee(".footer-marquee-track", "footerDistributionLogos", "--footer-marquee-duration");
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, {
    once: true
  });
  else init();
})();
