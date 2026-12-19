'use strict';
// A lesson owns one media element. A chapter switch always disposes its listeners and playback.
let openPlayground;
const displayGuide=(()=>{
const filmsByTopic={
  0:['modules'],1:['vpn','import'],2:['import'],3:['auto','pattern'],4:['modules','vk'],5:['vk'],
  6:['modules','recovery'],7:['rule','routing-demo'],8:['dns','vpn','search'],
  9:['variants','look','builder','background','fonts-demo','panel'],10:['recovery','work'],
  11:['invite','warp','tgws'],12:['deploy'],13:['search','settings-tour','expert','work']
};
const gifs=new Set();
const variants=[
  ['classic','Классическая','Тёмная',0],['classic-light','Классическая','Светлая',0],
  ['orbit','AMOLED Орбита','Чёрный фон',1],['orbit-bg','AMOLED Орбита','С фоном',1],
  ['material','Material 3 Expressive','Тёмная',2],['material-light','Material 3 Expressive','Светлая',2],
  ['terminal','Classic 2.0','Terminal',3],['swiss','Classic 2.0','Swiss',3],['brutalist','Classic 2.0','Brutalist',3]
];
const controls=[
  ['side','Из боковой панели'],['toggle','Классический переключатель'],['blueprint','MCRF'],
  ['matrix','Dot Matrix'],['reactor','Arc Reactor'],['eclipse','Eclipse']
];
// Coordinates use the original 270 × 660 reference with the Android status and gesture bars removed.
const screenRef=(file,label,x,y,w,h,note)=>({file,label,x,y,w,h,note});
const menuRow=(title,y,note)=>screenRef('settings',title,135,y,230,51,note);
const sample=(title,rows,note)=>({title,rows,note});

const updateRow=menuRow('Обновления и движки',418,'Откройте «Обновления и движки».');
const vpnRow=menuRow('VPN и прокси',354,'Откройте «VPN и прокси».');
const vkOpen=screenRef('panelmenu','VK',251,320,34,30,'На боковой панели нажмите VK.');
const vkWays=screenRef('vk','Как входить в VK звонки',136,343,222,70,'Найдите «Как входить в VK звонки». Выберите режим для своей конфигурации.');
const autoOpen=screenRef('panelmenu','Авто',250,407,36,32,'Нажмите «Авто» в нижней части панели.');
const recoverOpen=screenRef('settings','Устранить зависание',198,52,34,36,'В настройках нажмите жука слева от конверта.');
const recoverConfirm=screenRef('recover','Остановить процессы',181,391,125,39,'При подтверждении в приложении соединения и замеры MCRF остановятся.');
const inviteOpen=screenRef('settings','Инвайт',234,52,34,36,'Нажмите конверт в правом верхнем углу.');
const inviteFinish=screenRef('invite','Обновить',79,358,108,36,'Уже привязанный код даёт доступ к обновлению списка.');
const warpOpen=screenRef('panelmenu','WARP',251,348,34,30,'Нажмите облако под VK.');
const warpChoice=screenRef('warp','Протокол',186,103,103,30,'Раскройте «Протокол».');
const warpFinish=screenRef('warp-list','Автоматически',153,149,150,42,'В режиме «Автоматически» сначала проверяется AWG, затем WireGuard.');
const bgOpen=menuRow('Подключение и работа в фоне',290,'Откройте «Подключение и работа в фоне».');
const moduleOpen=screenRef('updates','Основной движок',134,329,232,206,'Сверьте состояние основного движка. Прокрутите ниже к дополнительным.');
const moduleEnd=screenRef('modules','Дополнительные движки',134,394,232,115,'В списке справа видны доступные действия. Стрелка вниз загружает недостающий модуль.');
const searchStart=screenRef('settings','Поиск по настройкам',135,103,233,38,'В поиске по настройкам введите DNS.');
const searchHelp=screenRef('search','Как выбрать DNS',135,218,233,58,'Нажмите подсказку «Как выбрать DNS».');
const searchEnd=screenRef('dns-help','Открыть настройку',179,386,129,35,'«Открыть настройку» переведёт к нужному полю.');
const dnsLink=screenRef('dns-where','DNS по умолчанию',136,317,239,64,'Нужный параметр в приложении выделяется рамкой.');

const customSource=sample('Подписки',['Профиль от провайдера','*Настройки подписки','Обновить подписку'],'Откройте настройки нужной подписки.');
const agentStep=sample('Настройки подписки',['Название','Ссылка','*User-Agent'],'Найдите User-Agent. Значение меняется отдельно у каждой подписки.');
const agentEnd=sample('User-Agent',['*Клиент подписки','Разрешить отдавать HWID'],'Выберите поддерживаемый клиент и обновите подписку.');
const editorStep=sample('Подключения',['*Сервер из подписки','Проверить пинг'],'В приложении удерживайте строку выбранного сервера.');
const editEnd=sample('Действия с сервером',['*Редактировать','Проверить пинг','Отнести к БС'],'Нажмите карандаш, чтобы открыть параметры.');
const modulePath=[updateRow,moduleOpen,moduleEnd];
const autoPath=[autoOpen,screenRef('auto','Автовыбор',134,133,230,37,'Сверху настройте выбор сервера и интервал.'),screenRef('auto','Автоопределение БС',136,302,229,40,'Ниже находится отдельный переключатель определения БС.')];
const profileTurn=screenRef('vk','Правила сервера',207,349,77,41,'Для разных подключений выберите «Правила сервера» и задайте способ входа в каждом профиле.');
const reportPath=[sample('Логи',['*Клиент','Соединения','Статистика'],'Откройте журнал клиента сразу после ошибки.'),
  sample('События',['Все события','*Ошибки','Подробно'],'Найдите время ошибки. Проверьте соседние строки.'),
  sample('Отчёт',['Версия и протокол','Тип сети и время','*Копировать'],'Скройте имена, адреса серверов, ключи и ссылки перед отправкой.')];

const groupStart=screenRef('routes','Группа маршрутов',93,125,115,40,'Выберите группу для нужного подключения.');
const groupEnd=screenRef('groups','VPN, БС или Авто VPN + БС',93,242,160,119,'Проверьте, для какой группы будут действовать правила.');
const ruleStart=screenRef('routes','Добавить правило',192,519,34,32,'Нажмите плюс в строке «Правила».');
const ruleDomain=screenRef('rule','Свой список',208,282,68,51,'Чтобы задать домен, откройте «Свой список».');
const ruleDest=screenRef('domain','Выход маршрута',78,485,113,49,'Укажите условие и выберите выход. Разместите частное правило выше общего.');
const directRule=screenRef('rule-exits','Напрямую',99,566,135,35,'Выберите «Напрямую». После сохранения проверьте положение правила в списке.');
const blockRule=screenRef('rule-exits','Блок',99,604,135,34,'Выберите «Блок» и сохраните правило. Проверьте, что запрет не перехватывает более узкое исключение.');
const restStart=screenRef('routes','Остальной трафик',195,403,99,36,'Раскройте список «Остальной трафик».');
const restEnd=screenRef('fallback','Варианты выхода',187,484,147,117,'Проверьте действие для запросов без совпадений.');
const appsStart=screenRef('routes','Напрямую',60,285,73,42,'В блоке «Приложения» нажмите «Напрямую».');
const appsEnd=sample('Напрямую',['Поиск по приложениям','*Браузер','Почта'],'Отметьте нужное приложение. Это глобальное условие важнее правил сайтов.');

const timeSteps=[
  screenRef('routes','Расписание',119,54,79,33,'Переключитесь с «Маршрутов» на «Расписание».'),
  screenRef('schedule','Добавить профиль',135,224,234,43,'Выберите день и нажмите «Добавить профиль».'),
  screenRef('times','Расписание',184,306,96,34,'В «Когда применять» выберите расписание.'),
  screenRef('times','Дни и время',134,425,191,91,'Укажите дни и часы. Если выбрать сеть, она тоже должна совпасть.'),
  screenRef('schedule','Применять автоматически',135,365,212,37,'Сохраните профиль и включите автоматическое применение.')
];
const install=sample('Android',['MCRF','*Установить'],'Подтвердите установку. При обновлении Android предложит «Обновить».');
const packages=sample('Файлы для Android',['*arm64-v8a-release.apk','armeabi-v7a-release.apk','androidApp-x86_64-release.apk'],'Пример для ARM64. Сверьте архитектуру в таблице.');
const openFile=sample('Загрузки',['arm64-v8a-release.apk','*Открыть файл'],'Откройте скачанный файл в приложении, где он сохранён.');
const allow=sample('Установка приложений',['Источник установки','*Разрешить для этого источника'],'Если Android запросил разрешение, проверьте источник и вернитесь к установке.');
const profile=sample('Подключения',['*Сервер из подписки','Проверить пинг'],'Выберите строку нужного подключения.');
const chooseMode=sample('Режим подключения',['*VPN','Только прокси'],'Для системного туннеля используйте VPN.');
const requestVPN=sample('Запрос Android',['MCRF','*Разрешить'],'Разрешение Android потребуется при первом запуске VPN.');
const subHome=screenRef('sub-1','Подписки',135,370,221,36,'Внизу списка подключений откройте «Подписки».');
const subPlus=screenRef('sub-2','Добавить',215,502,64,35,'Нажмите «Добавить» в правом нижнем углу окна подписок.');
const addSub=screenRef('add-link','Добавить подключения',134,316,217,70,'Вставьте ссылку или конфигурацию от провайдера. Проверьте содержимое и нажмите «Добавить».');
const subRefresh=sample('Подписка',['Срок действия','*Обновить','Настройки подписки'],'Обновите подписку и прочтите ответ провайдера.');

const autoVersion=sample('Версия CSQTT',['*Автоопределение','2.1.9','2.5.3'],'Если провайдер указал версию, выберите её. Для неизвестной версии начните с автоопределения.');
const versionStep=sample('Редактор сервера',['Протокол · CSQTT','*Версия CSQTT','Потоки'],'Уточните протокол и откройте список версий.');
const dnsCompare=screenRef('dns','DNS прямого выхода',135,366,232,140,'Проверьте прямой выход отдельно от DNS трафика VPN.');
const ipVersion=screenRef('vpn-tun','IPv6 в VPN',135,327,224,40,'«IPv6 в VPN» управляет трафиком внутри туннеля. Для сравнения меняйте по одному параметру.');
const ipCompatibility=screenRef('vpn-tun','Совместимость IPv4',136,175,223,40,'Проверьте, как выбирается адрес самого сервера при новом подключении.');
const openDns=screenRef('vpn-controls','Настройки DNS',135,232,218,58,'Прокрутите «VPN и прокси» до строки «Настройки DNS».');
const dnsServer=screenRef('dns','DNS для подключения к серверам',135,522,230,161,'Если подключение ещё не установлено, проверьте, как MCRF ищет адрес сервера.');
const dnsTunnel=screenRef('dns','DNS трафика VPN',135,183,230,191,'Для сайтов внутри VPN проверьте провайдера DNS и протокол. Далее сравните их с прямым выходом.');
const startTelegram=screenRef('panel','TGWS Proxy',70,140,95,42,'Включите показ TGWS Proxy в настройках оформления.');
const ways={
  0:[packages,openFile,install],
  1:[profile,chooseMode,requestVPN],
  2:[subHome,subPlus,addSub,profile],
  3:autoPath,
  4:[versionStep,moduleEnd,autoVersion],
  5:[vkOpen,vkWays,profileTurn],
  6:modulePath,
  7:[groupStart,ruleStart,restStart],
  8:[vpnRow,openDns,dnsServer,dnsTunnel,dnsCompare,ipCompatibility,ipVersion],
  10:[sample('Главная',['Состояние VPN','*Отключить'],'Если подключение ещё работает, сначала отключите его.'),recoverOpen,recoverConfirm,updateRow],
  11:[inviteOpen,warpOpen,startTelegram],
  12:[menuRow('Автодеплой',226,'Выберите «Автодеплой».'),screenRef('deploy','Новая установка',134,188,234,63,'Нажмите «Новая установка».'),screenRef('deploy-form','Тип установки',134,238,235,206,'Выберите тип установки. Сверьте адрес своего сервера и параметры SSH до подтверждения.')],
  13:[searchStart,reportPath[0],reportPath[2]],
  19:[sample('Весь функционал',['Серверы','*Zapret и ByeTube','Маршрутизация'],'Перейдите к профилям и выберите нужный.'),
      sample('Профиль',['Название','*Стратегия','Горячие клавиши'],'Выберите готовую стратегию или откройте конструктор.'),
      sample('Конструктор',['Блоки','*Предпросмотр'],'Перед применением проверьте настройки в предпросмотре.')],
  20:[sample('Главная',['Текущий сервер','*Мастер настройки'],'Откройте мастер и отметьте проверяемые сервисы.'),
      sample('Мастер настройки',['YouTube','Discord','*Проверить'],'Сначала сравните результаты проверки.'),
      sample('Результат',['Предложенная конфигурация','*Применить'],'Подтвердите выбранную конфигурацию после проверки.')],
  21:[sample('MCRF для Windows',['Главная','*Журнал','Обновления'],'Откройте журнал в боковой панели.'),
      sample('Журнал',['Клиент','Все события','*Ошибки'],'Выберите компонент и включите фильтр ошибок.'),
      sample('Выбранные события',['Строки до и после сбоя','*Копировать'],'Сохраните нужный фрагмент и скройте данные доступа.')]
};
const pathFor={
  expert:[menuRow('Расширенные настройки',480,'В экспертном режиме откройте «Расширенные настройки».'),
    screenRef('expert-top','Набор доверенных сертификатов',135,245,200,65,'Проверьте, какой набор сертификатов выбран. Оставьте проверку TLS включённой.'),
    screenRef('expert-more','Маскировка TLS',135,243,210,56,'Ниже находится раздел «Маскировка TLS». Сверьте его настройки с требованиями профиля.')],
  vpn:[vpnRow,screenRef('vpn-start','Метод определения БС',134,188,218,39,'Здесь задают условия автовыбора БС. Прокрутите страницу до блока DNS.'),
    openDns,screenRef('vpn-controls','Kill switch',134,293,225,38,'В этом блоке описано, когда блокировка трафика действует и когда она снимается.'),
    ipCompatibility,ipVersion,screenRef('vpn-tun','Локальные сети напрямую',134,467,223,38,'Здесь можно проверить, как обрабатываются адреса локальной сети.')],
  search:[searchStart,searchHelp,searchEnd,dnsLink],work:[bgOpen,screenRef('behavior','Восстанавливать подключение',135,248,223,43,'Проверьте восстановление после обрыва. Далее прокрутите до уведомлений.'),
    screenRef('notification','Счётчики в уведомлении',134,437,221,127,'Проверьте интервалы при открытом приложении и в фоне.')],
  recovery:[recoverOpen,recoverConfirm,updateRow],pattern:[vpnRow,screenRef('bs','По символам в названии',133,346,208,34,'Отметьте способ отбора по названию.'),
    screenRef('bs','Задать символы',134,382,212,37,'Откройте «Задать символы…».'),
    screenRef('pattern','Символы в названии',135,347,217,40,'Впишите фрагменты через запятую или с новой строки и сохраните.')],
  invite:[inviteOpen,sample('Инвайт',['Инвайт-код','*Привязать'],'Введите выданный код. Для уже привязанного кода окно будет другим.'),inviteFinish],
  warp:[warpOpen,warpChoice,warpFinish,screenRef('warp','Страна выхода',134,192,209,36,'Выберите страну выхода.'),
    screenRef('warp','Создать WARP / найти выход',136,293,213,40,'После проверки готовый профиль появится в списке серверов.')],
  tgws:[startTelegram,sample('Боковая панель',['VPN','*TG WS','Авто'],'Включите TG WS на боковой панели для запуска локального прокси.'),
    sample('Боковая панель',['VK','*Добавить в TG Proxy','WARP'],'Нажмите самолётик и подтвердите добавление прокси в Telegram.')],
  panel:[menuRow('Оформление',168,'Откройте «Оформление» и прокрутите вниз.'),
    screenRef('panel','Закрепить боковую панель',135,370,221,38,'Отключите закрепление, чтобы сворачивать панель.'),
    screenRef('side-off','Показать панель',259,315,20,51,'Нажмите стрелку у правого края.'),
    screenRef('side','Скрыть панель',250,180,34,29,'Нажмите стрелку вверху панели или смахните к краю.')],
  modules:modulePath,auto:autoPath,'routing-demo':timeSteps,
  rule:[groupStart,groupEnd,ruleStart,ruleDomain,ruleDest,restStart,restEnd],
  streams:[vkOpen,screenRef('vk-calls','Потоки по умолчанию',133,268,217,41,'Прокрутите VK Turn до раздела «Потоки по умолчанию».'),
    screenRef('turn-speed','Потоки CSQTT',135,357,218,101,'У обычного CSQTT своя шкала. Для CSQTT 2.5 · swg-panel проверьте следующий регулятор.'),
    screenRef('turn-speed','CSQTT 2.5 · swg-panel',135,486,218,142,'Этот регулятор относится к swg-panel. В самом профиле может быть задано отдельное значение.'),
    screenRef('vk-streams','Потоки QWDTT',136,164,217,90,'Для QWDTT и WDTT выберите соответствующую шкалу. Сравните скорость до и после изменения.')],
  agent:[customSource,agentStep,agentEnd],
  large:[subHome,subPlus,addSub,sample('Большой профиль',['*Добавить','Пропустить'],'Добавьте профиль только если доверяете источнику.')],
  manual:[autoOpen,screenRef('auto','Выбранные серверы',134,453,224,35,'Выберите ручной отбор и нажмите карандаш.'),
    sample('Выбранные серверы',['*Сервер из подписки','Готово'],'Отметьте нужные подключения в списке и подтвердите выбор.')],
  'per-server':[vkOpen,screenRef('vk','Правила сервера',207,349,77,41,'Выберите режим «Правила сервера».'),editorStep,editEnd],
  apps:[appsStart,appsEnd],domain:[ruleStart,ruleDomain,ruleDest],rest:[restStart,restEnd],ip:[ipCompatibility,ipVersion],
  'fonts-demo':[menuRow('Оформление',166,'Откройте настройки оформления.'),
    screenRef('font-display','Шрифт интерфейса',134,405,210,39,'Прокрутите до «Шрифт интерфейса». Для заголовков есть отдельное поле «Шрифт акцентов».'),
    screenRef('font-chooser','Шрифты',134,244,206,254,'Пролистайте список и выберите нужный шрифт.')],
  background:[menuRow('Оформление',166,'В настройках откройте «Оформление».'),
    screenRef('classic-pattern','Фоновый узор',134,185,208,37,'В классической теме раскройте «Фоновый узор».'),
    screenRef('patterns','Сетевые узлы',138,316,202,38,'В списке выберите рисунок или «Без узора». Для своих обоев откройте Material 3 Expressive.'),
    screenRef('../themes/material','Фон',228,297,38,38,'В Material 3 Expressive нажмите значок изображения рядом с «Фон».'),
    screenRef('../themes/material','Настройки фона',134,429,234,51,'Проверьте параметры фона и читаемость подписей.')],
  'settings-tour':[searchStart,vpnRow,openDns],dns:[vpnRow,openDns,dnsServer,dnsTunnel,dnsCompare,
    screenRef('dns-after','Расширенные настройки',134,511,212,37,'Прокрутите страницу вниз. Нажмите «Расширенные настройки».'),
    screenRef('dns-extra','Кэш DNS',134,333,221,68,'Раскройте «Кэш DNS». Рядом настраиваются время ожидания и порядок адресов в ответе.'),
    screenRef('dns-geo','Базы GeoIP и GeoSite',134,325,213,38,'Ниже можно проверить источник и состояние баз для правил по IP и доменам.')]
};

const eye=screenRef('eye','Помощник',251,367,32,31,'Нажмите глазик на боковой панели. В покое видны две точки.');
const guardButton=screenRef('assistant','Guard',134,146,224,53,'Нажмите Guard над строкой поиска.');
const guardPanel=screenRef('guard-report','Маршрутизация',135,292,221,36,'В разделе «Маршрутизация» сверьте движок, активные правила и исключения.');
const connectionHelp=screenRef('assistant','VPN не подключается',135,289,221,51,'Откройте подсказку о подключении и проверьте доступ в интернет без VPN.');
const faqScenes={
  76:[subHome,sample('Подписки',['*Название подписки ···','Ручные серверы'],'В классической теме нажмите название группы или три точки.'),sample('Действия подписки',['Данные подписки','Скрыть серверы','*Удалить подписку'],'Выберите «Удалить подписку» в конце меню.'),sample('Удалить подписку?',['Отмена','*Удалить'],'Проверьте источник. В приложении это действие удаляет подписку. В примере данные не меняются.')],
  77:[subHome,subPlus,addSub],78:[subHome,subPlus,addSub],79:autoPath,80:modulePath,
  84:[eye,screenRef('assistant','Частые проблемы',135,348,221,51,'Выберите проблему или введите вопрос в поле «Что найти?». Попробуйте открыть подсказку про сайты.'),screenRef('web-hint','Открыть настройку',180,400,123,30,'Перейдите к параметрам DNS.'),openDns,dnsServer],
  85:[eye,guardButton,guardPanel],
  89:[eye,screenRef('assistant','Не открываются сайты',135,348,220,53,'Выберите второй пункт.'),screenRef('web-hint','Открыть настройку',180,400,123,30,'Откройте настройки DNS.'),openDns,dnsServer],
  90:[eye,screenRef('assistant','Блокировка экрана',135,526,221,54,'Выберите пункт о блокировке экрана.'),screenRef('lock-hint','Открыть раздел',180,407,125,32,'Проверьте фоновую работу и разрешения Android.')],
  91:[screenRef('backup-screen','Создать',51,499,47,33,'Прокрутите настройки до блока «Бэкап и восстановление» и нажмите «Создать».'),sample('Сохранить копию',['*Сохранить'],'Выберите доступную после переустановки папку.')],
  92:[vkOpen,sample('БС и Wi-Fi',['Автопауза БС на любом Wi-Fi','*Автопауза в доверенных сетях'],'Выберите только доверенные сети.'),sample('Доверенные сети',['*Домашний Wi-Fi'],'Добавьте имя домашней сети.')],
  93:[searchStart,sample('GeoIP и GeoSite',['*Источник баз GeoIP и GeoSite','Собственные адреса геобаз'],'Проверьте источник списков.'),sample('Геобазы',['*Обновить базу GeoIP · IP-сети','Обновить базу GeoSite · домены'],'Для примера обновите IP-сети.')],
  94:[eye,screenRef('assistant','Не обновляется подписка',135,467,220,53,'Нажмите «Не обновляется подписка».'),subHome,customSource,agentStep],
  86:[subHome,subPlus,addSub,sample('Добавить подключения',['Некорректный формат профиля или подписки.','*Повторить'],'Замените адрес личного кабинета ссылкой на подписку.'),addSub],
  87:[sample('Подключение',['Требуется движок','*Обновления и движки'],'Посмотрите название недостающего модуля.'),...modulePath],
  88:[sample('Маршруты',['*Полученные правила'],'Раскройте список источников.'),sample('Полученные правила',['*Подписка · Работа'],'Нажмите название своей подписки.'),sample('Работа',['*Общие настройки правил','Добавить правило'],'Откройте общие настройки.'),sample('Группа правил',['Правила MCRF','*Правила этой подписки'],'Выберите источник для всей группы.')],
  81:[vpnRow,openDns,dnsServer],82:[subHome,subPlus,addSub,sample('Ручные серверы',['*Сервер   ✎'],'Нажмите карандаш справа, чтобы изменить импортированный сервер.')],83:autoPath,
  25:[packages,openFile,allow,install],
  26:[updateRow,screenRef('updates','Проверить обновления',136,173,235,38,'В блоке MCRF нажмите «Проверить обновления».'),sample('Android',['MCRF','*Обновить'],'Подтвердите обновление поверх текущей версии.')],
  27:[groupStart,restStart,searchStart,searchHelp,searchEnd,dnsCompare],
  28:[subHome,subRefresh,customSource,agentStep],
  29:[vkOpen,screenRef('vk','VK Teams',64,348,72,35,'Для VK Teams привязывать личный аккаунт не требуется.')],
  30:[chooseMode,sample('Режим подключения',['VPN','*Только прокси'],'Прокси обслуживает программы, в которых задан его адрес.')],
  31:reportPath,32:[packages,openFile],33:[openFile,allow,install],34:[subHome,subPlus,addSub],35:[editorStep,editEnd],
  36:pathFor.invite,37:pathFor.agent,38:[customSource,agentStep,agentEnd,subRefresh],
  39:[customSource,agentStep,sample('User-Agent',['Клиент подписки','*Разрешить отдавать HWID'],'Отметьте пункт только если доверяете провайдеру и нужна привязка.')],
  40:pathFor.large,41:[editorStep,sample('Действия AMOLED',['Изменить','*Отнести к БС','Поделиться'],'В нижнем ряду действий найдите БС.')],
  42:pathFor.pattern,43:pathFor.manual,44:autoPath,45:[editorStep,editEnd,versionStep,autoVersion],46:pathFor.streams,47:pathFor['per-server'],
  48:[vkOpen,screenRef('vk','VK Teams',64,348,72,35,'Сравните с режимом аккаунта. Для Teams не нужно вводить хеш вручную.'),
      screenRef('vk','Аккаунт',137,348,71,35,'Для работы через аккаунт выполните привязку VK.')],
  49:pathFor.recovery,50:modulePath,51:pathFor.apps,52:[appsStart,groupStart,...pathFor.domain],
  53:pathFor.rest,54:timeSteps,55:[dnsCompare,restStart,restEnd],56:pathFor.ip,
  58:pathFor.background,61:reportPath,
  63:[eye,connectionHelp,profile,chooseMode,requestVPN,...modulePath,reportPath[0]],
  64:[...autoPath,...reportPath],
  65:pathFor.warp,66:pathFor.tgws,67:pathFor.panel,
  68:[subHome,subPlus,addSub,
      sample('Правила подписки',['*Правила MCRF','Правила сервера'],'Выберите источник правил для всей группы с учётом настроек поставщика.')]
};

// Each group of screens corresponds to one numbered instruction below a route diagram.
const routeTours={
  apps:[
    [screenRef('routes','VPN для приложения',134,280,60,37,'В блоке «Приложения» нажмите VPN.'),
     sample('Приложения · VPN',['Chrome','*Firefox'],'Отметьте только Firefox. Для Chrome продолжат действовать правила сайтов.')],
    [ruleStart,ruleDomain,{...ruleDest,note:'Впишите yandex.ru и раскройте левое поле «Выход маршрута».'},directRule],
    [restStart,screenRef('fallback','VPN / прокси',186,445,139,33,'Верните «VPN / прокси» для остальных адресов.')]
  ],
  office:[
    [ruleStart,screenRef('rule','Приложения',135,279,71,47,'Выберите почтовое приложение, затем откройте «Свой список».'),
     sample('Условия правила',['Почта','mail.office.example','*Приложение и адрес'],'Для рабочего VPN должны совпасть оба условия. Не задавайте почте глобальную политику.')],
    [ruleStart,ruleDomain,{...ruleDest,note:'В отдельном правиле с тем же адресом откройте «Выход маршрута». Поставьте это правило сразу под правилом для почты.'},blockRule],
    [ruleStart,ruleDomain,{...ruleDest,note:'Добавьте свою подсеть, например 192.168.10.0/24. Раскройте «Выход маршрута».'},directRule]
  ],
  lists:[
    [ruleStart,screenRef('rule','Пресеты',61,282,70,49,'Откройте «Пресеты», выберите список трекеров, задайте блокировку и сохраните первым.')],
    [ruleStart,ruleDomain,screenRef('domain','Отдельный DNS маршрута',203,386,56,40,'Добавьте docs.example и включите отдельный DNS. Выберите выход VPN.')],
    [ruleStart,screenRef('rule','Пресеты',61,282,70,49,'Выберите списки российских доменов и IP. Для прямого выхода достаточно совпадения с любым из них.')],
    [restStart,screenRef('fallback','VPN / прокси',186,445,139,33,'Запросы вне списков направьте через VPN.')]
  ],
  time:[
    [timeSteps[0],timeSteps[1]],
    [timeSteps[2],screenRef('times','Только в выбранной сети',199,352,55,34,'Включите «Только в выбранной сети» и укажите имя своего Wi-Fi.'),timeSteps[3],timeSteps[4]],
    [screenRef('schedule','Автоприменение профилей',134,348,233,165,'Проверьте доступ к имени сети. Сверьте активный профиль в блоке «Автоприменение профилей».')]
  ],
  bs:[
    [autoOpen,autoPath[2],screenRef('auto','Метод определения БС',135,455,225,129,'Проверьте отбор по протоколам, вручную или по фрагменту названия.')],
    [screenRef('routes','Привязать к подключению',105,168,158,35,'Включите привязку. Для каждого типа укажите его список серверов.'),
     groupStart,screenRef('groups','Авто VPN + БС',94,284,159,38,'В списке групп выберите «Авто VPN + БС». В правиле браузера задайте выход «VPN / прокси».')],
    [appsStart,sample('Напрямую',['Браузер','*Карты'],'Назначьте картам прямую политику в используемых группах.')]
  ],
  proxy:[
    [faqScenes[30][1],sample('Настройки браузера',['Прокси-сервер','*SOCKS5'],'Скопируйте из MCRF адрес и порт. Включите передачу доменов через прокси в браузере.')],
    [ruleStart,ruleDomain,{...ruleDest,note:'Заблокируйте stats.example. Отдельным правилом для yandex.ru выберите «Напрямую».'},restStart],
    [sample('Почтовое приложение',['Прокси-сервер','*Без прокси'],'Почта использует обычную сеть. Правила MCRF относятся только к запросам браузера.')]
  ]
};

function imageSource(src,alt){
  const img=create('img');
  img.alt=alt;img.draggable=false;img.decoding='async';img.src=src;
  return img;
}
function picker(text,options,value,fn,cls=''){
  const wrap=create('span','choice '+cls);
  const sel=create('select');
  sel.setAttribute('aria-label',text);
  for(const [key,label] of options){
    const option=create('option','',label);
    option.value=key;sel.append(option);
  }
  sel.value=String(value);
  sel.onchange=()=>fn(sel.value);
  const arrow=icon('down');
  arrow.classList.add('chevron');
  wrap.append(sel,arrow);
  return wrap;
}
function marker(text,x,y,w,h,fn,cls=''){
  const btn=action('',fn,'spot '+cls);
  btn.setAttribute('aria-label',text);
  btn.title=text;
  Object.assign(btn.style,{left:(x-w/2)/270*100+'%',top:(y-24-h/2)/618*100+'%',
    width:w/270*100+'%',height:h/618*100+'%'});
  return btn;
}
function flipIn(node,dir=1){
  uiMotion.tween(node,[{opacity:.42,transform:'translateX('+dir*10+'px) scale(.99)'},{opacity:1,transform:'none'}],235);
}
function microNav(index,count,go,label='Шаг'){
  const nav=create('nav','micro-nav');
  nav.setAttribute('aria-label',label+' в демонстрации');
  const prev=action('',()=>go(Math.max(0,index-1)),'icon','back');
  prev.setAttribute('aria-label','Предыдущий шаг');prev.disabled=index===0;
  const last=index===count-1;
  const next=action('',()=>go((index+1)%count),'icon',last?'replay':'next');
  next.setAttribute('aria-label',last?'Сначала':'Следующий шаг');
  const track=create('span','progress');
  const meter=create('span','measure');
  meter.style.width=100*(index+1)/count+'%';
  track.append(meter);
  const position=create('span','counter',(index+1)+' / '+count);
  nav.append(prev,position,track,next);
  return nav;
}
function insertScreen(box,scene,onTarget,desktop){
  if(scene.file){
    const screen=create('div','phone-shot');
    const src=scene.file.startsWith('../')?scene.file.slice(3):'steps/'+scene.file;
    screen.append(imageSource(src+'.webp',scene.label+' в MCRF для Android'),
      marker(scene.label,scene.x,scene.y,scene.w,scene.h,onTarget));
    if(['eye','assistant','guard-report','web-hint','lock-hint','backup-screen'].includes(scene.file))screen.classList.add('samsung-full');
    // Reuse measured hit areas from the same screenshot, leaving the active lesson on top.
    const areas={
      assistant:[[145,'Guard',85],[288,'VPN не подключается',63],[348,'Не открываются сайты',89],[408,'Нужен движок',87],[467,'Не обновляется подписка',94],[527,'Блокировка экрана',90]]
    };
    for(const [y,title,id] of areas[scene.file]||[]){
      if(Math.abs(y-scene.y)<20)continue;
      const button=marker(title,135,y,221,51,()=>{location.hash='topic-'+id},'alternative');
      button.classList.remove('spot');screen.append(button);
    }
    if(!areas[scene.file]){
      const taken=[scene];
      for(const [id,steps] of Object.entries(faqScenes)){
        if(!questions[id])continue;
        for(const ref of steps){
          if(ref.file!==scene.file||ref.label===scene.label||taken.some(t=>Math.abs(t.x-ref.x)<(t.w+ref.w)/2&&Math.abs(t.y-ref.y)<(t.h+ref.h)/2))continue;
          const target=marker(ref.label,ref.x,ref.y,ref.w,ref.h,()=>{location.hash='topic-'+id},'alternative');
          target.classList.remove('spot');screen.append(target);taken.push(ref);
        }
      }
    }
    box.append(screen);
  }
}
function stepper(ui,sequence,initial=0,stepMap){
  let index=initial;
  function show(n){
    index=n;
    const scene=sequence?.[n];
    if(!scene?.file){ui.mode('practice');return}
    const end=n===sequence.length-1;
    const next=()=>end?complete():show(n+1);
    const focusBack=ui.stage.contains(document.activeElement);
    const shell=create('div','study-screen'+(scene.file?' real-screen':' drawn-screen'));
    const zone=create('div','target-space');
    const legend=create('div','lesson-note',scene.note);
    legend.setAttribute('aria-live','polite');
    insertScreen(zone,scene,next,ui.desktop);
    shell.append(zone,microNav(n,sequence.length,show),legend);
    ui.stage.replaceChildren(shell);
    ui.selected(stepMap?.[n]??Math.min(2,n));
    flipIn(zone);
    if(focusBack)zone.querySelector('button').focus({preventScroll:true});
  }
  function complete(){
    ui.mode(ui.hasFilm?'video':'practice');
  }
  show(initial);
  return show;
}
function appearance(ui,first=0){
  let current=0,windowStyle=2;
  const defaults=['VPN','Маршруты','Логи','Настройки'];
  let names=[...defaults];
  const enabled=new Set([0,3]);
  const wrap=create('div','appearance-lab');
  const modes=create('nav','lab-modes');
  modes.setAttribute('aria-label','Примеры оформления');
  const body=create('div','lab-body');
  function choose(mode){
    uiMotion.mark(modes,modes.children[mode]);
    body.replaceChildren();
    if(mode===0)showTheme(current);
    else showStyle(windowStyle);
  }
  ['Темы','Окно'].forEach((label,i)=>modes.append(action(label,()=>choose(i))));
  wrap.append(modes,body);
  ui.stage.replaceChildren(wrap);
  function showTheme(n,focus,open=false){
    current=n;
    const [file,name,variant,group]=variants[n];
    if(ui.theme)ui.theme(n,name);
    const select=picker('Вариант темы Android',variants.map((item,i)=>[i,item[1]+' · '+item[2]]),n,v=>showTheme(+v,'select'),'theme-picker');
    const screen=create('div','phone-shot theme-screen');
    const img=imageSource('themes/'+file+'.webp',name+' · '+variant+' в настройках Android');
    const material=group===2;
    const y=material?94:137;
    const next=group===3?6+(n-5)%3: n^1;
    const cycle=()=>{showTheme(next,'variant');ui.selected(1)};
    const btn=marker('Сменить вариант. Далее '+variants[next][2],material?228:222,y,37,37,cycle,'hot-variant');
    const list=create('div','phone-menu');
    const family=marker('Список тем',material?114:114,y,material?180:169,38,()=>toggle(list.hidden),'hot-family');
    family.setAttribute('aria-haspopup','true');
    list.setAttribute('role','group');
    list.setAttribute('aria-label','Семейство темы');
    list.style.top=(y+22-24)/618*100+'%';
    list.style.left=material?'8%':'11%';
    list.hidden=true;
    function toggle(on){
      list.hidden=!on;
      family.setAttribute('aria-expanded',String(on));
      if(on){
        uiMotion.reveal(list,0,0,-6);
        list.children[group].focus({preventScroll:true});
      }else family.focus({preventScroll:true});
    }
    for(const base of [0,2,4,6]){
      const groupButton=action(variants[base][1],()=>{
        // Mirror changeFamily() in Android: Orbit with a background is still a dark theme.
        const other=Boolean(n%2&&n<6||n===7||n===8);
        const light=other&&group!==1;
        const alternate=material||base===4?light:other;
        const which=variants[base][3]===group?n:base===6?base:base+Number(alternate);
        showTheme(which,'family');
      });
      groupButton.setAttribute('aria-pressed',String(variants[base][3]===group));
      list.append(groupButton);
    }
    const note=create('p','lesson-note','Нажмите название на экране, чтобы выбрать тему. Значок справа меняет вариант.');
    note.setAttribute('aria-live','polite');
    const switchFocus={select:select.querySelector('select'),variant:btn,family};
    family.setAttribute('aria-expanded','false');
    screen.append(img,family,btn,list);
    if(ui.controls)ui.controls(screen,group);
    screen.onkeydown=e=>{
      if(e.key==='Escape'&&!list.hidden){e.stopPropagation();e.preventDefault();toggle(false)}
    };
    screen.onpointerdown=e=>{if(!list.hidden&&e.target===img)toggle(false)};
    body.replaceChildren(select,screen,note);
    ui.selected(focus==='variant'?1:0);
    if(focus)switchFocus[focus].focus({preventScroll:true});
    if(open)toggle(true);
    flipIn(img);
  }
  function showStyle(n,focus){
    const orbit=variants[current][3]===1;
    const allowed=controls.map(([,label],i)=>[i,label]).filter(([i])=>!orbit||i!==2);
    if(!allowed.some(([i])=>i===n))n=0;
    windowStyle=n;
    const select=picker('Окно подключения Android',allowed,n,v=>showStyle(+v,true));
    const content=create('div','switch-demo');
    const [src,title]=controls[n];
    const img=imageSource('switches/'+src+'.webp',title+' · без подключения');
    if(n===0)img.classList.add('side-shot');
    content.append(img);
    const nav=microNav(allowed.findIndex(([i])=>i===n),allowed.length,i=>showStyle(allowed[i][0]),'Вариант');
    const note=n===0?'Чтобы показать панель, коснитесь стрелки у края экрана.':
      [2,3,4].includes(n)?'В покое три окна выглядят одинаково. Их анимация различается во время подключения.':'Переключатель показан до запуска VPN.';
    body.replaceChildren(select,content,nav,create('p','lesson-note',note));
    body.append(create('p','footnote',orbit?'В AMOLED доступны панель и четыре переключателя.':'Настройки → Оформление → Окно подключения'));
    ui.selected(2);
    if(focus)select.querySelector('select').focus({preventScroll:true});
    flipIn(img);
  }

  choose(0);
  return i=>{
    if(i===2){choose(1);return}
    choose(0);
    if(i===0)showTheme(current,'family',true);
    else body.querySelector('.hot-variant').click();
  };
}

// Marks follow the clip's clock, including after a seek or a pause.
const taps={
  vk:[[1.39,261,315],[3.12,252,320],[4.86,251,181]],
  modules:[[1.4,106,417]],expert:[[1.36,115,480]],deploy:[[1.4,135,227],[3.3,130,189]],
  'settings-tour':[[7.05,123,355]],dns:[[1.43,215,149],[7.54,125,510]],
  import:[[1.4,126,369],[4.15,215,503],[5.3,96,310]],
  'fonts-demo':[[1.42,132,406]],
  builder:[[1.42,221,540],[3.42,126,616],[7.43,28,45]],
  background:[[1.4,225,185]],
  auto:[[1.4,262,314],[3.25,251,407],[5.98,124,531]],
  rule:[[1.38,192,519],[3.15,206,281],[5.17,76,487]],
  'routing-demo':[[1.39,115,53],[3.2,130,225],[5.35,184,307],[6.76,184,430],[10.61,48,52]],
  invite:[[.84,198,52],[2.5,79,359],[3.96,217,459]],
  recovery:[[.84,162,52],[3,182,390],[5.35,84,387]],
  panel:[[.85,193,433],[2.77,263,315]],
  tgws:[[.84,43,576],[2.48,253,360],[3.91,252,304]],
  warp:[[.85,252,343],[2.83,186,101],[6.58,165,190],[8.95,123,296]],
  pattern:[[1.18,127,381],[3.49,118,346],[6.14,140,394]],
  search:[[.82,129,216],[2.61,172,386],[4.42,156,322]],
  variants:[[.82,222,137],[2.55,222,137],[3.71,140,137],[4.7,100,253],[5.91,222,137],
    [7.6,222,137],[8.59,141,137],[9.71,104,295],[11.52,227,94],[13.41,227,94],[14.5,148,94],
    [15.65,98,294],[17.31,222,137],[19.17,222,137],[21.0,222,137],[22.24,138,137],[23.36,88,212]]
};
function markerTrack(frame,media,key){
  const events=taps[key];
  if(!events||!media.requestVideoFrameCallback)return;
  const halo=create('span','tap-ring');
  frame.append(halo);
  let link;
  function paint(_,info){
    if(uiMotion.enabled()){
      const time=info.mediaTime;
      const tap=events.find(t=>time>=t[0]-.51&&time<t[0]+.31);
      if(tap){
        const progress=(time-tap[0]+.51)/.82;
        halo.style.left=tap[1]/270*100+'%';
        halo.style.top=(tap[2]-24)/618*100+'%';
        halo.style.transform='translate(-50%,-50%) scale('+(progress<.6?1.12-.63*progress:.73+1.52*(progress-.6))+')';
        halo.style.opacity=String(Math.min(progress*5,1,(1-progress)*3.3));
      }else halo.style.opacity=0;
    }
    link=media.requestVideoFrameCallback(paint);
  }
  link=media.requestVideoFrameCallback(paint);
  return ()=>media.cancelVideoFrameCallback(link);
}
const modal=document.querySelector('#zoomed');
const full=modal.querySelector('.full-media');
let restore;
function exitZoom(){
  if(restore){const fn=restore;restore=null;fn()}
  full.replaceChildren();
  full.classList.remove('viewer');
  document.body.classList.remove('enlarged');
  if(modal.open)modal.close();
}
modal.querySelector('button').onclick=exitZoom;
modal.oncancel=e=>{e.preventDefault();exitZoom()};
modal.onclick=e=>{if(e.target===modal)exitZoom()};
function zoom(media,sender){
  const container=media.parentNode;
  const next=media.nextSibling;
  const vid=media.querySelector('video');
  const before=vid&&!vid.paused;
  restore=()=>{
    const playing=vid&&!vid.paused;
    container.insertBefore(media,next?.parentNode===container?next:null);
    if(playing)vid.play().catch(()=>{});
    if(sender.isConnected)sender.focus({preventScroll:true});
  };
  full.classList.toggle('viewer',media.classList.contains('stage'));
  full.append(media);
  document.body.classList.add('enlarged');
  modal.showModal();
  if(before)vid.play().catch(()=>{});
}
function explain(ui,key,mode,chapter){
  const cut=windowsFilms.includes(chapter);
  const data=clips[key];
  const box=create('div','film-box');
  const frame=create('div','media-frame '+(cut?'landscape':'portrait'));
  const description=cut
    ?(ui.compact?'':'Нажмите шаг для перехода к нему. ')+'На записи интерфейс из руководства 1.1.2.'
    :data.help;
  const title=cut?guides[chapter].name:data.label;
  const url=cut?'windows/lesson-'+chapter+'.mp4':key+'.'+(mode==='gif'?'gif':'mp4')+'?v=guide3';
  const isGIF=mode==='gif';
  const media=isGIF?imageSource(url,title):create('video');
  const hint=create('p','lesson-note',description);
  const row=create('div','film-actions');
  const big=action('Увеличить',()=>zoom(frame,big),'quiet','expand');
  const error=create('div','video-error','Не удалось загрузить запись.');
  error.hidden=true;
  const retry=action('Повторить',()=>{error.hidden=true;frame.hidden=false;media.src=url},'quiet','replay');
  error.append(retry);
  media.onerror=()=>{
    if(!media.isConnected)return;
    if(modal.open)exitZoom();
    error.hidden=false;frame.hidden=true;
  };
  let unsubscribe;
  if(!isGIF){
    media.playsInline=true;media.muted=true;media.defaultMuted=true;media.controls=true;
    media.preload='metadata';media.loop=uiMotion.enabled();
    media.setAttribute('aria-label',title);
    media.src=url;
    if(cut){
      media.ontimeupdate=()=>ui.selected(Math.min(2,Math.floor(media.currentTime/3.2)));
      ui.selected(0);
    }
    const play=action('С начала',()=>{media.currentTime=0;media.play().catch(()=>{})},'quiet','replay');
    row.append(play);
  }
  frame.append(media);
  if(!isGIF)unsubscribe=markerTrack(frame,media,key);
  row.append(big);
  box.append(frame,error,row,hint);ui.stage.replaceChildren(box);
  flipIn(frame);
  let observer,alive=true,userPaused=false,wasHidden=false;
  if(!isGIF){
    function sync(){
      if(!alive)return;
      if(document.hidden||wasHidden){
        if(!media.paused)media.pause();
      }else if(!userPaused&&uiMotion.enabled()){
        media.play().catch(()=>{ /* Native play control remains available. */ });
      }
    }
    media.onpause=()=>{
      if(!document.hidden&&!wasHidden&&!modal.open&&frame.isConnected)userPaused=true;
    };
    media.onplay=()=>{userPaused=false};
    observer=new IntersectionObserver(([entry])=>{wasHidden=!entry.isIntersecting;sync()},{threshold:.03});
    observer.observe(frame);
    document.addEventListener('visibilitychange',sync);
    const reduced=()=>{
      media.loop=uiMotion.enabled();
      if(!uiMotion.enabled())media.pause();
    };
    window.addEventListener('wiki-motion',reduced);
    ui.stop=()=>{
      alive=false;observer.disconnect();
      window.removeEventListener('wiki-motion',reduced);
      document.removeEventListener('visibilitychange',sync);
      unsubscribe?.();media.ontimeupdate=media.onpause=media.onplay=media.onerror=null;
      media.pause();media.removeAttribute('src');media.load();
    };
  }else{
    const stopGIF=()=>{if(!uiMotion.enabled())ui.mode('video')};
    window.addEventListener('wiki-motion',stopGIF);
    ui.stop=()=>{window.removeEventListener('wiki-motion',stopGIF);media.onerror=null;media.removeAttribute('src')};
  }
  return (i)=>{
    if(!cut||isGIF)return;
    const seek=()=>{media.currentTime=i*3.2+1.15;media.pause();userPaused=true;ui.selected(i)};
    if(media.readyState>0)seek();
    else media.addEventListener('loadedmetadata',seek,{once:true});
  };
}

// Supplementary questions reuse the same stepper and the same recording slot.
const related={
  updates:{scenes:faqScenes[26]},editor:{scenes:faqScenes[35]},
  hwid:{scenes:faqScenes[39]},large:{scenes:pathFor.large},
  connectionChecks:{scenes:[vpnRow,screenRef('connection-checks','Сайты автоопределения БС',135,318,222,203,'Первые два сайта проверяются напрямую, третий через VPN. Проверьте, доступны ли ваши тестовые сайты.') ]},
  csqtt:{scenes:faqScenes[45]},vkAccount:{scenes:faqScenes[48]},streams:{scenes:pathFor.streams},
  wifiBs:{scenes:[vkOpen,screenRef('turn-more','Автопауза БС',135,504,225,109,'Прокрутите до «БС и Wi-Fi». Выберите автопаузу на любом Wi-Fi или только в доверенных сетях.')]},
  modules:{scenes:modulePath},time:{scenes:timeSteps,clip:'routing-demo'},
  useBs:{scenes:[...routeTours.bs[0],...routeTours.bs[1]]},
  advancedDNS:{scenes:[openDns,...pathFor.dns.slice(5)],clip:'dns'},
  proxy:{scenes:faqScenes[30],clip:'vpn'},kill:{scenes:[vpnRow,pathFor.vpn[3]],clip:'vpn'},
  panel:{scenes:pathFor.panel,clip:'panel'},builder:{clip:'builder'},features:{clip:'look'},
  'fonts-demo':{scenes:pathFor['fonts-demo'],clip:'fonts-demo'},background:{scenes:pathFor.background,clip:'background'},
  work:{scenes:pathFor.work,clip:'work'},recovery:{scenes:pathFor.recovery,clip:'recovery'},
  deployLog:{scenes:[ways[12][0],screenRef('deploy','Серверы и панели',135,117,233,62,'Откройте «Серверы и панели». Сверьте состояние нужного сервера и последний этап операции.')]},
  expert:{scenes:pathFor.expert,clip:'expert'},report:{scenes:reportPath}
};

// The practice state lives only in this page. Never fetch user-entered addresses.
function demoEngine(server){
  return server?.engine||({QWDTT:'Пакет БС',CSQTT:'Пакет БС',WDTT:'WDTT',WireGuard:'WireGuard',AmneziaWG:'WireGuard',WARP:'WireGuard'})[server?.protocol]||'Sing-box';
}
function trialState(){
  return {groups:[{name:'Работа',source:'Подписка',agent:'MCRF',hwid:false,interval:'Вручную',
    url:'https://example.invalid/work',servers:[{name:'Берлин',protocol:'VLESS'},{name:'Стокгольм',protocol:'Trojan'}]}],
    groupNames:[...baseRouteGroups],groupData:new Map(),rules:[{name:'youtube.com',target:'VPN'}],modules:[],connected:false,settings:{},events:[],server:null};
}
const trials=[trialState(),trialState()];
function activeTimers(state){
  return state.rules.filter(r=>r.expires>Date.now());
}
function syncPhoneMix(){
  const state=trials[0];
  if(state.settings.mixGroup)previewGroup(state);
}
function previewGroup(state){
  const active=activeTimers(state);
  routingExamples.preview([...active,...state.rules.filter(r=>!r.expires)],state.settings);
}
function showRoutePreview(state){
  previewGroup(state);
  location.hash='routes';
}
function practice(ui,id,q){
  const win=id>=14;
  const state=trials[Number(win)];
  const root=create('section','sim-app'+(win?' sim-windows':''));
  const body=create('div','sim-body'),nav=create('div','sim-nav'),status=create('small');
  const pages=['Установка','VPN','Серверы','Авто','БС','VK TURN','Движки','Маршруты','DNS','Оформление','Восстановление','Инвайт','Автодеплой','Журнал',
    'Интерфейс','VPN','Маршруты','Серверы','VK TURN','Zapret и ByeTube','Мастер настройки','Журнал','Пресеты VPN','Обновления','Автодеплой'];
  const start=ui.initial||({121:'Движки',122:'Прокси',123:'Бэкап',124:'Маршруты',125:'Временные правила',126:'Движки',127:'DNS',128:'Серверы',129:'Авто',130:'Прокси',131:'Маршруты',132:'Настройки',111:'Anubis',112:'Расписание',113:'Расписание',114:'Расписание',115:'Маршруты',116:'Правило',117:'WARP',118:'Уведомления',119:'Уведомления',120:'Приложения',95:'Импорт',96:'Серверы',97:'Правило',98:'Правило',99:'Расписание',100:'Расписание',101:'Маршруты',102:'Прокси',103:'Прокси',104:'Авто',105:'Серверы',106:'Android TV',107:'Приложения',108:'WARP',109:'Оформление',110:'Журнал',36:'Инвайт',65:'WARP',66:'Telegram WS',84:'Помощник',85:'Guard',86:'Импорт',87:'VPN',88:'Маршруты',89:'DNS',90:'Восстановление',91:'Бэкап',92:'БС',93:'Геобазы',94:'Серверы'})[q]||pages[id];
  const servers=()=>state.groups.flatMap(g=>g.servers);
  const engine=()=>demoEngine(state.server);
  function event(text){state.events.unshift(text);state.events.splice(30)}
  function option(label,items){
    choice(label,items,state.settings[label]||items[0],value=>{state.settings[label]=value});
  }
  function linkServer(name,protocol){
    const server={name,protocol};state.connected=false;
    state.groups.push({name,source:'Сервер',servers:[server]});
    state.server=server;event('Добавлено · '+name);open('Серверы',null,true);
  }
  const history=[];
  const guidePages={
    1:['Серверы','VPN','VPN'],2:['Серверы','Импорт','Серверы'],3:['Авто','Авто','БС'],
    4:['Серверы','Движки','БС'],5:['VK TURN','VK TURN','Серверы'],7:['Маршруты','Правило','Маршруты'],
    8:['DNS','DNS','DNS'],10:['VPN','Восстановление','Движки'],11:['Инвайт','WARP','Telegram WS'],
    13:['Помощник','VPN','Журнал'],15:['Серверы','VPN','VPN'],16:['Правило','Правило','DNS'],
    17:['Серверы','Импорт','Серверы'],18:['Серверы','VK TURN','Серверы'],19:['Zapret и ByeTube','Zapret и ByeTube','Мастер настройки'],
    20:['Мастер настройки','Результат','Результат'],22:['Пресеты VPN','Приложения','Правило']
  };
  const flow=guidePages[id]||[start,start,start];
  let step=0;
  const help=create('p','sim-context');
  function selectStep(i){
    step=i;history.length=0;if(ui.initial)open(start,ui.arg);else open(flow[i]||start);
  }
  function button(label,fn,hot=false){
    const b=action(label,fn,hot?'hinted':'');body.append(b);return b;
  }
  function note(text){body.append(create('p','',text))}
  function field(label,value){
    const wrap=create('label','',label),input=create('input');
    input.value=value;input.maxLength=80;input.autocomplete='off';wrap.append(input);body.append(wrap);return input;
  }
  function choice(label,items,value,changed){
    const wrap=create('label','',label),input=create('select');
    items.forEach(item=>input.add(new Option(item,item)));
    input.value=value;input.onchange=()=>changed(input.value);wrap.append(input);body.append(wrap);
  }
  function toggle(label,store=state.settings,key=label){
    const b=button(label,()=>{store[key]=!store[key];sync();event(label+(store[key]?' · вкл':' · выкл'))});
    function sync(){b.setAttribute('aria-pressed',!!store[key])}
    sync();
  }
  function jump(name){button(name,()=>open(name),name===start)}
  function open(page,arg,replace=false){
    if(replace)history.pop();
    history.push([page,arg]);
    root.dataset.skin=state.settings['Тема']||'';body.replaceChildren();body.scrollTop=0;
    if(ui.screen)ui.screen(page);
    if(!q&&flow.includes(page)){
      if(flow[step]!==page)step=flow.indexOf(page);
      ui.selected(step);
      help.textContent=(step+1)+' / 3 · '+guides[id].steps[step][0];
    }
    for(const entry of nav.children)entry.classList.toggle('sim-active',entry.dataset.page===page);
    status.textContent='Демо · '+(state.connected?'Подключено':'Отключено');
    const title=create('div','sim-title');
    if(history.length>1){
      const prev=action('‹',()=>{history.pop();open(...history.pop())});
      prev.setAttribute('aria-label','Назад');title.append(prev);
    }
    if(ui.close&&history.length===1){
      const close=action('‹',ui.close);close.setAttribute('aria-label','Вернуться к экрану');title.append(close);
    }
    title.append(create('strong','',page));body.append(title);
    if(page==='Серверы'){
      button('＋ Добавить подключение',()=>open('Импорт'),true);
      state.groups.forEach(g=>{
        if(g.hidden)return;
        if(g.source==='Подписка')button(g.name+' · '+g.source,()=>open('Подписка',g));
        for(const server of g.servers){
          const row=create('div','sim-server');
          row.append(action((server===state.server?'✓ ':'')+server.name+' · '+server.protocol,()=>{
            state.server=server;state.connected=false;event('Выбран '+server.name);open('VPN')
          }),action('✎',()=>open('Редактор',server)));
          row.lastChild.setAttribute('aria-label','Редактировать '+server.name);body.append(row);
        }
      });
      if(state.groups.some(g=>g.hidden))jump('Скрытые подключения');
      if(!state.groups.length)note('Список пуст. Добавьте подписку.');
    }else if(page==='Скрытые подключения'){
      for(const group of state.groups.filter(g=>g.hidden))button('Показать · '+group.name,()=>{group.hidden=false;open('Серверы',null,true)});
    }else if(page==='Редактор'){
      if(!servers().includes(arg)){jump('Серверы');return}
      const name=field('Название',arg.name);
      note('Протокол · '+arg.protocol);
      let module=arg.engine,bs=!!arg.bs;
      if(['VLESS','Trojan'].includes(arg.protocol))choice('Движок',['Sing-box','Xray','Steer'],module||'Sing-box',v=>module=v);
      const flags={bs};toggle('Отнести к БС',flags,'bs');
      const streams=['QWDTT','WDTT','CSQTT'].includes(arg.protocol)?field('Потоки · сервер',arg.streams||''):null;
      let policy=arg.policy||'Правила MCRF';
      choice('Источник правил',['Правила MCRF','Правила сервера'],policy,v=>policy=v);
      button('Сохранить',()=>{arg.name=name.value.trim()||arg.name;if(streams)arg.streams=streams.value;arg.policy=policy;arg.bs=flags.bs;arg.engine=module;if(state.server===arg)state.connected=false;event('Изменён '+arg.name);open('Серверы',null,true)},true);
      const group=state.groups.find(g=>g.servers.includes(arg));
      if(group.source==='Сервер')button('Удалить сервер',()=>{
        state.groups=state.groups.filter(g=>g!==group);
        if(state.server===arg){state.server=null;state.connected=false}
        open('Серверы',null,true)
      });
    }else if(page==='QR-код'){
      note('Сканер → Выбрать изображение QR');
      button('Выбрать изображение QR',()=>open('Подтверждение импорта'),true);
      button('Нераспознанный код',()=>note('В коде нет ссылки подключения. Выберите другое изображение.'));
    }else if(page==='Подтверждение импорта'){
      note('VLESS · Прага · example.invalid');
      button('Добавить',()=>linkServer('Прага','VLESS'),true);jump('Импорт');
    }else if(page==='Android TV'){
      note('Передача профиля по коду телевизора. Демо работает без связи с ТВ.');
      const pin=field('Код с экрана ТВ','123456');
      button('Отправить',()=>pin.value==='123456'?open('Импорт на ТВ'):note('Код не подходит. В демо используйте 123456.'));
    }else if(page==='Импорт на ТВ'){
      note(state.server?.name||'Берлин');
      button('Подтвердить импорт',()=>{state.settings.tv=true;event('Профиль передан на ТВ');note('Профиль добавлен на ТВ.')},true);
      button('Отмена',()=>open('Android TV'));
    }else if(page==='Прокси'){
      toggle('Менять локальный порт при каждом запуске');
      const port=field('Локальный порт',state.settings.port||'1080');
      const cfg=state.settings;
      const sharing='Раздача прокси';
      const share=button('Разрешить подключения других устройств',()=>{cfg[sharing]=!cfg[sharing];refresh()});
      const diagram=create('div','share-map');diagram.setAttribute('aria-live','polite');
      const change=button('Обновить адрес',()=>{cfg.otherWifi=!cfg.otherWifi;refresh()});
      function refresh(){
        share.setAttribute('aria-pressed',!!cfg[sharing]);change.hidden=!cfg[sharing];
        const host=cfg[sharing]?(cfg.otherWifi?'192.0.2.2':'192.0.2.1'):'127.0.0.1';
        const path=cfg[sharing]?['Программа на ноутбуке','Прокси телефона','Сервер']:['Программа на телефоне','Локальный прокси','Сервер'];
        diagram.replaceChildren(...path.map((text,i)=>{
          const node=create('div','',text);
          if(i===1)node.append(create('small','',(cfg['Протокол прокси']||'SOCKS5')+' · '+host+':'+(cfg.port||'1080')));
          return node;
        }));
        diagram.append(create('p','',cfg[sharing]?'Пример адреса. Введите в программе адрес, порт, логин и пароль из MCRF.':'Доступ только с этого устройства.'));
      }
      choice('Протокол прокси',['SOCKS5','HTTP'],cfg['Протокол прокси']||'SOCKS5',v=>{cfg['Протокол прокси']=v;refresh()});
      button('Сохранить',()=>{
        if(!/^\d+$/.test(port.value)||+port.value<1||+port.value>65535){note('Введите порт от 1 до 65535.');return}
        state.settings.port=port.value;refresh();
      },true);
      body.append(diagram);refresh();
    }else if(page==='Импорт'){
      if(!win){jump('QR-код');jump('Инвайт')}
      note('Используйте адрес примера. Не вводите настоящие ключи.');
      const input=field('Ссылка',q===86?'example.invalid':'https://example.invalid/demo');
      const name=field('Название','Дом');
      let format='Подписка';
      choice('Пример',['Подписка','VLESS','Trojan','QWDTT','CSQTT','WDTT','WireGuard'],format,v=>{
        format=v;input.value=v==='Подписка'?'https://example.invalid/demo':v.toLowerCase()+'://example.invalid/demo';
      });
      const error=create('p','sim-error');error.setAttribute('role','status');body.append(error);
      button('Добавить',()=>{
        if(format!=='Подписка'&&input.value===format.toLowerCase()+'://example.invalid/demo'&&name.value.trim()){
          linkServer(name.value.trim(),format);return
        }
        if(format!=='Подписка'||!/^https:\/\/example[.]invalid\/[a-z0-9-]+$/i.test(input.value)||!name.value.trim()){
          error.textContent='Некорректный формат. Нажмите «Вставить пример» и повторите добавление.';return;
        }
        const g={name:name.value.trim(),source:'Подписка',agent:'MCRF',interval:'Вручную',url:input.value,servers:[{name:'Вена',protocol:'VLESS'},{name:'Осло',protocol:'Trojan'}]};
        event('Добавлена подписка '+g.name);
        state.groups.push(g);open('Подписка',g,true);
      },true);
      button('Вставить пример',()=>{input.value='https://example.invalid/demo';error.textContent=''});
    }else if(page==='Подписка'){
      if(!state.groups.includes(arg)){note('Подписка удалена.');jump('Серверы');return}
      const name=field('Название',arg.name);
      const address=field('Ссылка · адрес примера',arg.url);
      const draft={...arg};
      const check=()=>{
        if(/^https:\/\/example[.]invalid\/[a-z0-9-]+$/i.test(address.value))return true;
        address.setCustomValidity('Используйте https://example.invalid/demo');address.reportValidity();return false;
      };
      address.oninput=()=>address.setCustomValidity('');
      choice('Обновление',['Вручную','Ежедневно'],arg.interval,v=>draft.interval=v);
      choice('User-Agent',['MCRF','Другой клиент'],arg.agent,v=>draft.agent=v);
      toggle('Разрешить отдавать HWID',draft,'hwid');
      choice('Группа правил',['По настройкам подключения','Правила MCRF','Правила этой подписки'],arg.policy||'По настройкам подключения',v=>draft.policy=v);
      button('Сохранить',()=>{
        if(!check())return;
        Object.assign(arg,draft,{name:name.value.trim()||arg.name,url:address.value});
        event('Сохранена подписка '+arg.name);open('Серверы',null,true)
      },true);
      button('Обновить подписку',()=>{
        if(!check())return;
        if(!arg.servers.some(s=>s.name==='Лондон'))arg.servers.push({name:'Лондон',protocol:'VLESS'});
        event('Обновлена подписка '+arg.name);open('Серверы',null,true)
      });
      button('Проверить пинг',()=>open('Проверка',arg));
      button('Смоделировать App not supported',()=>open('App not supported',arg));
      button('Скрыть серверы',()=>{arg.hidden=true;open('Серверы',null,true)});
      button('Удалить подписку',()=>open('Удалить подписку?',arg));
    }else if(page==='Проверка'){
      if(!arg?.servers?.length){note('Нет серверов для проверки');jump('Серверы');return}
      note('Пример задержки без обращения к сети.');
      arg.servers.forEach((s,i)=>button(s.name+' · '+[38,94,71][i%3]+' мс',()=>{state.server=s;open('VPN')}));
    }else if(page==='App not supported'){
      note('В этом примере провайдер не принимает текущий User-Agent. Уточните у своего провайдера список поддерживаемых клиентов.');
      button('Изменить User-Agent',()=>open('Подписка',arg,true),true);
    }else if(page==='Удалить подписку?'){
      note(arg.name);
      button('Удалить',()=>{if(arg.servers.includes(state.server)){state.connected=false;state.server=null}state.groups=state.groups.filter(g=>g!==arg);history.length=0;open('Серверы')});
      button('Отмена',()=>open('Подписка',arg,true));
    }else if(page==='Маршруты'){
      if(!win){
      choice('Группа маршрутов',state.groupNames,state.settings['Группа маршрутов']||'VPN',name=>{switchRouteGroup(state,name);open('Маршруты',null,true)});
      ['Расписание','Приложения','Anubis','Временные правила'].forEach(jump);
      option('Остальной трафик',['VPN','Напрямую','Блок']);
      jump('Цепочка');jump('Подмена ответов');
      }
      button('＋ Добавить правило',()=>open('Правило'),true);
      if(!win&&state.settings['Группа маршрутов']==='Примеры'){
        button('Проверить на схеме',()=>showRoutePreview(state),true);
        option('Результат проверки БС',['Обычная сеть','БС обнаружены']);
        jump('Авто');
      }
      state.rules.forEach((r,index)=>{
        if(r.expires)return;
        const row=create('div','sim-server');
        const context=[r.anubis?'Anubis':'',r.days,r.net==='Любая'?'':r.net,r.from?r.from+'–'+r.to:'',r.src==='Подписка'?r.src:''].filter(Boolean).join(' · ');
        row.append(action((r.title?r.title+' · ':'')+r.name+' → '+r.target+(context?' · '+context:''),()=>open('Правило',r)));
        const before=state.rules.slice(0,index).findLastIndex(rule=>!rule.expires);
        if(before>=0){
          const up=action('↑',()=>{state.rules.splice(index,1);state.rules.splice(before,0,r);open('Маршруты',null,true)});
          up.setAttribute('aria-label','Выше · '+r.name);row.append(up);
        }
        body.append(row);
      });
      if(!win)button('Проверить правила на схеме',()=>{
        showRoutePreview(state);
      });
      if(win){jump('DNS');jump('Пресеты VPN')}
      else button('Полученные правила',()=>open('Полученные правила'),q===88);
    }else if(page==='Временные правила'){
      const group=state.settings['Группа маршрутов']||'VPN';
      choice('Группа маршрутов',state.groupNames,group,name=>{switchRouteGroup(state,name);open(page,null,true)});
      const timers=activeTimers(state);
      if(!timers.length)note('В этой группе нет активных временных правил.');
      for(const rule of timers){
        note(rule.name+' → '+rule.target+' · до '+new Date(rule.expires).toLocaleTimeString('ru-RU'));
        const summary=body.lastChild;
        const timer=setTimeout(()=>{
          observer.disconnect();
          if(summary.isConnected&&state.rules.includes(rule)){
            summary.textContent=rule.name+' · срок истёк';
            summary.nextElementSibling.hidden=true;
          }
        },Math.max(1,rule.expires-Date.now()+10));
        const observer=new MutationObserver(()=>{
          if(!summary.isConnected){clearTimeout(timer);observer.disconnect()}
        });
        observer.observe(document.body,{childList:true,subtree:true});
        button('Удалить · '+rule.name,()=>{state.rules=state.rules.filter(r=>r!==rule);open(page,null,true)});
      }
      let name='youtube.com',target='Напрямую',duration='15 мин';
      choice('Домен',routeValues('Домен'),name,v=>name=v);
      choice('Выход',['Напрямую','VPN','Блок'],target,v=>target=v);
      choice('Срок в демо',['1 мин','15 мин','30 мин','60 мин'],duration,v=>duration=v);
      button('Добавить временное правило',()=>{
        state.rules=state.rules.filter(r=>!r.expires||r.expires>Date.now()&&r.name!==name);
        state.rules.unshift({name,kind:'Домен',target,expires:Date.now()+parseInt(duration)*60000});
        open(page,null,true);
      },true);
      button('Проверить на схеме',()=>showRoutePreview(state));
      jump('Маршруты');
    }else if(page==='Полученные правила'){
      note('Выберите подписку, чтобы изменить источник правил.');
      state.groups.filter(g=>g.source==='Подписка').forEach(g=>button(g.name,()=>open('Подписка',g),true));
    }else if(page==='Правило'){
      let kind=arg?.kind||'Домен';
      choice('Тип условия',['Домен','IP / CIDR','Приложение'],kind,v=>{
        kind=v;listValues(({'Домен':'yandex.ru','IP / CIDR':'192.0.2.0/24','Приложение':'Firefox'})[kind]);
      });
      const wrap=create('label','','Условие'),preset=create('select');
      preset.className='sim-condition';
      wrap.append(preset);body.append(wrap);
      const input=field('Своё значение','');
      function listValues(v){
        const values=routeValues(kind);
        preset.replaceChildren(...values.map(t=>new Option(t,t)),new Option('Ввести вручную…','*'));
        preset.value=values.includes(v)?v:'*';
        input.parentElement.hidden=preset.value!=='*';
        input.value=v;
      }
      preset.onchange=()=>{
        input.value=preset.value==='*'?'':preset.value;
        input.parentElement.hidden=preset.value!=='*';
        if(!input.parentElement.hidden)input.focus();
      };
      listValues(arg?.name||'yandex.ru');
      let target=arg?.target||'Напрямую';
      choice('Выход',win?['VPN','Напрямую','Блок','Telegram WS','WARP','Zapret','ByeTube']:['VPN','Напрямую','Блок'],target,v=>target=v);
      const advanced=state.settings.mixGroup?{enabled:true,...arg}:null;
      if(advanced){
        toggle('Правило включено',advanced,'enabled');
        for(const [key,name,values] of [['onlyApp','Ограничить приложением',routeValues('Приложение')],['entry','Сервер входа',['Рига','Вена','Осло']],['exitNode','Сервер выхода',['Берлин','Стокгольм','Вена','Осло']]]){
          const none='Не выбран';
          choice(name,[none,...new Set([...values,advanced[key]].filter(Boolean))],advanced[key]||none,v=>advanced[key]=v===none?'':v);
        }
        for(const [key,name,values] of [['src','Источник',['MCRF','Подписка','Сервер']],['net','Сеть',['Любая','Wi-Fi','Мобильная']],['days','Дни',['Каждый день','Будни','Выходные','Пн','Вт','Ср','Чт','Пт','Сб','Вс']]]){
          choice(name,values,advanced[key]||values[0],value=>advanced[key]=value==='Каждый день'?'':value);
        }
        for(const [key,name] of [['from','С'],['to','До']]){
          const time=field(name,advanced[key]||'');time.type='time';time.oninput=()=>advanced[key]=time.value;
        }
      }
      const flags={reverse:!!arg?.reverse,separate:!!arg?.separate};if(!win)toggle('Инверсия адресов',flags,'reverse');
      let dns=arg?.dns||'По умолчанию';
      if(!win)toggle('Отдельный DNS маршрута',flags,'separate');
      choice('DNS',['По умолчанию','Cloudflare','Google'],dns,v=>dns=v);
      button('Сохранить',()=>{
        if(!input.value.trim()){input.focus();return}
        const r=arg||{};if(advanced)Object.assign(r,advanced);r.name=input.value.trim();r.kind=kind;r.target=target;r.dns=win||flags.separate?dns:"По умолчанию";r.separate=flags.separate;r.reverse=flags.reverse;
        if(kind==='Приложение')r.onlyApp='';
        if(target!=='VPN')for(const key of ['entry','exitNode','autoNode','bs','rewrite'])delete r[key];
        if(!arg)state.rules.push(r);
        if(ui.close&&state.settings.mixGroup){ui.close();return}
        open('Маршруты',null,true);
      },true);
      if(arg)button('Удалить',()=>{state.rules=state.rules.filter(r=>r!==arg);open('Маршруты',null,true)});
    }else if(page==='VPN'){
      if(!servers().length){note('Выберите сервер.');jump('Серверы');return}
      const all=servers();
      if(!all.includes(state.server))state.server=all[0];
      choice('Сервер',all.map((s,i)=>(i+1)+' · '+s.name), (all.indexOf(state.server)+1)+' · '+state.server.name,v=>{
        state.server=all[parseInt(v)-1];state.connected=false;open('VPN',null,true)
      });
      option('Режим',win?['TUN','Прокси']:['VPN','Прокси']);
      button(state.connected?'Отключить':'Подключить',()=>{
        if(!win&&!state.modules.includes(engine())){event('Требуется движок');open('Требуется движок');return}
        state.connected=!state.connected;event((state.connected?'Подключено · ':'Отключено · ')+state.server.name);open('VPN',null,true)
      },true);
      button('Пример таймаута',()=>{state.connected=false;event('Таймаут · '+state.server.name);open('Таймаут')});
      jump('Прокси');
      if(!win){jump('Авто');jump('БС')}else jump('Мастер настройки');
    }else if(page==='Таймаут'){
      note('Сервер не ответил вовремя. Выберите другой сервер и сравните результат.');jump('Серверы');jump('Журнал');
    }else if(page==='Требуется движок'){
      note('Для этого профиля нужен '+engine()+'. Установите модуль и повторите подключение.');
      button('Обновления и движки',()=>open('Движки'),true);
    }else if(page==='Движки'){
      note('Для выбранного сервера · '+engine());
      if(state.modules.includes(engine()))button('Вернуться к VPN',()=>open('VPN'),true);
      for(const module of new Set([engine(),'PROTOCOLS','OLCRTC','Sing-box','Xray','Steer','WireGuard','Пакет БС','WDTT','Telegram WS','WarpScout','DNSTT','VayDNS','SlipStream','MasterDnsVPN','SSTP','OpenFlux','TLScore'])){
        const installed=state.modules.includes(module);
        button((installed?'✓ ':'↓ ')+module,()=>open('Модуль',module),module===engine());
      }
    }else if(page==='Модуль'){
      const installed=state.modules.includes(arg);
      note(arg+' · '+(installed?'Установлен':'Не установлен'));
      if(installed&&state.connected&&engine()===arg){
        note('Движок занят. Отключите соединение перед удалением.');jump('VPN');
      }else button(installed?'Удалить':'Установить',()=>{
        if(installed)state.modules=state.modules.filter(m=>m!==arg);else state.modules.push(arg);
        event(arg+(installed?' удалён':' установлен'));open('Движки',null,true)
      },true);
      if(!installed)button('Ошибка установки',()=>open('Установка не завершена',arg));
    }else if(page==='Установка не завершена'){
      note('Откройте настройки Android и проверьте разрешение на установку приложений для MCRF. Для ручной установки выберите модуль и архитектуру устройства.');
      button('Повторить',()=>open('Модуль',arg,true),true);
      body.append(link('topic-80','resource','Ручная загрузка','next'));
    }else if(page==='Помощник'){
      button('Guard',()=>open('Guard'));
      const input=field('Что найти?',typeof arg==='string'?arg:'');
      const results=create('div');body.append(results);
      input.oninput=()=>{
        results.replaceChildren();
        const words=input.value.toLowerCase().replaceAll('ё','е').split(/\s+/).filter(Boolean);
        const matches=t=>words.every(w=>t.toLowerCase().replaceAll('ё','е').includes(w));
        const entries=['Расписание','Временные правила','Серверы','Guard','DNS','Оформление','Восстановление','Уведомления','Маршруты','Anubis','Бэкап','Прокси','VK TURN','WARP','Telegram WS','Автодеплой','Геобазы','БС','Журнал','Инвайт','Приложения','Цепочка','Подмена ответов'];
        for(const [name,target] of [...Object.entries({'Подписки':'Серверы','Автовыбор':'Авто','Обновления и движки':'Движки'}),...entries.map(t=>[t,t])]){
          if(matches(name)&&(words.length||results.children.length<3))results.append(action(name,()=>open(target),'hinted'))
        }
        if(words.length)for(const [id,q] of Object.entries(questions).filter(([,q])=>q.guide<14).sort((a,b)=>Number(matches(b[1].name))-Number(matches(a[1].name)))){
          if(matches(q.name+' '+q.content)&&results.children.length<14)results.append(link('topic-'+id,'resource',q.name,'next'));
        }
        if(!results.children.length)results.textContent='Совпадений нет. Попробуйте «DNS» или «подписка».';
      };input.oninput();
      note('Частые проблемы');
      for(const [name,n] of [['VPN не подключается',63],['VPN подключён, но сайты не открываются',89],['Профиль сохранён, но просит движок',87],['Не обновляется подписка',94],['VPN отключается при блокировке экрана',90]])body.append(link('topic-'+n,'resource',name,'next'));
    }else if(page==='Guard'){
      button('Бан IP',()=>open('Проверить бан IP?'));
      for(const [title,desc] of [['Маршрутизация',state.rules.filter(r=>!r.expires||r.expires>Date.now()).map(r=>r.name+' → '+r.target).join(' · ')||'Нет правил'],['Параметры выбранного профиля',state.server?.name||'Профиль не выбран'],['Маскировка','TLS · параметры профиля. Доступность не проверялась.']]){
        const d=create('details');d.append(create('summary','',title),create('p','',desc));body.append(d);
      }

    }else if(page==='Проверить бан IP?'){
      note('В приложении IP передаётся внешним сервисам. В демо данные не отправляются.');
      button('Отмена',()=>open('Guard',null,true),true);
    }else if(page==='Настройки'){
      const pages=win?['Интерфейс','Прокси','Мастер настройки','Пресеты VPN','Zapret и ByeTube','Обновления','Журнал','VK TURN','Автодеплой']:['Помощник','Guard','Движки','Прокси','Android TV','DNS','Авто','БС','VK TURN','Оформление','Инвайт','WARP','Telegram WS','Автодеплой','Восстановление','Уведомления','Геобазы','Бэкап','Журнал'];
      pages.filter(name=>!state.settings['hidden '+name]).forEach(jump);
      button('Сбросить демо',()=>{
        const kept=state.settings;
        for(const k of Object.keys(kept))delete kept[k];
        Object.assign(state,trialState(),{settings:kept});
        history.length=0;open(start);
      });
    }else if(page==='Расписание'){
      toggle('Только в выбранной сети');
      option('Сеть',['Дом','Работа','Мобильная сеть']);
      option('Дни',['Будни','Выходные','Каждый день','Пн','Вт','Ср','Чт','Пт','Сб','Вс']);
      option('Время',[...new Set(['09:00–18:00','18:00–23:00','22:00–07:00','Весь день',state.settings['Время']].filter(Boolean))]);
      if(!win)button('Открыть на схеме',()=>showRoutePreview(state));
      option('Если условия совпали · приоритет',['10','20','30']);
      button('Проверить расписание',()=>note((state.settings['Дни']||'Будни')+' · '+(state.settings['Время']||'09:00–18:00')+(state.settings['Время']==='22:00–07:00'?' · до следующего дня':'')+(state.settings['Только в выбранной сети']?' · '+(state.settings['Сеть']||'Дом'):' · любая сеть')));
    }else if(page==='Приложения'){
      option('Остальной трафик',['VPN','Напрямую','Блок']);
      for(const app of ['Firefox','Chrome','Telegram','Почта'])option(app,['По правилам','Напрямую','VPN']);
      if(q===120)button('Пример · только Chrome через VPN',()=>{
        routingExamples.preview([],{Chrome:'VPN','Остальной трафик':'Напрямую'});
        location.hash='routes';
      });
      button('Проверить мои настройки',()=>{
        showRoutePreview(state);
      });
    }else if(page==='Цепочка'){
      for(const field of ['Сервер входа','Сервер выхода'])option(field,['Не выбран',...servers().map(s=>s.name)]);
    }else if(page==='Подмена ответов'){
      toggle('Подмена ответов для ru-app');
    }else if(page==='Anubis'){
      toggle('Оставлять VPN после выхода из приложения');
      note('Выберите приложения для автоматического включения VPN в примере.');
      for(const app of routeValues('Приложение'))toggle(app,state.settings,'Anubis '+app);
      button('Проверить на схеме',()=>showRoutePreview(state));
    }else if(page==='Инвайт'){
      const input=field('Код приглашения','DEMO');
      button('Привязать',()=>{if(input.value==='DEMO')linkServer('Инвайт','VLESS');else note('В примере используйте DEMO.')},true);
    }else if(page==='WARP'){
      option('Протокол',['Авто','AmneziaWG','WireGuard']);
      option('Страна выхода',['Любая за пределами РФ','Германия','Польша','Все страны']);
      toggle('Расширенный подбор сразу');
      button('Подобрать / переподобрать выход',()=>note('Пример · '+(state.settings['Страна выхода']==='Польша'?'Варшава':'Берлин')+' · '+(state.settings['Протокол']==='WireGuard'?'WireGuard':'AmneziaWG')));
      button('Создать WARP / найти выход',()=>linkServer('WARP',state.settings['Протокол']||'Авто'),true);
    }else if(page==='Telegram WS'){
      toggle('TGWS Proxy');toggle('TG WS');
      button('Добавить в Telegram',()=>note(state.settings['TGWS Proxy']&&state.settings['TG WS']?'В приложении здесь откроется Telegram. В демо прокси не запускается.':'Включите TGWS Proxy и TG WS.'),true);
    }else if(page==='Скрыть разделы'){
      for(const name of ['Guard','Инвайт','Автодеплой','WARP','Telegram WS'])toggle(name,state.settings,'hidden '+name);
    }else if(page==='Оформление'){
      choice('Тема',['Классическая','AMOLED Орбита','Material 3 Expressive','Classic 2.0'],state.settings['Тема']||'Классическая',v=>{state.settings['Тема']=v;state.settings.skin=variants.findIndex(t=>t[1]===v);root.dataset.skin=v});
      jump('Скрыть разделы');toggle('Единый экран подключения');toggle('Закрепить боковую панель');toggle('Помощник');
      if(!ui.screen)button('Примерить тему',()=>id===9&&!q?ui.mode('demo'):location.hash='topic-9',true);
    }else if(page==='VK TURN'){
      option('Как входить в VK звонки',['VK Teams','Аккаунт VK','Правила сервера']);
      note('Пример без авторизации. Не вводите личные данные.');
      for(const s of servers())toggle(s.name,s,'turn');
    }else if(page==='Сброс настроек'){
      note('Сбросить настройки и подключения в демо? Сохранённая копия останется доступна до перезагрузки страницы.');
      button('Сбросить демо',()=>{
        for(const k of Object.keys(state.settings))delete state.settings[k];
        for(const k of Object.keys(state.phoneDraft||{}))delete state.phoneDraft[k];
        Object.assign(state,trialState(),{settings:state.settings});history.length=0;
        if(ui.close)ui.close();else open('Настройки');
      });
      jump('Настройки');
    }else if(page==='Бэкап'){
      button('Создать',()=>{const {groups,rules,settings,server,groupNames,groupData}=state;state.backup=structuredClone({groups,rules,settings,server,groupNames,groupData});note('Настройки и подключения сохранены в памяти этой вкладки.')},true);
      button('Открыть',()=>{if(state.backup){const restored=structuredClone(state.backup);for(const k of Object.keys(state.settings))delete state.settings[k];Object.assign(state.settings,restored.settings);Object.assign(state,restored,{settings:state.settings});state.connected=false;history.length=0;}note(state.backup?'Настройки восстановлены.':'Сначала создайте копию.')});
    }else if(page==='Геобазы'){
      option('Источник баз GeoIP и GeoSite',['Loyalsoldier','v2fly']);
      for(const name of ['GeoIP','GeoSite'])button('Обновить базу '+name,()=>{event('Демо · '+name);note('Пример обновления '+name+' завершён.')});
    }else if(page==='Автодеплой'){
      note('Демо без подключения к серверу. Используйте данные примера.');
      const address=field('Адрес сервера','192.0.2.10'),port=field('SSH-порт','22');
      address.readOnly=true;
      option('Авторизация',['Пароль сервера','SSH-ключ']);
      option('Тип установки',['3x-ui','OpenFlux','SWG','oLcrtc']);
      option('Система',['Debian','Ubuntu']);
      button('Проверить параметры',()=>{
        if(!/^\d+$/.test(port.value)||+port.value<1||+port.value>65535){note('SSH-порт должен быть от 1 до 65535.');return}
        note((state.settings['Тип установки']||'3x-ui')+' · '+(state.settings['Система']||'Debian')+' · '+address.value+':'+port.value);
      },true);
    }else if(page==='Интерфейс'){
      toggle('Автозапуск Windows');
      option('Набор функций',['Весь функционал','Только VPN']);
      option('При сворачивании',['В трей','На панель задач']);
      option('При закрытии',['Завершить программу','Скрыть в трей']);
    }else if(page==='Пресеты VPN'){
      const hosts={YouTube:'youtube.com',Discord:'discord.com',Telegram:'web.telegram.org'};
      for(const name of Object.keys(hosts))toggle(name);
      button('Применить пресеты',()=>{
        state.rules=state.rules.filter(r=>!r.preset);
        for(const [label,name] of Object.entries(hosts))if(state.settings[label]&&!state.rules.some(r=>r.name===name))
          state.rules.push({name,kind:'Домен',target:'VPN',preset:true});
        event('Применены пресеты');open('Маршруты');
      },true);
      jump('Правило');
    }else if(page==='Мастер настройки'){
      toggle('YouTube');toggle('Discord');
      button('Проверить',()=>open('Результат'),true);
    }else if(page==='Результат'){
      const tests=['YouTube','Discord'].filter(k=>state.settings[k]);
      note('Результат показан для примера.');
      if(!tests.length){note('Выберите сервис для проверки.');jump('Мастер настройки');return}
      tests.forEach(k=>note(k+' · '+(state.settings['Профиль']||'Zapret')+' · доступен'));
      button('Применить',()=>{state.settings['Мастер']=true;open('VPN')},true);
    }else if(page==='Zapret и ByeTube'){
      option('Профиль',['Zapret','ByeTube']);jump('Мастер настройки');
    }else if(page==='Установка'||page==='Обновления'){
      note('Демо не устанавливает файлы.');
      if(win)toggle('Проверять при запуске');
      if(!win)option('Архитектура',['arm64-v8a','armeabi-v7a','x86_64']);
      button(win?'Проверить обновления':'Подтвердить установку',()=>{event(page);open('Серверы')},true);
    }else if(page==='Уведомления'){
      toggle('Счётчики в уведомлении');
      option('Интервал обновления статистики',['Обычный','Увеличенный']);
      toggle('Экран заблокирован');
      button('Проверить уведомление',()=>note(!state.settings['Счётчики в уведомлении']?'Виден статус подключения':state.settings['Экран заблокирован']?'Обновление счётчиков приостановлено':'Счётчики обновляются'));
    }else if(page==='Восстановление'){
      toggle('Восстанавливать подключение');
      button('Остановить процессы',()=>{state.connected=false;event('Остановлено в демо');open('Движки')},true);
    }else if(page==='Журнал'){
      if(!state.events.length)note('Откройте VPN и попробуйте подключиться в демо.');
      const filter=field('Фильтр событий','');
      const log=create('div');body.append(log);
      filter.oninput=()=>log.replaceChildren(...state.events.filter(x=>x.toLowerCase().includes(filter.value.toLowerCase())).map(x=>create('p','',x)));
      filter.oninput();button('Все события',()=>{filter.value='';filter.oninput()});jump('VPN');
    }else if(page==='Авто'){
      ['Автовыбор','Смена при отказе','Автоопределение БС'].forEach(k=>toggle(k));
      option('Интервал автовыбора',['1 мин','5 мин','10 мин']);
      option('Тип выбора',['Самый быстрый','Последовательно выбранные']);
      option('Интервал проверки сети',['1 мин','5 мин','10 мин']);
      jump('БС');
    }else if(page==='БС'){
      toggle('Автопауза БС на любом Wi-Fi');toggle('Автопауза в доверенных сетях');
      option('Доверенные сети',['Дом','Работа']);
      for(const server of servers())toggle(server.name,server,'bs');
      jump('Авто');jump('VK TURN');
    }else if(page==='Параметры DNS'){
      note(arg);
      if(arg==='Время ожидания DNS')option(arg,['1 с','3 с','5 с','10 с']);
      else if(arg==='Порядок IP-адресов в ответах')option(arg,['Авто','Сначала IPv4','Сначала IPv6']);
      else toggle(arg);
      jump('DNS');
    }else if(page==='DNS'){
      for(const k of ['DNS трафика VPN','DNS прямого выхода','DNS для подключения к серверам'])
        choice(k,['Cloudflare','Google'],state.settings[k]||'Cloudflare',v=>state.settings[k]=v);
      toggle('Отправлять DNS через прокси');option('Версия IP',['IPv4','IPv6','Авто']);
    }else{
      const path=({'Инвайт':'topic-36','WARP':'topic-65','Telegram WS':'topic-66','Оформление':'topic-9'})[page];
      body.append(link(path,'resource','Открыть демонстрацию','next'));
    }
    uiMotion.reveal(body);
  }
  for(const [name,symbol] of [['VPN','chain'],['Серверы','layers'],['Маршруты','route'],['Настройки','tune']]){
    const item=action(name,()=>{history.length=0;open(name)},'',symbol);item.dataset.page=name;nav.append(item);
  }
  const restart=action('',()=>selectStep(0),'sim-restart','replay');
  restart.setAttribute('aria-label','Вернуться на начальный экран');
  const bar=create('div','sim-bar');bar.append(status,restart);
  root.append(bar,body,nav);ui.stage.replaceChildren(root);open(start,ui.arg);
  ui.openPage=name=>{history.length=0;open(name)};
  return selectStep;
}
let openMixInPhone=false;
document.getElementById('mixPhone').onclick=()=>{openMixInPhone=true;location.hash='app'};
function realScreens(host,buttons,caption){
  const names={
    'sub-1':'Серверы','sub-2':'Подписки',logs:'Логи','add-link':'Добавить ссылку',panelmenu:'Боковая панель',
    eye:'Глазик',assistant:'Помощник','guard-report':'Guard','web-hint':'Сайты и DNS','lock-hint':'Блокировка экрана',
    'vpn-start':'Соединение','vpn-controls':'Настройки VPN','vpn-tun':'Режим VPN',auto:'Авто',bs:'Белые списки',
    pattern:'Название сервера',patterns:'Шаблоны','classic-pattern':'Шаблоны Classic',vk:'VK TURN','vk-calls':'Звонки VK','vk-streams':'Потоки VK','turn-speed':'Потоки TURN','turn-more':'Параметры TURN',
    routes:'Маршруты','route-layout':'Группы маршрутов',rule:'Правило',domain:'Домены','rule-exits':'Выходы правила',groups:'Группы',schedule:'Расписание',times:'Интервалы',fallback:'Остальной трафик',
    settings:'Настройки',updates:'Обновления',modules:'Движки','extra-modules':'Дополнительные движки',invite:'Инвайт',warp:'WARP','warp-list':'Протокол WARP',
    dns:'DNS','dns-help':'Поиск DNS','dns-where':'DNS подключения','dns-after':'DNS трафика','dns-extra':'Расширенные DNS','dns-geo':'Геобазы',
    'expert-top':'Расширенные настройки','expert-more':'Расширенные параметры',behavior:'Поведение',notification:'Уведомления',recover:'Восстановление','backup-screen':'Резервная копия',
    panel:'Панель',side:'Расположение панели','side-off':'Видимость панели',search:'Поиск',deploy:'Автодеплой','deploy-form':'Данные сервера','font-display':'Шрифт','font-chooser':'Выбор шрифта',
    '../themes/material':'Material 3','../themes/orbit':'AMOLED','../classic2':'Classic 2.0','../themes/classic':'Классическая','../themes/classic-light':'Классическая · светлая','../themes/material-light':'Material · светлая','../themes/orbit-bg':'Орбита · фон','../themes/terminal':'Терминал','../themes/swiss':'Swiss','../themes/brutalist':'Brutalist',
    'connection-checks':'Проверки подключения',reorder:'Порядок разделов'
  };
  const graph=new Map(),history=[];
  for(const path of [...Object.values(ways),...Object.values(pathFor),...Object.values(faqScenes),...Object.values(related).map(v=>v.scenes||[])]){
    for(let i=0;i<path.length-1;i++){
      const a=path[i],b=path[i+1];
      if(!names[a?.file]||!names[b?.file]||a.file===b.file)continue;
      if(!graph.has(a.file))graph.set(a.file,[]);
      const edges=graph.get(a.file);
      if(!edges.some(([c])=>Math.abs(c.x-a.x)<(a.w+c.w)/2&&Math.abs(c.y-a.y)<(a.h+c.h)/2))edges.push([a,b.file]);
    }
  }
  function route(from,to,x,y,w,h){
    if(!graph.has(from))graph.set(from,[]);
    const rows=graph.get(from);
    if(!rows.some(([a])=>Math.abs(a.x-x)<(a.w+w)/2&&Math.abs(a.y-y)<(a.h+h)/2))rows.push([{label:names[to],x,y,w,h},to]);
  }
  for(const from of ['sub-1','settings','routes','vpn-start','modules','updates','deploy','dns','warp','vk','auto','expert-top','route-layout','schedule','rule','domain','panel','panelmenu','eye','bs']){
    if(from!=='sub-1')route(from,'sub-1',30,619,56,40);
    if(from!=='routes')route(from,'routes',110,619,60,40);
    if(from!=='settings')route(from,'settings',239,619,58,40);
  }
  for(const [to,y] of [['../themes/classic',175],['vpn-start',231],['behavior',284],['modules',396],['expert-top',452]])route('settings',to,125,y,216,42);
  route('vpn-start','vpn-controls',134,540,184,52);
  route('behavior','notification',135,548,185,48);
  route('expert-top','expert-more',135,549,186,42);
  route('dns','dns-after',132,519,203,42);
  route('dns-after','dns-extra',129,552,214,44);
  route('routes','groups',79,133,86,42);
  route('schedule','times',135,256,208,40);
  route('vk','vk-calls',143,433,205,40);
  route('vk-calls','turn-speed',140,500,165,44);
  route('turn-speed','turn-more',133,536,187,53);
  route('rule','rule-exits',100,475,124,39);
  route('sub-1','panelmenu',258,314,22,44);
  route('sub-1','sub-2',132,364,214,44);
  route('sub-2','add-link',216,502,60,34);
  route('sub-2','sub-1',154,502,50,34);
  route('add-link','sub-2',78,420,82,34);
  route('assistant','guard-report',135,145,217,46);
  route('assistant','web-hint',135,348,216,45);
  route('assistant','lock-hint',135,527,216,45);
  route('updates','modules',135,318,222,39);
  route('modules','extra-modules',131,281,220,43);
  route('routes','rule',199,489,35,34);
  route('routes','schedule',189,49,89,35);
  route('warp','warp-list',173,94,105,38);
  route('rule','domain',78,308,77,39);
  route('domain','rule',135,559,83,36);
  for(const from of ['vpn-start','routes','rule','domain','dns','updates','expert-top','vk','warp','schedule','behavior','modules','panel','auto'])route(from,'settings',28,51,39,39);
  const state=trials[0],settings=state.settings;
  const draft=state.phoneDraft??={};
  function showSettings(page,arg){
    const from=current;back.disabled=false;
    const sheet=create('div','phone-shot sheet-phone');
    const inside=create('div','sheet-inside');handsetStyle(inside,settings);
    sheet.append(imageSource('steps/'+(from.startsWith('../')||from==='logs'?'settings':from)+'.webp',''),inside);
    frame.replaceChildren(sheet);
    practice({stage:inside,initial:page,arg,selected(){},screen:name=>caption.textContent=name,close:()=>go(from,false)},7,true);
  }
  function bindPhone(phone,file){
    const menu=(label,x,y,w,h,fn)=>phone.append(marker(label,x,y+24,w,h,fn,'real-point live-area'));
    const field=(label,key,x,y,w,h,multi=false)=>{
      const el=create(multi?'textarea':'input','live-input');
      el.setAttribute('aria-label',label);el.placeholder=label;el.autocomplete='off';el.spellcheck=false;
      el.maxLength=multi?750:50;el.value=draft[key]||'';
      el.oninput=()=>draft[key]=el.value;
      Object.assign(el.style,{left:x/270*100+'%',top:y/618*100+'%',width:w/270*100+'%',height:h/618*100+'%'});
      phone.append(el);return el;
    };
    const exits=['VPN','Напрямую','Блок'],rest='Остальной трафик';
    const visit=to=>()=>go(to);
    const label=(title,x,y,w,h,value,fn)=>{
      menu(title,x,y,w,h,fn);
      if(value){const b=phone.lastChild;b.classList.add('live-value');b.textContent=value}
    };
    if(file==='fallback')exits.forEach((v,i)=>menu(v,188,423+i*36,137,34,()=>{
      settings[rest]=v;routingExamples.setFallback(v);go('routes',false);
    }));
    if(file==='warp-list')['Авто','WireGuard','AmneziaWG'].forEach((v,i)=>menu(v,156,126+i*41,159,38,()=>{
      settings['Протокол']=v;go('warp',false);
    }));
    if(file==='warp'){
      label('Протокол',186,78,98,25,settings['Протокол'],visit('warp-list'));
      menu('Создать WARP / найти выход',136,270,205,34,()=>showSettings('WARP'));
    }
    if(file==='schedule'){
      for(const key of ['day','from','to','scheduleName'])delete draft[key];
      if(settings['Время'])label('Профиль расписания',134,164,215,22,(settings['Название профиля']||settings['Дни']||'Ср')+' · '+settings['Время'],visit('times'));
      menu('Маршруты',55,29,79,31,visit('routes'));
      menu('Добавить профиль',135,200,224,35,visit('times'));
    }
    if(file==='times'){
      const interval=(settings['Время']==='Весь день'?'00:00–00:00':settings['Время']||'09:00–18:00').split('–');
      draft.scheduleName??=settings['Название профиля']||'';draft.from??=interval[0];draft.to??=interval[1];
      field('Название профиля','scheduleName',37,171,196,34);
      for(const [k,x,t] of [['from',46,'09:00'],['to',139,'18:00']]){
        draft[k]??=t;
        field(k==='from'?'С':'До',k,x,404,85,34).type='time';
      }
      menu('Отмена',140,516,55,34,()=>{
        for(const key of ['day','from','to','scheduleName'])delete draft[key];
        go('schedule');
      });
      menu('Сохранить',210,516,69,34,()=>{
        if(!draft.from||!draft.to){caption.textContent='Укажите начало и конец интервала';return}
        settings['Время']=draft.from+'–'+draft.to;
        settings['Название профиля']=draft.scheduleName;
        settings['Дни']=draft.day||settings['Дни']||'Ср';
        go('routes',false);caption.textContent=(settings['Название профиля']||settings['Дни']||'Ср')+' · '+settings['Время'];
      });
    }
    if(file==='rule-exits')exits.forEach((v,i)=>menu(v,100,506+i*37,138,33,()=>{draft.target=v;go('domain',false)}));
    if(file==='rule'||file==='domain'){
      const expanded=file==='domain',y=expanded?463:417;
      field('Название маршрута','name',28,expanded?144:187,214,34);
      menu('Приложения',135,expanded?218:262,72,41,()=>showSettings('Приложения'));
      menu('Свой список',208,expanded?218:262,65,41,visit('domain'));
      if(expanded)field('example.org\n192.0.2.0/24','list',28,277,214,54,true);
      label('Выход маршрута',79,y,100,39,draft.target==='VPN'?'':draft.target,visit('rule-exits'));
      menu('Отмена',140,y+62,54,33,visit('routes'));
      menu('Сохранить',210,y+62,67,33,()=>{
        const keys=[...new Set((draft.list||'').trim().toLowerCase().split(/[\s,]+/).filter(Boolean))];
        if(!expanded||!keys.length){go('domain');caption.textContent='Укажите домен или IPv4 в своём списке';return}
        const ipv4=k=>/^\d{1,3}(?:\.\d{1,3}){3}(?:\/(?:[0-9]|[12]\d|3[0-2]))?$/.test(k)&&k.split('/')[0].split('.').every(n=>+n<256);
        if(keys.some(k=>!ipv4(k)&&(!/^[a-zа-яё0-9-]+(?:\.[a-zа-яё0-9-]+)*$/i.test(k)||/^[\d.]+$/.test(k)))){
          caption.textContent='Введите домен без https:// или сеть IPv4, по одному на строке';return;
        }
        state.rules.unshift(...keys.map(name=>({name,title:draft.name,kind:ipv4(name)?'IP / CIDR':'Домен',target:draft.target||'VPN',exitNode:draft.server&&draft.server!=='Текущий сервер'?draft.server:'',separate:!!settings['Отдельный DNS маршрута']})));
        go('routes',false);caption.textContent=(draft.name||keys[0])+' · '+keys.length+' → '+(draft.target||'VPN');
      });
    }

    phoneControls({phone,file,state,draft,go,showSettings,caption,menu});
    phoneWorkspace({phone,file,state,draft,go,showSettings,caption,menu,names,variants});
    if(['route-layout','schedule','warp'].includes(file))
      menu('Журнал',182,604,39,28,()=>go('logs'));
  }
  const bsSwitch=[[218,115,'Автоопределение БС',false]];
  const switches={
    'vpn-start':bsSwitch,bs:bsSwitch,
    'vpn-controls':[[210,98,'Скрывать VPN от приложений',false],[219,291,'Kill switch',false]],
    'vpn-tun':[[218,174,'Совместимость IPv4',false],[228,327,'IPv6 в VPN',true],[218,467,'Локальные сети напрямую',false]],
    behavior:[[228,124,'Предупреждение RuApp',true],[228,246,'Восстанавливать подключение',true],[228,372,'Смена сети',true],[228,486,'Проверять туннель после пробуждения',true]],
    notification:[[228,406,'Счётчики в уведомлении',true]],
    auto:[[238,134,'Автовыбор',true],[225,300,'Автоопределение БС',false]],
    dns:[[217,222,'Отправлять DNS через прокси',false]],
    warp:[[228,229,'Расширенный подбор сразу',true]],
    schedule:[[218,364,'Применять автоматически',false]],
    'vk-streams':[[218,423,'Автопауза БС на любом Wi-Fi',false],[218,464,'Автопауза в доверенных сетях',false]],
    'turn-more':[[218,498,'Автопауза БС на любом Wi-Fi',false],[218,540,'Автопауза в доверенных сетях',false]],
    'side-off':[[230,314,'Единый экран подключения',true]],
    side:[[225,315,'Единый экран подключения',true]],
    panel:[[218,370,'Закрепить боковую панель',false],[232,406,'Показывать VPN',true],[232,442,'Показывать БС',true],[232,478,'Показывать группу маршрутов',true],[232,514,'Показывать Авто',true],[232,550,'Показывать помощника',true]],
    'font-display':[[217,173,'Случайное оформление',false],[217,285,'Анимация запуска',false],[217,445,'Glitch интерфейса',false],[217,553,'Glitch дисплея',false]],
    times:[[204,349,'Только в выбранной сети',false]],
    domain:[[214,386,'Отдельный DNS маршрута',false]],
    rule:[[214,343,'Отдельный DNS маршрута',false]]
  };
  let current;
  const frame=create('div','play-frame'),back=action('Назад',()=>{
    const inner=frame.querySelector('.sheet-inside .sim-title button');
    if(inner)inner.click();else if(!frame.querySelector('.phone-shot')?.closeOverlay?.())go(history.pop(),false);
  }),links=create('div','play-platform');
  links.append(back,action('Серверы',()=>go('sub-1')),action('Настройки',()=>go('settings')));
  const more=create('div','play-platform');
  more.append(action('Мои подключения',()=>showSettings('Серверы')),action('Проверить на схеме',()=>{
    showRoutePreview(state);
  }));
  function loadMix(){
    let group=state.groupNames.find(g=>g===settings['Группа маршрутов']?settings.mixGroup:state.groupData.get(g)?.values.mixGroup);
    const fresh=!group;
    if(fresh){
      group='Примеры';
      for(let n=2;state.groupNames.includes(group);n++)group='Примеры '+n;
      state.groupNames.push(group);
    }
    switchRouteGroup(state,group);
    if(fresh||openMixInPhone){
      const mix=routingExamples.mixForPhone();
      for(const field of groupFields)delete settings[field];
      for(const app of routeValues('Приложение')){delete settings[app];delete settings['Anubis '+app]}
      state.rules=mix.rules;Object.assign(settings,mix.settings);
    }
    go('routes');
    const chosen=state.rules.find(r=>r.sample===settings.previewSample);
    const row=[...frame.querySelectorAll('.native-rules .route-row')][state.rules.indexOf(chosen)];
    const body=frame.querySelector('.handset-routes');
    if(row&&body)body.scrollTop=row.getBoundingClientRect().top-body.getBoundingClientRect().top-body.clientHeight*.42;
  }
  more.append(action('8 примеров маршрутов',loadMix));host.replaceChildren(frame,links,more);
  function go(file,push=true){
    if(!names[file])return;
    caption.textContent=names[file];
    for(const b of buttons.children)b.setAttribute('aria-pressed',String(file===b.dataset.file));
    if(push&&current&&file!==current){if(history.at(-1)===file)history.pop();else history.push(current)}
    if(history.at(-1)===file)history.pop();
    if(history.length>80)history.shift();
    current=file;back.disabled=!history.length;
    const phone=create('div','phone-shot');
    if(['eye','assistant','guard-report','web-hint','lock-hint','backup-screen'].includes(file))phone.classList.add('samsung-full');
    if(file==='routes')for(const key of ['day','from','to','scheduleName'])delete draft[key];
    if(handset({phone,file,state,draft,go,showSettings,caption,variants,loadMix,showRoutePreview})){
      phone.classList.add('interactive-phone');
      frame.replaceChildren(phone);back.disabled=false;return;
    }
    phone.append(imageSource((file.startsWith('../')?file.slice(3):'steps/'+file)+'.webp',names[file]));
    if(file.startsWith('../themes/')||file==='../classic2'){
      const temp=create('div');
      appearance({stage:temp,selected(){},theme(n,name){
        settings['Тема']=name;settings.skin=n;
      },controls(screen,group){
        const point=(name,x,y,w,h,fn)=>screen.append(marker(name,x,y+24,w,h,fn,'real-point live-area'));
        point('Назад',31,29,39,35,()=>go('settings'));
        point('Режим интерфейса',128,group===2?163:204,190,42,()=>showSettings('Оформление'));
        point(group===2?'Фон':'Оформление подключения',117,332,184,158,()=>go(group===2?'classic-pattern':'side'));
        point('Настройки панели',109,505,166,101,()=>go('panel'));
        point('Шрифт',225,504,34,65,()=>go('font-display'));
      }},0);
      const select=temp.querySelector('select');
      const k=file==='../classic2'?6:variants.findIndex(v=>file==='../themes/'+v[0]);
      if(select&&k>=0){select.value=String(k);select.dispatchEvent(new Event('change'))}
      frame.replaceChildren(temp);return;
    }

    for(const [a,to] of graph.get(file)||[]){
      if(file==='eye')continue;
      if(file==='assistant')continue;
      if(file==='vpn-start'&&to==='vpn-controls')continue;
      if(['domain','rule','rule-exits','groups','fallback','warp-list','times','schedule','routes'].includes(file)&&a.y<605)continue;
      const button=marker(a.label,a.x,a.y,a.w,a.h,()=>go(to),'real-point');
      phone.append(button);
    }
    caption.textContent=names[file];
    for(const [x,y,label,initial] of switches[file]||[]){
      const button=marker(label,x,y,34,21,()=>{
        settings[label]=!(settings[label]??initial);sync();if(file==='times')go(file,false);
      },'real-toggle');
      function sync(){
        const enabled=settings[label]??initial;
        button.setAttribute('aria-pressed',String(enabled));
        button.classList.toggle('changed',enabled!==initial);
      }
      sync();phone.append(button);
    }
    bindPhone(phone,file);
    frame.replaceChildren(phone);
    for(const b of buttons.children)b.setAttribute('aria-pressed',String(file===b.dataset.file));
  }
  for(const [file,title] of Object.entries(names)){
    const b=action(title,()=>{go(file);if(innerWidth<780)host.scrollIntoView({block:'center'})});
    b.dataset.file=file;buttons.append(b);
  }
  frame.onkeydown=e=>{
    if(e.key==='Escape'&&!back.disabled){e.preventDefault();back.click()}
  };
  go('sub-1');
  if(openMixInPhone){loadMix();openMixInPhone=false}
}
openPlayground=panel=>{
  panel.syncPhoneMix=syncPhoneMix;
  let win=false,showFilm=false;
  const tabs=create('div','play-platform'),layout=create('div','play-layout'),controls=create('div','play-controls'),screen=create('div','play-device');
  const pages=create('div','play-pages'),filter=create('input'),video=create('video'),recordings=create('select'),caption=create('p','play-live');
  filter.type='search';filter.placeholder='Найти экран';filter.setAttribute('aria-label','Найти экран приложения');
  video.controls=true;video.playsInline=true;video.preload='metadata';
  recordings.setAttribute('aria-label','Выберите видеозапись');
  const player=create('div','play-video');player.append(recordings,video);
  const android=action('Android',()=>build(false),'','phone'),windows=action('Windows',()=>build(true),'','desktop');
  const interactive=action('Экраны',()=>mode(false)),movie=action('Видео',()=>mode(true),'','play');
  const bar=create('div','play-platform');bar.append(interactive,movie);
  tabs.append(android,windows);
  controls.append(tabs,filter,pages);
  const area=create('div','play-area');area.append(bar,caption,screen,player);
  layout.append(controls,area);
  const note=create('p','play-note');
  panel.replaceChildren(layout,note);
  function mode(film){
    showFilm=film;screen.hidden=film;player.hidden=!film;
    if(film&&!video.getAttribute('src'))recordings.onchange();
    if(!film)video.pause();
    for(const b of [interactive,movie])b.setAttribute('aria-pressed',String((b===movie)===film));
  }
  function windowsScreens(){
    const frame=create('div','desktop-frame'),v=create('video'),work=create('div');
    let active=15;
    const change=action('Изменить настройки',()=>{
      if(frame.hidden){jump(active);return}
      frame.hidden=true;work.hidden=false;change.textContent='К экрану Windows';
      practice({stage:work,selected(){},screen:name=>caption.textContent=name},active,true);
    });
    v.muted=true;v.playsInline=true;v.preload='auto';
    const list=[[15,'Главная'],[16,'Маршрутизация'],[17,'Серверы'],[18,'VK TURN'],[22,'Конструктор'],[23,'Обновления'],[24,'Автодеплой']];
    function jump(id){
      additional.value='';active=id;frame.hidden=false;work.hidden=true;work.replaceChildren();change.textContent='Изменить настройки';
      frame.replaceChildren(v);
      v.src='windows/lesson-'+id+'.mp4#t=0.15';
      caption.textContent=list.find(([key])=>key===id)[1];
      for(const b of pages.children)b.setAttribute('aria-pressed',String(b.textContent===caption.textContent));
      function spot(name,x,y,width,height,to){
        const b=action('',()=>{
          if(typeof to==='number'){jump(to);return}
          frame.hidden=true;work.hidden=false;change.textContent='К экрану Windows';
          practice({stage:work,initial:to,selected(){},screen:name=>caption.textContent=name},active,true);
        },'real-point');
        b.title=name;b.setAttribute('aria-label',name);
        Object.assign(b.style,{position:'absolute',left:x+'%',top:y+'%',width:width+'%',height:height+'%'});
        frame.append(b);
      }
      const main=[['Главная',15],['Маршрутизация',16],['Серверы',17],['VK TURN',18],['Zapret и ByeTube','Zapret и ByeTube'],['Мастер настройки','Мастер настройки'],['Журнал','Журнал'],['Обновления',23],['Автодеплой',24]];
      if(id===15){
        for(const [i,n] of [1,4,5,7].entries())spot(main[n][0],2+i*24.4,78,23,17,main[n][1]);
        spot('Подключить VPN',4,13,26,25,'VPN');
        spot('Текущий сервер',36,15,28,30,17);
        spot('Журнал',68,10,29,64,'Журнал');
        spot('Zapret',3,39,14,5,'Zapret и ByeTube');
        spot('WARP',18,39,14,5,'WARP');
        spot('TG WS',3,45,29,5,'Telegram WS');
        spot('Автовыбор',36,49,28,5,'Авто');spot('Режим TUN',36,55,28,5,'VPN');
        spot('Автозапуск Windows',5,65,24,6,'Интерфейс');
      }else{
        const compact=id===22;
        const nav=compact?[['Серверы',17],['Конструктор',22],['Обновления',23]]:main;
        nav.forEach(([title,to],i)=>{if(to!==id)spot(title,1,id===23?8+i*4.25:9+i*5,13,4,to)});
        spot('Интерфейс',1,compact?65:53,13,23,'Интерфейс');
        if(!compact){
          spot('Zapret',1,78,13,3.8,'Zapret и ByeTube');spot('Telegram WS',1,82,13,3.8,'Telegram WS');spot('WARP',1,86,13,3.8,'WARP');
        }
        spot('TUN',1,90,13,4,'VPN');
        const regions={
          16:[['Список правил',18,14,79,64,'Маршруты'],['Добавить',18,82,26,6,'Правило'],['Объединить и исключения',45,82,52,6,'Маршруты'],['Общий DNS',18,89,79,5,'DNS']],
          17:[['VPN / прокси',18,15,9,7,'VPN'],['VK TURN',28,15,7,7,18],['WARP',36,15,6,7,'WARP'],['Протоколы',43,15,9,7,'Импорт'],['Автовыбор',18,23,24,6,'Авто'],['Добавить',18,31,78,7,'Импорт'],['Список серверов',18,42,78,40,'Серверы'],['Выбрать подключения',18,88,26,6,'Серверы']],
          18:[['Параметры подключения',18,16,78,19,'VK TURN'],['Аккаунт VK',18,39,78,20,'VK TURN'],['Звонки и ручные хэши',18,64,78,27,'VK TURN']],
          22:[['Выбор пресетов',18,18,78,20,'Пресеты VPN'],['Свои домены и IP',18,42,78,44,'Правило'],['Применить пресеты',18,88,78,6,'Пресеты VPN']],
          23:[['Канал и проверка',17,15,79,7,'Обновления'],['Компоненты',17,24,79,32,'Обновления'],['Действия',17,88,79,7,'Обновления']],
          24:[['Панели и серверы',18,15,79,40,'Автодеплой'],['Параметры установки',18,58,79,37,'Автодеплой']]
        };
        for(const area of regions[id]||[])spot(...area);
      }
      recordings.value='win-'+id;
      if(video.getAttribute('src'))recordings.onchange();
    }
    for(const [id,title] of list)pages.append(action(title,()=>jump(id)));
    const additional=create('select');
    additional.setAttribute('aria-label','Разделы Windows');
    additional.add(new Option('Другие настройки Windows',''));
    for(const [id,title] of [[14,'Интерфейс'],[19,'Zapret и ByeTube'],[20,'Мастер настройки'],[21,'Журнал']])
      additional.add(new Option(title,String(id)));
    additional.onchange=()=>{
      if(!additional.value){jump(active);return}
      frame.hidden=true;work.hidden=false;change.textContent='К экрану Windows';
      practice({stage:work,selected(){},screen:name=>caption.textContent=name},+additional.value,true);
    };
    screen.replaceChildren(frame,work,change,additional,action('Смотреть запись',()=>mode(true),'','play'));
    jump(15);
  }
  function build(desktop){
    win=desktop;layout.classList.toggle('desktop',win);
    android.setAttribute('aria-pressed',!win);windows.setAttribute('aria-pressed',win);
    filter.value='';pages.replaceChildren();
    filter.oninput=()=>{for(const b of pages.children)b.hidden=!b.textContent.toLowerCase().includes(filter.value.trim().toLowerCase())};
    const clipsHere=films.filter(([,id])=>(id>=14)===win);
    video.pause();video.removeAttribute('src');video.load();
    recordings.replaceChildren(...clipsHere.map(([name,,key])=>new Option(name,key)));
    recordings.onchange=()=>{
      const [name,id,key]=clipsHere[recordings.selectedIndex];
      video.src=win?'windows/lesson-'+id+'.mp4':key+'.mp4?v=guide3';
      video.setAttribute('aria-label',name);
    };
    pages.onclick=e=>{if(e.target.closest('button')){mode(false);if(innerWidth<780)area.scrollIntoView({block:'start'})}};
    if(win)windowsScreens();else realScreens(screen,pages,caption);
    note.textContent=(win?'Windows · Записи из руководства 1.1.2. ':'Android · Снимки приложения на Samsung. ')+'Нажмите подсвеченную область или выберите экран в списке. Подключения и настройки устройства не меняются.';
    mode(showFilm);
  }
  build(false);
};
// For chapters with a recording, the step buttons synchronise with the matching part of the recording.
return function(panel,id,requested,selected,questionId,routeKey){
  const wFilm=windowsFilms.includes(id);
  const tour=routeTours[routeKey];
  const keys=tour?[]:questionId?(requested?[requested]:[]):filmsByTopic[id]||[];
  const compact=Boolean(questionId||tour);
  const stage=create('div','stage');
  const box=create('section','viewer'+(compact?' compact':'')+(id>=14?' wide':''));
  box.setAttribute('aria-label','Визуальная инструкция');
  const toolbar=create('nav','media-tabs');
  toolbar.setAttribute('aria-label','Вид демонстрации');
  const plots=create('div','clip-options');
  let active=keys.includes(requested)?requested:keys[0];
  let selectedMode,seek,dropdown,lab=false,supplement=null;
  const ui={stage,selected,compact,desktop:id>=14,hasFilm:Boolean(keys.length||wFilm),mode:show,stop:null};
  const hasDemo=!wFilm&&!(questionId>=95);
  const modes=[];
  function tab(label,code){
    const button=action(label,()=>show(code));
    button.dataset.mode=code;
    modes.push(button);toolbar.append(button);
  }
  if(hasDemo)tab('Экраны','demo');
  tab('Симулятор','practice');
  if(ui.hasFilm)tab('Видео','video');

  if(keys.length>1){
    dropdown=picker('Запись',keys.map(k=>[k,clips[k].label]),active,key=>{
      supplement=null;
      active=key;
      if(id===11)selected(keys.indexOf(key));
      show(selectedMode==='gif'&&gifs.has(active)?'gif':'video');
    },'clip-picker');
    plots.append(dropdown);
  }
  const enlarge=action('',()=>zoom(stage,enlarge),'expand-demo','expand');
  enlarge.setAttribute('aria-label','Увеличить демонстрацию');
  enlarge.title='Увеличить демонстрацию';
  toolbar.append(enlarge);
  box.append(toolbar,plots,stage);
  panel.replaceChildren(box);
  function clean(){
    if(modal.open)exitZoom();
    ui.stop?.();ui.stop=null;
    seek=null;
  }
  function show(mode,initial,explicit=false){
    clean();
    selectedMode=mode;
    box.dataset.mode=mode;
    selected(-1);
    const q=supplement?.scenes||faqScenes[questionId];
    const route=id===7&&active==='rule';
    lab=id===9&&!q&&['variants','look','theme'].includes(active)&&!supplement;
    const current=modes.find(b=>b.dataset.mode===mode);
    for(const b of modes){
      b.hidden=b.dataset.mode==='gif'&&!gifs.has(active);
      if(b.dataset.mode==='demo')b.textContent=lab?'Примерить':'Экраны';
    }
    const hasTwo=modes.filter(b=>!b.hidden).length>1;
    enlarge.hidden=mode==='video';
    toolbar.hidden=!hasTwo&&!hasDemo;
    if(!hasTwo&&hasDemo&&current?.isConnected)current.replaceWith(create('strong','','Действия на экране'));
    plots.hidden=mode!=='video'||!dropdown;
    if(!tour&&current)uiMotion.mark(toolbar,current);
    const old=box.querySelector('.demo-title');
    old?.remove();
    if(mode==='practice'){seek=practice(ui,id,questionId);return}
    if(mode==='demo'){
      if(!hasDemo){show('practice');return}
      if(lab){
        seek=appearance(ui,0);
        if(initial!=null)seek(initial);
      }else{
        const detail=!explicit&&(id===11||id===9||requested||['pattern','work','recovery','routing-demo','search','expert','settings-tour','dns'].includes(active));
        const scenes=tour?.flat()||q||(route||id===7&&explicit?pathFor.rule:detail&&pathFor[active])||ways[id];
        let stepMap;
        if(tour)stepMap=tour.flatMap((group,i)=>group.map(()=>i));
        else if(scenes===ways[2]||scenes===ways[10])stepMap=[0,1,1,2];
        else if(scenes===ways[8])stepMap=[0,0,0,1,1,2,2];
        else if(scenes===pathFor.dns)stepMap=[0,0,0,1,1,1,1,1];
        else if(!q){
          if(scenes===pathFor.rule)stepMap=[0,0,1,1,1,2,2];
          else if(id===11)stepMap=scenes.map(()=>keys.indexOf(active));
          else if(scenes===pathFor.recovery)stepMap=[1,1,2];
          else if(scenes===pathFor.pattern)stepMap=scenes.map(()=>2);
          else if(scenes===pathFor.search)stepMap=scenes.map(()=>0);
        }
        const n=initial!=null&&stepMap?Math.max(0,stepMap.indexOf(initial)):initial;
        if(!scenes?.[n??0]?.file){
          show('practice');
          if(initial!=null&&!questionId)seek(initial);
          return;
        }
        seek=stepper(ui,scenes,n??0,supplement?scenes.map(()=>-1):stepMap);
      }
    }else{
      if(wFilm||!dropdown){
        const title=create('div','demo-title',wFilm?'Обзор в Windows':clips[active].label);
        if(wFilm)title.prepend(icon('desktop'));
        box.insertBefore(title,stage);
      }
      if(id===11)selected(keys.indexOf(active));
      seek=explain(ui,active,mode,id);
    }
  }
  const startVideo=wFilm||questionId===60||(!compact&&ui.hasFilm&&
    (requested&&keys.includes(requested)||![0,1,4,9].includes(id)));
  show((questionId>=95||[86,87,88].includes(questionId))?'practice':startVideo?'video':'demo');
  return {
    linkTarget(){
      if(selectedMode==='practice')return 'topic-'+(questionId||id);
      if(wFilm)return requested?'clip-win-'+id:'topic-'+id;
      if(selectedMode==='video'&&active&&(requested||active!==keys[0]||!startVideo))return 'clip-'+active;
      return 'topic-'+id;
    },
    detail(key){
      if(selectedMode==='practice'&&typeof key==='number'){seek(key);return}
      if(typeof key==='number'){
        if(wFilm){if(selectedMode!=='video')show('video');seek(key)}else show('demo',key,true);
        return;
      }
      supplement=related[key];
      if(!supplement)return;
      active=supplement.clip||keys[0];
      if(dropdown)dropdown.querySelector('select').value=active;
      show(['builder','features'].includes(key)?'video':'demo');
    },
    step(i){
      supplement=null;
      if(selectedMode==='practice'){seek(i);return}
      if(wFilm){if(selectedMode!=='video')show('video');seek(i)}
      else if(id===11){
        active=keys[i];
        if(dropdown)dropdown.querySelector('select').value=active;
        if(selectedMode==='video'||selectedMode==='gif')show(selectedMode);
        else{clean();seek=stepper(ui,pathFor[active],0,pathFor[active].map(()=>i))}
      }else if(id===9&&selectedMode==='demo'&&lab)seek(i);
      else show('demo',i,true);
      if(matchMedia('(max-width:780px)').matches)panel.scrollIntoView({block:'start',behavior:uiMotion.enabled()?'smooth':'instant'});
    },
    dispose(){clean();panel.replaceChildren()}
  };
};
})();
