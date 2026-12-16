(() => {
  "use strict";

  const CONFIG = {
    github: "https://github.com/harshitha2217",
    email: "harshithaappu22@gmail.com",
    projects: {
      cicd: {
        repo: "https://github.com/harshitha2217/ecommerce-app",
        demo: "",
      },
      pothole: {
        repo: "",
        demo: "",
      },
      "student-hub": {
        repo: "https://github.com/harshitha2217/Student_Hub",
        demo: "https://studentapp-uzzxhzi9pxs44othyqtxqv.streamlit.app/",
      },
      "employee-zone": {
        repo: "https://github.com/harshitha2217/Employee_Zone",
        demo: "https://employeezone-fgpqtxgz9s3qxz66mfvsxq.streamlit.app/",
      },
      "sales-hub": {
        repo: "https://github.com/harshitha2217/Sales_Hub",
        demo: "https://salesapp-b2oz5wuzpnkqkdrcq7sdyw.streamlit.app/",
      },
    },
  };

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());

  const githubLinks = $$("[data-github]");
  githubLinks.forEach((link) => {
    if (CONFIG.github) {
      link.href = CONFIG.github;
      link.hidden = false;
    } else {
      link.hidden = true;
      link.removeAttribute("href");
    }
  });

  $$("[data-project]").forEach((card) => {
    const project = CONFIG.projects[card.dataset.project];
    if (!project) return;

    const repo = $("[data-project-repo]", card);
    const demo = $("[data-project-demo]", card);

    if (repo) {
      if (project.repo) {
        repo.href = project.repo;
        repo.hidden = false;
      } else {
        repo.hidden = true;
      }
    }

    if (demo) {
      if (project.demo) {
        demo.href = project.demo;
        demo.hidden = false;
      } else {
        demo.hidden = true;
      }
    }
  });

  const navToggle = $("#navToggle");
  const navPanel = $("#navPanel");

  if (navToggle && navPanel) {
    const setMenu = (open) => {
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
      navPanel.classList.toggle("is-open", open);
      document.body.classList.toggle("menu-open", open);
    };

    const isOpen = () => navToggle.getAttribute("aria-expanded") === "true";

    navToggle.addEventListener("click", () => setMenu(!isOpen()));

    $$("a", navPanel).forEach((link) => {
      link.addEventListener("click", () => setMenu(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && isOpen()) {
        setMenu(false);
        navToggle.focus();
      }
    });

    document.addEventListener("click", (event) => {
      if (isOpen() && !navPanel.contains(event.target) && !navToggle.contains(event.target)) {
        setMenu(false);
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 980 && isOpen()) setMenu(false);
    });
  }

  const header = $("#siteHeader");
  const scrollProgress = $("#scrollProgress");
  const backToTop = $("#backToTop");
  const navLinks = $$(".nav-link");
  const spySections = navLinks
    .map((link) => {
      const hash = link.getAttribute("href");
      if (!hash || !hash.startsWith("#")) return null;
      const section = document.getElementById(hash.slice(1));
      return section ? { link, section } : null;
    })
    .filter(Boolean);

  let activeSectionId = "";

  const setActiveLink = (id) => {
    if (!id || id === activeSectionId) return;
    activeSectionId = id;

    navLinks.forEach((link) => {
      const active = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("is-active", active);
      if (active) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  let frameQueued = false;

  const updateOnScroll = () => {
    const y = window.scrollY;

    if (header) header.classList.toggle("is-scrolled", y > 8);
    if (backToTop) backToTop.classList.toggle("is-visible", y > 520);

    if (scrollProgress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(y / max, 1) : 0;
      scrollProgress.style.transform = `scaleX(${progress})`;
    }

    if (spySections.length) {
      const offset = (header ? header.offsetHeight : 78) + 130;
      let currentId = spySections[0].section.id;

      spySections.forEach(({ section }) => {
        if (section.getBoundingClientRect().top <= offset) currentId = section.id;
      });

      const atBottom = y + window.innerHeight >= document.documentElement.scrollHeight - 2;
      if (atBottom) currentId = spySections[spySections.length - 1].section.id;

      setActiveLink(currentId);
    }

    frameQueued = false;
  };

  const onScroll = () => {
    if (frameQueued) return;
    frameQueued = true;
    window.requestAnimationFrame(updateOnScroll);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  updateOnScroll();

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  const revealItems = $$("[data-reveal]");

  if (!revealItems.length) {
  } else if (reduceMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-revealed"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -7% 0px" }
    );

    revealItems.forEach((item) => revealObserver.observe(item));
  }

  if (window.matchMedia("(pointer: fine)").matches && !reduceMotion) {
    $$("[data-spotlight]").forEach((card) => {
      let queued = false;
      let pointerX = 0;
      let pointerY = 0;

      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        pointerX = event.clientX - rect.left;
        pointerY = event.clientY - rect.top;

        if (queued) return;
        queued = true;

        window.requestAnimationFrame(() => {
          card.style.setProperty("--mx", `${pointerX}px`);
          card.style.setProperty("--my", `${pointerY}px`);
          queued = false;
        });
      });

      card.addEventListener("pointerleave", () => {
        card.style.removeProperty("--mx");
        card.style.removeProperty("--my");
      });
    });
  }

  const typedText = $("#typedText");

  if (typedText) {
    const roles = [
      "Python Full Stack Developer",
      "Django Developer",
      "Machine Learning Enthusiast",
      "CI/CD & DevOps Learner",
    ];

    if (reduceMotion) {
      typedText.textContent = roles[0];
    } else {
      let roleIndex = 0;
      let charIndex = 0;
      let deleting = false;

      const tick = () => {
        const role = roles[roleIndex];

        if (!deleting) {
          charIndex += 1;
          typedText.textContent = role.slice(0, charIndex);

          if (charIndex === role.length) {
            deleting = true;
            window.setTimeout(tick, 1700);
            return;
          }
        } else {
          charIndex -= 1;
          typedText.textContent = role.slice(0, charIndex);

          if (charIndex === 0) {
            deleting = false;
            roleIndex = (roleIndex + 1) % roles.length;
          }
        }

        window.setTimeout(tick, deleting ? 38 : 74);
      };

      window.setTimeout(tick, 500);
    }
  }

  const fallbackCopy = (text) => {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();

    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch (error) {
      copied = false;
    }

    area.remove();
    return copied;
  };

  $$("[data-copy]").forEach((button) => {
    button.addEventListener("click", async () => {
      const value = button.dataset.copy;
      if (!value) return;

      const original = button.textContent;
      let copied = false;

      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(value);
          copied = true;
        } else {
          copied = fallbackCopy(value);
        }
      } catch (error) {
        copied = fallbackCopy(value);
      }

      button.textContent = copied ? "Copied" : "Copy failed";
      button.setAttribute("aria-label", copied ? "Email address copied" : "Copy failed, please copy manually");

      window.setTimeout(() => {
        button.textContent = original;
        button.setAttribute("aria-label", "Copy email address");
      }, 1900);
    });
  });

  const projectModal = $("#projectModal");
  const projectModalTitle = $("#projectModalTitle");
  const projectModalKicker = $("#projectModalKicker");
  const projectModalDesc = $("#projectModalDesc");
  const projectModalTags = $("#projectModalTags");
  const projectModalActions = $("#projectModalActions");
  const projectModalMedia = $("#projectModalMedia");
  const projectModalClose = $("#projectModalClose");
  let lastProjectTrigger = null;

  const closeProjectModal = () => {
    if (!projectModal) return;
    projectModal.classList.remove("is-open");
    projectModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    if (lastProjectTrigger) lastProjectTrigger.focus({ preventScroll: true });
  };

  const openProjectModal = (card) => {
    if (!projectModal || !card) return;
    lastProjectTrigger = card;

    const title = card.querySelector("h3")?.textContent?.trim() || "Project";
    const desc = card.querySelector(".project-body p")?.textContent?.trim() || "";
    const creds = card.querySelector(".project-demo-creds")?.textContent?.trim() || "";
    const meta = [...card.querySelectorAll(".project-meta span")].map((s) => s.textContent.trim()).filter(Boolean);
    const tags = [...card.querySelectorAll(".project-tags li")].map((li) => li.textContent.trim()).filter(Boolean);
    const visual = card.querySelector(".project-visual");
    const repo = card.querySelector("[data-project-repo]");
    const demo = card.querySelector("[data-project-demo]");
    const ask = [...card.querySelectorAll(".project-actions a")].find((a) => !a.hasAttribute("data-project-repo") && !a.hasAttribute("data-project-demo") && !a.hasAttribute("data-project-details"));

    projectModalKicker.textContent = meta.join(" · ");
    projectModalTitle.textContent = title;
    projectModalDesc.textContent = creds ? `${desc}\n\nDemo login: ${creds}` : desc;

    projectModalTags.innerHTML = "";
    tags.forEach((tag) => {
      const li = document.createElement("li");
      li.textContent = tag;
      projectModalTags.appendChild(li);
    });

    projectModalMedia.innerHTML = "";
    if (visual) {
      const clone = visual.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      projectModalMedia.appendChild(clone);
    }

    projectModalActions.innerHTML = "";
    if (repo) {
      const a = repo.cloneNode(true);
      a.hidden = false;
      a.className = "btn btn-primary btn-sm";
      a.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-github"></use></svg> View on GitHub';
      projectModalActions.appendChild(a);
    }
    if (demo && !demo.hidden && demo.getAttribute("href") && demo.getAttribute("href") !== "#") {
      const a = demo.cloneNode(true);
      a.hidden = false;
      a.className = "btn btn-ghost btn-sm";
      a.innerHTML = 'Live Demo <svg class="icon" aria-hidden="true"><use href="#i-arrow-up-right"></use></svg>';
      projectModalActions.appendChild(a);
    }
    if (ask) {
      const a = ask.cloneNode(true);
      a.className = "btn btn-ghost btn-sm";
      a.innerHTML = 'Ask about this project <svg class="icon" aria-hidden="true"><use href="#i-arrow-right"></use></svg>';
      projectModalActions.appendChild(a);
    }

    projectModal.classList.add("is-open");
    projectModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    projectModalClose?.focus({ preventScroll: true });
  };

  $$(".project-card").forEach((card) => {
    card.classList.add("is-clickable");
    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `Open project details: ${card.querySelector("h3")?.textContent?.trim() || "project"}`);

    card.addEventListener("click", (event) => {
      if (event.target.closest("[data-project-details]")) {
        openProjectModal(card);
        return;
      }
      if (event.target.closest("a, button, input, textarea, select, label")) return;
      openProjectModal(card);
    });

    card.addEventListener("keydown", (event) => {
      if (event.target.closest("a, button, input, textarea, select")) return;
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openProjectModal(card);
      }
    });
  });

  projectModalClose?.addEventListener("click", closeProjectModal);
  projectModal?.addEventListener("click", (event) => {
    if (event.target.closest("[data-modal-close]")) closeProjectModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && projectModal?.classList.contains("is-open")) closeProjectModal();
  });

  const form = $("#contactForm");

  if (form) {
    const status = $("#formStatus");
    const fields = ["name", "email", "subject", "message"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    const rules = {
      name: (value) => (value.trim().length >= 2 ? "" : "Please enter your name (at least 2 characters)."),
      email: (value) =>
        /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()) ? "" : "Please enter a valid email address.",
      subject: (value) => (value.trim().length >= 3 ? "" : "Please add a short subject."),
      message: (value) => (value.trim().length >= 10 ? "" : "Please write a message of at least 10 characters."),
    };

    const setFieldError = (input, message) => {
      const wrap = input.closest(".form-field");
      const error = document.getElementById(`${input.id}-error`);

      if (wrap) wrap.classList.toggle("is-invalid", Boolean(message));
      input.setAttribute("aria-invalid", message ? "true" : "false");
      if (error) error.textContent = message;
    };

    const validate = (input) => {
      const rule = rules[input.id];
      if (!rule) return "";
      return rule(input.value);
    };

    const setStatus = (message, type) => {
      if (!status) return;
      status.textContent = message;
      status.classList.remove("is-info", "is-error");
      if (type) status.classList.add(type);
    };

    const wrapInvalid = (input) => {
      const wrap = input.closest(".form-field");
      return Boolean(wrap && wrap.classList.contains("is-invalid"));
    };

    fields.forEach((input) => {
      input.addEventListener("input", () => {
        if (wrapInvalid(input)) {
          setFieldError(input, validate(input));
        }
      });

      input.addEventListener("blur", () => {
        if (input.value.trim() !== "") {
          setFieldError(input, validate(input));
        }
      });
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      let firstInvalid = null;

      fields.forEach((input) => {
        const message = validate(input);
        setFieldError(input, message);
        if (message && !firstInvalid) firstInvalid = input;
      });

      if (firstInvalid) {
        setStatus("Please check the highlighted fields and try again.", "is-error");
        firstInvalid.focus();
        return;
      }

      const name = $("#name").value.trim();
      const email = $("#email").value.trim();
      const subject = $("#subject").value.trim();
      const message = $("#message").value.trim();

      const body = [
        `Name: ${name}`,
        `Email: ${email}`,
        "",
        message,
        "",
        "— Sent from the portfolio contact form",
      ].join("\n");

      const mailto =
        `mailto:${CONFIG.email}` +
        `?subject=${encodeURIComponent(subject)}` +
        `&body=${encodeURIComponent(body)}`;

      setStatus(
        "Opening your email app with the message pre-filled — please review and send it there. If nothing opens, email harshithaappu22@gmail.com directly.",
        "is-info"
      );

      window.location.href = mailto;
    });
  }
})();
