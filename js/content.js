/*
 * תוכן המשחק – "בינינו" / Just Us
 *
 * תחביר:
 *   %N%  = שם השחקן שהשאלה פונה אליו
 *   %P%  = שם בן/בת הזוג
 *   {זכר|נקבה}  = נוסח לפי מגדר השחקן שהשאלה פונה אליו
 *   [זכר|נקבה]  = נוסח לפי מגדר בן/בת הזוג
 *
 * Syntax (English): same tokens. {m|f} = addressee, [m|f] = partner.
 */

const LEVELS = {
  light:    { he: 'קליל',   en: 'Light',    emoji: '☀️' },
  deep:     { he: 'עמוק',   en: 'Deep',     emoji: '🌊' },
  romantic: { he: 'רומנטי', en: 'Romantic', emoji: '💗' },
  spicy:    { he: 'פיקנטי', en: 'Spicy',    emoji: '🔥' },
};

/* ---------- קלפי שיחה / Conversation cards ----------
 * הרוח: כל קלף צריך להצחיק, לחזק את הקשר או לפתוח. בלי אביזרים, אפשר לשחק בכל מקום.
 */
const CARDS = {
  light: [
    { he: 'מה חשבת על %P% בהתחלה, שהתברר כלא נכון בכלל?', en: 'What did you think about %P% at first that turned out to be completely wrong?' },
    { he: 'איזה רגע מתחילת הקשר נראה לך היום הרבה יותר מצחיק מאיך שהוא נראה אז?', en: 'Which moment from the beginning looks much funnier to you now than it did back then?' },
    { he: 'אם %P% [היה מצטרף|הייתה מצטרפת] אליך לשעה אחת ביום רגיל, איזו שעה היה לך הכי כיף להראות [לו|לה]?', en: 'If %P% joined you for one hour on an ordinary day, which hour would you most enjoy showing [him|her]?' },
    { he: 'איזה חלק מהשגרה שלכם היה נראה הכי מצחיק או הכי חמוד למישהו שרואה אתכם מהצד?', en: 'Which part of your routine would look funniest or cutest to someone watching from the outside?' },
    { he: 'מה אתם עושים היום כמעט בלי לחשוב, שלפני כמה שנים היה נראה לך מצחיק לדמיין?', en: 'What do you two do today almost without thinking that would have seemed funny to imagine a few years ago?' },
  ],
  deep: [
    { he: 'איזה דבר קטן ש%P% עושה מקל עליך הרבה יותר ממה [שהוא חושב|שהיא חושבת]?', en: 'What small thing does %P% do that makes life easier for you far more than [he|she] realises?' },
    { he: 'מה לדעתך %P% עדיין לא באמת [מבין|מבינה] עליך?', en: "What do you think %P% still doesn't really understand about you?" },
    { he: 'באיזה רגע בחיים שלך היית רוצה ש%P% [יוכל|תוכל] להיות שם לחמש דקות ולראות אותך, גם אם הוא קרה לפני שהכרתם?', en: 'Which moment in your life would you want %P% to see for five minutes, even if it happened before you met?' },
    { he: 'מה עדיין מצליח להפתיע אותך ב%P%? מתי זה קרה בפעם האחרונה?', en: 'What about %P% still manages to surprise you? When did it last happen?' },
    { he: 'במה %P% [גורם|גורמת] לך להרגיש {בטוח|בטוחה} יותר בעולם?', en: 'How does %P% make you feel safer in the world?' },
  ],
  romantic: [
    { he: 'מתי היה לך ברור שיש ביניכם משהו, עוד לפני שדיברתם על זה?', en: 'When was it clear to you that there was something between you, before you even talked about it?' },
    { he: 'איזה דבר קטן ש%P% [עשה|עשתה] בתחילת הקשר גרם לך לרצות לבלות [איתו|איתה] עוד קצת?', en: 'What small thing did %P% do early on that made you want to spend a bit more time with [him|her]?' },
    { he: 'מה מושך אותך ב%P%, ולא אמרת [לו|לה] כבר הרבה זמן?', en: "What attracts you to %P% that you haven't told [him|her] in a long time?" },
    { he: 'מה היה הרגע הכי קרוב שלכם החודש, ומה עשה אותו כזה?', en: 'What was your closest moment this month, and what made it so?' },
    { he: 'מתי לאחרונה הרגשת ש%P% באמת רואה אותך?', en: 'When did you last feel that %P% really sees you?' },
  ],
  spicy: [
    { he: 'איזה חלק בסקס ביניכם הכי עושה לך את זה? מה בדיוק עובד שם?', en: 'Which part of sex between you does it most for you? What exactly works there?' },
    { he: 'איך הכי כיף לך ש%P% [יוזם|יוזמת]? במשפט ישיר, במגע, במבט או בדרך אחרת?', en: 'How do you most like %P% to initiate? With a direct line, a touch, a look, or some other way?' },
    { he: 'איזה מגע מדליק אותך במיוחד? איפה ובאיזה קצב?', en: 'What kind of touch really turns you on? Where, and at what pace?' },
    { he: 'באיזה רגע יומיומי יכול פתאום להתחשק לך על %P%, גם אם עוד רגע צריך לצאת מהבית?', en: 'In what everyday moment can you suddenly want %P%, even when you have to leave the house in a minute?' },
    { he: 'איזה דיבור מדליק אותך במיטה? מה היית רוצה לשמוע מ%P% בדיוק?', en: 'What kind of talk turns you on in bed? What exactly would you like to hear from %P%?' },
    { he: 'יש משהו שעשיתם במיטה והפתיע אותך לטובה? ויש משהו חדש שמסקרן אותך לנסות?', en: "Is there something you did in bed that pleasantly surprised you? And something new you're curious to try?" },
    { he: 'אם תגיעו הערב למיטה, מה הדבר הראשון שיבוא לך לבקש מ%P%?', en: 'If you end up in bed tonight, what is the first thing you would want to ask %P% for?' },
    { he: 'מה הכי גורם לך להרגיש ש%P% רוצה אותך? {תן|תני} דוגמה לרגע מסוים, אפילו מחוץ לחדר השינה.', en: 'What makes you feel most that %P% wants you? Give an example of a specific moment, even outside the bedroom.' },
  ],
};

/* ---------- מי מכיר את מי / How well do you know me ----------
 * self  – פונה לשחקן שעונה על עצמו (בסוד)
 * guess – פונה לשחקן שמנחש, ו-%P% הוא מי שענה
 */
const KNOW = [
  { he: ['איזו ארוחה היית {בוחר|בוחרת} הערב, אילו מישהו אחר היה מכין אותה וגם מנקה?', 'איזו ארוחה %P% [היה בוחר|הייתה בוחרת] הערב, אילו מישהו אחר היה מכין אותה וגם מנקה?'], en: ['Which meal would you pick tonight if someone else cooked it and cleaned up too?', 'Which meal would %P% pick tonight if someone else cooked it and cleaned up too?'] },
  { he: ['מה היה הדבר הראשון שמשך אותך ל%P%?', 'מה היה הדבר הראשון שמשך את %P% אליך? מספיק לנחש פרט אחד.'], en: ['What was the first thing that drew you to %P%?', 'What was the first thing that drew %P% to you? One detail is enough.'] },
  { he: ['אילו היה מקום רק לחפץ אחד, מה היית {שומר|שומרת} מהבית כמזכרת לזוגיות שלכם?', 'אילו היה מקום רק לחפץ אחד, מה %P% [היה שומר|הייתה שומרת] מהבית כמזכרת לזוגיות שלכם?'], en: ['If there were room for only one object, what would you keep from home as a memento of your relationship?', 'If there were room for only one object, what would %P% keep from home as a memento of your relationship?'] },
  { he: ['מה הכי מלחיץ אותך בתקופה הזאת?', 'מה הכי מלחיץ את %P% בתקופה הזאת?'], en: ['What stresses you most these days?', 'What stresses %P% most these days?'] },
  { he: ['איזה דייט היית {מעדיף|מעדיפה} לשישי הקרוב: ארוחה בחוץ, נסיעה בלי יעד, סרט בבית או קפה וטיול רגלי?', 'איזה דייט %P% [היה מעדיף|הייתה מעדיפה] לשישי הקרוב: ארוחה בחוץ, נסיעה בלי יעד, סרט בבית או קפה וטיול רגלי?'], en: ['Which date would you prefer this weekend: dinner out, a drive with no destination, a movie at home, or coffee and a walk?', 'Which date would %P% prefer this weekend: dinner out, a drive with no destination, a movie at home, or coffee and a walk?'] },
  { he: ['מה המשפט ש{אתה|את} כמעט תמיד {אומר|אומרת} כשאתם כבר באיחור?', 'מה המשפט ש%P% כמעט תמיד [אומר|אומרת] כשאתם כבר באיחור?'], en: ['What do you almost always say when you two are already running late?', 'What does %P% almost always say when you two are already running late?'] },
  { he: ['איזה שיר {אתה מקשר|את מקשרת} לתחילת הקשר שלכם?', 'איזה שיר %P% [מקשר|מקשרת] לתחילת הקשר שלכם?'], en: ['Which song do you connect with the start of your relationship?', 'Which song does %P% connect with the start of your relationship?'] },
  { he: ['איזה זיכרון זוגי שלכם {אתה הכי אוהב|את הכי אוהבת} לספר לאחרים?', 'איזה זיכרון זוגי שלכם %P% הכי [אוהב|אוהבת] לספר לאחרים?'], en: ['Which memory of the two of you do you most love telling others?', 'Which memory of the two of you does %P% most love telling others?'] },
  { he: ['מה הכי ישמח אותך אחרי יום קשוח: אוכל מוכן, חיבוק ארוך, חצי שעה לבד או סיבוב יחד בחוץ?', 'מה הכי ישמח את %P% אחרי יום קשוח: אוכל מוכן, חיבוק ארוך, חצי שעה לבד או סיבוב יחד בחוץ?'], en: ['What would make you happiest after a tough day: food ready, a long hug, half an hour alone, or a walk together?', 'What would make %P% happiest after a tough day: food ready, a long hug, half an hour alone, or a walk together?'] },
  { he: ['מה היית {שם|שמה} במזוודה גם אם נוסעים רק ללילה אחד?', 'מה %P% [היה שם|הייתה שמה] במזוודה גם אם נוסעים רק ללילה אחד?'], en: ['What would you pack even for a single night away?', 'What would %P% pack even for a single night away?'] },
  { he: ['לאיזה מקום שכבר הייתם בו יחד היית רוצה לחזור השנה?', 'לאיזה מקום שכבר הייתם בו יחד %P% [היה|הייתה] רוצה לחזור השנה?'], en: ["Which place you've been to together would you like to go back to this year?", "Which place you've been to together would %P% like to go back to this year?"] },
  { he: ['על איזה חלום שלך {אתה הכי פחות מדבר|את הכי פחות מדברת}?', 'על איזה חלום [שלו|שלה] %P% הכי פחות [מדבר|מדברת]?'], en: ['Which dream of yours do you talk about the least?', 'Which dream of [his|hers] does %P% talk about the least?'] },
];

/* ---------- אמת או חובה / Truth or dare ---------- */
const TRUTH = [
  { lvl: 'light', he: 'מה ניסית בזכות %P% ומצא חן בעיניך יותר ממה שציפית?', en: 'What did you try because of %P% and end up liking more than you expected?' },
  { lvl: 'light', he: 'מה ניסית לעשות כדי להרשים את %P%, והפך בסוף לסיפור מצחיק שרק {אתה מכיר|את מכירה}?', en: 'What did you once do to impress %P% that turned into a funny story only you know?' },
  { lvl: 'light', he: 'מה הדבר הכי מגוחך שעשית לאחרונה כדי להספיק עוד משהו לפני סוף היום?', en: "What's the most ridiculous thing you did lately to squeeze one more task into the day?" },
  { lvl: 'light', he: 'באיזה רגע השבוע הכי רצית לפרוץ בצחוק, דווקא כשהיה צריך להישאר {רציני|רצינית}?', en: 'When this week did you most want to burst out laughing, just when you had to stay serious?' },
  { lvl: 'light', he: 'איזה משפט או הרגל קלטת מ%P%, ועכשיו הוא יוצא לך גם [כשהוא|כשהיא] לא לידך?', en: "Which phrase or habit did you pick up from %P% that now comes out even when [he|she]'s not around?" },
  { lvl: 'deep', he: 'מה היית רוצה ש%P% [ידע|תדע] עליך, ועוד לא יצא לך להגיד?', en: "What would you like %P% to know about you that you haven't got round to saying?" },
  { lvl: 'romantic', he: 'איזו מחמאה מ%P% נשארה לך בראש כמעט מילה במילה?', en: 'Which compliment from %P% has stayed with you almost word for word?' },
  { lvl: 'spicy', he: 'מה הדבר הכי נועז שחשבת לבקש מ%P%, ועוד לא ביקשת?', en: "What's the boldest thing you've thought of asking %P% for, but haven't yet?" },
];

const DARE = [
  { lvl: 'light', he: '%P% [בוחר|בוחרת] מילה אקראית. תוך 20 שניות, {הכנס|הכניסי} אותה לסיפור אמיתי על שניכם.', en: '%P% picks a random word. Within 20 seconds, work it into a true story about the two of you.' },
  { lvl: 'light', he: '{חקה|חקי} את %P% ברגע [שהוא מתלהב|שהיא מתלהבת] ממשהו, ואז {ספר|ספרי} מה {אתה אוהב|את אוהבת} ברגע הזה.', en: "Imitate %P% getting excited about something, then say what you love about that moment." },
  { lvl: 'deep', he: '{ספר|ספרי} ל%P% בחצי דקה למה היית {בוחר|בוחרת} [בו|בה] שוב, בלי לצחוק.', en: "Tell %P% in thirty seconds why you'd choose [him|her] again, without laughing." },
  { lvl: 'deep', he: '{הסתכל|הסתכלי} ל%P% בעיניים ו{אמור|אמרי} משפט אחד ש{אתה חושב|את חושבת} עליו ולא {אומר|אומרת} בקול.', en: "Look %P% in the eyes and say one thing you think about [him|her] but never say out loud." },
  { lvl: 'romantic', he: '{לחש|לחשי} ל%P% באוזן משהו שהיית רוצה שיקרה הערב.', en: "Whisper in %P%'s ear something you'd like to happen tonight." },
  { lvl: 'romantic', he: '%P% [בוחר|בוחרת]: נשיקה של עשר שניות, או סוד קטן שעוד לא סיפרת [לו|לה].', en: "%P% chooses: a ten-second kiss, or a little secret you haven't told [him|her] yet." },
  { lvl: 'spicy', he: 'נשיקה לפי בקשה: {תאר|תארי} ל%P% בדיוק איזו נשיקה בא לך לקבל, כולל מקום וקצב. אם זה מתאים לשניכם, נסו, ואז מתחלפים.', en: 'Kiss on request: describe to %P% exactly what kiss you want, including where and how fast. If you both want to, try it, then switch.' },
  { lvl: 'spicy', he: 'המגע שבחרתי: {הצע|הציעי} שני סוגי מגע שבא לך לקבל עכשיו. %P% [בוחר|בוחרת] אחד, ומנסים 30 שניות. מותר להגיד "יותר לאט", "ככה בדיוק" או "עוצרים".', en: 'The touch I chose: suggest two kinds of touch you\'d like right now. %P% picks one, and you try it for 30 seconds. You can say "slower", "just like that" or "stop".' },
  { lvl: 'spicy', he: 'הפנטזיה בשני משפטים: {תאר|תארי} איך מתחילה סצנה שמדליקה אותך. %P%, אם בא [לו|לה], [ממשיך|ממשיכה] אותה. אחר כך מחליטים אם היא נשארת בדמיון.', en: 'A fantasy in two sentences: describe how a scene that turns you on begins. %P%, if [he|she] wants, continues it. Then decide together if it stays a fantasy.' },
  { lvl: 'spicy', he: 'פתיחה ישירה: יש לך 15 שניות להזמין את %P% למיטה, בדרך שהיית {נהנה|נהנית} לשמוע בעצמך.', en: "A direct opener: you have 15 seconds to invite %P% to bed, the way you'd love to be invited yourself." },
  { lvl: 'spicy', he: 'עד כאן, ומכאן: כל אחד אומר מה בא לו לנסות עכשיו ומה לשמור לערב אחר. מתחילים רק ממה שמופיע אצל שניכם.', en: "Up to here, and from here: each of you says what you'd like to try now and what to save for another night. Start only with what's on both lists." },
];

/* ---------- גלגל המזל / Wheel ----------
 * כל סיבוב: רגע קצר של צחוק, הערכה או קרבה, בכל מקום.
 */
const WHEEL_ACTIONS = {
  laugh: [
    { he: 'הודאה קטנה: {התוודה|התוודי} על משהו קטן ומצחיק שעשית ולא סיפרת ל%P%.', en: "A small confession: own up to something small and funny you did and never told %P%." },
    { he: 'הגרסה שלי: בחרו סיפור זוגי שכל אחד מכם זוכר קצת אחרת. כל אחד מספר את הגרסה שלו בחצי דקה.', en: 'My version: pick a story you each remember a little differently. Each tells their version in thirty seconds.' },
    { he: 'אמת או המצאה: {ספר|ספרי} שני דברים מהילדות שלך, אחד אמיתי ואחד מומצא. %P% [מנחש|מנחשת] איזה אמיתי.', en: 'True or made up: tell two things from your childhood, one true and one invented. %P% guesses which is true.' },
    { he: 'הבדיחה שלנו: בחרו בדיחה פנימית או מילה שרק שניכם מבינים. כל אחד מספר איך לדעתו היא התחילה.', en: 'Our joke: pick an inside joke or word only you two understand. Each says how they think it started.' },
    { he: 'דקת חקירה: ל%P% יש דקה לשאול אותך כל שאלה. עונים בכנות, או פודים את התשובה בנשיקה.', en: 'One-minute grilling: %P% has a minute to ask you anything. Answer honestly, or buy your way out with a kiss.' },
    { he: 'תכונה בהשאלה: אם היית {יכול|יכולה} לשאול מ%P% תכונה אחת לשבוע, איזו היית {לוקח|לוקחת}, ומה היית עושה איתה?', en: "Borrowed trait: if you could borrow one of %P%'s traits for a week, which would you take, and what would you do with it?" },
  ],
  praise: [
    { he: '30 שניות של מחמאות: {אמור|אמרי} ל%P% כמה שיותר דברים ש{אתה אוהב|את אוהבת} [בו|בה], בלי לחזור על עצמך. %P% [סופר|סופרת].', en: "30 seconds of compliments: tell %P% as many things you love about [him|her] as you can, no repeats. %P% counts." },
    { he: 'שלוש מילים: %P% [מנחש|מנחשת] קודם באילו שלוש מילים {תתאר|תתארי} [אותו|אותה]. אחר כך {חשוף|חשפי} את המילים ו{הסבר|הסבירי} אחת מהן.', en: 'Three words: %P% first guesses which three words you\'d use to describe [him|her]. Then reveal yours and explain one.' },
    { he: 'גאווה שלא נאמרה: {ספר|ספרי} על רגע שבו היית גאה ב%P% ולא אמרת [לו|לה].', en: "Unspoken pride: tell %P% about a moment you were proud of [him|her] and didn't say so." },
    { he: 'תודה באיחור: {הודה|הודי} ל%P% על משהו [שעשה|שעשתה] מזמן, ולא הודית [לו|לה] עליו כמו שצריך.', en: "A late thank-you: thank %P% for something [he|she] did long ago that you never properly thanked [him|her] for." },
    { he: 'אם לא היינו נפגשים: איפה היית היום, לדעתך, אם לא הייתם נפגשים? ומה %P% [שינה|שינתה] בך?', en: "If we'd never met: where do you think you'd be today if you hadn't met? And what has %P% changed in you?" },
  ],
  hug: [
    { he: 'חיבוק של 20 שניות: מתחבקים בלי לדבר ובלי לשחרר.', en: 'A 20-second hug: hold each other without talking and without letting go.' },
    { he: 'חיבוק מאחור, עשר שניות, בלי לדבר.', en: 'A back hug for ten seconds, no talking.' },
    { he: '{חבק|חבקי} את %P% ו{אמור|אמרי} תודה על משהו מהשבוע.', en: 'Hug %P% and thank [him|her] for something from this week.' },
  ],
  kiss: [
    { he: 'נשיקה על הלחי – וחיוך.', en: 'A kiss on the cheek — and a smile.' },
    { he: 'נשיקת אסקימו (אף באף).', en: 'An Eskimo kiss (nose to nose).' },
    { he: '{נשק|נשקי} את %P% על כף היד, כמו בסרטים.', en: "Kiss %P%'s hand, like in the movies." },
  ],
  choose: [
    { he: '%P% [בוחר|בוחרת] בשבילך: שאלה או משימה – ו[ממציא|ממציאה] אותה עכשיו.', en: '%P% chooses for you: a question or a dare — and makes it up right now.' },
  ],
};

/* ---------- טקסטים בממשק / UI strings ---------- */
const UI = {
  he: {
    appName: 'בינינו',
    tagline: 'משחק לשניים – לצחוק, להתקרב ולגלות',
    start: 'יאללה, מתחילים',
    whoPlays: 'מי משחק?',
    player1: 'שחקן/ית 1',
    player2: 'שחקן/ית 2',
    namePh: 'שם',
    male: 'פנייה בזכר',
    female: 'פנייה בנקבה',
    save: 'שמירה',
    chooseGame: 'במה נשחק?',
    levelsTitle: 'רמות',
    modes: {
      talk:  { t: 'קלפי שיחה',   d: 'שואלים, מקשיבים, מתקרבים' },
      know:  { t: 'מי מכיר את מי?', d: 'אחד עונה בסוד, השני מנחש' },
      td:    { t: 'אמת או חובה', d: 'גרסה זוגית ונועזת' },
      wheel: { t: 'גלגל המזל',   d: 'מסובבים ומגלים מה יוצא' },
    },
    turnOf: 'התור של %N%',
    next: 'הקלף הבא',
    back: 'חזרה',
    home: 'לתפריט',
    // know-me
    secretFor: 'רק %N% {מסתכל|מסתכלת} עכשיו 👀',
    secretPh: 'התשובה שלך (בסוד)…',
    lockIt: 'נעילה והעברה',
    passTo: 'מעבירים את הטלפון ל%N%',
    imReady: 'אני %N%, {מוכן|מוכנה}!',
    guessPh: 'הניחוש שלך…',
    reveal: 'חשיפה!',
    answerWas: 'התשובה של %P%',
    guessWas: 'הניחוש של %N%',
    judge: '%P%, כמה זה קרוב?',
    exact: 'בול! +2',
    close: 'קרוב +1',
    miss: 'לא בדיוק',
    round: 'סיבוב %A% מתוך %B%',
    results: 'התוצאות',
    playAgain: 'עוד סיבוב',
    knowTitles: [
      [0.8, 'נשמות תאומות 💞'],
      [0.55, 'מכירים בעל פה 😍'],
      [0.3, 'בדרך הנכונה 😊'],
      [0, 'יש עוד הרבה לגלות 😉'],
    ],
    // truth or dare
    truth: 'אמת',
    dare: 'חובה',
    pick: '%N%, מה {בוחר|בוחרת}?',
    done: 'בוצע ✓',
    pass: 'ויתור',
    score: 'ניקוד',
    // wheel
    spin: 'סובבו!',
    wheelLabels: { laugh: 'צחוק', praise: 'הערכה', light: 'קליל', deep: 'עמוק', romantic: 'רומנטי', spicy: 'פיקנטי', truth: 'אמת', dare: 'חובה', hug: 'חיבוק', kiss: 'נשיקה', choose: 'בחירה של %P%' },
    // settings
    settings: 'הגדרות',
    language: 'שפה',
    players: 'שחקנים',
    resetCards: 'איפוס קלפים שכבר הופיעו',
    resetDone: 'הקלפים אופסו',
    spicyGate: 'רמת "פיקנטי" מיועדת למבוגרים בלבד. שניכם מעל גיל 18?',
    yes18: 'כן, שנינו מעל 18',
    no: 'לא',
    needLevel: 'צריך לבחור לפחות רמה אחת',
    install: 'התקנה למסך הבית',
    iosInstall: 'כדי להתקין: לוחצים על כפתור השיתוף ⬆️ בספארי, ואז "הוספה למסך הבית".',
    androidInstall: 'כדי להתקין: לוחצים על תפריט ⋮ בכרום, ואז "התקנת אפליקציה" או "הוספה למסך הבית".',
    desktopInstall: 'פותחים את הקישור הזה בטלפון, ומשם מוסיפים את המשחק למסך הבית:',
    downloadPhone: 'הורדה לנייד',
    share: 'שיתוף',
    copyLink: 'העתקת קישור',
    copied: 'הקישור הועתק ✓',
    installed: 'המשחק הותקן 🎉',
    close_: 'סגירה',
    emptyDeck: 'עברתם על כל הקלפים ברמות האלה! מערבבים מחדש 🔀',
  },
  en: {
    appName: 'Just Us',
    tagline: 'A game for two — laugh, get closer, discover',
    start: "Let's play",
    whoPlays: "Who's playing?",
    player1: 'Player 1',
    player2: 'Player 2',
    namePh: 'Name',
    male: 'He / him',
    female: 'She / her',
    save: 'Save',
    chooseGame: 'Pick a game',
    levelsTitle: 'Levels',
    modes: {
      talk:  { t: 'Talk cards',            d: 'Ask, listen, get closer' },
      know:  { t: 'How well do you know me?', d: 'One answers in secret, the other guesses' },
      td:    { t: 'Truth or dare',          d: 'The couples edition' },
      wheel: { t: 'Wheel of fortune',       d: 'Spin it and see what comes up' },
    },
    turnOf: "%N%'s turn",
    next: 'Next card',
    back: 'Back',
    home: 'Menu',
    secretFor: 'Only %N% looks now 👀',
    secretPh: 'Your answer (secret)…',
    lockIt: 'Lock & pass',
    passTo: 'Pass the phone to %N%',
    imReady: "I'm %N%, ready!",
    guessPh: 'Your guess…',
    reveal: 'Reveal!',
    answerWas: "%P%'s answer",
    guessWas: "%N%'s guess",
    judge: '%P%, how close is it?',
    exact: 'Spot on! +2',
    close: 'Close +1',
    miss: 'Not quite',
    round: 'Round %A% of %B%',
    results: 'Results',
    playAgain: 'Play again',
    knowTitles: [
      [0.8, 'Soulmates 💞'],
      [0.55, 'You know each other by heart 😍'],
      [0.3, 'On the right track 😊'],
      [0, 'Lots more to discover 😉'],
    ],
    truth: 'Truth',
    dare: 'Dare',
    pick: '%N%, what will it be?',
    done: 'Done ✓',
    pass: 'Pass',
    score: 'Score',
    spin: 'Spin!',
    wheelLabels: { laugh: 'Laugh', praise: 'Kind words', light: 'Light', deep: 'Deep', romantic: 'Romantic', spicy: 'Spicy', truth: 'Truth', dare: 'Dare', hug: 'Hug', kiss: 'Kiss', choose: "%P%'s pick" },
    settings: 'Settings',
    language: 'Language',
    players: 'Players',
    resetCards: 'Reset seen cards',
    resetDone: 'Cards reset',
    spicyGate: 'The "Spicy" level is for adults only. Are you both over 18?',
    yes18: "Yes, we're both 18+",
    no: 'No',
    needLevel: 'Choose at least one level',
    install: 'Add to home screen',
    iosInstall: 'To install: tap the Share button ⬆️ in Safari, then "Add to Home Screen".',
    androidInstall: 'To install: tap the ⋮ menu in Chrome, then "Install app" or "Add to Home screen".',
    desktopInstall: 'Open this link on your phone, then add the game to your home screen:',
    downloadPhone: 'Download to phone',
    share: 'Share',
    copyLink: 'Copy link',
    copied: 'Link copied ✓',
    installed: 'Game installed 🎉',
    close_: 'Close',
    emptyDeck: "You've seen every card in these levels! Reshuffling 🔀",
  },
};
