// Column order matches the five editions in the desktop project.
const locales = { ru: 'Русский', en: 'English', de: 'Deutsch', fr: 'Français', uk: 'Українська' };
const languageMenuOrder = ['en','de','fr','ru','uk'];

// Keep language selection usable if the optional header script is unavailable.
function createBasicLanguagePicker(initial, onChange, {clearHash=false}={}) {
  const host=document.querySelector('.picker') || document.querySelector('.tools select');
  if (!host) return;
  const select=document.createElement('select');
  for (const code of languageMenuOrder) {
    select.add(new Option(code.toUpperCase(),code));
  }
  function display(code) {
    select.value=code;
    select.setAttribute('aria-label',words.lang.split('|')[Object.keys(locales).indexOf(code)]);
  }
  display(initial);
  select.onchange=()=>{
    const code=select.value;
    try { localStorage.setItem('numbers-site-locale',code); } catch {}
    try {
      const url=new URL(location.href);
      if (clearHash) url.hash='';
      url.searchParams.set('lang',code);
      history.replaceState(null,'',url);
    } catch {}
    display(code);
    onChange(code);
  };
  if (host.matches('select')) host.replaceWith(select);
  else host.replaceChildren(select);
}
const words = {
  menu: 'Меню|Menu|Menü|Menu|Меню',
  lang: 'Язык сайта|Site language|Sprache der Website|Langue du site|Мова сайту',
  useLight: 'Включить светлую тему|Switch to light theme|Helles Design aktivieren|Activer le thème clair|Увімкнути світлу тему',
  useDark: 'Включить тёмную тему|Switch to dark theme|Dunkles Design aktivieren|Activer le thème sombre|Увімкнути темну тему',
  close: 'Закрыть|Close|Schließen|Fermer|Закрити',
  numbers: 'Числа|Numbers|Zahlen|Nombres|Числа',
  atlas: 'Атлас|Atlas|Atlas|Atlas|Атлас',
  patternsNav: 'Закономерности|Patterns|Zahlenmuster|Régularités|Закономірності',
  time: 'Хронология|Timeline|Chronologie|Chronologie|Хронологія',
  questions: 'Вопросы|FAQ|Fragen|FAQ|Питання',
  faqTitle: 'Вопросы о программе|Frequently asked questions|Häufige Fragen|Questions fréquentes|Запитання про програму',
  about: 'Автор|Author|Autor|Auteur|Автор',
  intro: 'Бесплатно для Windows|Free for Windows|Kostenlos für Windows|Gratuit pour Windows|Безкоштовно для Windows',
  summary: 'Находите числа в тексте Библии, сравнивайте переводы с оригиналом и исследуйте события на шкале времени.|Find numbers in Scripture, compare translations with the original text and explore events on a timeline.|Finden Sie Zahlen in der Bibel, vergleichen Sie Übersetzungen mit dem Urtext und erkunden Sie Ereignisse auf der Zeitleiste.|Retrouvez les nombres dans la Bible, comparez les traductions au texte original et explorez les événements sur une frise chronologique.|Знаходьте числа в тексті Біблії, порівнюйте переклади з оригіналом і досліджуйте події на шкалі часу.',
  watch: 'Смотреть ролик|Watch the trailer|Video ansehen|Voir la vidéo|Переглянути відео',
  explore: 'Открыть Атлас|Explore the Atlas|Atlas öffnen|Ouvrir l’atlas|Відкрити Атлас',
  books: 'книг Библии|books of the Bible|biblische Bücher|livres bibliques|книг Біблії',
  values: 'числа и дроби|numbers and fractions|Zahlen und Brüche|nombres et fractions|числа й дроби',
  scenes: 'сюжетов Атласа|Atlas stories|Themen im Atlas|récits dans l’atlas|сюжетів Атласу',
  langs: 'языков|languages|Sprachen|langues|мов',
  draft: 'черновик|draft|Entwurf|ébauche|чернетка',
  atlasTitle: 'Атлас библейских чисел|Atlas of biblical numbers|Atlas der biblischen Zahlen|Atlas des nombres bibliques|Атлас біблійних чисел',
  atlasIntro: 'Выберите один из 14 сюжетов, чтобы увидеть его в программе. Снимки можно листать и увеличивать.|Choose one of 14 stories to see how it looks in the app. Browse the screenshots and zoom in for a closer look.|Wählen Sie eines von 14 Themen, um es im Programm zu sehen. Sie können die Bildschirmfotos durchblättern und vergrößern.|Choisissez l’un des 14 récits pour le découvrir dans l’application. Vous pouvez faire défiler les captures d’écran et les agrandir.|Виберіть один із 14 сюжетів, щоб побачити його в програмі. Знімки можна гортати й збільшувати.',
  appScreen: 'Снимок программы|App screenshot|Bildschirmfoto der App|Capture de l’application|Знімок програми',
  screenshot: 'Снимок экрана|Screenshot|Bildschirmfoto|Capture d’écran|Знімок екрана',
  prevShot: 'Предыдущий снимок|Previous screenshot|Vorheriges Bild|Capture précédente|Попередній знімок',
  nextShot: 'Следующий снимок|Next screenshot|Nächstes Bild|Capture suivante|Наступний знімок',
  zoomIn: 'Увеличить|Zoom in|Vergrößern|Agrandir|Збільшити',
  zoomOut: 'Уменьшить|Zoom out|Verkleinern|Réduire|Зменшити',
  closeZoom: 'Закрыть увеличенный снимок|Close enlarged screenshot|Vergrößertes Bild schließen|Fermer la vue agrandie|Закрити збільшений знімок',
  all: 'Все 14 сюжетов|All 14 stories|Alle 14 Themen|Les 14 récits|Усі 14 сюжетів',
  fewer: 'Свернуть галерею|Show fewer stories|Weniger anzeigen|Réduire la galerie|Згорнути галерею',
  patterns: 'Числовые закономерности|Number patterns|Zahlenmuster|Régularités numériques|Числові закономірності',
  timeTitle: 'Библейская хронология|Biblical timeline|Biblische Chronologie|Chronologie biblique|Біблійна хронологія',
  videoTitle: 'Сорок локтей|Forty cubits|Vierzig Ellen|Quarante coudées|Сорок ліктів',
  fromStart: 'С начала|From the beginning|Von Anfang an|Depuis le début|З початку',
  chapters: 'Главы ролика|Video chapters|Videokapitel|Chapitres de la vidéo|Розділи відео',
  captions: 'Ролик на русском языке|Video in English|Video auf Deutsch|Vidéo en français|Відео українською мовою',
  method: 'Как устроен указатель?|How does the index work?|Wie funktioniert das Register?|Comment fonctionne l’index ?|Як влаштовано покажчик?',
  methodology: 'Числа и дроби учтены по тексту оригинала. В одном стихе число может повторяться. Например, в Быт. 7:12 оно встречается дважды — сорок дней и сорок ночей. Это один стих и два упоминания.|Numbers and fractions are indexed from the original text. A number can occur more than once in a verse. Genesis 7:12 mentions forty days and forty nights. That counts as one verse and two occurrences.|Das Register erfasst Zahlen und Brüche im Urtext. Eine Zahl kann in einem Vers mehrfach stehen. In 1. Mose 7,12 heißt es vierzig Tage und vierzig Nächte. Das ergibt einen Vers und zwei Vorkommen.|L’index recense les nombres et les fractions du texte original. Un nombre peut revenir dans un même verset. Genèse 7:12 évoque quarante jours et quarante nuits. Cela donne un verset et deux occurrences.|Числа й дроби враховано за текстом оригіналу. В одному вірші число може повторюватися. Наприклад, у Бут. 7:12 згадано сорок днів і сорок ночей. Це один вірш і дві згадки.',
  texts: 'Какие тексты использованы?|Which texts are included?|Welche Texte werden verwendet?|Quels textes sont utilisés ?|Які тексти використано?',
  sources: 'Указатель опирается на еврейский текст Ветхого Завета и греческий текст Нового Завета. Язык интерфейса и перевод можно выбирать независимо.|The index uses the Hebrew Old Testament and Greek New Testament. Interface language and translation can be selected independently.|Grundlage sind der hebräische Text des Alten und der griechische Text des Neuen Testaments. Sprache und Übersetzung sind unabhängig wählbar.|L’index repose sur l’Ancien Testament en hébreu et le Nouveau Testament en grec. La langue de l’interface et la traduction se règlent séparément.|Покажчик ґрунтується на єврейському тексті Старого Завіту та грецькому тексті Нового Завіту. Мову інтерфейсу та переклад можна вибирати незалежно.',
  licenses: 'Источники и лицензии|Sources and licenses|Quellen und Lizenzen|Sources et licences|Джерела й ліцензії',
  offline: 'Нужен ли интернет?|Do I need an internet connection?|Brauche ich Internet?|Faut-il une connexion Internet ?|Чи потрібен інтернет?',
  privacy: 'Указатель, Атлас и Хронология работают без интернета. Избранное и настройки хранятся на компьютере. Для открытия внешних сайтов нужно подключение к интернету.|The index, Atlas and timeline work offline. Favorites and settings stay on your computer. Opening external websites requires an internet connection.|Register, Atlas und Chronologie funktionieren offline. Favoriten und Einstellungen bleiben auf Ihrem Computer. Für externe Websites benötigen Sie eine Internetverbindung.|L’index, l’atlas et la chronologie fonctionnent hors ligne. Les favoris et les réglages restent sur votre ordinateur. Une connexion est nécessaire pour ouvrir les sites externes.|Покажчик, Атлас і Хронологія працюють без інтернету. Вибране й налаштування зберігаються на комп’ютері. Для відкриття зовнішніх сайтів потрібне з’єднання з інтернетом.',
  appPrivacy: 'Конфиденциальность программы|App privacy policy|Datenschutz in der App|Confidentialité de l’application|Конфіденційність програми',
  sitePrivacy: 'Конфиденциальность сайта|Website privacy policy|Datenschutz auf der Website|Confidentialité du site|Конфіденційність сайту',
  privacyLabel: 'Конфиденциальность|Privacy policies for the|Datenschutz für|Confidentialité|Конфіденційність',
  privacyAppShort: 'программы|app|App|de l’application|програми',
  privacyAnd: 'и|and|und|et|й',
  privacySiteShort: 'сайта|website|Website|du site|сайту',
  author: 'Автор проекта|Created by|Autor des Projekts|Auteur du projet|Автор проєкту',
  writeAuthor: 'Написать автору|Contact the author|Autor kontaktieren|Écrire à l’auteur|Написати автору',
  senderName: 'Ваше имя|Your name|Ihr Name|Votre nom|Ваше ім’я',
  optional: '(необязательно)|(optional)|(optional)|(facultatif)|(необов’язково)',
  replyEmail: 'Почта для ответа|Email for replies|E-Mail für die Antwort|E-mail pour la réponse|Пошта для відповіді',
  mailSubject: 'Тема|Subject|Betreff|Objet|Тема',
  askQuestion: 'Вопрос|Question|Frage|Question|Запитання',
  makeSuggestion: 'Предложение|Suggestion|Vorschlag|Suggestion|Пропозиція',
  reportBug: 'Сообщение об ошибке|Bug report|Fehlerbericht|Rapport d’erreur|Звіт про помилку',
  mailMessage: 'Сообщение|Message|Nachricht|Message|Повідомлення',
  sendMessage: 'Отправить|Send|Senden|Envoyer|Надіслати',
  emailError: 'Укажите верный адрес почты.|Enter a valid email address.|Geben Sie eine gültige E-Mail-Adresse ein.|Saisissez une adresse e-mail valide.|Укажіть дійсну електронну адресу.',
  messageError: 'Напишите сообщение.|Enter a message.|Schreiben Sie eine Nachricht.|Rédigez un message.|Напишіть повідомлення.',
  mailNotice: 'Сообщение передаётся через Formspree. Защиту от спама обеспечивает Cloudflare.|Messages are sent via Formspree. Cloudflare provides spam protection.|Der Versand erfolgt über Formspree. Cloudflare schützt vor Spam.|Formspree transmet votre message. Cloudflare assure la protection contre le spam.|Повідомлення надсилається через Formspree. Захист від спаму забезпечує Cloudflare.',
  mailSending: 'Отправка…|Sending…|Wird gesendet…|Envoi…|Надсилання…',
  mailChecking: 'Проверяем защиту от спама…|Checking for spam…|Spamprüfung läuft…|Vérification antispam en cours…|Перевірка на спам…',
  mailVerify: 'Пройдите проверку выше, чтобы отправить сообщение.|Complete the check above to send your message.|Schließen Sie die Prüfung oben ab, um die Nachricht zu senden.|Terminez la vérification ci-dessus pour envoyer votre message.|Пройдіть перевірку вище, щоб надіслати повідомлення.',
  mailVerificationError: 'Не удалось пройти проверку Cloudflare. Повторите попытку.|Cloudflare verification failed. Please try again.|Die Cloudflare-Prüfung ist fehlgeschlagen. Bitte versuchen Sie es erneut.|La vérification Cloudflare a échoué. Veuillez réessayer.|Не вдалося пройти перевірку Cloudflare. Спробуйте ще раз.',
  mailLoadError: 'Не удалось загрузить проверку Cloudflare. Проверьте подключение к интернету.|Couldn’t load Cloudflare verification. Check your internet connection.|Die Cloudflare-Prüfung konnte nicht geladen werden. Prüfen Sie Ihre Internetverbindung.|Impossible de charger la vérification Cloudflare. Vérifiez votre connexion Internet.|Не вдалося завантажити перевірку Cloudflare. Перевірте з’єднання з інтернетом.',
  mailHostError: 'Этот адрес сайта не разрешён в настройках Cloudflare.|This site address is not allowed in the Cloudflare settings.|Diese Website-Adresse ist in den Cloudflare-Einstellungen nicht zugelassen.|Cette adresse de site n’est pas autorisée dans les paramètres Cloudflare.|Цю адресу сайту не дозволено в налаштуваннях Cloudflare.',
  mailError: 'Не удалось отправить сообщение. Попробуйте ещё раз позже.|Your message could not be sent. Please try again later.|Die Nachricht konnte nicht gesendet werden. Bitte versuchen Sie es später erneut.|Votre message n’a pas pu être envoyé. Veuillez réessayer plus tard.|Не вдалося надіслати повідомлення. Спробуйте ще раз пізніше.',
  mailUnconfirmed: 'Подтверждение не получено. При повторной отправке возможен дубликат.|No confirmation received. Sending again may create a duplicate.|Keine Bestätigung erhalten. Erneutes Senden kann zu einer doppelten Nachricht führen.|Aucune confirmation reçue. Un nouvel envoi risque de créer un doublon.|Підтвердження не отримано. Повторне надсилання може створити дублікат.',
  mailRetry: 'Попробовать снова|Try again|Erneut versuchen|Réessayer|Спробувати ще раз',
  mailSent: 'Сообщение отправлено|Message sent|Nachricht gesendet|Message envoyé|Повідомлення надіслано',
  mailThanks: 'Спасибо! Ваше сообщение принято и будет передано автору проекта.|Thank you! Your message has been received and will be forwarded to the author.|Vielen Dank! Ihre Nachricht ist eingegangen und wird an den Autor weitergeleitet.|Merci ! Votre message a bien été reçu et sera transmis à l’auteur du projet.|Дякуємо! Ваше повідомлення отримано й буде передано автору проєкту.',
  mailOffline: 'Нет подключения к интернету. Подключитесь и повторите попытку.|You’re offline. Reconnect and try again.|Keine Internetverbindung. Stellen Sie die Verbindung her und versuchen Sie es erneut.|Vous êtes hors ligne. Reconnectez-vous et réessayez.|Немає з’єднання з інтернетом. Під’єднайтеся та спробуйте ще раз.',
  mailPreview: 'Предпросмотр. Отправка писем отключена.|Preview only. Email delivery is disabled.|Vorschau. Der Versand ist deaktiviert.|Aperçu. L’envoi est désactivé.|Попередній перегляд. Надсилання листів вимкнено.',
  checkForm: 'Проверить форму|Check form|Formular prüfen|Vérifier le formulaire|Перевірити форму',
  mailChecked: 'Поля заполнены верно. В режиме просмотра письмо не отправляется.|All fields are valid. No email is sent in preview mode.|Alle Angaben sind gültig. In der Vorschau wird keine E-Mail versendet.|Le formulaire est valide. Aucun e-mail n’est envoyé en mode aperçu.|Поля заповнено правильно. У режимі перегляду лист не надсилається.',
  name: 'Григорий Семененков|Grigoriy Semenenkov|Grigoriy Semenenkov|Grigoriy Semenenkov|Григорій Семененков',
  contact: 'В основе проекта — указатель чисел и дробей. Атлас и Хронология помогают увидеть, как числа из разных стихов связаны между собой. Вопросы и замечания можно направить автору.|The project starts with an index of numbers and fractions. The Atlas and timeline show how numbers in different verses relate to each other. Questions and feedback are welcome.|Grundlage des Projekts ist ein Register der Zahlen und Brüche. Atlas und Chronologie machen Zusammenhänge zwischen Zahlen aus verschiedenen Versen sichtbar. Fragen und Anregungen sind willkommen.|Le projet s’appuie sur un index des nombres et des fractions. L’atlas et la chronologie montrent les liens entre les nombres de différents versets. Vos questions et remarques sont les bienvenues.|В основі проєкту — покажчик чисел і дробів. Атлас та Хронологія допомагають побачити зв’язки між числами з різних віршів. Запитання й зауваження можна надіслати автору.',
  download: 'Где скачать программу?|Where can I get the app?|Wo kann ich die App herunterladen?|Où télécharger l’application ?|Де завантажити програму?',
  release: 'Готовим бесплатную версию для Windows к публикации в Microsoft Store. Пока вы можете изучить примеры на этом сайте.|The free Windows app is being prepared for release in the Microsoft Store. Explore the examples on this site in the meantime.|Die kostenlose Windows-App wird für die Veröffentlichung im Microsoft Store vorbereitet. Bis dahin können Sie die Beispiele hier ausprobieren.|La version gratuite pour Windows est en préparation pour le Microsoft Store. En attendant, explorez les exemples sur ce site.|Готуємо безкоштовну версію для Windows до публікації в Microsoft Store. Поки що ви можете дослідити приклади на сайті.',
  status: 'Скоро в Microsoft Store|Coming to Microsoft Store|Bald im Microsoft Store|Bientôt sur le Microsoft Store|Незабаром у Microsoft Store',
  head: 'В начало|Back to top|Zum Seitenanfang|Haut de page|На початок',
  next: 'Следующий сюжет|Next story|Nächstes Thema|Récit suivant|Наступний сюжет'
};
// Each subject uses the corresponding localized screen from the desktop application.
const showcases = {
  numbers: [
    {
      file: 'numbers/search',
      label: 'Поиск чисел|Number search|Zahlensuche|Recherche de nombres|Пошук чисел',
      title: 'Где в Библии встречается число 40?|Where does 40 appear in the Bible?|Wo steht die Zahl 40 in der Bibel?|Où trouve-t-on le nombre 40 dans la Bible ?|Де в Біблії трапляється число 40?',
      text: 'В указателе 83 стиха и 96 упоминаний числа 40. Почему упоминаний больше? В рассказе о потопе дождь шёл сорок дней и сорок ночей. В одном стихе число встречается дважды.|The index lists 96 occurrences of the number 40 in 83 verses. Why more occurrences than verses? In the Flood account, it rained for forty days and forty nights. That’s twice in one verse.|Im Register steht die Zahl 40 insgesamt 96 Mal in 83 Versen. Warum gibt es mehr Treffer als Verse? Im Bericht über die Sintflut regnete es vierzig Tage und vierzig Nächte. In einem Vers steht die Zahl also zweimal.|L’index recense 96 mentions du nombre 40 dans 83 versets. Pourquoi plus de mentions que de versets ? Dans le récit du déluge, il a plu quarante jours et quarante nuits. Le nombre revient deux fois dans un seul verset.|У покажчику 83 вірші й 96 згадок числа 40. Чому згадок більше? В оповіді про потоп дощ ішов сорок днів і сорок ночей. В одному вірші число трапляється двічі.'
    },
    {
      file: 'numbers/comparison',
      label: 'Сравнение переводов|Compare translations|Übersetzungen vergleichen|Comparer les traductions|Порівняння перекладів',
      title: 'Сорок локтей в двух переводах|Forty cubits in two translations|Vierzig Ellen in zwei Übersetzungen|Quarante coudées en deux langues|Сорок ліктів у двох перекладах',
      text: 'Как описана длина Святого в храме Соломона? Программа показывает один и тот же стих в двух переводах рядом и выделяет число в каждом из них.|How long was the Holy Place in Solomon’s temple? The app shows the same verse in English and French side by side, with the number highlighted in both.|Wie lang war das Heilige in Salomos Tempel? Das Programm zeigt denselben Vers in zwei Übersetzungen nebeneinander und hebt die Zahl in beiden hervor.|Quelle était la longueur du lieu saint dans le temple de Salomon ? L’application affiche deux traductions du même verset côte à côte et met le nombre en évidence dans chacune.|Якою була довжина Святого в храмі Соломона? Програма показує той самий вірш у двох перекладах поруч і виділяє число в кожному з них.'
    },
    {
      file: 'numbers/original',
      label: 'Текст оригинала|Original text|Urtext|Texte original|Текст оригіналу',
      title: 'Как пишется «сорок» на иврите?|How is “forty” written in Hebrew?|Wie schreibt man „vierzig“ auf Hebräisch?|Comment écrit-on « quarante » en hébreu ?|Як пишеться «сорок» івритом?',
      text: 'Под переводом стиха из Бытия виден текст на иврите. Подсветка помогает найти оба упоминания числа 40. Так же можно сверить стихи Нового Завета с греческим текстом.|The Hebrew text appears below the translation of each verse in Genesis. Both instances of “forty” are highlighted. You can also compare New Testament verses with the Greek text.|Unter der Übersetzung der Verse aus dem ersten Buch Mose steht der hebräische Text. Beide Vorkommen der Zahl 40 sind markiert. Im Neuen Testament können Sie die Übersetzung mit dem griechischen Text vergleichen.|Le texte hébreu figure sous la traduction de chaque verset de la Genèse. Les deux mentions du nombre 40 sont surlignées. Pour le Nouveau Testament, vous pouvez comparer la traduction au texte grec.|Під перекладом вірша з книги Буття видно текст івритом. Підсвічування допомагає знайти обидві згадки числа 40. Так само можна звірити вірші Нового Завіту з грецьким текстом.'
    }
  ],
  patterns: [
    {
      file: 'solomon-temple/7',
      label: 'Храм Соломона|Solomon’s Temple|Salomos Tempel|Temple de Salomon|Храм Соломона',
      title: 'Три квадрата на плане храма|Three squares in the temple plan|Drei Quadrate im Tempelgrundriss|Trois carrés sur le plan du Temple|Три квадрати на плані храму',
      text: 'На плане без притвора помещаются три квадрата со стороной 20 локтей. Один занимает Святое святых, ещё два — Святое. Сравните схему и размеры в таблице.|The floor plan without the porch fits three squares, each 20 cubits on a side. The Most Holy Place occupies one square and the Holy Place the other two. Compare the plan with the measurements in the table.|Ohne die Vorhalle lässt sich der Grundriss in drei Quadrate mit je 20 Ellen Seitenlänge teilen. Das Allerheiligste nimmt ein Quadrat ein, das Heilige die beiden anderen. Vergleichen Sie den Plan mit den Maßen in der Tabelle.|Sans le portique, le plan se divise en trois carrés de 20 coudées de côté. Le lieu très saint occupe un carré et le lieu saint les deux autres. Comparez le plan aux dimensions du tableau.|На плані без притвору вміщуються три квадрати зі стороною 20 ліктів. Один займає Святе святих, ще два — Святе. Порівняйте схему з розмірами в таблиці.'
    },
    {
      file: 'patriarchs/3',
      label: 'Патриархи|Patriarchs|Patriarchen|Patriarches|Патріархи',
      title: 'Девять поколений в один год|Nine generations in a single year|Neun Generationen in einem Jahr|Neuf générations en une même année|Дев’ять поколінь в один рік',
      text: 'Кто из предков Ламеха ещё жил, когда он родился? В программе можно выбрать год на шкале и увидеть, чьи годы жизни совпадают.|Which of Lamech’s ancestors were still alive when he was born? Select a year on the timeline in the app to see whose lives overlapped.|Welche Vorfahren Lamechs lebten noch, als er geboren wurde? Wählen Sie im Programm ein Jahr auf der Zeitachse, um zu sehen, wer zur gleichen Zeit lebte.|Quels ancêtres de Lémec vivaient encore à sa naissance ? Dans l’application, choisissez une année sur la frise pour voir qui vivait à la même époque.|Хто з предків Ламеха ще жив, коли він народився? У програмі можна вибрати рік на шкалі й побачити, чиї роки життя збігаються.'
    },
    {
      file: 'feasts/3',
      label: 'Праздники|Festivals|Feste|Fêtes|Свята',
      title: 'Семь недель и семь семилетий|Seven weeks and seven cycles of seven years|Sieben Wochen und siebenmal sieben Jahre|Sept semaines et sept cycles de sept ans|Сім тижнів і сім семиліть',
      text: 'На схеме выделено каждое седьмое число. После семи полных недель наступает пятидесятый день. После семи семилетий — пятидесятый год.|The diagram highlights every seventh number. Seven full weeks are followed by the fiftieth day. Seven cycles of seven years are followed by the fiftieth year.|Im Schaubild ist jede siebte Zahl hervorgehoben. Auf sieben volle Wochen folgt der fünfzigste Tag. Auf siebenmal sieben Jahre folgt das fünfzigste Jahr.|Le schéma met en évidence les multiples de sept. Après sept semaines complètes vient le cinquantième jour. Après sept cycles de sept ans vient la cinquantième année.|На схемі виділено кожне сьоме число. Після семи повних тижнів настає п’ятдесятий день. Після семи семиліть — п’ятдесятий рік.'
    }
  ],
  timeline: [
    {
      file: 'timeline/temple-begun',
      label: 'Храм Соломона|Solomon’s Temple|Salomos Tempel|Temple de Salomon|Храм Соломона',
      title: 'Что происходило в мире во времена Соломона?|What was happening in the world in Solomon’s time?|Was geschah zur Zeit Salomos in der Welt?|Que se passait-il dans le monde à l’époque de Salomon ?|Що відбувалося у світі за часів Соломона?',
      text: 'Вверху шкалы видны события библейской истории, внизу — мировой. В программе можно изменить масштаб, выбрать событие и узнать, как определили его дату.|Biblical events appear above the timeline and world events below it. In the app, you can zoom in or out and select an event to see how its date was determined.|Oberhalb der Zeitachse stehen Ereignisse der biblischen Geschichte, unterhalb die der Weltgeschichte. Im Programm können Sie den Maßstab ändern und ein Ereignis auswählen, um mehr über seine Datierung zu erfahren.|Les événements bibliques figurent au-dessus de la frise et ceux de l’histoire mondiale en dessous. Dans l’application, vous pouvez changer d’échelle et choisir un événement pour découvrir comment sa date a été établie.|Над шкалою часу показано події біблійної історії, під нею — світової. У програмі можна змінити масштаб, вибрати подію й дізнатися, як визначили її дату.'
    },
    {
      file: 'timeline/fall-of-jerusalem',
      label: 'Падение Иерусалима|Fall of Jerusalem|Fall Jerusalems|Chute de Jérusalem|Падіння Єрусалима',
      title: 'Почему указаны две даты?|Why are two dates shown?|Warum gibt es zwei Zeitangaben?|Pourquoi deux dates ?|Чому вказано дві дати?',
      text: 'В карточке падения Иерусалима приведены два варианта датировки. На шкале рядом видны события, связанные с Вавилоном и пленением жителей Иудеи.|The entry for the fall of Jerusalem gives two possible dates. Nearby events on the timeline show what was happening in Babylon and when the people of Judah were taken captive.|Für den Fall Jerusalems nennt der Eintrag zwei mögliche Daten. Daneben zeigt die Zeitachse Ereignisse rund um Babylon und die Verschleppung der Einwohner Judas.|La fiche sur la chute de Jérusalem présente deux dates possibles. La frise montre aussi les événements liés à Babylone et à la déportation des habitants de Juda.|У картці про падіння Єрусалима наведено два варіанти датування. Поруч на шкалі показано події, пов’язані з Вавилоном і полоном мешканців Юдеї.'
    },
    {
      file: 'timeline/second-temple-completed',
      label: 'Второй храм|Second Temple|Zweiter Tempel|Second Temple|Другий храм',
      title: 'Как датируют завершение строительства?|How do we date the completion of the temple?|Wann wurde der Tempel fertiggestellt?|Comment dater la fin des travaux ?|Як датують завершення будівництва?',
      text: 'Книга Ездры связывает окончание работ с шестым годом царствования Дария. В программе рядом со шкалой можно прочитать сам стих и увидеть расчёт даты.|The book of Ezra places the completion of the work in the sixth year of Darius’s reign. In the app, you can read the verse and see the calculation beside the timeline.|Laut dem Buch Esra wurden die Arbeiten im sechsten Regierungsjahr des Darius abgeschlossen. Im Programm sehen Sie neben der Zeitachse den Bibelvers und die Berechnung des Datums.|Le livre d’Esdras situe la fin des travaux dans la sixième année du règne de Darius. Dans l’application, le verset et le calcul de la date figurent à côté de la frise.|Книга Ездри пов’язує завершення робіт із шостим роком царювання Дарія. У програмі поруч зі шкалою можна прочитати сам вірш і побачити розрахунок дати.'
    }
  ]
};
const subtitles = [
 [0, '40 локтей — это длина всего храма Соломона?|Was Solomon’s Temple 40 cubits long in all?|War der ganze Tempel Salomos 40 Ellen lang?|Le temple de Salomon mesurait-il en tout 40 coudées ?|40 ліктів — це довжина всього храму Соломона?'],
 [5, 'Найдите стих и сверьтесь с оригиналом.|Find the verse and compare it with the Hebrew text.|Finden Sie den Vers und vergleichen Sie ihn mit dem hebräischen Text.|Retrouvez le verset et comparez-le au texte hébreu.|Знайдіть вірш і звірте з оригіналом.'],
 [10, '40 локтей — длина передней части храма.|The main hall of the temple was 40 cubits long.|Der Hauptraum des Tempels war 40 Ellen lang.|La salle principale du temple mesurait 40 coudées.|Передня частина храму мала довжину 40 ліктів.'],
 [14.4,'Какова длина храма без притвора?|How long was the temple without the porch?|Wie lang war der Tempel ohne Vorhalle?|Quelle était la longueur du temple sans le portique ?|Яка довжина храму без притвору?'],
 [18, 'Святое святых занимает один квадрат, Святое — два.|The Most Holy Place fills one square, the Holy Place two.|Ein Quadrat für das Allerheiligste und zwei für das Heilige.|Un carré pour le lieu très saint, deux pour le lieu saint.|Один квадрат займає Святе Святих, два — Святе.'],
 [21, '20 + 40 = 60 локтей|20 + 40 = 60 cubits|20 + 40 = 60 Ellen|20 + 40 = 60 coudées|20 + 40 = 60 ліктів'],
 [25, 'Начало строительства по расчёту в программе — 967 г. до н. э.|The app dates the start of construction to 967 BC.|Die App setzt den Baubeginn im Jahr 967 v. Chr. an.|Selon la chronologie de l’application, les travaux commencent en 967 av. J.-C.|За розрахунком у програмі, будівництво почалося 967 року до н. е.'],
 [30, '14 сюжетов от Ноева ковчега до Нового Иерусалима.|14 stories from Noah’s ark to the New Jerusalem.|14 Themen von der Arche Noah bis zum neuen Jerusalem.|14 récits de l’arche de Noé à la nouvelle Jérusalem.|14 сюжетів від Ноєвого ковчега до Нового Єрусалима.'],
 [35, '66 книг. 5 языков. Работает без интернета.|66 books. 5 languages. Works offline.|66 Bücher. 5 Sprachen. Offline nutzbar.|66 livres. 5 langues. Fonctionne hors ligne.|66 книг. 5 мов. Працює без інтернету.']
];
