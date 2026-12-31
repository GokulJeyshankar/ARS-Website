/* ============================================================
   ARS — டிராக்டர் & அறுவடை இயந்திர சேவை — site script (vanilla JS)
   ============================================================ */
(function () {
  "use strict";

  /* ----------------------------------------------------------
   * Business config — WhatsApp numbers
   * ---------------------------------------------------------- */
  var WA_MAIN = "916382588033";      // main phone / WhatsApp (harvester + general)
  var WA_TRACTOR = "919150139790";   // tractor service WhatsApp

  /* ----------------------------------------------------------
   * 1. Intro animation — tractor drives left → right,
   *    then the business name appears, then fade to site.
   * ---------------------------------------------------------- */
  var intro = document.getElementById("intro");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (intro && !reduced) {
    document.body.style.overflow = "hidden";

    var T_NAME = 2900;  // tractor finished crossing → show name
    var T_EXIT = 5300;  // fade overlay away
    var T_DONE = 6300;  // remove overlay

    window.setTimeout(function () { intro.classList.add("is-name"); }, T_NAME);
    window.setTimeout(function () { intro.classList.add("is-exit"); unlock(); }, T_EXIT);
    window.setTimeout(function () { intro.remove(); }, T_DONE);

    function unlock() { document.body.style.overflow = ""; }

    var skipBtn = document.getElementById("introSkip");
    if (skipBtn) {
      skipBtn.addEventListener("click", function () {
        intro.remove();
        unlock();
      });
    }
  } else if (intro) {
    intro.remove(); // reduced motion → skip intro entirely
  }

  /* ----------------------------------------------------------
   * 2. Sticky header shadow
   * ---------------------------------------------------------- */
  var header = document.getElementById("header");
  window.addEventListener("scroll", function () {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 10);
  }, { passive: true });

  /* ----------------------------------------------------------
   * 3. Mobile navigation
   * ---------------------------------------------------------- */
  var burger = document.getElementById("hamburger");
  var mnav = document.getElementById("mnav");
  if (burger && mnav) {
    burger.addEventListener("click", function () {
      var open = mnav.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    mnav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        mnav.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ----------------------------------------------------------
   * 4. Reveal on scroll
   * ---------------------------------------------------------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("visible");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("visible"); });
  }

  /* ----------------------------------------------------------
   * 5. Location tabs → Google Map swap
   *    (map queries stay in English for better Google results)
   * ---------------------------------------------------------- */
  var LOCATIONS = {
    monohavaram: {
      query: "Monohavaram, Arakkonam, Tamil Nadu 632512",
      note: "மோகனாவரம் — இந்த ஊரைச் சுற்றியுள்ள அனைத்து வயல்களுக்கும் நாங்கள் சேவை செய்கிறோம்."
    },
    kkthopu: {
      query: "KK Thopu, Arakkonam, Tamil Nadu 632512",
      note: "கே.கே. தோப்பு — பருவகாலத்தில் அதே நாளில் சேவை கிடைக்கும்."
    },
    otteri: {
      query: "Otteri, Arakkonam, Tamil Nadu 632512",
      note: "ஒட்டேரி — இங்கு டிராக்டர் & அறுவடை இயந்திரம் இரண்டும் கிடைக்கும்."
    }
  };

  var mapFrame = document.getElementById("locMap");
  var mapNote = document.getElementById("locNote");
  var mapLink = document.getElementById("locLink");
  var tabs = document.querySelectorAll(".loc-tab");

  function setLocation(key) {
    var loc = LOCATIONS[key];
    if (!loc) return;
    tabs.forEach(function (t) {
      t.classList.toggle("active", t.dataset.loc === key);
    });
    if (mapFrame) {
      mapFrame.src =
        "https://www.google.com/maps?q=" + encodeURIComponent(loc.query) + "&z=13&output=embed";
    }
    if (mapNote) mapNote.textContent = loc.note;
    if (mapLink) {
      mapLink.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(loc.query);
    }
  }

  tabs.forEach(function (t) {
    t.addEventListener("click", function () { setLocation(t.dataset.loc); });
  });
  setLocation("monohavaram"); // default

  /* ----------------------------------------------------------
   * 6. Booking form → WhatsApp
   * ---------------------------------------------------------- */
  var form = document.getElementById("bookForm");
  var errBox = document.getElementById("formError");
  var okBox = document.getElementById("formOk");
  var targetNote = document.getElementById("targetNum");

  var SVC_LABELS = {
    tractor: "டிராக்டர்",
    harvester: "அறுவடை இயந்திரம் (ஹார்வெஸ்டர்)"
  };
  var LOC_LABELS = {
    "Monohavaram": "மோகனாவரம்",
    "KK Thopu": "கே.கே. தோப்பு",
    "Otteri": "ஒட்டேரி"
  };
  var TIME_LABELS = {
    "6-9": "காலை 6:00 – 9:00",
    "9-12": "காலை 9:00 – 12:00",
    "12-15": "மத்தியாணம் 12:00 – 3:00",
    "15-18": "மாலை 3:00 – 6:00",
    "18-19": "மாலை 6:00 – 7:00",
    "any": "எந்த நேரமும்"
  };
  var TW_LABELS = {
    sedai: "சேடை",
    puzhudi: "புழுதி",
    lodu: "லோடு"
  };
  var twGroup = document.getElementById("tractorWorkGroup");

  function syncTractorWork() {
    var svc = form && form.querySelector('input[name="service"]:checked');
    var isTractor = !!(svc && svc.value === "tractor");
    if (twGroup) twGroup.style.display = isTractor ? "" : "none";
    if (!isTractor && form) {
      form.querySelectorAll('input[name="tractorWork"]').forEach(function (r) {
        r.checked = false;
      });
    }
  }

  function updateTarget() {
    var svc = form && form.querySelector('input[name="service"]:checked');
    if (targetNote) {
      targetNote.innerHTML = svc
        ? "உங்கள் கோரிக்கை வாட்ஸ்அப் அரட்டையைத் திறக்கும் — <b>+" +
          (svc.value === "harvester" ? "91 63825 88033" : "91 91501 39790") + "</b>"
        : "நாங்கள் தொடர்பு கொள்ளும் வாட்ஸ்அப் எண்ணைப் பார்க்க ஒரு சேவையைத் தேர்ந்தெடுங்கள்.";
    }
    return svc && svc.value === "harvester" ? WA_MAIN : WA_TRACTOR;
  }

  if (form) {
    form.querySelectorAll('input[name="service"]').forEach(function (r) {
      r.addEventListener("change", function () {
        updateTarget();
        syncTractorWork();
      });
    });
    updateTarget();
    syncTractorWork();

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      errBox.classList.remove("show");
      okBox.classList.remove("show");

      var name = document.getElementById("fName").value.trim();
      var phone = document.getElementById("fPhone").value.trim();
      var svcEl = form.querySelector('input[name="service"]:checked');
      var locEl = form.querySelector('input[name="location"]:checked');
      var tEl = form.querySelector('input[name="timeslot"]:checked');
      var twEl = form.querySelector('input[name="tractorWork"]:checked');
      var details = document.getElementById("fDetails").value.trim();

      if (!name || !phone || !svcEl || !locEl || !tEl) {
        errBox.textContent = "தயவுசெய்து உங்கள் பெயர், கைபேசி எண், சேவை, இடம் மற்றும் நேரத்தை நிரப்புங்கள்.";
        errBox.classList.add("show");
        return;
      }
      if (svcEl.value === "tractor" && !twEl) {
        errBox.textContent = "தயவுசெய்து டிராக்டர் வேலை வகையைத் தேர்ந்தெடுங்கள் — சேடை / புழுதி / லோடு.";
        errBox.classList.add("show");
        return;
      }
      var digits = phone.replace(/\D/g, "");
      if (digits.length < 10) {
        errBox.textContent = "தயவுசெய்து சரியான 10 இலக்க கைபேசி எண்ணை உள்ளிடுங்கள்.";
        errBox.classList.add("show");
        return;
      }

      var svcLabel = SVC_LABELS[svcEl.value] || svcEl.value;
      var to = svcEl.value === "harvester" ? WA_MAIN : WA_TRACTOR;

      var msg =
        "*புதிய சேவை பதிவு கோரிக்கை*" + "\n" +
        "----------------------" + "\n" +
        "பெயர்: " + name + "\n" +
        "கைபேசி எண்: " + phone + "\n" +
        "சேவை: " + svcLabel + "\n" +
        (svcEl.value === "tractor" && twEl
          ? "வேலை வகை: " + (TW_LABELS[twEl.value] || twEl.value) + "\n"
          : "") +
        "இடம்: " + (LOC_LABELS[locEl.value] || locEl.value) + "\n" +
        "நேரம்: " + (TIME_LABELS[tEl.value] || tEl.value) + "\n" +
        (details ? "வேலை விவரங்கள்: " + details + "\n" : "") +
        "----------------------" + "\n" +
        "ARS இணையதளத்திலிருந்து அனுப்பப்பட்டது";

      var url = "https://wa.me/" + to + "?text=" + encodeURIComponent(msg);
      window.open(url, "_blank", "noopener");

      okBox.textContent =
        "வாட்ஸ்அப் அரட்டை திறக்கிறது +" +
        (to === WA_MAIN ? "91 63825 88033" : "91 91501 39790") +
        " … திறக்கவில்லை என்றால் பாப்அப்களை அனுமதித்துவிட்டு, நேரடியாக எங்களை அழைக்கவும்.";
      okBox.classList.add("show");
      form.reset();
      updateTarget();
      syncTractorWork();
    });
  }

  /* ----------------------------------------------------------
   * 7. Footer year
   * ---------------------------------------------------------- */
  var yr = document.getElementById("year");
  if (yr) yr.textContent = String(new Date().getFullYear());
})();
