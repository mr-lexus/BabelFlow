# Лендинг BabelFlow

[Сайт проекта](https://mr-lexus.github.io/BabelFlow/) работает на GitHub Pages. В каталоге `website/` находятся статические HTML, CSS, JavaScript и локальные ресурсы. Сайт не запрашивает ключи, доступ к микрофону или к системному звуку.

## Локальная проверка

```sh
npm ci
npx playwright install chromium webkit
npx playwright test --config=playwright.website.config.ts
npx prettier --check website/index.html website/styles.css website/site.js website-tests scripts/serve-website.mjs playwright.website.config.ts
```

Playwright сам запускает локальный сервер. Для ручной проверки выполните `node scripts/serve-website.mjs` и откройте [локальную страницу](http://127.0.0.1:1431/BabelFlow/). Регистр букв в пути важен.

Проверки охватывают плеер, синхронизацию текста с записью, выбор из 12 пакетов, галерею, возврат фокуса, разметку без JavaScript и метаданные. Размеры экранов — от 320 до 1440 пикселей. На ширинах 390 и 1440 запускается axe для WCAG A/AA. Дополнительно проверьте сайт вручную с клавиатурой.

При включённом `prefers-reduced-motion` движущиеся фоны отключены. В обычном режиме они останавливаются за пределами экрана и в скрытой вкладке. Для первого кадра достаточно HTML. Без JavaScript доступны все три панели загрузки, ссылка на остальные сборки и ответы на вопросы.

## Обновление версии и публикация

1. Сверьте имена 12 пакетов и `SHA256SUMS.txt` в [GitHub Releases](https://github.com/mr-lexus/BabelFlow/releases). Проверьте требования к системам и статус подписи установщиков.
2. Обновите версию и ссылки в `website/index.html`, `website/site.js` и `website-tests/landing.spec.ts`. Сейчас они указывают на v0.8.0. Приложение на сайте не делает запросов к GitHub API.
3. При изменении интерфейса обновите скриншоты. При изменении CSS или JavaScript обновите параметр `?v=` в HTML.
4. Для новой обложки обновите `website-tests/social-card.html` и выполните `node website-tests/render-social-card.mjs`. Скрипт использует локальный Chrome или Chromium в CI. Он встраивает шрифты и фото, отключает сеть и создаёт файл PNG размером 1200 × 630. При изменении имени файла обновите скрипт, метаданные и тест.
5. Запустите проверки. После отправки в `main` [website.yml](../.github/workflows/website.yml) повторит их и опубликует только `website/`. Для pull request выполняются только проверки. Источником GitHub Pages служит GitHub Actions.
6. Проверьте опубликованную страницу, обложку Open Graph, воспроизведение и скачивание. Только изменения сайта не требуют повторной сборки настольного приложения.

## Ресурсы

- `website/assets/app-icon.svg` содержит знак для страницы и вкладки. Его вариант на цветном фоне в `public/brand/app-icon.svg` служит исходником для `npm run icons`.
- `app-overlay.png`, `app-session.png` и `app-settings.png` — снимки браузерного демо BabelFlow 0.8.0 на Windows. Для окна субтитров использован режим разработки `?overlay=1`. Демо использует встроенные фразы, без пользовательских данных.
- `ocean.mp3` — 14 секунд английской речи, созданной в Sound специально для демонстрации. Текст перевода и времена начала фраз задаются в `site.js`. Первая фраза находится в HTML. Полоса `ocean.svg` соответствует громкости записи. Воспроизведение начинается по нажатию. Живой перевод требует установленного приложения и оплачивается через API Deepgram и OpenAI.
- `onest-*.woff2` — локальные подмножества [Onest](https://github.com/google/fonts/tree/main/ofl/onest). Лицензия SIL Open Font License 1.1 находится в `assets/Onest-OFL.txt`.
- `coast.webp` — иллюстрация для обложки и фона, созданная встроенным ImageGen. Дизайн, текст и управление плеером реализованы отдельно в HTML и CSS.

### Запрос для ImageGen

> Use case: photorealistic-natural
>
> Asset: single cinematic full-bleed key visual for BabelFlow, a live subtitling app. Just one beautiful original photographic film still, 2:1 ultra-wide landscape format. No UI, no lettering whatsoever.
>
> An immersive still from an independent travel documentary on the Atlantic coast of Iceland. At the RIGHT third, close side profile of an adult woman traveler around 28, dark windswept brown hair pulled up in a loose messy bun with flyaways blowing back left, a scattering of freckles on tan skin, wearing large, beautifully designed, premium brushed SILVER over-ear headphones with a metal headband and cream ear pads, wearing a vivid burnt vermilion ORANGE technical hooded rain jacket with tall collar (hood down). Her face is angled to the RIGHT, clear expressive profile outlined against the glowing sky. Looking slightly upwards, quietly absorbed, listening with eyes slightly closed, serene. Very authentic and unposed. Beautiful low golden light hits her face from the right, catches stray strands of hair and silver headphones. Detailed skin, ripstop nylon and metal textures. Not makeup, not stock.
>
> Composition essential: her entire head is visible, top of hair at 14% down from top, the center of the headphones at x=72%, her nose at x=84%, chin at 60% down, orange shoulders and chest go off the bottom right edge. Upper torso portrait. On the LEFT half all the way from x=0 to x=48% there is ONLY naturally dark out-of-focus near-black charcoal/teal coastal cliff, a soft dark textured area for future typography, no detail competing with it. Behind her: a sweeping volcanic mountain descending diagonally into the distant dark slate-blue sea with glints of sunset and sea foam, hazy coast. Airy pale apricot sunlit sky in top right. Soft shallow depth of field, geography receding in layers, gorgeous subtle film grain, rich inky shadows, warm highlights, deep petrol and ochre tones. Strong art direction like a tactile analog music campaign photographed on Kodak 35mm film with anamorphic lens. Emotional, timeless. No vignette effects, no digital graphics or gradients, no text, no logos, no visible branding, no microphone, no bars or borders, no flares.
