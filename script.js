const byId = (id) => document.getElementById(id);

const SUPPORTED_LANGS = ["en", "pl", "el"];
const DEFAULT_LANG = "en";
const LANGUAGE_KEY = "wedding-site-language";
const SITE_BASE_URL = new URL(".", window.location.href);

const UI_TEXT = {
  en: {
    menuLabel: "Section menu",
    homeLabel: "Home",
    weddingInfoLabel: "Wedding details",
    plannerLabel: "AI travel planning assistant",
    dateLabel: "Wedding date",
    locationLabel: "Location",
    countdownLabel: "Day countdown",
    countdownToday: "Today!",
    countdownDaysLeftSingular: "day",
    countdownDaysLeftPlural: "days",
    countdownDaysAgoSingular: "day",
    countdownDaysAgoPlural: "days",
    storyLabel: "Who are we?",
    storyTitle: "Who are we?",
    scheduleLabel: "Schedule",
    scheduleTitle: "Wedding Weekend",
    scheduleChecklistTitle: "Don't forget:",
    travelLabel: "Travel",
    travelTitle: "Travel & Stay",
    faqTitle: "Guest Questions",
    errorTitle: "Content failed to load",
    errorBody: "Please check your content files in /content and try again."
  },
  pl: {
    menuLabel: "Menu sekcji",
    homeLabel: "Strona główna",
    weddingInfoLabel: "Szczegóły ślubu",
    plannerLabel: "Asystent AI do planowania podróży",
    dateLabel: "Data ślubu",
    locationLabel: "Miejsce",
    countdownLabel: "Odliczanie",
    countdownToday: "Dzisiaj!",
    countdownDaysLeftSingular: "dzień",
    countdownDaysLeftPlural: "dni",
    countdownDaysAgoSingular: "dzień",
    countdownDaysAgoPlural: "dni",
    storyLabel: "Kim jesteśmy?",
    storyTitle: "Nasza historia",
    scheduleLabel: "Plan",
    scheduleTitle: "Weekend ślubny",
    scheduleChecklistTitle: "Nie zapomnij:",
    travelLabel: "Podróż",
    travelTitle: "Dojazd i nocleg",
    faqTitle: "Pytania gości",
    errorTitle: "Nie udało się wczytać treści",
    errorBody: "Sprawdź pliki w /content i spróbuj ponownie."
  },
  el: {
    menuLabel: "Μενού ενοτήτων",
    homeLabel: "Αρχική",
    weddingInfoLabel: "Λεπτομέρειες γάμου",
    plannerLabel: "Βοηθός AI για τον σχεδιασμό ταξιδιού",
    dateLabel: "Ημερομηνία γάμου",
    locationLabel: "Τοποθεσία",
    countdownLabel: "Αντίστροφη μέτρηση",
    countdownToday: "Σήμερα!",
    countdownDaysLeftSingular: "μέρα",
    countdownDaysLeftPlural: "μέρες",
    countdownDaysAgoSingular: "μέρα",
    countdownDaysAgoPlural: "μέρες",
    storyLabel: "Ποιοι είμαστε;",
    storyTitle: "Η ιστορία μας",
    scheduleLabel: "Πρόγραμμα",
    scheduleTitle: "Πρόγραμμα γάμου",
    scheduleChecklistTitle: "Μην ξεχάσετε:",
    travelLabel: "Ταξίδι",
    travelTitle: "Μετακίνηση και διαμονή",
    faqTitle: "Ερωτήσεις καλεσμένων",
    errorTitle: "Δεν ήταν δυνατή η φόρτωση περιεχομένου",
    errorBody: "Ελέγξτε τα αρχεία στο /content και δοκιμάστε ξανά."
  }
};

async function fetchJson(path) {
  const requestUrl = new URL(path, SITE_BASE_URL);
  requestUrl.searchParams.set("_", Date.now().toString());
  const response = await fetch(requestUrl.toString(), { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Failed to load ${requestUrl.toString()}: ${response.status} ${response.statusText}`);
  }
  return response.json();
}

function resolveAssetUrl(input) {
  if (typeof input !== "string") {
    return "";
  }
  const value = input.trim();
  if (!value) {
    return "";
  }
  if (/^http:\/\//i.test(value) && window.location.protocol === "https:") {
    return value.replace(/^http:\/\//i, "https://");
  }
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(value)) {
    return value;
  }
  if (value.startsWith("/")) {
    return new URL(value.slice(1), SITE_BASE_URL).toString();
  }
  return new URL(value, SITE_BASE_URL).toString();
}

function setText(id, value) {
  const element = byId(id);
  if (!element) {
    throw new Error(`Missing element: #${id}`);
  }
  element.textContent = value;
}

function normalizeLanguage(input) {
  if (!input) {
    return null;
  }
  const short = input.toLowerCase().slice(0, 2);
  return SUPPORTED_LANGS.includes(short) ? short : null;
}

function getSelectedLanguage() {
  const fromUrl = new URLSearchParams(window.location.search).get("lang");
  const urlLanguage = normalizeLanguage(fromUrl);
  if (urlLanguage) {
    return urlLanguage;
  }

  const storedLanguage = normalizeLanguage(window.localStorage.getItem(LANGUAGE_KEY));
  if (storedLanguage) {
    return storedLanguage;
  }

  return normalizeLanguage(navigator.language) || DEFAULT_LANG;
}

function setActiveLanguageButton(lang) {
  const buttons = document.querySelectorAll(".lang-btn");
  for (const button of buttons) {
    const isActive = button.getAttribute("data-lang") === lang;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  }
}

function applyLanguageToUrl(lang) {
  const url = new URL(window.location.href);
  url.searchParams.set("lang", lang);
  window.history.replaceState({}, "", url);
}

function applyUiText(lang) {
  const dictionary = UI_TEXT[lang] || UI_TEXT[DEFAULT_LANG];
  document.documentElement.lang = lang;

  const labeledElements = document.querySelectorAll("[data-i18n]");
  for (const element of labeledElements) {
    const key = element.getAttribute("data-i18n");
    if (!key) {
      continue;
    }
    const value = dictionary[key];
    if (value) {
      element.textContent = value;
    }
  }
}

function renderInline(text) {
  const fragment = document.createDocumentFragment();
  const parts = String(text).split(/\*\*(.+?)\*\*/g);
  for (let i = 0; i < parts.length; i++) {
    if (i % 2 === 1) {
      const strong = document.createElement("strong");
      strong.textContent = parts[i];
      fragment.appendChild(strong);
    } else if (parts[i]) {
      fragment.appendChild(document.createTextNode(parts[i]));
    }
  }
  return fragment;
}

function renderBlocks(container, blocks, plannerElement = null) {
  for (const block of blocks) {
    if (block.type === "paragraph") {
      const p = document.createElement("p");
      p.className = "rich-paragraph";
      p.appendChild(renderInline(block.text));
      container.appendChild(p);
    } else if (block.type === "heading3") {
      const h = document.createElement("h3");
      h.className = "rich-subheading";
      h.textContent = block.text;
      container.appendChild(h);
    } else if (block.type === "list") {
      const ul = document.createElement("ul");
      ul.className = "rich-list";
      for (const item of block.items) {
        const li = document.createElement("li");
        li.appendChild(renderInline(item));
        ul.appendChild(li);
      }
      container.appendChild(ul);
    } else if (block.type === "callout") {
      const div = document.createElement("div");
      div.className = "rich-callout";
      if (block.title) {
        const titleEl = document.createElement("p");
        titleEl.className = "rich-callout-title";
        titleEl.textContent = block.title;
        div.appendChild(titleEl);
      }
      const textEl = document.createElement("p");
      textEl.className = "rich-callout-text";
      textEl.appendChild(renderInline(block.text));
      div.appendChild(textEl);
      container.appendChild(div);
    } else if (block.type === "link") {
      if (!block.text || !isSafeHttpUrl(block.url)) {
        throw new Error("Invalid link in content.");
      }
      const wrapper = document.createElement("div");
      wrapper.className = "rich-link";
      const link = createExternalLink(block.text, block.url, "planner-link");
      if (block.featured) {
        link.classList.add("rich-link-featured");
      }
      wrapper.appendChild(link);
      container.appendChild(wrapper);
    } else if (block.type === "planner") {
      if (!plannerElement) {
        throw new Error("Missing travel planner element.");
      }
      container.appendChild(plannerElement);
    }
  }
}

function renderSchedule(scheduleData, lang) {
  const container = byId("schedule-content");
  if (!container) {
    throw new Error("Missing schedule content element.");
  }

  const scheduleSection = byId("schedule");
  const scheduleLabel = scheduleSection?.querySelector('[data-i18n="scheduleLabel"]');
  const scheduleTitle = scheduleSection?.querySelector('[data-i18n="scheduleTitle"]');

  container.innerHTML = "";

  if (scheduleData.days) {
    if (scheduleData.celebration) {
      const celebDiv = document.createElement("div");
      celebDiv.className = "rich-section";
      const celebHeading = document.createElement("h3");
      celebHeading.className = "rich-section-heading";
      celebHeading.textContent = scheduleData.celebration.heading;
      celebDiv.appendChild(celebHeading);
      renderBlocks(celebDiv, scheduleData.celebration.blocks || []);
      container.appendChild(celebDiv);
    }

    const daysDiv = document.createElement("div");
    daysDiv.className = "rich-section";

    if (scheduleLabel) {
      container.appendChild(scheduleLabel);
    }
    if (scheduleTitle) {
      container.appendChild(scheduleTitle);
    }

    for (const day of scheduleData.days) {
      const dayDiv = document.createElement("div");
      dayDiv.className = "schedule-day";

      const dayTitle = document.createElement("h3");
      dayTitle.className = "schedule-day-title";
      dayTitle.textContent = day.title;
      dayDiv.appendChild(dayTitle);

      if (day.date) {
        const datePara = document.createElement("p");
        datePara.className = "schedule-day-date";
        datePara.textContent = day.date;
        dayDiv.appendChild(datePara);
      }

      for (const slot of (day.slots || [])) {
        const slotDiv = document.createElement("div");
        slotDiv.className = "schedule-slot";

        const timeEl = document.createElement("p");
        timeEl.className = "schedule-slot-time";
        timeEl.textContent = slot.time;

        const titleEl = document.createElement("p");
        titleEl.className = "schedule-slot-title";
        titleEl.appendChild(renderInline(slot.title));

        slotDiv.append(timeEl, titleEl);

        for (const note of (slot.notes || [])) {
          const noteEl = document.createElement("p");
          noteEl.className = "schedule-slot-note";
          noteEl.appendChild(renderInline(note));
          slotDiv.appendChild(noteEl);
        }

        dayDiv.appendChild(slotDiv);
      }

      if (day.checklist) {
        const callout = document.createElement("div");
        callout.className = "rich-callout";
        const calloutTitle = document.createElement("p");
        calloutTitle.className = "rich-callout-title";
        calloutTitle.textContent = (UI_TEXT[lang] || UI_TEXT[DEFAULT_LANG]).scheduleChecklistTitle;
        callout.appendChild(calloutTitle);
        const ul = document.createElement("ul");
        ul.className = "rich-list";
        for (const item of day.checklist) {
          const li = document.createElement("li");
          li.textContent = item;
          ul.appendChild(li);
        }
        callout.appendChild(ul);
        dayDiv.appendChild(callout);
      }

      daysDiv.appendChild(dayDiv);
    }
    container.appendChild(daysDiv);
  } else if (scheduleData.events) {
    const list = document.createElement("ul");
    list.className = "event-list";
    for (const event of scheduleData.events) {
      const item = document.createElement("li");
      const title = document.createElement("p");
      title.className = "event-title";
      title.textContent = event.title;
      const dateAndTime = document.createElement("p");
      dateAndTime.className = "event-meta";
      dateAndTime.textContent = `${event.date} • ${event.time}`;
      const location = document.createElement("p");
      location.className = "event-meta";
      location.textContent = event.location;
      item.append(title, dateAndTime, location);
      list.appendChild(item);
    }
    container.appendChild(list);
  }
}

function renderTravel(travelData) {
  const container = byId("travel-content");
  if (!container) {
    throw new Error("Missing travel content element.");
  }

  const plannerElement = byId("travel-planner");
  if (!plannerElement) {
    throw new Error("Missing travel planner element.");
  }
  plannerElement.remove();
  container.innerHTML = "";

  if (travelData.sections) {
    for (const section of travelData.sections) {
      const sectionDiv = document.createElement("div");
      sectionDiv.className = "rich-section";
      if (section.heading) {
        const h = document.createElement("h3");
        h.className = "rich-section-heading";
        h.textContent = section.heading;
        sectionDiv.appendChild(h);
      }
      renderBlocks(sectionDiv, section.blocks || [], plannerElement);
      container.appendChild(sectionDiv);
    }
    if (!container.contains(plannerElement)) {
      throw new Error("Travel content is missing its planner block.");
    }
    if (travelData.finalNote) {
      const noteDiv = document.createElement("div");
      noteDiv.className = "rich-section rich-final-note";
      if (travelData.finalNote.heading) {
        const h = document.createElement("h3");
        h.className = "rich-section-heading";
        h.textContent = travelData.finalNote.heading;
        noteDiv.appendChild(h);
      }
      const p = document.createElement("p");
      p.className = "rich-paragraph";
      p.appendChild(renderInline(travelData.finalNote.text));
      noteDiv.appendChild(p);
      container.appendChild(noteDiv);
    }
  } else if (travelData.details) {
    const list = document.createElement("ul");
    list.className = "details-list";
    for (const detail of travelData.details) {
      const item = document.createElement("li");
      const label = document.createElement("p");
      label.className = "event-title";
      label.textContent = detail.label;
      const value = document.createElement("p");
      value.className = "detail-value";
      value.textContent = detail.value;
      item.append(label, value);
      list.appendChild(item);
    }
    container.appendChild(list);
    container.appendChild(plannerElement);
  }
}

const PLANNER_LOCALES = { en: "en-GB", pl: "pl-PL", el: "el-GR" };
const WEDDING_DAY = "2027-06-05";
const BEACH_DAY = "2027-06-04";
const plannerState = { origin: null, out: null, ret: null, openRoutes: new Set() };

function isSafeHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function createExternalLink(label, href, className) {
  const link = document.createElement("a");
  link.className = className;
  link.textContent = label;
  link.href = href;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  return link;
}

function addDays(isoDate, days) {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function daysBetween(fromIso, toIso) {
  return Math.round((Date.parse(`${toIso}T00:00:00Z`) - Date.parse(`${fromIso}T00:00:00Z`)) / 86400000);
}

function fillTemplate(text, vars) {
  return String(text).replace(/\{(\w+)\}/g, (match, key) => (key in vars ? vars[key] : match));
}

function renderChips(containerId, label, items, activeId, onSelect) {
  const container = byId(containerId);
  container.setAttribute("aria-label", label);
  container.innerHTML = "";
  for (const item of items) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "planner-chip";
    button.textContent = item.name;
    const isActive = item.id === activeId;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
    button.addEventListener("click", () => onSelect(item.id, isActive));
    container.appendChild(button);
  }
}

function timeToMinutes(value) {
  const [h, m] = value.slice(0, 5).split(":").map(Number);
  return h * 60 + m;
}

function dayShift(value) {
  const match = value.match(/\+(\d)$/);
  return match ? Number(match[1]) : 0;
}

function pickFlight(list, accept) {
  if (!list?.length) {
    return null;
  }
  return list.find((flight) => !flight.via && accept(flight)) || list.find(accept) || list[0];
}

function buildSuggestion(planner, hub, origin, formatDay) {
  const out = plannerState.out;
  const ret = plannerState.ret;
  const isSameCity = origin.id === hub.id;
  const flightData = planner.flights?.routes || {};
  const outFlights = isSameCity ? [] : flightData[`${origin.id}>${hub.id}`]?.[out] || [];
  const retFlights = isSameCity ? [] : flightData[`${hub.id}>${origin.id}`]?.[ret] || [];
  const landBy = hub.landBy ? timeToMinutes(hub.landBy) : -1;
  const departAfter = hub.departAfter ? timeToMinutes(hub.departAfter) : 0;
  const outFlight = pickFlight(outFlights, (flight) => !dayShift(flight.arr) && timeToMinutes(flight.arr) <= landBy);
  const retFlight = pickFlight(retFlights, (flight) => timeToMinutes(flight.dep) >= departAfter);
  const isDirect = isSameCity || Boolean(outFlight && !outFlight.via && retFlight && !retFlight.via);

  let arrive = addDays(out, hub.arriveOffset);
  let landingDay = out;
  if (outFlight) {
    landingDay = addDays(out, dayShift(outFlight.arr));
    if (hub.id === "KGS") {
      const arrivesAfterMidnight = dayShift(outFlight.arr) === 1;
      const landsInTime = arrivesAfterMidnight || timeToMinutes(outFlight.arr) <= landBy;
      arrive = landsInTime ? landingDay : addDays(landingDay, 1);
    } else if (hub.id === "ATH") {
      const landsInTime = timeToMinutes(outFlight.arr) <= landBy;
      arrive = landsInTime ? landingDay : addDays(landingDay, 1);
    } else {
      arrive = landingDay;
    }
  }
  const arrivesByMorningFerry = Boolean(hub.morningFerry) && arrive > landingDay;
  let leave = addDays(ret, -hub.leaveOffset);
  if (retFlight && timeToMinutes(retFlight.dep) < departAfter) {
    leave = addDays(leave, -1);
  }
  const nights = daysBetween(arrive, leave);
  const vars = {
    origin: origin.name,
    out: formatDay(out),
    outNext: formatDay(addDays(out, 1)),
    ret: formatDay(ret),
    retPrev: formatDay(addDays(ret, -1)),
    arrive: formatDay(arrive),
    leave: formatDay(leave)
  };
  const steps = (list) => list.filter((step) => !(isSameCity && step.flight)).map((step) => fillTemplate(step.text, vars));

  const warnings = [];
  const missingFlights = !isSameCity && (!outFlight || !retFlight);
  if (missingFlights) {
    warnings.push({ severe: true, badge: planner.labels.badgeNoFlights, text: planner.labels.noFlights });
  }
  if (arrive > WEDDING_DAY || (arrive === WEDDING_DAY && !arrivesByMorningFerry)) {
    warnings.push({ severe: true, badge: planner.labels.badgeWedding, text: planner.labels.warnWedding });
  } else if (arrive === WEDDING_DAY) {
    warnings.push({ severe: false, badge: planner.labels.badgeSaturday, text: planner.labels.warnSaturday });
  } else if (arrive === BEACH_DAY) {
    warnings.push({ severe: false, badge: planner.labels.badgeFriday, text: planner.labels.warnBeach });
  }
  if (leave <= WEDDING_DAY) {
    warnings.push({ severe: true, badge: planner.labels.badgeLeave, text: planner.labels.warnLeave });
  }

  const severity = warnings.filter((warning) => warning.severe).length;
  const mild = warnings.length - severity;
  const flightCost = isSameCity ? 0 : outFlight && retFlight && outFlight.price != null && retFlight.price != null ? outFlight.price + retFlight.price : null;
  const rank = (isSameCity ? 20 : isDirect ? 5 : 0) - severity * 100 - mild * 3;
  const pluralKey = new Intl.PluralRules(PLANNER_LOCALES[planner.lang] || "en-GB").select(nights);
  const nightsLabel = planner.labels.nights[pluralKey] || planner.labels.nights.other;

  return {
    hub,
    isSameCity,
    isDirect,
    rank,
    outFlight,
    retFlight,
    outFlights,
    retFlights,
    flightCost,
    missingFlights,
    arrive,
    leave,
    stay: fillTemplate(planner.labels.stay, { arrive: formatDay(arrive), leave: formatDay(leave), nights, nightsLabel }),
    outSteps: steps(hub.outSteps),
    retSteps: steps(hub.retSteps),
    warnings
  };
}

function createFlightBox(planner, title, dateLabel, chosen, list) {
  const box = document.createElement("div");
  box.className = "planner-flight";
  const heading = document.createElement("p");
  heading.className = "planner-leg-title";
  heading.textContent = `✈ ${title} · ${dateLabel}`;
  box.appendChild(heading);

  if (!chosen) {
    const none = document.createElement("p");
    none.className = "planner-flight-none";
    none.textContent = planner.labels.noFlightsDay;
    box.appendChild(none);
    return box;
  }

  const describe = (flight) => {
    const stop = flight.via ? fillTemplate(planner.labels.viaStop, { via: flight.via }) : planner.labels.nonstop;
    const price = flight.price != null ? ` · €${flight.price}` : "";
    return `${flight.airline} · ${flight.duration} · ${stop}${price}`;
  };

  const main = document.createElement("p");
  main.className = "planner-flight-main";
  const times = document.createElement("strong");
  times.textContent = `${chosen.from} ${chosen.dep} → ${chosen.to} ${chosen.arr}`;
  main.append(times, document.createElement("br"), document.createTextNode(describe(chosen)));
  box.appendChild(main);

  const others = list.filter((flight) => flight !== chosen).slice(0, 2);
  if (others.length) {
    const alt = document.createElement("p");
    alt.className = "planner-flight-alt";
    alt.textContent = `${planner.labels.otherFlights}: ${others.map((flight) => `${flight.dep} → ${flight.arr} (${flight.airline}${flight.price != null ? `, €${flight.price}` : ""})`).join(" · ")}`;
    box.appendChild(alt);
  }
  return box;
}

function createFerryBox(planner, title, dateLabel, sailing) {
  const box = document.createElement("div");
  box.className = "planner-ferry";

  const heading = document.createElement("p");
  heading.className = "planner-leg-title";
  heading.textContent = `⛴ ${title} · ${dateLabel}`;
  box.appendChild(heading);

  const main = document.createElement("p");
  main.className = "planner-ferry-main";
  const route = document.createElement("strong");
  route.textContent = sailing.route;
  main.append(route, document.createElement("br"), document.createTextNode(sailing.operator));
  box.appendChild(main);

  const schedule = document.createElement("p");
  schedule.className = "planner-ferry-schedule";
  schedule.textContent = sailing.schedule;
  box.appendChild(schedule);

  return box;
}

function googleFlightsUrl(lang, from, to, date) {
  const query = `one way flights from ${from} to ${to} on ${date}`;
  return `https://www.google.com/travel/flights?hl=${lang}&curr=EUR&q=${encodeURIComponent(query)}`;
}

function createStepList(title, items) {
  const wrapper = document.createElement("div");
  wrapper.className = "planner-leg";
  const heading = document.createElement("p");
  heading.className = "planner-leg-title";
  heading.textContent = title;
  const list = document.createElement("ol");
  list.className = "planner-steps";
  for (const item of items) {
    const li = document.createElement("li");
    li.appendChild(renderInline(item));
    list.appendChild(li);
  }
  wrapper.append(heading, list);
  return wrapper;
}

function renderPlannerRoutes(planner, lang) {
  const container = byId("planner-routes");
  container.innerHTML = "";

  const origin = planner.origins.find((item) => item.id === plannerState.origin);
  if (!origin) {
    const hint = document.createElement("p");
    hint.className = "planner-hint";
    hint.textContent = planner.labels.pickOrigin;
    container.appendChild(hint);
    return;
  }

  const dayFormat = new Intl.DateTimeFormat(PLANNER_LOCALES[lang] || "en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC"
  });
  const formatDay = (iso) => dayFormat.format(new Date(`${iso}T00:00:00Z`));

  const suggestions = planner.hubs
    .map((hub) => buildSuggestion(planner, hub, origin, formatDay))
    .sort((a, b) => b.rank - a.rank || (a.flightCost ?? Infinity) - (b.flightCost ?? Infinity));

  if (!plannerState.openRoutes.size && suggestions.length) {
    plannerState.openRoutes.add(suggestions[0].hub.id);
  }

  for (const suggestion of suggestions) {
    const { hub } = suggestion;
    const details = document.createElement("details");
    details.className = "planner-route";
    details.dataset.hub = hub.id;
    details.open = plannerState.openRoutes.has(hub.id);
    details.addEventListener("toggle", () => {
      if (details.open) {
        plannerState.openRoutes.add(hub.id);
      } else {
        plannerState.openRoutes.delete(hub.id);
      }
    });

    const summary = document.createElement("summary");
    const heading = document.createElement("span");
    heading.className = "planner-route-heading";
    const title = document.createElement("span");
    title.className = "planner-route-title";
    title.textContent = fillTemplate(hub.title, { origin: origin.name });
    const meta = document.createElement("span");
    meta.className = "planner-route-meta";
    meta.textContent = suggestion.stay;
    heading.append(title, meta);

    const badge = document.createElement("span");
    const severeWarning = suggestion.warnings.find((warning) => warning.severe);
    const mildWarning = suggestion.warnings.find((warning) => !warning.severe);
    if (severeWarning) {
      badge.className = "planner-badge is-warning";
      badge.textContent = severeWarning.badge;
    } else if (mildWarning) {
      badge.className = "planner-badge is-mild";
      badge.textContent = mildWarning.badge;
    } else if (suggestion.isSameCity) {
      badge.className = "planner-badge is-direct";
      badge.textContent = planner.labels.noFlight;
    } else {
      badge.className = `planner-badge${suggestion.isDirect ? " is-direct" : ""}`;
      badge.textContent = suggestion.isDirect ? planner.labels.direct : planner.labels.connecting;
    }
    summary.append(heading, badge);
    details.appendChild(summary);

    const body = document.createElement("div");
    body.className = "planner-route-body";

    const meta2 = document.createElement("p");
    meta2.className = "planner-route-facts";
    meta2.appendChild(renderInline(hub.meta));
    body.appendChild(meta2);

    for (const warning of suggestion.warnings) {
      const warn = document.createElement("p");
      warn.className = `planner-warning${warning.severe ? " is-severe" : ""}`;
      warn.textContent = warning.text;
      body.appendChild(warn);
    }

    if (!suggestion.isSameCity) {
      const flights = document.createElement("div");
      flights.className = "planner-legs";
      flights.append(
        createFlightBox(planner, planner.labels.flightOut, formatDay(plannerState.out), suggestion.outFlight, suggestion.outFlights),
        createFlightBox(planner, planner.labels.flightBack, formatDay(plannerState.ret), suggestion.retFlight, suggestion.retFlights)
      );
      body.appendChild(flights);

      const ferries = document.createElement("div");
      ferries.className = "planner-legs";
      ferries.append(
        createFerryBox(planner, planner.labels.ferryOut, formatDay(suggestion.arrive), {
          route: hub.ferryOutRoute,
          operator: hub.ferryOutOperator,
          schedule: hub.ferryOutSchedule
        }),
        createFerryBox(planner, planner.labels.ferryBack, formatDay(suggestion.leave), {
          route: hub.ferryBackRoute,
          operator: hub.ferryBackOperator,
          schedule: hub.ferryBackSchedule
        })
      );
      body.appendChild(ferries);
    }

    const legs = document.createElement("div");
    legs.className = "planner-legs";
    legs.append(
      createStepList(planner.labels.outbound, suggestion.outSteps),
      createStepList(planner.labels.back, suggestion.retSteps)
    );
    body.appendChild(legs);

    if (hub.tip) {
      const tip = document.createElement("p");
      tip.className = "planner-tip";
      tip.appendChild(renderInline(hub.tip));
      body.appendChild(tip);
    }

    const links = document.createElement("div");
    links.className = "planner-links";
    if (!suggestion.isSameCity) {
      links.appendChild(createExternalLink(`✈ ${planner.labels.flightOut}`, googleFlightsUrl(lang, origin.search, hub.airport, plannerState.out), "planner-link"));
      links.appendChild(createExternalLink(`✈ ${planner.labels.flightBack}`, googleFlightsUrl(lang, hub.airport, origin.search, plannerState.ret), "planner-link"));
    }
    if (isSafeHttpUrl(hub.ferryUrl)) {
      links.appendChild(createExternalLink(`⛴ ${planner.labels.ferry}`, hub.ferryUrl, "planner-link"));
    }
    body.appendChild(links);

    details.appendChild(body);
    container.appendChild(details);
  }
}

function renderPlannerTips(planner) {
  const container = byId("planner-tips");
  container.innerHTML = "";
  if (!planner.tips?.length) {
    return;
  }
  const title = document.createElement("p");
  title.className = "rich-callout-title";
  title.textContent = planner.labels.tipsTitle;
  const list = document.createElement("ul");
  list.className = "rich-list";
  for (const tip of planner.tips) {
    const li = document.createElement("li");
    li.appendChild(renderInline(tip));
    list.appendChild(li);
  }
  container.append(title, list);
}

function renderPlanner(planner, lang) {
  planner.lang = lang;
  setText("planner-intro", planner.intro);
  setText("planner-origin-label", planner.labels.origin);
  setText("planner-out-label", planner.labels.outDate);
  setText("planner-ret-label", planner.labels.retDate);
  setText("planner-note", planner.note);

  if (!planner.origins.some((item) => item.id === plannerState.origin)) {
    plannerState.origin = null;
  }
  if (!planner.outDates.includes(plannerState.out)) {
    plannerState.out = planner.defaultOut;
  }
  if (!planner.retDates.includes(plannerState.ret)) {
    plannerState.ret = planner.defaultRet;
  }

  const dayFormat = new Intl.DateTimeFormat(PLANNER_LOCALES[lang] || "en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC"
  });
  const toDateChip = (iso) => ({ id: iso, name: dayFormat.format(new Date(`${iso}T00:00:00Z`)) });
  const rerender = () => renderPlanner(planner, lang);

  renderChips("planner-origins", planner.labels.origin, planner.origins, plannerState.origin, (id, isActive) => {
    plannerState.origin = isActive ? null : id;
    plannerState.openRoutes.clear();
    rerender();
  });
  renderChips("planner-out", planner.labels.outDate, planner.outDates.map(toDateChip), plannerState.out, (id) => {
    plannerState.out = id;
    rerender();
  });
  renderChips("planner-ret", planner.labels.retDate, planner.retDates.map(toDateChip), plannerState.ret, (id) => {
    plannerState.ret = id;
    rerender();
  });

  renderPlannerRoutes(planner, lang);
  renderPlannerTips(planner);
}

function renderFaq(faqItems) {
  const container = byId("faq-list");
  if (!container) {
    throw new Error("Missing FAQ list element.");
  }

  container.innerHTML = "";
  for (const faq of faqItems) {
    const item = document.createElement("div");
    item.className = "faq-item";
    const question = document.createElement("p");
    question.className = "faq-question";
    question.textContent = faq.question;

    const answer = document.createElement("p");
    answer.className = "faq-answer";
    answer.textContent = faq.answer;

    item.append(question, answer);
    container.appendChild(item);
  }
}

function parseWeddingDate(site) {
  const fromIso = typeof site.weddingDateIso === "string" ? site.weddingDateIso.trim() : "";
  if (fromIso) {
    const parsed = new Date(fromIso);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
    console.error(`Invalid weddingDateIso value: "${site.weddingDateIso}"`);
  }

  const fromDisplayDate = typeof site.weddingDate === "string" ? site.weddingDate.trim() : "";
  if (fromDisplayDate) {
    const parsed = new Date(fromDisplayDate);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
    console.error(`Invalid weddingDate value: "${site.weddingDate}"`);
  }

  return null;
}

function formatCountdownText(dayDifference, lang) {
  const dictionary = UI_TEXT[lang] || UI_TEXT[DEFAULT_LANG];
  if (dayDifference === 0) {
    return dictionary.countdownToday;
  }
  const absolute = Math.abs(dayDifference);
  const unit = absolute === 1 ? dictionary.countdownDaysLeftSingular : dictionary.countdownDaysLeftPlural;
  return `${absolute} ${unit}`;
}

function renderWeddingDetails(site, lang) {
  setText("wedding-date", site.weddingDate || "—");
  const locationEl = byId("wedding-location");
  if (!locationEl) throw new Error("Missing element: #wedding-location");
  locationEl.textContent = site.weddingLocation || "—";
  if (site.weddingChurchName) {
    const church = document.createElement("span");
    church.className = "wedding-highlight-church";
    if (site.weddingLocationUrl) {
      const link = document.createElement("a");
      link.href = site.weddingLocationUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = site.weddingChurchName;
      church.appendChild(link);
    } else {
      church.textContent = site.weddingChurchName;
    }
    locationEl.appendChild(church);
  }

  const weddingDate = parseWeddingDate(site);
  if (!weddingDate) {
    setText("day-countdown", "—");
    return;
  }

  const now = new Date();
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const weddingUtc = Date.UTC(weddingDate.getUTCFullYear(), weddingDate.getUTCMonth(), weddingDate.getUTCDate());
  const dayDifference = Math.round((weddingUtc - todayUtc) / 86400000);
  setText("day-countdown", formatCountdownText(dayDifference, lang));
}

function isCounterPhoto(photoUrl) {
  return /gallery-3\.png(?:[?#].*)?$/i.test(photoUrl);
}

function renderCounterPhoto(photos) {
  const container = byId("counter-photo");
  const image = byId("counter-photo-image");
  const note = byId("counter-photo-note");
  if (!container || !image) {
    throw new Error("Missing counter photo elements.");
  }

  const validPhotos = (Array.isArray(photos) ? photos : [])
    .map((photo) => resolveAssetUrl(photo))
    .filter(Boolean);
  const counterPhoto = validPhotos.find((photo) => isCounterPhoto(photo)) || "";
  if (!counterPhoto) {
    container.hidden = true;
    if (note) note.hidden = true;
    image.removeAttribute("src");
    return;
  }

  image.src = counterPhoto;
  container.hidden = false;
  if (note) note.hidden = false;
}

function renderDispersedPhotos(photos) {
  const containers = document.querySelectorAll(".photo-scatter");
  const validPhotos = (Array.isArray(photos) ? photos : [])
    .map((photo) => resolveAssetUrl(photo))
    .filter((photo) => photo && !isCounterPhoto(photo));
  const rotations = ["-2deg", "1.8deg", "-1.2deg", "2.2deg", "-1.6deg"];
  let photoIndex = 0;

  for (const container of containers) {
    container.innerHTML = "";
    if (!validPhotos.length) {
      container.hidden = true;
      continue;
    }

    container.hidden = false;
    const parsedCount = Number.parseInt(container.getAttribute("data-count") || "2", 10);
    const count = Number.isNaN(parsedCount) ? 2 : Math.max(1, parsedCount);
    for (let i = 0; i < count; i += 1) {
      const figure = document.createElement("figure");
      figure.className = "scatter-photo";
      figure.style.setProperty("--scatter-rotation", rotations[(photoIndex + i) % rotations.length]);

      const image = document.createElement("img");
      image.src = validPhotos[photoIndex % validPhotos.length];
      image.alt = "Wedding photo";
      image.loading = "lazy";
      image.decoding = "async";

      figure.appendChild(image);
      container.appendChild(figure);
      photoIndex += 1;
    }
  }
}

function getVideoSource(videoUrl) {
  const url = videoUrl.trim();
  const youtubeShort = url.match(/^https?:\/\/(?:www\.)?youtu\.be\/([^?&/]+)/i);
  if (youtubeShort) {
    return { provider: "youtube", id: youtubeShort[1] };
  }

  const youtubeWatch = url.match(/^https?:\/\/(?:www\.)?youtube\.com\/watch\?v=([^?&/]+)/i);
  if (youtubeWatch) {
    return { provider: "youtube", id: youtubeWatch[1] };
  }

  const youtubeEmbed = url.match(/^https?:\/\/(?:www\.)?youtube(?:-nocookie)?\.com\/embed\/([^?&/]+)/i);
  if (youtubeEmbed) {
    return { provider: "youtube", id: youtubeEmbed[1] };
  }

  const vimeoPlayer = url.match(/^https?:\/\/player\.vimeo\.com\/video\/([0-9]+)/i);
  if (vimeoPlayer) {
    return { provider: "vimeo", id: vimeoPlayer[1] };
  }

  const vimeo = url.match(/^https?:\/\/(?:www\.)?vimeo\.com\/([0-9]+)/i);
  if (vimeo) {
    return { provider: "vimeo", id: vimeo[1] };
  }

  return null;
}

function toBackgroundEmbedUrl(videoUrl) {
  const source = getVideoSource(videoUrl);
  if (!source) {
    return null;
  }
  if (source.provider === "youtube") {
    return `https://www.youtube-nocookie.com/embed/${source.id}?autoplay=1&mute=1&controls=0&loop=1&playlist=${source.id}&modestbranding=1&rel=0&playsinline=1`;
  }
  if (source.provider === "vimeo") {
    return `https://player.vimeo.com/video/${source.id}?background=1&autoplay=1&muted=1&loop=1&title=0&byline=0&portrait=0`;
  }
  throw new Error("Unsupported video provider.");
}

function renderHeroMedia(videoUrl, fallbackImageUrl) {
  const container = byId("hero-media");
  if (!container) {
    throw new Error("Missing hero media container.");
  }

  const value = resolveAssetUrl(videoUrl);
  container.innerHTML = "";

  if (value) {
    const isDirectVideo = /\.(mp4|webm|ogg)(\?.*)?$/i.test(value);
    if (isDirectVideo) {
      const video = document.createElement("video");
      video.autoplay = true;
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = "auto";
      video.src = value;
      container.appendChild(video);
      return;
    }

    const embedUrl = toBackgroundEmbedUrl(value);
    if (embedUrl) {
      const iframe = document.createElement("iframe");
      iframe.src = embedUrl;
      iframe.title = "Header background video";
      iframe.loading = "eager";
      iframe.allow = "autoplay; fullscreen; picture-in-picture";
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      container.appendChild(iframe);
      return;
    }
  }

  const imageUrl = resolveAssetUrl(fallbackImageUrl);
  if (imageUrl) {
    const img = document.createElement("img");
    img.src = imageUrl;
    img.alt = "";
    img.draggable = false;
    container.appendChild(img);
  }
}

async function fetchLocalizedData(lang, fileName) {
  try {
    return await fetchJson(`content/${fileName}.${lang}.json`);
  } catch {
    return fetchJson(`content/${fileName}.json`);
  }
}

async function renderWebsite(lang) {
  const [site, schedule, travel, faq, planner, plannerFlights] = await Promise.all([
    fetchLocalizedData(lang, "site"),
    fetchLocalizedData(lang, "schedule"),
    fetchLocalizedData(lang, "travel"),
    fetchLocalizedData(lang, "faq"),
    fetchLocalizedData(lang, "planner"),
    fetchJson("content/planner-flights.json")
  ]);

  applyUiText(lang);
  setActiveLanguageButton(lang);
  setText("hero-title", site.heroTitle);
  setText("hero-subtitle", site.heroSubtitle);
  renderWeddingDetails(site, lang);
  setText("story-text", site.story);
  setText("footer-note", site.footerNote);
  renderHeroMedia(site.heroVideoUrl || site.videoUrl, site.heroImageUrl);
  renderCounterPhoto(site.photos);
  renderDispersedPhotos(site.photos);
  renderSchedule(schedule, lang);
  renderTravel(travel);
  renderPlanner({ ...planner, flights: plannerFlights }, lang);
  renderFaq(faq.items);
}

function showError(error, lang) {
  console.error(error);
  const main = document.querySelector("main");
  if (!main || document.getElementById("content-error")) {
    return;
  }
  const text = UI_TEXT[lang] || UI_TEXT[DEFAULT_LANG];
  const errorBanner = document.createElement("section");
  errorBanner.id = "content-error";
  errorBanner.className = "section card";
  const title = document.createElement("h2");
  title.textContent = text.errorTitle;
  const body = document.createElement("p");
  body.textContent = text.errorBody;
  errorBanner.append(title, body);
  main.prepend(errorBanner);
}

function setupRevealAnimations() {
  const cards = document.querySelectorAll(".animate-up");
  if (!cards.length) {
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.05 }
  );

  for (const card of cards) {
    observer.observe(card);
  }
}

function setupLanguageSwitcher(initialLang) {
  const buttons = document.querySelectorAll(".lang-btn");
  for (const button of buttons) {
    button.addEventListener("click", async () => {
      const lang = button.getAttribute("data-lang");
      if (!lang || !SUPPORTED_LANGS.includes(lang)) {
        return;
      }
      window.localStorage.setItem(LANGUAGE_KEY, lang);
      applyLanguageToUrl(lang);
      try {
        await renderWebsite(lang);
      } catch (error) {
        showError(error, lang);
      }
    });
  }
  setActiveLanguageButton(initialLang);
}

function setupSectionMenu() {
  const menu = byId("section-menu");
  const toggle = menu.querySelector(".section-menu-toggle");
  const links = byId("section-menu-links");

  function setOpen(open) {
    if (!open && links.contains(document.activeElement)) {
      toggle.focus({ preventScroll: true });
    }
    toggle.setAttribute("aria-expanded", String(open));
    links.setAttribute("aria-hidden", String(!open));
    links.inert = !open;
  }

  toggle.addEventListener("click", () => {
    setOpen(toggle.getAttribute("aria-expanded") !== "true");
  });
  menu.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      setOpen(false);
    }
  });
  document.addEventListener("click", (event) => {
    if (!menu.contains(event.target)) {
      setOpen(false);
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      toggle.focus();
    }
  });
}

async function start() {
  const lang = getSelectedLanguage();
  applyLanguageToUrl(lang);
  setupLanguageSwitcher(lang);
  setupSectionMenu();
  try {
    await renderWebsite(lang);
    setupRevealAnimations();
  } catch (error) {
    showError(error, lang);
  }
}

start();
