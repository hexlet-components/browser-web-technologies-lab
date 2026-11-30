<div align="center">

<a href="https://hexlet.io/?utm_source=github&utm_medium=link&utm_campaign=browser-web-technologies-lab">
    <picture>
        <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Hexlet/brand-assets/master/images/svg/hexlet_wordmark_white_rus.svg">
        <img src="https://raw.githubusercontent.com/Hexlet/brand-assets/master/images/svg/hexlet_wordmark_primary_rus.svg" alt="Хекслет" height="64">
    </picture>
</a>

# Учебный сайт для курса «Веб-технологии в браузере»

[![CI](https://github.com/hexlet-components/browser-web-technologies-lab/actions/workflows/main.yml/badge.svg)](https://github.com/hexlet-components/browser-web-technologies-lab/actions/workflows/main.yml)
[![Check](https://github.com/hexlet-components/browser-web-technologies-lab/actions/workflows/check.yml/badge.svg)](https://github.com/hexlet-components/browser-web-technologies-lab/actions/workflows/check.yml)

</div>

Компонент создаёт и поддерживает команда [Хекслета](https://hexlet.io/?utm_source=github&utm_medium=link&utm_campaign=browser-web-technologies-lab), образовательного проекта.

Комплект сайта для курса Хекслета «Веб-технологии в браузере». Студент клонирует репозиторий в первом уроке и дальше работает на этом сайте во всех уроках: смотрит порядок загрузки скриптов, события документа, сетевые запросы, CSP, SRI и iframe, подключает свой код через _public/integration.js_. Адреса страниц, порты и имена файлов в _public/_ описаны в уроках. Их изменение расходится с текстом и скриншотами курса.

## Запуск

Нужен установленный Node.js. Зависимостей для установки нет.

```sh
git clone https://github.com/hexlet-components/browser-web-technologies-lab.git
cd browser-web-technologies-lab
node server.js
```

Затем откройте `http://localhost:4177`. Второй источник для опыта с iframe доступен на `http://localhost:4178`. Остановить сервер можно сочетанием `Ctrl+C`. Если порт занят, закройте только свой прежний экземпляр или задайте `BROWSER_LAB_PORT` и `BROWSER_FRAME_PORT`. Чужие процессы сервер не завершает.

Файл _public/integration.js_ предназначен для своего дополнения. При изменении файла перезагрузите страницу. Обычная локальная страница не подключает внешние сервисы автоматически.

Маршрут `/quiz` предназначен для реального Марквиза. Он работает только после заполнения _public/marquiz-config.js_ по коду установки собственного учебного квиза. После изменения конфига достаточно перезагрузить страницу. Адрес загрузчика, host и region сохраняются из кода своего квиза. Без ID страница явно сообщает, что внешняя интеграция не подключена. Чужие ID из публичного демо в комплект не включены. Кнопки вызывают `Marquiz.addParam`, затем `Marquiz.showModal`. Комплект показывает передачу выбранного контекста при открытии. Условия подключения и тестовых отправок проверяются по инструкции своего кабинета. Для проверенного кабинета `app.marquiz.io` предусмотрен тестовый адрес `test@marquiz.io`.

Маршруты `/lab/sdk.js` и `/api/demo-events` являются подписанными учебными имитаторами. Они не изображают ответы Марквиза. CSP и SRI исследуются только на локальных ресурсах. Секреты и настоящие контактные данные для работы комплекта не нужны.

Страница `/yandex-form.html` встраивает опубликованную учебную Яндекс Форму с одним вопросом о выборе услуги. Ответ сохраняется во внешнем сервисе. Доступ к ответам есть у автора формы.

## Проверка комплекта

```sh
mise run setup
mise run test
```

`mise run test` поднимает сервер на свободных портах, проверяет главную страницу, статические файлы, учебный API и второй источник, затем гасит сервер. Внешняя сеть не нужна. `make <задача>` вызывает ту же задачу mise.

## Проверки

`mise run check` гоняет тот же набор, что CI: разметку, опечатки, ссылки, workflows, oxlint и oxfmt.
