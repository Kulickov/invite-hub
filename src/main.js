import "./styles/main.scss";

const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwnmSPJ2WC8jIzGIMc2X3QtmqqLmfXue_jbVD2bf3ReWvm0e8_F_CRn9NybofAK9TyVvw/exec";
const FORM_KEY = "rsvp_2026_8Feb_k3F9s1QmP0xZ7aV2nL";

const form = document.getElementById("rsvpForm");
const statusEl = document.getElementById("status");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const attendance = form.attendance.value;
  const namesRaw = (form.names.value || "").trim();
  const drinks = Array.from(form.querySelectorAll('input[name="drinks"]:checked')).map((x) => x.value);
  const honeypot = (form.company.value || "").trim();

  if (!namesRaw) {
    statusEl.textContent = "Пожалуйста, заполните имена и фамилии.";
    return;
  }

  const params = new URLSearchParams();
  params.set("key", FORM_KEY);
  params.set("attendance", attendance);
  params.set("names", namesRaw);
  params.set("ts", new Date().toISOString());
  params.set("company", honeypot);
  drinks.forEach((d) => params.append("drinks", d));

  statusEl.textContent = "Отправляем...";
  statusEl.dataset.type = "info";

  try {
    const res = await fetch(SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
      body: params.toString(),
    });

    const json = await res.json();

    if (json.ok) {
      statusEl.textContent = "Спасибо! Ответ отправлен.";
      statusEl.dataset.type = "ok";
      form.reset();
    } else {
      statusEl.textContent = "Ошибка: " + (json.error || "не удалось отправить");
      statusEl.dataset.type = "err";
    }
  } catch (err) {
    statusEl.textContent = "Сетевая ошибка. Попробуйте позже.";
    statusEl.dataset.type = "err";
  }
});

(function () {
  const timerEl = document.getElementById("timer");
  const timerContainerEl = document.getElementById("timer-container");
  const deadlineStr = timerEl?.dataset?.deadline;
  const deadline = deadlineStr ? new Date(deadlineStr) : new Date(Date.now() + 3600_000);

  const els = {
    days: document.getElementById("days"),
    hours: document.getElementById("hours"),
    minutes: document.getElementById("minutes"),
    seconds: document.getElementById("seconds"),
    daysText: document.getElementById("daysText"),
    hoursText: document.getElementById("hoursText"),
    minutesText: document.getElementById("minutesText"),
    secondsText: document.getElementById("secondsText"),
  };

  function declensionRu(n, forms) {
    const abs = Math.abs(n);
    const mod100 = abs % 100;
    const mod10 = abs % 10;

    if (mod100 >= 11 && mod100 <= 14) return forms[2];
    if (mod10 === 1) return forms[0];
    if (mod10 >= 2 && mod10 <= 4) return forms[1];
    return forms[2];
  }

  const pad2 = (n) => String(n).padStart(2, "0");

  function render(diffMs) {
    const totalSeconds = Math.max(0, Math.floor(diffMs / 1000));

    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    els.days.textContent = String(days);
    els.hours.textContent = pad2(hours);
    els.minutes.textContent = pad2(minutes);
    els.seconds.textContent = pad2(seconds);

    els.daysText.textContent = declensionRu(days, ["день", "дня", "дней"]);
    els.hoursText.textContent = declensionRu(hours, ["час", "часа", "часов"]);
    els.minutesText.textContent = declensionRu(minutes, ["минута", "минуты", "минут"]);
    els.secondsText.textContent = declensionRu(seconds, ["секунда", "секунды", "секунд"]);
  }

  let intervalId = null;

  function tick() {
    const diff = deadline - new Date();

    if (diff <= 0) {
      // Скрываем весь таймер
      if (timerContainerEl) timerContainerEl.hidden = true;

      if (intervalId) clearInterval(intervalId);
      intervalId = null;
      return;
    }

    render(diff);
  }

  tick();
  intervalId = setInterval(tick, 1000);
})();

