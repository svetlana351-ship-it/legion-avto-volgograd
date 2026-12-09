(function () {
  "use strict";

  /* ---------- нижняя панель появляется после первого экрана ---------- */
  var dock = document.querySelector(".dock");
  if (dock) {
    var dockOn = false;
    var checkDock = function () {
      var on = window.scrollY > window.innerHeight * 0.6;
      if (on !== dockOn) { dockOn = on; dock.classList.toggle("is-on", on); }
    };
    window.addEventListener("scroll", checkDock, { passive: true });
    checkDock();
  }

  /* ---------- рентген-машина: подсветка узлов красным ---------- */
  var media = document.querySelector("[data-media]");
  if (media) {
    var hotspots = Array.prototype.slice.call(media.querySelectorAll("[data-hot]"));
    var zoneEls = Array.prototype.slice.call(media.querySelectorAll("[data-zone-hi]"));
    var faultZone = document.querySelector("[data-fault-zone]");
    var faultText = document.querySelector("[data-fault-text]");
    var nodes = [
      { label: "Двигатель", fault: "термостат, течи, прокладка ГБЦ" },
      { label: "Коробка AL4", fault: "пинки, перегрев, замена масла" },
      { label: "Подвеска", fault: "шаровые, стойки, сайлентблоки" }
    ];
    var current = -1;

    function setZone(i) {
      if (i < 0) {
        current = -1;
        zoneEls.forEach(function (z) { z.classList.remove("is-on"); });
        hotspots.forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
        if (faultZone) faultZone.textContent = "Что ремонтируем";
        if (faultText) faultText.textContent = "наведите или выберите узел";
        return;
      }
      if (current === i) return;
      current = i;
      zoneEls.forEach(function (z, k) { z.classList.toggle("is-on", k === i); });
      hotspots.forEach(function (b, k) { b.setAttribute("aria-pressed", String(k === i)); });
      if (faultZone) faultZone.textContent = nodes[i].label;
      if (faultText) faultText.textContent = nodes[i].fault;
    }

    hotspots.forEach(function (b, k) {
      b.addEventListener("pointerenter", function () { setZone(k); });
      b.addEventListener("focus", function () { setZone(k); });
      b.addEventListener("click", function () { setZone(k); });
    });

    var centers = zoneEls.map(function (z) {
      return {
        x: parseFloat(z.style.getPropertyValue("--x")) || 0,
        y: parseFloat(z.style.getPropertyValue("--y")) || 0
      };
    });

    media.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      if (e.target.closest && e.target.closest("[data-hot]")) return;
      var r = media.getBoundingClientRect();
      var x = ((e.clientX - r.left) / r.width) * 100;
      var y = ((e.clientY - r.top) / r.height) * 100;
      var best = 0, bestD = Infinity;
      centers.forEach(function (c, k) {
        var dx = x - c.x, dy = y - c.y, d = dx * dx + dy * dy;
        if (d < bestD) { bestD = d; best = k; }
      });
      setZone(best);
    });
    media.addEventListener("pointerleave", function () { setZone(-1); });
    media.addEventListener("focusout", function (e) {
      if (!media.contains(e.relatedTarget)) setZone(-1);
    });
  }

  /* ---------- марки: Peugeot, Citroën, Renault ---------- */
  var brandBox = document.querySelector("[data-brands]");
  if (brandBox) {
    var brandData = {
      p: {
        big: "PEUGEOT",
        what: "Подвеска, электрика, ГРМ и масло АКПП. Смотрим на подъёмнике и показываем изношенное.",
        quote: "«Ребята реально шарят в „французах“… Запчасти и масло (брал Total) сразу на складе».",
        cite: "Артем Колокольцев, 21.09.2026"
      },
      c: {
        big: "CITROËN",
        what: "Термостат и охлаждение, жидкости, МКПП, кондиционер. Знаем, где течёт и что менять.",
        quote: "«Полетел термостат на Citroen C3… приняли в субботу, достали новый и починили».",
        cite: "Алексей Бадиков, 28.08.2023"
      },
      r: {
        big: "RENAULT",
        what: "Подвеска и стуки, капремонт, масло и жидкости. Ищем причину, а не меняем всё подряд.",
        quote: "«Быстро нашли причину стука… ремонт в тот же день, дали гарантию».",
        cite: "welsy, 19.05.2026"
      }
    };
    var brandBtns = Array.prototype.slice.call(brandBox.querySelectorAll("[data-brand]"));
    var brandBig = brandBox.querySelector("[data-brand-big]");
    var brandWhat = brandBox.querySelector("[data-brand-what]");
    var brandQuote = brandBox.querySelector("[data-brand-quote]");
    var brandCite = brandBox.querySelector("[data-brand-cite]");

    function showBrand(key) {
      var d = brandData[key];
      if (!d) return;
      brandBig.textContent = d.big;
      brandWhat.textContent = d.what;
      brandQuote.textContent = d.quote;
      brandCite.textContent = d.cite;
      brandBtns.forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-brand") === key)); });
    }
    brandBtns.forEach(function (b) {
      b.addEventListener("click", function () { showBrand(b.getAttribute("data-brand")); });
    });
    showBrand("p");
  }

  /* ---------- кадры: колода (по мотивам VS-42) ---------- */
  var deck = document.querySelector("[data-deck]");
  if (deck) {
    var deckScene = deck.querySelector("[data-scene]");
    var deckWorks = [
      { num: "01", title: "Фасад: Peugeot и Citroën", src: "assets/facade.webp", alt: "Вывеска Легион Авто с логотипами Peugeot и Citroën и ворота сервиса" },
      { num: "02", title: "Развал на 3D-стенде", src: "assets/stand.webp", alt: "Развальный 3D-стенд Techno Vector в боксе" },
      { num: "03", title: "Склад: масла и фильтры", src: "assets/parts.webp", alt: "Полки склада с фильтрами и запчастями" },
      { num: "04", title: "Пока ждёте", src: "assets/wait.webp", alt: "Зона ожидания с диванами, кофейным автоматом и дипломами" }
    ];
    var deckCount = deckWorks.length;
    var deckNowNum = deck.querySelector("[data-now-num]");
    var deckNowTitle = deck.querySelector("[data-now-title]");
    var deckCountEl = deck.querySelector("[data-count]");
    var deckPrev = deck.querySelector('[data-step="-1"]');
    var deckNext = deck.querySelector('[data-step="1"]');
    var deckLive = deck.querySelector("[data-live]");
    var deckCards = [];
    var deckIndex = 0;

    deckWorks.forEach(function (w) {
      var el = document.createElement("div");
      el.className = "deck-card";
      var im = document.createElement("img");
      im.src = w.src; im.alt = w.alt; im.width = 1200; im.height = 800; im.draggable = false;
      var cap = document.createElement("p");
      cap.className = "deck-cap";
      cap.innerHTML = "<b>" + w.num + "</b><span>" + w.title + "</span>";
      el.appendChild(im); el.appendChild(cap);
      deckScene.appendChild(el);
      deckCards.push(el);
    });

    function deckRender() {
      deckCards.forEach(function (card, i) {
        var off = i - deckIndex;
        if (off < 0) {
          card.style.transform = "translate3d(0,420px,0) rotate(-7deg)";
          card.style.opacity = "0";
          card.style.zIndex = String(100 + i);
          card.style.pointerEvents = "none";
        } else if (off === 0) {
          card.style.transform = "translate3d(0,0,0) rotate(0deg)";
          card.style.opacity = "1";
          card.style.zIndex = "300";
          card.style.pointerEvents = "auto";
        } else if (off <= 3) {
          card.style.transform = "translate3d(0," + (-16 * off) + "px,0) scale(" + (1 - 0.04 * off) + ")";
          card.style.opacity = String(Math.max(0, 1 - 0.2 * off));
          card.style.zIndex = String(290 - off);
          card.style.pointerEvents = "none";
        } else {
          card.style.opacity = "0";
          card.style.pointerEvents = "none";
        }
      });
      deckNowNum.textContent = deckWorks[deckIndex].num;
      deckNowTitle.textContent = deckWorks[deckIndex].title;
      deckCountEl.textContent = String(deckIndex + 1);
      if (deckPrev) deckPrev.disabled = deckIndex === 0;
      if (deckNext) deckNext.disabled = deckIndex === deckCount - 1;
      if (deckLive) deckLive.textContent = deckWorks[deckIndex].num + ", " + deckWorks[deckIndex].title;
    }

    function deckGo(dir) {
      var next = Math.max(0, Math.min(deckCount - 1, deckIndex + dir));
      if (next === deckIndex) return;
      deckIndex = next;
      deckRender();
    }

    if (deckPrev) deckPrev.addEventListener("pointerdown", function (e) { e.preventDefault(); deckGo(-1); });
    if (deckNext) deckNext.addEventListener("pointerdown", function (e) { e.preventDefault(); deckGo(1); });
    deckScene.addEventListener("click", function () { deckGo(1); });
    deckScene.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === " " || e.key === "Enter") { e.preventDefault(); deckGo(1); }
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); deckGo(-1); }
      else if (e.key === "Home") { e.preventDefault(); deckIndex = 0; deckRender(); }
      else if (e.key === "End") { e.preventDefault(); deckIndex = deckCount - 1; deckRender(); }
    });

    deckRender();
  }

  /* ---------- отзывы-открытки (VS-41) ---------- */
  var ts = document.querySelector("[data-ts]");
  if (ts) {
    var tsCards = Array.prototype.slice.call(ts.querySelectorAll("[data-ts-card]"));

    tsCards.forEach(function (card) {
      var btn = card.querySelector("[data-ts-toggle]");
      if (!btn) return;
      btn.addEventListener("click", function () {
        var open = card.classList.contains("is-open");
        tsCards.forEach(function (other) {
          if (other !== card && other.classList.contains("is-open")) {
            other.classList.remove("is-open");
            var ob = other.querySelector("[data-ts-toggle]");
            if (ob) ob.setAttribute("aria-expanded", "false");
          }
        });
        card.classList.toggle("is-open", !open);
        btn.setAttribute("aria-expanded", String(!open));
        btn.setAttribute("aria-label", (open ? "Показать отзыв " : "Свернуть отзыв ") + (card.querySelector(".ts-card__name") || { textContent: "" }).textContent.trim());
      });
    });

    if ("IntersectionObserver" in window) {
      var tsObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            tsObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.2, rootMargin: "0px 0px 10000px 0px" });
      tsCards.forEach(function (card) { tsObserver.observe(card); });
    } else {
      tsCards.forEach(function (card) { card.classList.add("is-in"); });
    }
  }

  /* ---------- заявка: услуга, день, время ---------- */
  var bkBooking = document.querySelector("[data-bk-booking]");
  if (bkBooking) {
    var bkDaysBox = bkBooking.querySelector("[data-bk-days]");
    var bkTimesBox = bkBooking.querySelector("[data-bk-times]");
    var bkBubble = bkBooking.querySelector("[data-bk-bubble]");
    var bkCopied = document.querySelector("[data-bk-copied]");
    var bkMessage = bkBooking.dataset.message || "";

    var bkSetMessage = function (text) {
      bkMessage = text;
      if (bkBubble) bkBubble.textContent = text;
    };

    var bkRub = function (n) {
      return Math.round(n).toLocaleString("ru-RU").replace(/[\u00a0\u202f ]/g, " ") + " ₽";
    };

    var bkClosed = (bkBooking.dataset.closed || "").split(",").filter(Boolean).map(Number);
    var bkSlots = (bkBooking.dataset.slots || "").split(",").filter(Boolean);
    var bkWeekdays = ["вс", "пн", "вт", "ср", "чт", "пт", "сб"];
    var bkMonths = ["янв", "фев", "мар", "апр", "мая", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];
    var bkToday = new Date();
    var bkMade = 0;
    var bkDaysTotal = Number(bkBooking.dataset.days) || 7;

    for (var i = 0; bkMade < bkDaysTotal && i < 21; i++) {
      var bkDate = new Date(bkToday);
      bkDate.setDate(bkToday.getDate() + i);
      if (bkClosed.indexOf(bkDate.getDay()) !== -1) continue;
      var bkLabel = i === 0 ? "Сегодня" : i === 1 ? "Завтра" : bkWeekdays[bkDate.getDay()] + ", " + bkDate.getDate() + " " + bkMonths[bkDate.getMonth()];
      var bkFull = (i < 2 ? bkLabel.toLowerCase() + ", " : "") + bkWeekdays[bkDate.getDay()] + " " + bkDate.getDate() + " " + bkMonths[bkDate.getMonth()];
      bkDaysBox.insertAdjacentHTML("beforeend",
        '<label class="bk-chip"><input type="radio" name="day" value="' + bkMade + '" data-full="' + bkFull + '"' + (bkMade === 0 ? " checked" : "") + "><span>" + bkLabel + "</span></label>");
      bkMade++;
    }

    var bkDrawTimes = function () {
      var bkFirstDay = bkDaysBox.querySelector("input:checked");
      var bkIsToday = bkFirstDay && bkFirstDay.value === "0";
      var bkNowHours = bkToday.getHours() + bkToday.getMinutes() / 60;
      var bkFirstFree = true;
      bkTimesBox.innerHTML = "";

      bkSlots.forEach(function (time) {
        var parts = time.split(":").map(Number);
        var bkPast = bkIsToday && parts[0] + parts[1] / 60 <= bkNowHours + 1;
        bkTimesBox.insertAdjacentHTML("beforeend",
          '<label class="bk-chip"' + (bkPast ? ' aria-disabled="true"' : "") + '><input type="radio" name="time" value="' + time + '"' +
          (bkPast ? " disabled" : bkFirstFree ? " checked" : "") + "><span>" + time + "</span></label>");
        if (!bkPast) bkFirstFree = false;
      });

      if (bkFirstFree) {
        bkTimesBox.insertAdjacentHTML("beforeend", '<p class="bk-empty">На сегодня окна закончились – выберите другой день.</p>');
      }
    };

    var bkUpdate = function () {
      var bkService = bkBooking.querySelector("input[name=svc]:checked");
      var bkDay = bkDaysBox.querySelector("input:checked");
      var bkTime = bkTimesBox.querySelector("input:checked");
      var bkPrice = bkService && bkService.dataset.price
        ? " (" + (bkService.dataset.from ? "от " : "") + bkRub(Number(bkService.dataset.price)) + ")"
        : "";
      bkSetMessage(bkBooking.dataset.message
        .replace("{услуга}", bkService ? bkService.dataset.name + bkPrice : "")
        .replace("{день}", bkDay ? bkDay.dataset.full : "")
        .replace("{время}", bkTime ? bkTime.value : "время уточню"));
    };

    bkDaysBox.addEventListener("change", function () { bkDrawTimes(); bkUpdate(); });
    bkBooking.addEventListener("change", bkUpdate);

    bkDrawTimes();
    if (!bkTimesBox.querySelector("input:not([disabled])")) {
      var bkNextDay = bkDaysBox.querySelectorAll("input")[1];
      if (bkNextDay) { bkNextDay.checked = true; bkDrawTimes(); }
    }
    bkUpdate();

    bkBooking.addEventListener("click", async function (e) {
      var bkLink = e.target.closest("[data-bk-msg]");
      if (!bkLink) return;
      e.preventDefault();

      var bkUrl = bkLink.dataset.bkMsg === "max"
        ? "https://max.ru/79197918686"
        : "https://t.me/+79197918686";
      window.open(bkUrl, "_blank", "noopener");

      try { await navigator.clipboard.writeText(bkMessage); } catch (err) {}
      if (bkCopied) {
        bkCopied.hidden = false;
        setTimeout(function () { bkCopied.hidden = true; }, 4000);
      }
    });
  }
})();
