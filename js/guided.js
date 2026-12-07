/*
 * ערב מודרך: "סוף סוף יש לנו רגע"
 * לזוגות שנשאבו לשגרה. כ-35 דקות, טלפון אחד שמונח ביניהם.
 *
 * בהשראת: שיטת גוטמן (סקרנות והיכרות), טיפול ממוקד רגש (מהתנהגות לצורך),
 * טיפול זוגי התנהגותי אינטגרטיבי (קבלה + ניסוי קטן), מיקוד תחושתי (מגע בלי מטרה, בהסכמה).
 * זו חוויה זוגית בהשראת הגישות האלה, לא טיפול.
 *
 * איך עורכים: כל צעד הוא אובייקט. he / en = הטקסט, guide = מה שהמנחה אומרת.
 * who: A = השחקן שמתחיל, B = השני, null = לשניהם יחד.
 * אותם סימונים כמו ב-content.js: %N% %P% {זכר|נקבה} [זכר|נקבה]
 *
 * סוגי צעדים:
 *   say     – מסך הנחיה עם כפתור המשך
 *   prompt  – שאלה/הנחיה לשחקן או לשניהם
 *   choice  – בחירה שמסתעפת (opts: go = לאן ממשיכים, light = לעבור קודם דרך קלף קליל)
 *   pick    – בוחרים משפט מתוך רשימה, ואז אומרים אותו בקול
 *   touch   – בחירת מגע בהסכמה + טיימר
 *   input   – כותבים את ההתחייבות לשבוע
 *   end     – סיום
 */

const GUIDE_NAME = { he: 'המנחה', en: 'Your guide' };

const GUIDED_INFO = {
  title: { he: 'סוף סוף יש לנו רגע', en: 'Finally, a moment for us' },
  sub: { he: 'ערב מודרך לשניים · כ-35 דקות', en: 'A guided evening for two · about 35 min' },
  stages: {
    1: { he: 'נראה אם עוד יש לך מושג', en: "Let's see if you still have a clue", min: 6 },
    2: { he: 'משהו שלא יצא לי לספר לך', en: "Something I haven't told you", min: 10 },
    3: { he: 'מה עושה לי חשק להתקרב', en: 'What makes me want to be close', min: 12 },
    4: { he: 'משהו אחד לשבוע הזה', en: 'One thing for this week', min: 5 },
  },
};

function buildGuided() {
  const T = (he, en) => ({ he, en });
  const mix = (arr) => arr.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);

  /* stage 1 – guessing. Addressed to the guesser; %P% is the one being guessed.
     Each card has its own follow-up question for when the guess was a surprise. */
  const GUESSES = mix([
    { q: T('אם פתאום הייתה ל%P% שעה פנויה, ואף אחד לא היה צריך [ממנו|ממנה] כלום, מה [הוא היה|היא הייתה] עושה בה?', 'If %P% suddenly had a free hour and nobody needed anything from [him|her], what would [he|she] do with it?'),
      f: T('ממתי זה מה שבא לך?', 'Since when is that what you feel like?') },
    { q: T('אחרי יום ארוך, מה %P% [היה בוחר|הייתה בוחרת] קודם: חיבוק, משהו מצחיק, עשר דקות של שקט, או שמישהו יכין [לו|לה] קפה?', 'After a long day, what would %P% pick first: a hug, something funny, ten quiet minutes, or someone making [him|her] a coffee?'),
      f: T('מה זה נותן לך באותו רגע?', 'What does that give you in that moment?') },
    { q: T('על איזו שטות קטנה ביומיום %P% [מתעצבן|מתעצבנת] יותר ממה [שהוא מוכן|שהיא מוכנה] להודות?', 'Which tiny everyday thing annoys %P% more than [he|she] would admit?'),
      f: T('מה בדיוק מעצבן שם?', 'What exactly is so annoying about it?') },
    { q: T('איזו מחמאה הכי נוגעת ב%P%: על איך [שהוא נראה|שהיא נראית], על מה [שהוא עושה|שהיא עושה], על איך [שהוא חושב|שהיא חושבת], או על איך [שהוא|שהיא] איתך?', 'Which compliment touches %P% most: about how [he|she] looks, what [he|she] does, how [he|she] thinks, or how [he|she] is with you?'),
      f: T('מתי שמעת ממני מחמאה כזאת בפעם האחרונה?', 'When did you last hear a compliment like that from me?') },
    { q: T('אם %P% [היה יכול|הייתה יכולה] לחזור ליום אחד שלכם ולחיות אותו שוב, איזה יום [הוא היה בוחר|היא הייתה בוחרת]?', 'If %P% could relive one day of yours, which day would [he|she] choose?'),
      f: T('מה היה מיוחד דווקא ביום הזה?', 'What made that day so special?') },
    { q: T('מה %P% [היה עושה|הייתה עושה] השנה, אילו [היה לו|היה לה] האומץ לעשות דבר אחד מטורף?', 'What would %P% do this year if [he|she] had the nerve to do one crazy thing?'),
      f: T('ומה עוצר אותך?', 'And what stops you?') },
  ]).slice(0, 4);
  const guessNodes = GUESSES.flatMap((g, i) => {
    const who = i % 2 ? 'A' : 'B', id = 'g' + i, next = i < GUESSES.length - 1 ? 'g' + (i + 1) : 's1';
    return [
      { id, st: 1, type: 'prompt', who, text: g.q,
        guide: T('{נחש|נחשי} בקול. אחר כך %P% מגלה מה באמת.', 'Guess out loud. Then %P% reveals the real answer.'),
        btn: T('שמענו את התשובה', 'We heard the answer') },
      { id: id + 'c', st: 1, type: 'choice', who,
        text: T('איך הלך?', 'How did it go?'),
        opts: [
          { t: T('קלעתי 🎯', 'Spot on 🎯'), go: next },
          { t: T('הפתעה! 😮', 'Surprise! 😮'), go: id + 's' },
        ] },
      { id: id + 's', st: 1, type: 'prompt', who, go: next,
        text: T('{שאל|שאלי} את %P%: "' + g.f.he + '"', 'Ask %P%: "' + g.f.en + '"'),
        guide: T('הפתעה היא הזמנה להכיר מחדש. תנו לתשובה מקום.', 'A surprise is an invitation to get to know each other again. Give the answer some room.'),
        btn: T('ממשיכים', 'Continue') },
    ];
  });

  /* stage 2 – sentence starters, split at random between the two players (4 each) */
  const STARTERS = mix([
    T('משהו שמעסיק אותי לאחרונה, ולא יצא לי לספר לך…', "Something that's been on my mind lately that I haven't told you…"),
    T('משהו שפעם עשינו יותר, ואני מתגעגע{|ת} אליו…', 'Something we used to do more, that I miss…'),
    T('משהו שקורה בזכותך, ואני לא מודה לך עליו מספיק…', "Something that happens thanks to you that I don't thank you for enough…"),
    T('כשקשה לי, מה שהייתי רוצה [שתבין|שתביני] עליי הוא…', 'When things are hard, what I wish you understood about me is…'),
    T('משהו בך שאני גאה בו, ולא יצא לי להגיד לך…', "Something about you I'm proud of and haven't told you…"),
    T('רגע לאחרונה שבו [היית חסר|היית חסרה] לי, גם כשהיית לידי…', 'A recent moment I missed you, even though you were right there…'),
    T('חלום קטן שלי, שעוד לא סיפרתי עליו לאף אחד…', "A small dream of mine I haven't told anyone about…"),
    T('משהו מביך שקרה לי ושמרתי לעצמי, ועכשיו אני כבר יכול{|ה} לצחוק עליו…', 'Something embarrassing that happened to me that I kept to myself, and can finally laugh about…'),
  ]);

  // a sharing round (stage 2): one shares, the other reflects, then they choose how to go on
  const share = (p, sharer, listener, next, opts) => [
    { id: p, st: 2, type: 'pick', who: sharer,
      text: T('{בחר|בחרי} משפט אחד, ו{השלם|השלימי} אותו בקול אל %P%:', 'Pick one sentence and finish it out loud to %P%:'),
      opts,
      btn: T('סיימתי לספר', "I'm done sharing") },
    { id: p + 'r', st: 2, type: 'prompt', who: listener,
      text: T('עכשיו תורך להקשיב. {אמור|אמרי} ל%P% במשפט אחד מה הבנת. למשל: "אם הבנתי נכון, [אתה מתגעגע|את מתגעגעת] לבקרים שלנו".', 'Now it\'s your turn to listen. Tell %P% in one sentence what you understood. For example: "If I got it right, you miss our mornings."'),
      guide: T('לא מגיבים, לא מתקנים ולא פותרים. המטרה היא ש%P% [ירגיש|תרגיש] שהקשבת באמת. %P% [יכול|יכולה] להוסיף או לדייק.', "Don't respond, correct or fix. The point is for %P% to feel truly heard. %P% can add to it or fine-tune it."),
      btn: T('הבנו אחד את השני', 'We understood each other') },
    { id: p + 'c', st: 2, type: 'choice', who: null,
      text: T('מה קרה כאן?', 'What just happened?'),
      opts: [
        { t: T('גילינו משהו חדש ✨', 'We discovered something new ✨'), go: p + 'n' },
        { t: T('כל אחד צריך משהו אחר ⚖️', 'We each need something different ⚖️'), go: p + 'd' },
        { t: T('זה קצת רגיש כרגע 🤍', "It's a bit sensitive right now 🤍"), go: p + 'x' },
      ] },
    { id: p + 'n', st: 2, type: 'prompt', who: sharer, go: next,
      text: T('{נסה|נסי} להפוך את מה שעלה לבקשה קטנה ומעשית מ%P%.', 'Try turning what came up into a small, practical request to %P%.'),
      guide: T('למשל: "בפעם הבאה שאני חוזר{|ת} הביתה עמוס{|ה}, ישמח אותי אם [תחבק|תחבקי] אותי רגע, ורק אז [תשאל|תשאלי] איך עבר היום."', 'For example: "Next time I come home overloaded, it would make me happy if you hugged me for a moment, and only then asked how my day was."'),
      btn: T('ממשיכים', 'Continue') },
    { id: p + 'd', st: 2, type: 'prompt', who: null, go: next,
      text: T('כל אחד בתורו משלים: "מה שהכי עוזר לי ברגע כזה הוא…"', 'Take turns finishing: "What helps me most in a moment like that is…"'),
      guide: T('שני הצרכים נכונים, ואין פה מי שצודק. בחרו ניסיון קטן אחד שמתחשב בשניכם, לפעם אחת השבוע. למשל: חיבוק קצר כשנפגשים, ואז עשר דקות של שקט.', "Both needs are valid; nobody has to be right. Choose one small experiment that respects you both, just once this week. For example: a short hug when you meet, then ten quiet minutes."),
      btn: T('בחרנו', 'We chose') },
    { id: p + 'x', st: 2, type: 'choice', who: null,
      text: T('תודה ששיתפתם. זה בסדר לעצור כאן רגע. קחו נשימה ביחד.', "Thank you for sharing. It's okay to pause here. Take a breath together."),
      guide: T('אם אחד מכם רוצה לעצור, זה מספיק.', 'If one of you wants to stop, that is enough.'),
      opts: [
        { t: T('ממשיכים', 'Keep going'), go: next },
        { t: T('משהו קליל לפני 🎈', 'Something light first 🎈'), go: next, light: true },
        { t: T('מספיק להערב', "That's enough for tonight"), go: 'end' },
      ] },
  ];

  return [
    { id: 'intro', st: 0, type: 'say', who: null,
      text: T('סוף סוף יש לכם רגע. בואו נצחק קצת, נגלה משהו חדש ונתקרב.\nהניחו את הטלפון ביניכם, שבו איפה שנוח לכם, ונתחיל במשחק ניחושים.', "Finally, you have a moment. Let's laugh a little, discover something new, and get closer.\nPut the phone between you, get comfortable, and we'll start with a guessing game."),
      guide: T('עונים בקול ומקשיבים עד הסוף. בכל רגע אפשר לדלג, להאט או לעצור, ומספיק שאחד מכם רוצה.', 'Answer out loud and listen to the end. At any moment you can skip, slow down or stop, and it only takes one of you to want that.'),
      btn: T('מתחילים', "Let's begin") },

    /* ---- stage 1: guessing (curiosity, laughter) ---- */
    ...guessNodes,

    /* ---- stage 2: opening up (emotion → need, listening) ---- */
    ...share('s1', 'A', 'B', 's2', STARTERS.slice(0, 4)),
    ...share('s2', 'B', 'A', 't30', STARTERS.slice(4)),

    /* ---- stage 3: closeness, desire, touch (consent-based) ---- */
    ...['A', 'B'].map((w, i) => ({
      id: 't3' + i, st: 3, type: 'pick', who: w,
      text: T('{בחר|בחרי} שאלה אחת שנוח לך לענות עליה, ו{ענה|עני} בקול:', 'Pick one question you feel comfortable answering, and answer out loud:'),
      opts: [
        T('מתי לאחרונה הרגשתי [שאתה|שאת] באמת רואה אותי?', 'When did I last feel that you really see me?'),
        T('מתי הכי ברור לי [שאתה|שאת] רוצה אותי?', "When is it clearest to me that you want me?"),
        T('איזה מגע חסר לי ביומיום?', 'What kind of touch do I miss day to day?'),
        T('איך נעים לי שיוזמים איתי קרבה?', 'How do I like closeness to be initiated?'),
        T('מה מושך אותי ב%P%, ולא אמרתי [לו|לה] כבר הרבה זמן?', "What attracts me to %P% that I haven't said in a long time?"),
        T('מה היה הרגע הכי קרוב שלנו החודש, ומה עשה אותו כזה?', 'What was our closest moment this month, and what made it so?'),
      ],
      btn: T('ממשיכים', 'Continue') })),
    { id: 't5', st: 3, type: 'choice', who: null,
      text: T('בא לכם להישאר בשיחה, או לנסות רגע של מגע?', 'Do you want to stay in the conversation, or try a moment of touch?'),
      guide: T('בוחרים רק מה ששניכם רוצים. גם אחרי שמתחילים, אפשר לשנות את הבחירה.', 'Choose only what you both want. Even after you start, you can change your mind.'),
      opts: [
        { t: T('שנינו רוצים מגע 🤲', 'We both want touch 🤲'), go: 't6' },
        { t: T('ממשיכים לדבר 💬', 'Keep talking 💬'), go: 't5b' },
        { t: T('מעדיפים לעצור כאן 🤍', "We'd rather stop here 🤍"), go: 'w1' },
      ] },
    { id: 't5b', st: 3, type: 'prompt', who: null, go: 'w1',
      text: T('כל אחד בתורו משלים: "מה שהכי מקרב אותי אליך זה…"', 'Take turns finishing: "What brings me closest to you is…"'),
      btn: T('ממשיכים', 'Continue') },
    { id: 't6', st: 3, type: 'touch', who: null,
      text: T('בחרו יחד מגע שנעים לשניכם:', 'Choose together a touch you both enjoy:'),
      opts: [T('יד ביד', 'Holding hands'), T('חיבוק ארוך', 'A long hug'), T('יד על הכתף', 'A hand on the shoulder'), T('ליטוף שיער', 'Stroking hair'), T('ראש על הכתף', 'Head on a shoulder')],
      guide: T('שימו לב לתחושה, לא למטרה. אין לאן להגיע. בכל רגע אפשר להגיד:', "Notice the sensation, not a goal. There's nowhere to get to. At any moment you can say:"),
      phrases: [T('ככה נעים לי', 'This feels nice'), T('יותר בעדינות', 'More gently'), T('אפשר להחליף?', 'Can we switch?'), T('בואו נעצור', "Let's stop")],
      btn: T('סיימנו', "We're done") },
    { id: 't7', st: 3, type: 'prompt', who: null, go: 'w1',
      text: T('משפט אחד כל אחד: מה הרגשת?', 'One sentence each: what did you feel?'),
      btn: T('ממשיכים', 'Continue') },

    /* ---- stage 4: one small thing for the week ---- */
    { id: 'w1', st: 4, type: 'prompt', who: null,
      text: T('מה הייתם רוצים שיקרה שוב השבוע, גם בלי לפתוח את המשחק?', 'What would you like to happen again this week, even without opening the game?'),
      guide: T('כל אחד אומר, ואז בוחרים דבר אחד.', 'Each of you says one, then pick a single thing.'),
      btn: T('בחרנו', 'We chose') },
    { id: 'w2', st: 4, type: 'input', who: null,
      text: T('ועכשיו ההתחייבות: מה כל אחד מכם יעשה השבוע כדי שזה יקרה? כתבו מה, ומתי.', "Now the commitment: what will each of you do this week to make it happen? Write what, and when."),
      guide: T('"שיהיה לנו יותר זמן ביחד" הופך ל"בחמישי, אחרי שהבית נרגע, יושבים לקפה בלי טלפונים".', '"More time together" becomes "Thursday, once the house is quiet, coffee with no phones."'),
      ph: T('למשל: בחמישי בערב, קפה בלי טלפונים', 'e.g. Thursday evening, coffee with no phones'),
      btn: T('שומרים 📌', 'Save 📌') },
    { id: 'w3', st: 4, type: 'prompt', who: null,
      text: T('לסיום, כל אחד משלים: "מה שאני לוקח או לוקחת מהערב הזה הוא…"', 'To close, each of you finishes: "What I\'m taking with me from this evening is…"'),
      btn: T('ממשיכים', 'Continue') },
    { id: 'end', st: 5, type: 'end', who: null,
      text: T('תודה על הערב 💞', 'Thank you for this evening 💞'),
      guide: T('אם באמצע הנחתם את הטלפון כי השיחה תפסה אתכם, זה בדיוק העניין.', 'If at some point you put the phone down because the conversation caught you, that is exactly the point.') },
  ];
}

const GUIDED_UI = {
  he: {
    mode: 'ערב מודרך', modeDesc: 'משחק שמלווה אתכם לשיחה אמיתית', featured: 'מומלץ להתחיל כאן',
    both: 'לשניכם יחד', stage: 'שלב %A% מתוך 4', min: 'כ-%A% דק׳',
    disclaimer: 'חוויה זוגית בהשראת גישות טיפוליות (גוטמן, טיפול ממוקד רגש, IBCT, מיקוד תחושתי). לא תחליף לטיפול.',
    start: 'נתחיל?', timer: 'טיימר 2 דק׳', pause: 'השהיה', skip: 'דילוג', commit: 'ההתחייבות שלנו לשבוע', continue_: 'ממשיכים',
  },
  en: {
    mode: 'Guided evening', modeDesc: 'A game that leads you into a real conversation', featured: 'Best place to start',
    both: 'For both of you', stage: 'Stage %A% of 4', min: '~%A% min',
    disclaimer: 'A couples experience inspired by therapeutic approaches (Gottman, EFT, IBCT, Sensate Focus). Not a substitute for therapy.',
    start: 'Shall we?', timer: '2-min timer', pause: 'Pause', skip: 'Skip', commit: 'Our commitment for the week', continue_: 'Continue',
  },
};
