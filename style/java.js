
document.addEventListener("DOMContentLoaded", async () => {

   /* =========================================
   MOBILE NAVIGATION
========================================= */

const menuButton = document.getElementById("menuButton");
const navLinks = document.getElementById("navLinks");

function closeMenu() {
    if (!menuButton || !navLinks) return;

    navLinks.classList.remove("open");
    menuButton.classList.remove("active");

    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open navigation");

    document.body.classList.remove("menu-open");
}

if (menuButton && navLinks) {

    menuButton.addEventListener("click", () => {
        const isOpen = navLinks.classList.toggle("open");

        menuButton.classList.toggle("active", isOpen);

        menuButton.setAttribute("aria-expanded", String(isOpen));
        menuButton.setAttribute(
            "aria-label",
            isOpen ? "Close navigation" : "Open navigation"
        );

        document.body.classList.toggle("menu-open", isOpen);
    });

    navLinks.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", event => {
        if (
            navLinks.classList.contains("open") &&
            !navLinks.contains(event.target) &&
            !menuButton.contains(event.target)
        ) {
            closeMenu();
        }
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") closeMenu();
    });
}


    /* =========================================
       CURRENT YEAR
    ========================================= */

    const year = document.getElementById("year");

    if (year) {
        year.textContent = new Date().getFullYear();
    }


    /* =========================================
       SCROLL REVEAL
    ========================================= */

    if ("IntersectionObserver" in window) {

        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("visible");
                        observer.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.12,
                rootMargin: "0px 0px -30px 0px"
            }
        );

        document.querySelectorAll(".reveal").forEach(element => {
            revealObserver.observe(element);
        });

    } else {
        document.querySelectorAll(".reveal").forEach(element => {
            element.classList.add("visible");
        });
    }


    /* =========================================
       DISTRIBUTION MARQUEE — HERO
    ========================================= */

    const platforms = [
        { name: "Spotify", icon: "spotify" },
        { name: "Apple Music", icon: "applemusic" },
        { name: "YouTube Music", icon: "youtubemusic" },
        { name: "Amazon Music", icon: "amazonmusic" },
        { name: "Deezer", icon: "deezer" },
        { name: "TIDAL", icon: "tidal" },
        { name: "Bandcamp", icon: "bandcamp" },
        { name: "TikTok", icon: "tiktok" },
        { name: "Instagram", icon: "instagram" },
        { name: "YouTube", icon: "youtube" },
        { name: "Facebook", icon: "facebook" },
        { name: "Audiomack", icon: "audiomack" },
        { name: "Pandora", icon: "pandora" },
        { name: "iHeartRadio", icon: "iheartradio" }
    ];

    const track = document.querySelector(".distribution-track");
    const logoContainer = document.getElementById("distributionLogos");

    if (track && logoContainer) {

        platforms.forEach(platform => {

            const item = document.createElement("div");
            item.className = "distribution-logo";

            const icon = document.createElement("iconify-icon");
            icon.setAttribute("icon", `simple-icons:${platform.icon}`);
            icon.setAttribute("aria-hidden", "true");

            const name = document.createElement("span");
            name.textContent = platform.name;

            item.append(icon, name);
            logoContainer.appendChild(item);

        });

        await document.fonts.ready;
        await new Promise(resolve => requestAnimationFrame(resolve));

        const clone = logoContainer.cloneNode(true);

        clone.removeAttribute("id");
        clone.classList.add("clone");
        clone.setAttribute("aria-hidden", "true");

        track.appendChild(clone);

        const sequenceWidth = logoContainer.getBoundingClientRect().width;
        const duration = sequenceWidth / 35;

        track.style.setProperty(
            "--marquee-duration",
            `${duration}s`
        );
    }


    /* =========================================
       FOOTER DISTRIBUTION MARQUEE
    ========================================= */

    const footerPlatforms = [
        { name: "Spotify", icon: "spotify" },
        { name: "Apple Music", icon: "applemusic" },
        { name: "YouTube Music", icon: "youtubemusic" },
        { name: "Amazon Music", icon: "amazonmusic" },
        { name: "Deezer", icon: "deezer" },
        { name: "TIDAL", icon: "tidal" },
        { name: "Bandcamp", icon: "bandcamp" },
        { name: "TikTok", icon: "tiktok" },
        { name: "Instagram", icon: "instagram" },
        { name: "YouTube", icon: "youtube" },
        { name: "Facebook", icon: "facebook" },
        { name: "Audiomack", icon: "audiomack" },
        { name: "Pandora", icon: "pandora" },
        { name: "iHeartRadio", icon: "iheartradio" }
    ];

    const footerTrack = document.querySelector(".footer-marquee-track");
    const footerLogoContainer = document.getElementById("footerDistributionLogos");

    if (footerTrack && footerLogoContainer) {

        footerPlatforms.forEach(platform => {

            const item = document.createElement("div");
            item.className = "footer-marquee-logo";

            const icon = document.createElement("iconify-icon");
            icon.setAttribute("icon", `simple-icons:${platform.icon}`);
            icon.setAttribute("aria-hidden", "true");

            const name = document.createElement("span");
            name.textContent = platform.name;

            item.append(icon, name);
            footerLogoContainer.appendChild(item);

        });

        await document.fonts.ready;
        await new Promise(resolve => requestAnimationFrame(resolve));

        const footerClone = footerLogoContainer.cloneNode(true);

        footerClone.removeAttribute("id");
        footerClone.classList.add("clone");
        footerClone.setAttribute("aria-hidden", "true");

        footerTrack.appendChild(footerClone);

        const footerSequenceWidth = footerLogoContainer.getBoundingClientRect().width;
        const footerDuration = footerSequenceWidth / 35;

        footerTrack.style.setProperty(
            "--footer-marquee-duration",
            `${footerDuration}s`
        );
    }


    /* =========================================
       RELEASES — RESPONSIVE CARD REORDERING
    ========================================= */

    const releaseGrid = document.querySelector(
        ".release-grid:not(.release-grid-archive)"
    );

    const archiveGrid = document.querySelector(".release-grid-archive");

    if (releaseGrid && archiveGrid) {

        const archiveCards = Array.from(archiveGrid.children)
            .filter(element => element.classList.contains("release-card"));

        const releaseMedia = window.matchMedia("(max-width: 700px)");

        function updateReleaseLayout() {

            if (releaseMedia.matches) {

                archiveCards.forEach(card => {
                    card.style.opacity = "1";
                    card.style.transform = "none";
                    card.style.animation = "none";

                    releaseGrid.appendChild(card);
                });

            } else {

                archiveCards.forEach(card => {
                    card.style.removeProperty("opacity");
                    card.style.removeProperty("transform");
                    card.style.removeProperty("animation");

                    archiveGrid.appendChild(card);
                });

            }
        }

        updateReleaseLayout();

        if (releaseMedia.addEventListener) {
            releaseMedia.addEventListener("change", updateReleaseLayout);
        } else {
            releaseMedia.addListener(updateReleaseLayout);
        }
    }


    /* =========================================
       RELEASE ARCHIVE — RESPONSIVE ACCORDION
    ========================================= */

    const releaseAccordion = document.querySelector(".release-accordion");

    if (releaseAccordion) {

        const releaseMedia = window.matchMedia("(max-width: 700px)");

        const updateReleaseAccordion = () => {
            releaseAccordion.open = releaseMedia.matches;
        };

        updateReleaseAccordion();

        if (releaseMedia.addEventListener) {
            releaseMedia.addEventListener("change", updateReleaseAccordion);
        } else {
            releaseMedia.addListener(updateReleaseAccordion);
        }
    }

});


/* =========================================
   FAQ ACCORDION
========================================= */

document.querySelectorAll(".faq-item").forEach(item => {

    const question = item.querySelector(".faq-question");

    if (!question) return;

    question.addEventListener("click", () => {

        const isOpen = item.classList.contains("active");

        item.classList.toggle("active", !isOpen);
        question.setAttribute("aria-expanded", String(!isOpen));

    });
	
	
document.addEventListener("DOMContentLoaded", () => {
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

  const buttons = card.querySelectorAll(".services-plan-option");
  const price = card.querySelector(".services-price-value");
  const period = card.querySelector(".services-period");
  const caption = card.querySelector(".services-price-caption");
  const title = card.querySelector(".services-plan-title");
  const subtitle = card.querySelector(".services-plan-subtitle");
  const progress = card.querySelector(".services-progress span");
  const includes = card.querySelector(".services-offer-includes");
  const terms = card.querySelector(".services-offer-terms");
  const contact = card.querySelector(".services-offer-button");

  function selectPlan(planName) {
    const plan = plans[planName];

    if (!plan) return;
	  
	  const planIndex = ["essential", "studio", "complete"].indexOf(planName);
card.querySelector(".services-plan-switch")
    .style.setProperty("--active-index", planIndex);

    buttons.forEach(button => {
      const selected = button.dataset.plan === planName;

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

    includes.innerHTML = plan.features.map(feature => `
      <div class="services-offer-item">
        <span class="services-check"></span>
        <span>${feature}</span>
      </div>
    `).join("");

    contact.textContent = plan.button;
    contact.href =
      "mailto:strednebarecords@gmail.com?subject=" +
      encodeURIComponent(plan.subject);
  }

  buttons.forEach(button => {
    button.addEventListener("click", () => {
      selectPlan(button.dataset.plan);
    });
  });

  selectPlan("complete");
});


function updateTheme() {
    const hour = new Date().getHours();
    const isDark = hour >= 20	 || hour < 8;

    document.getElementById("theme-style").href =
        isDark ? "style/style-dark.css" : "style/style.css";

    document.getElementById("theme-responsive").href =
        isDark ? "style/responsive-dark.css" : "style/responsive.css";

    document.querySelector('meta[name="theme-color"]').content =
        isDark ? "#0a0a0a" : "#fafafa";
}

updateTheme();

setInterval(updateTheme, 60000);

	

});
