const config = window.courseQuiz;
const updateStatus = (text, error = false) => {
  const status = document.querySelector("#integration-status");
  if (!status) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => updateStatus(text, error), {
        once: true,
      });
    }
    return;
  }
  status.textContent = text;
  status.className = error ? "status is-error" : "status is-ready";
};
if (!config.id) {
  updateStatus(
    "Для реального подключения нужен ID собственного учебного квиза. Имитатор вместо Марквиза здесь не запускается.",
    true,
  );
} else {
  let stopped = false;
  let initialized = false;
  let ready = false;
  let serviceId = "audit";
  const confirmInitialization = () => {
    if (stopped || !ready || !initialized) return;
    clearTimeout(timeoutId);
    updateStatus("API доступен, вызов инициализации передан. Открытие квиза проверяется отдельно.");
  };
  document.addEventListener(
    "marquizLoaded",
    () => {
      if (stopped) return;
      ready = true;
      window.Marquiz.addParam("service_id", serviceId);
      confirmInitialization();
    },
    { once: true },
  );
  const prepareButtons = () => {
    document.querySelectorAll(".quiz-button").forEach((button) => {
      button.addEventListener("click", (event) => {
        if (stopped || !ready || !initialized) {
          updateStatus("Квиз пока недоступен. Основная страница продолжает работать.", true);
          return;
        }
        serviceId = event.currentTarget.dataset.serviceId;
        window.Marquiz.addParam("service_id", serviceId);
        document.querySelector("#selected-service").textContent = serviceId;
        window.Marquiz.showModal(config.id);
      });
    });
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", prepareButtons, { once: true });
  } else {
    prepareButtons();
  }
  const timeoutId = setTimeout(() => {
    stopped = true;
    updateStatus("Ожидание загрузки Марквиза завершено. Проверьте Network и Console.", true);
  }, 10000);
  const start = () => {
    if (stopped || initialized) return;
    initialized = true;
    try {
      window.Marquiz.init({
        host: config.host,
        region: config.region,
        id: config.id,
        autoOpen: false,
        autoOpenFreq: "once",
        openOnExit: false,
        disableOnMobile: false,
      });
      confirmInitialization();
    } catch (error) {
      stopped = true;
      clearTimeout(timeoutId);
      updateStatus("Ошибка вызова инициализации. Проверьте Console.", true);
      console.error(error);
    }
  };
  const script = document.createElement("script");
  script.id = "course-marquiz-loader";
  script.async = true;
  script.onload = () => {
    if (stopped) return;
    if (document.readyState !== "loading") start();
    else document.addEventListener("DOMContentLoaded", start, { once: true });
  };
  script.onerror = () => {
    if (stopped) return;
    stopped = true;
    clearTimeout(timeoutId);
    updateStatus("Загрузчик Марквиза недоступен. Проверьте Network.", true);
  };
  script.src = config.scriptUrl;
  document.head.append(script);
}
