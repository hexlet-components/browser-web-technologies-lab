# AGENTS.md

Репозиторий создан из шаблона `hexlet-components/component-template`. Шаблон ставит общий слой проверок из [dev-quality-gates](https://github.com/mokevnin/dev-quality-gates): mise, hk, commitlint, rumdl, typos, lychee, jactionlint и betterleaks. Проверки под стек репозитория шаблон не знает, их добавляет первая настройка.

## Стенд

`server.js` и `public/` образуют учебный сайт курса `browser_web_technologies_course` из hexlet-exercise-kit. Студент получает его через `git clone` и запускает `node server.js`. Порты `4177` и `4178`, адреса страниц и имена файлов в `public/` упоминают уроки, поэтому они меняются только вместе с уроками. Каталог после клона называется `browser-web-technologies-lab`.

Пакетов нет, и `package.json` без зависимостей служит только маркером ES-модулей. Стиль JS задают oxfmt и oxlint с дефолтами, CSS-фреймворка нет, это ванильный стенд. `public/marquiz-config.js` и `public/integration.js` студент правит сам, в репозитории они лежат пустыми заготовками.

`mise run test` запускает `node --test test/`.
