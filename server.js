import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.dirname(fileURLToPath(import.meta.url));
const publicRoot = path.join(root, "public");
const port = Number(process.env.BROWSER_LAB_PORT || 4177);
const framePort = Number(process.env.BROWSER_FRAME_PORT || 4178);
const services = [
  {
    id: "audit",
    title: "Аудит сайта",
    price: 5000,
    description: "Находим причины, по которым страница мешает посетителям.",
  },
  {
    id: "integration",
    title: "Подключение сервиса",
    price: 8000,
    description: "Соединяем готовый сайт с полезными внешними инструментами.",
  },
  {
    id: "support",
    title: "Поддержка сайта",
    price: 3000,
    description: "Проверяем работу сайта после изменений.",
  },
];
const navigation =
  '<nav><a href="/">Каталог</a><a href="/alternate">Вторая страница</a><a href="/loaders">Загрузка скриптов</a><a href="/lifecycle">Готовность документа</a><a href="/security">Безопасность</a><a href="/iframe">Внешняя страница</a><a href="/network">Сетевые запросы</a><a href="/quiz">Марквиз</a></nav>';
const shell = (title, body, scripts = "", head = "") =>
  `<!doctype html><html lang="ru"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><link rel="stylesheet" href="/styles.css">${head}</head><body><header><img src="/logo.svg" alt="Мастерская"><div><a href="/">Мастерская</a><p>Готовый сайт для исследования в браузере</p></div></header><main>${navigation}${body}<footer>Учебный локальный комплект. Данные вымышлены. Имитаторы и реальные сервисы подписаны отдельно.</footer></main>${scripts}</body></html>`;
const logHead = `<script>window.labEvents=[];window.recordEvent=(name)=>{window.labEvents.push(name);console.log(name);const log=document.getElementById("event-log");if(log)log.textContent=window.labEvents.join("\\n")};document.addEventListener("DOMContentLoaded",()=>{window.recordEvent("DOMContentLoaded");document.getElementById("event-log").textContent=window.labEvents.join("\\n")});window.addEventListener("load",()=>window.recordEvent("window.load"));window.recordEvent("Начало разбора HTML");</script>`;
const integrityCode =
  'window.integrityDemo = "Фиксированный файл исполнен";console.log(window.integrityDemo);';
const sriHash = createHash("sha384").update(integrityCode).digest("base64");
const types = {
  ".css": "text/css",
  ".js": "text/javascript",
  ".svg": "image/svg+xml",
  ".html": "text/html",
};
const respond = (res, body, type = "text/html", status = 200, headers = {}) => {
  res.writeHead(status, {
    "Content-Type": `${type}; charset=utf-8`,
    "Cache-Control": "no-store",
    ...headers,
  });
  res.end(body);
};
const json = (res, data, status = 200) =>
  respond(res, JSON.stringify(data), "application/json", status);
const delay = (url, key = "delay") =>
  Math.min(3000, Math.max(0, Number(url.searchParams.get(key)) || 0));
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const handler = async (req, res) => {
  const url = new URL(req.url, `http://localhost:${port}`);
  try {
    if (url.pathname === "/favicon.ico") return respond(res, "", "image/x-icon", 204);
    if (
      ["/", "/index.html", "/alternate", "/alternate.html", "/quiz", "/quiz-alt"].includes(
        url.pathname,
      )
    ) {
      const quiz = url.pathname.startsWith("/quiz");
      const alt = url.pathname.includes("alternate") || url.pathname === "/quiz-alt";
      const file = quiz
        ? alt
          ? "quiz-alt.html"
          : "quiz.html"
        : alt
          ? "alternate.html"
          : "index.html";
      return respond(res, await readFile(path.join(publicRoot, file)));
    }
    if (url.pathname === "/api/services")
      return json(
        res,
        services.map(({ id, title, price }) => ({ id, title, price })),
      );
    if (url.pathname === "/api/demo-events" && req.method === "POST") {
      let body = "";
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 8192) return json(res, { error: "Слишком большое тело" }, 413);
      }
      if (url.searchParams.get("failure") === "1")
        return json(res, { error: "Учебный отказ приёмника" }, 503);
      let parsed;
      try {
        parsed = JSON.parse(body);
      } catch {
        return json(res, { error: "Неверный JSON" }, 400);
      }
      const received = {
        service_id: parsed.service_id,
        action: parsed.action,
        marker: parsed.marker,
      };
      return json(res, { accepted: true, received });
    }
    if (url.pathname === "/network")
      return respond(
        res,
        shell(
          "Сетевой опыт",
          '<h1>Запрос и подтверждение</h1><p class="lead">Это локальный приёмник, который показывает фактически полученные учебные поля. Он не изображает Марквиз.</p><button id="send-test">Отправить учебное событие</button><p id="network-status" class="status">Запрос ещё не отправлен</p><p><a href="/network?failure=1">Вариант с HTTP 503</a></p>',
          '<script src="/network.js"></script>',
        ),
      );
    if (url.pathname === "/loaders") {
      const mode = ["normal", "async", "defer"].includes(url.searchParams.get("mode"))
        ? url.searchParams.get("mode")
        : "normal";
      const attribute = mode === "normal" ? "" : mode;
      const scripts = `<script ${attribute} src="/lab/dependency.js?delay=${delay(url)}"></script><script ${attribute} src="/lab/consumer.js"></script>`;
      return respond(
        res,
        shell(
          "Порядок загрузки скриптов",
          `<h1>Загрузка и выполнение</h1><p>Режим <strong>${mode}</strong>. Задержка зависимости ${delay(url)} мс.</p><div class="toolbar"><a href="/loaders?mode=normal&delay=800">Обычные</a><a href="/loaders?mode=defer&delay=800">defer</a><a href="/loaders?mode=async&delay=800">async</a></div><pre id="event-log"></pre>`,
          "",
          logHead + scripts,
        ),
      );
    }
    if (url.pathname === "/lifecycle") {
      const scriptDelay = delay(url, "scriptDelay");
      const imageDelay = delay(url, "imageDelay");
      return respond(
        res,
        shell(
          "События документа",
          `<h1>Готовность документа</h1><p>Скрипт ${scriptDelay} мс, изображение ${imageDelay} мс.</p><img src="/lab/pixel.svg?delay=${imageDelay}" alt="Ресурс с управляемой задержкой" width="120" height="50"><pre id="event-log"></pre>`,
          "",
          logHead + `<script async src="/lab/lifecycle-script.js?delay=${scriptDelay}"></script>`,
        ),
      );
    }
    if (url.pathname === "/lab/dependency.js") {
      await sleep(delay(url));
      return respond(
        res,
        'window.LabDependency={message:"Зависимость готова"};window.recordEvent("Файл зависимости исполнен");',
        "text/javascript",
      );
    }
    if (url.pathname === "/lab/consumer.js")
      return respond(
        res,
        'window.recordEvent("Зависимая программа запущена");window.recordEvent(window.LabDependency.message);',
        "text/javascript",
      );
    if (url.pathname === "/lab/lifecycle-script.js") {
      await sleep(delay(url));
      return respond(res, 'window.recordEvent("Асинхронный скрипт исполнен");', "text/javascript");
    }
    if (url.pathname === "/lab/pixel.svg") {
      await sleep(delay(url));
      return respond(
        res,
        '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="50"><rect width="120" height="50" fill="#75b6ff"/></svg>',
        "image/svg+xml",
      );
    }
    if (url.pathname === "/lab/sdk.js") {
      await sleep(delay(url));
      return respond(
        res,
        `window.DemoService={ready:false,open:()=>{if(!window.DemoService.ready)throw new Error("Учебный SDK ещё не готов");console.log("Учебный SDK: действие выполнено")}};setTimeout(()=>{window.DemoService.ready=true;document.dispatchEvent(new Event("demoServiceReady"));},${delay(url, "readyDelay")});`,
        "text/javascript",
      );
    }
    if (url.pathname === "/lab/integrity.js")
      return respond(res, integrityCode, "text/javascript", 200, {
        "Access-Control-Allow-Origin": "*",
      });
    if (url.pathname === "/lab/notice.js")
      return respond(
        res,
        'console.log("Учебный сторонний код читает заголовок:",document.title);const node=document.getElementById("third-party-read");if(node)node.textContent=document.title;',
        "text/javascript",
      );
    if (url.pathname === "/security")
      return respond(
        res,
        shell(
          "Безопасность подключений",
          '<h1>Безопасность подключения</h1><div class="panel"><p>Опыты используют только локальные учебные ресурсы.</p><ul><li><a href="/security/csp">Запрет внешнего скрипта через CSP</a></li><li><a href="/security/sri">Правильный SRI</a></li><li><a href="/security/sri?bad=1">Несовпадение SRI</a></li><li><a href="/security/read">Скрипт и контекст страницы</a></li></ul></div>',
        ),
      );
    if (url.pathname === "/security/csp")
      return respond(
        res,
        shell(
          "Запрет CSP",
          "<h1>Скрипт запрещён политикой</h1><p>Наблюдаем сообщение в Console и причину в Network. Защиту не отключаем.</p>",
          `<script src="http://localhost:${framePort}/lab/notice.js"></script>`,
        ),
        "text/html",
        200,
        {
          "Content-Security-Policy":
            "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; frame-src 'self'",
        },
      );
    if (url.pathname === "/security/sri")
      return respond(
        res,
        shell(
          "Целостность ресурса",
          `<h1>Проверка содержимого</h1><p>Хеш ${url.searchParams.has("bad") ? "не совпадает" : "совпадает"} с фиксированным учебным файлом. Результат виден в Console.</p>`,
          `<script src="http://localhost:${framePort}/lab/integrity.js" integrity="sha384-${url.searchParams.has("bad") ? "A".repeat(64) : sriHash}" crossorigin="anonymous"></script>`,
        ),
      );
    if (url.pathname === "/security/read")
      return respond(
        res,
        shell(
          "Права скрипта страницы",
          '<h1>Контекст стороннего скрипта</h1><p>Он читает заголовок этой страницы, хотя файл загружен с другого источника.</p><p id="third-party-read" class="status">Скрипт ещё не исполнился</p>',
          `<script src="http://localhost:${framePort}/lab/notice.js"></script>`,
        ),
      );
    if (url.pathname === "/security/frame")
      return respond(
        res,
        shell(
          "Запрет внешнего документа",
          `<h1>Документ запрещён политикой</h1><p>Политика frame-src разрешает только источник родительской страницы.</p><iframe src="http://localhost:${framePort}/frame" title="Заблокированный учебный документ" width="800" height="330"></iframe>`,
        ),
        "text/html",
        200,
        {
          "Content-Security-Policy":
            "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; frame-src 'self'",
        },
      );
    if (url.pathname === "/frame")
      return respond(
        res,
        shell(
          "Отдельный документ",
          '<h1>Документ другого источника</h1><label for="frame-name">Имя внутри фрейма</label><input id="frame-name" value="Учебное имя"><p>Это локальный документ второго источника. Он не изображает Яндекс Формы.</p>',
        ),
      );
    if (url.pathname === "/iframe")
      return respond(
        res,
        shell(
          "Внешний документ",
          `<h1>Страница и iframe</h1><p>Основная страница имеет источник http://localhost:${port}, вложенная — http://localhost:${framePort}.</p><iframe id="external-frame" src="http://localhost:${framePort}/frame" title="Отдельный учебный документ" width="800" height="330"></iframe>`,
        ),
      );
    const candidate = path.resolve(publicRoot, `.${decodeURIComponent(url.pathname)}`);
    if (!candidate.startsWith(publicRoot + path.sep))
      return respond(res, "Недоступный путь", "text/plain", 403);
    try {
      return respond(
        res,
        await readFile(candidate),
        types[path.extname(candidate)] || "application/octet-stream",
      );
    } catch {
      return respond(res, "Файл не найден", "text/plain", 404);
    }
  } catch (error) {
    console.error(error);
    if (!res.headersSent) json(res, { error: "Ошибка учебного сервера" }, 500);
    else res.end();
  }
};
const servers = [port, framePort].map((listenPort) => {
  const server = createServer(handler);
  server.on("error", (error) => {
    console.error(`Порт ${listenPort}: ${error.message}. Другие процессы не останавливаются.`);
    process.exitCode = 1;
    for (const active of servers) active.close();
  });
  return server;
});
servers.forEach((server, index) =>
  server.listen(index === 0 ? port : framePort, "localhost", () =>
    console.log(`Учебный сайт: http://localhost:${index === 0 ? port : framePort}`),
  ),
);
const shutdown = () => servers.forEach((server) => server.close());
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
