export type EngineeringNode = { id: string; label: string; detail: string; edgeCase: string };
export type ProjectEngineering = { title: string; nodes: EngineeringNode[]; sources: { label: string; url: string }[] };

const augustSources = [
  { label: 'useVKAuth.js', url: 'https://github.com/ItsZeroFour/vk_miniapp/blob/main/client/src/hooks/useVKAuth.js' },
  { label: 'VKControllers.js', url: 'https://github.com/ItsZeroFour/vk_miniapp/blob/main/server/components/VKControllers.js' },
];
const aiSources = [
  { label: 'UploadImage.jsx', url: 'https://github.com/ItsZeroFour/binomo_neyro/blob/main/client/src/screens/upload_image/UploadImage.jsx' },
  { label: 'NeyroImageGenerate.jsx', url: 'https://github.com/ItsZeroFour/binomo_neyro/blob/main/client/src/screens/neyro_image_generate/NeyroImageGenerate.jsx' },
];

export const projectEngineering: Record<string, Record<'ru' | 'en', ProjectEngineering>> = {
  'avgust-promo': {
    ru: {
      title: 'Как игра проверяет задания',
      sources: augustSources,
      nodes: [
        { id: 'launch', label: 'VK Bridge', detail: 'Хук получает параметры запуска через VK Bridge и отправляет на сервер идентификатор пользователя и подпись.', edgeCase: 'Если VK Bridge вернул ошибку, я останавливаю загрузку и показываю причину.' },
        { id: 'api', label: 'VK API', detail: 'Сервер отдельно запрашивает у VK подтверждение подписки, комментария и репоста.', edgeCase: 'Если нет токена или идентификатора пользователя, сервер отвечает кодом 401 ещё до запроса к VK.' },
        { id: 'tasks', label: 'Статусы заданий', detail: 'Хуки обновляют список заданий по ответам API. Сервер сохраняет каждое выполненное действие.', edgeCase: 'Если сервер уже подтвердил подписку, повторно запрашивать её у VK не нужно.' },
        { id: 'games', label: 'Прогресс игр', detail: 'У каждой из трёх игр свои условия победы. Сервер проверяет их перед записью результата.', edgeCase: 'Если игрок не выполнил условие победы, сервер возвращает код 403.' },
      ],
    },
    en: {
      title: 'From launch to completed task',
      sources: augustSources,
      nodes: [
        { id: 'launch', label: 'VK Bridge', detail: 'A hook requests launch parameters from VK Bridge. The user ID and signature go to the server to sign in.', edgeCase: 'Bridge errors are stored separately from loading; loading also ends after a failed request.' },
        { id: 'api', label: 'VK API', detail: 'Node.js checks subscriptions, comments and reposts through VK API methods. Each action has its own request and result.', edgeCase: 'Requests without a token and user ID return 401 before reaching the VK API.' },
        { id: 'tasks', label: 'Task states', detail: 'Custom hooks connect API responses to user state. Confirmed actions are persisted on the server.', edgeCase: 'A saved subscription immediately counts as complete, without another subscription check.' },
        { id: 'games', label: 'Game progress', detail: 'The three mini-games have separate completion states. The server checks each game’s completion condition before recording progress.', edgeCase: 'An unmet win condition returns 403 instead of a successful result.' },
      ],
    },
  },
  'credit-applications': {
    ru: {
      title: 'Как снимок попадает в заявку',
      sources: [],
      nodes: [
        { id: 'camera', label: 'Камера', detail: 'На телефоне открывается камера с рамкой для паспорта. На компьютере этот же компонент позволяет выбрать файл.', edgeCase: 'Если камеры нет или человек запретил доступ, окно закрывается. На странице остаётся пояснение.' },
        { id: 'crop', label: 'Координаты', detail: 'Видео заполняет экран за счёт object-fit: cover. В зависимости от пропорций кадра браузер обрезает края по горизонтали или по вертикали.', edgeCase: 'При расчёте координат я учитываю, сколько пикселей осталось за краями экрана.' },
        { id: 'preview', label: 'Предпросмотр', detail: 'После съёмки человек видит снимок в формате JPEG. Если текст размыт, можно сразу вернуться к камере.', edgeCase: 'Перед отправкой проверяю размер файла. Лимит составляет 10 МБ.' },
        { id: 'upload', label: 'Отправка', detail: 'Через Redux thunk отправляю снимок в FormData. Путь к файлу из ответа сервера записываю в поле для фотографии документа.', edgeCase: 'Пока запрос идёт, форма показывает загрузку. Если сервер вернул ошибку, поле остаётся пустым.' },
      ],
    },
    en: {
      title: 'From camera frame to application',
      sources: [],
      nodes: [
        { id: 'camera', label: 'Camera', detail: 'On a phone, a camera opens with a document frame. On a wide screen, the same component accepts an existing file.', edgeCase: 'Denied access or a missing camera closes the modal and explains the reason.' },
        { id: 'crop', label: 'Coordinates', detail: 'The document frame is mapped from screen coordinates to the original video. Canvas crops that region into a photo.', edgeCase: 'The calculation accounts for object-fit: cover, whether the video is cropped horizontally or vertically.' },
        { id: 'preview', label: 'Preview', detail: 'The captured JPEG has two actions: confirm or retake. Retaking returns to the camera.', edgeCase: 'The file size is checked before confirmation. Photos have a 10 MB limit.' },
        { id: 'upload', label: 'Upload', detail: 'A Redux thunk sends FormData. The returned file path is written to the matching field in the user’s photos.', edgeCase: 'Pending, fulfilled and rejected manage loading, success and errors separately.' },
      ],
    },
  },
  'retail-promo-game': {
    ru: {
      title: 'Игровая попытка и награда',
      sources: [],
      nodes: [
        { id: 'balance', label: 'Баланс попыток', detail: 'При запуске уровня сервер списывает одну попытку и возвращает остаток игроку.', edgeCase: 'Если на обоих счетах ноль, сервер не запускает уровень.' },
        { id: 'quiz', label: 'Вопрос дня', detail: 'Когда попытки закончились, сервер выбирает вопрос, на который игрок ещё не отвечал.', edgeCase: 'Поучаствовать можно один раз за сутки по московскому времени. Если вопросы закончились, викторина недоступна.' },
        { id: 'reward', label: 'Начисление', detail: 'Сервер сохраняет каждый ответ. За правильный начисляет ещё одну попытку и записывает это в журнал.', edgeCase: 'Сервер сверяет номер вопроса с очередью и проверяет, есть ли у него такой вариант ответа.' },
        { id: 'prize', label: 'Приз уровня', detail: 'В админке для каждого уровня выбирают приз. Это может быть усиление в игре или промокод.', edgeCase: 'Сервер проверяет, получал ли игрок этот код. Если приз для уровня не настроили, сервер сообщает об ошибке.' },
      ],
    },
    en: {
      title: 'A game attempt and its reward',
      sources: [],
      nodes: [
        { id: 'balance', label: 'Attempt balance', detail: 'Starting a level spends a regular attempt first, then a bonus attempt. The response returns the updated balance.', edgeCase: 'With no attempts left, the level does not start. The response includes both remaining balances.' },
        { id: 'quiz', label: 'Daily quiz', detail: 'When attempts run out, the next active question becomes available. Previously answered questions are excluded.', edgeCase: 'Another answer on the same Moscow calendar day is rejected. The quiz is also unavailable when no questions remain.' },
        { id: 'reward', label: 'Accrual', detail: 'A correct answer adds one attempt and an accrual log entry. The answer is recorded whether it is correct or not.', edgeCase: 'The server checks that the submitted question is next and that the answer belongs to that question.' },
        { id: 'prize', label: 'Level prize', detail: 'Admin settings define a booster or promo code. The level result and reward are stored in the user profile.', edgeCase: 'An existing promo code is not issued again; an unconfigured prize returns an error.' },
      ],
    },
  },
  'ai-image-platform': {
    ru: {
      title: 'Как сервис обрабатывает фотографию',
      sources: aiSources,
      nodes: [
        { id: 'input', label: 'Фотография', detail: 'Человек делает снимок или выбирает файл. Браузер сжимает фотографию перед отправкой.', edgeCase: 'Файл больше 5 МБ загрузить нельзя. Доступность камеры проверяю через mediaDevices.' },
        { id: 'workflow', label: 'Граф обработки', detail: 'Сервер на Node.js принимает снимок, готовит граф обработки и передаёт фотографию в ComfyUI.', edgeCase: 'По ответу API можно отличить запрос без фотографии от сбоя при передаче файла в ComfyUI.' },
        { id: 'generation', label: 'ComfyUI', detail: 'ComfyUIClient подключается к серверу генерации, ждёт готовые изображения, сохраняет их и закрывает соединение.', edgeCase: 'Пока сервер не прислал имя файла, на экране остаётся очередь.' },
        { id: 'result', label: 'Результат', detail: 'Готовую картинку можно скачать или отправить по ссылке. При переходе из очереди имя файла беру из состояния маршрута.', edgeCase: 'Если ссылку открыли в новой вкладке, читаю имя файла из параметров адреса.' },
      ],
    },
    en: {
      title: 'From photo to generated image',
      sources: aiSources,
      nodes: [
        { id: 'input', label: 'Photo', detail: 'Users choose a file or take a photo. The upload screen compresses the image in the browser before sending it.', edgeCase: 'Files over 5 MB are rejected; camera availability is checked through mediaDevices.' },
        { id: 'workflow', label: 'Workflow', detail: 'Node.js accepts the photo and prepares a ComfyUI processing graph. The image is then sent to the generation server.', edgeCase: 'A request without a file returns an error; an upstream upload failure has a separate response.' },
        { id: 'generation', label: 'ComfyUI', detail: 'ComfyUIClient connects to the server, waits for images, saves them and closes the connection.', edgeCase: 'Navigation to the result depends on a returned image filename, rather than the screen’s countdown.' },
        { id: 'result', label: 'Result', detail: 'The image can be downloaded or opened through a shared link. Its filename comes from route state or a query parameter.', edgeCase: 'Without an image filename, the result page returns the user to photo upload.' },
      ],
    },
  },
  'state-education-site': {
    ru: {
      title: 'Как редактор публикует страницу',
      sources: [],
      nodes: [
        { id: 'page', label: 'Загрузка', detail: 'Редактор находит страницу по адресу и запрашивает через API её содержимое, заголовок и тип.', edgeCase: 'Чтобы изображения открывались в редакторе, я добавляю к относительным ссылкам адрес сервера.' },
        { id: 'state', label: 'История правок', detail: 'Библиотека redux-undo хранит историю изменений. Можно отменить последнюю правку или вернуть её.', edgeCase: 'Для предпросмотра беру данные из поля present. Предыдущие версии остаются в Redux.' },
        { id: 'preview', label: 'Редактор в iframe', detail: 'Дожидаюсь загрузки iframe и отправляю содержимое через postMessage. Получателем указываю домен редактора.', edgeCase: 'При удалении компонента снимаю обработчик загрузки.' },
        { id: 'publish', label: 'Публикация', detail: 'Перед сохранением убираю из HTML адреса сайта и сервера. Отправляю содержимое страницы и её параметры через PUT.', edgeCase: 'Если API отвечает кодом 208, показываю сообщение сервера. Для ошибки и успешной записи предусмотрены отдельные состояния.' },
      ],
    },
    en: {
      title: 'How the editor publishes a page',
      sources: [],
      nodes: [
        { id: 'page', label: 'Load', detail: 'The editor finds a page by its URL and fetches its content, title and type from the API.', edgeCase: 'Relative uploaded-file links receive the server URL so they can be used while editing.' },
        { id: 'state', label: 'Edit history', detail: 'Text and images live in Redux. The reducer is wrapped in redux-undo; the controls dispatch undo and redo actions.', edgeCase: 'The editor reads current content from present, separately from the history of earlier states.' },
        { id: 'preview', label: 'Iframe editor', detail: 'After the iframe loads, current content is sent through postMessage to the configured editor domain.', edgeCase: 'The load listener is removed when the component unmounts.' },
        { id: 'publish', label: 'Publish', detail: 'Current server and site URLs are removed from the HTML before a PUT request sends the content, title, type and page URL.', edgeCase: 'The UI distinguishes successful saves, a 208 response with a message, and API failures.' },
      ],
    },
  },
};
