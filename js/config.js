/* Tami Pishha — site content. Every text, link and media path lives here.
   A fact set to null renders as a dashed "X" pill; a media item with `ph` renders as a placeholder. */
window.SITE_CONFIG = {
  brand: {
    he: "תמי פיסחה",
    en: "TAMI PISHHA",
    tagline: "HAIR STRAIGHTENING",
    title: "מומחית להחלקות שיער",
    city: "רחובות"
  },

  contact: {
    phone: "053-3362035",
    phoneIntl: "+972533362035",
    whatsapp: "972533362035",
    instagram: "https://www.instagram.com/tamipishha_hair/",
    facebook: "https://www.facebook.com/tamipishha_hair-654457365015023",
    address: null,
    hours: null,
    waze: null
  },

  // Unknown facts → X pill until Tami confirms them
  facts: {
    years: null,
    duration: null,
    lasts: null,
    prices: null,
    beadMethod: null,
    beadCare: null
  },

  nav: [
    { label: "ההחלקה", href: "#treatment" },
    { label: "חוזרות אליי", href: "#loyalty" },
    { label: "תוספות שיער", href: "#beads" },
    { label: "האקדמיה", href: "#academy" },
    { label: "עבודות", href: "#results" },
    { label: "קצת עליי", href: "#about" },
    { label: "שאלות נפוצות", href: "#faq" },
    { label: "תיאום תור", href: "#booking" }
  ],

  header: { cta: { label: "קביעת תור", wa: "היי תמי, אשמח לקבוע תור" } },

  hero: {
    label: "REHOVOT · HAIR STRAIGHTENING",
    title: "שיער חלק. כמו משי.",
    sub: "מומחית להחלקות שיער, תוספות בשיטת החרוזים וקורסים מקצועיים",
    stats: [
      { value: null, text: "שנות ניסיון" },
      { value: "100%", text: "חלק בהתחייבות" }
    ],
    primary: { label: "לתיאום בוואטסאפ", wa: "היי תמי, הגעתי מהאתר ואשמח לתאם החלקה" },
    secondary: { label: "לקורסים המקצועיים", href: "#academy" },
    before: { src: "assets/img/hero-before-curly", w: 514, h: 700, alt: "לפני: שיער מתולתל של לקוחה, מבט מאחור", pos: "50% 18%" },
    after: { src: "assets/img/hero-after-sleek", w: 514, h: 700, alt: "אחרי: אותה לקוחה עם שיער חלק ומבריק אחרי ההחלקה", pos: "50% 18%" },
    afterLabel: "AFTER"
  },

  treatment: {
    label: "THE TREATMENT",
    title: "ההחלקה",
    media: { src: "assets/img/result-dark-gloss", w: 685, h: 913, small: 480, alt: "שיער כהה, חלק ומבריק אחרי החלקה אצל תמי", pos: "50% 35%" },
    // Set `video: { src: "assets/video/x.mp4", poster: "assets/video/x.jpg" }` to swap the still for a reel
    video: null,
    note: "אפשר להחליף ברילס",
    headline: "החלקה אחת. שיער חלק לאורך זמן.",
    steps: [
      { title: "ייעוץ ובדיקת השיער", text: "בודקות ביחד את סוג השיער ומה מתאים לו." },
      { title: "ההחלקה", text: "עבודה מדויקת, קווצה אחרי קווצה.", fact: { label: "משך הטיפול", key: "duration" } },
      { title: "התוצאה", text: "שיער חלק, רך ומבריק.", fact: { label: "מחזיקה", key: "lasts" } }
    ],
    promise: "100% חלק. בהתחייבות."
  },

  loyalty: {
    label: "LOYALTY",
    title: "חוזרות אליי",
    quote: "אם היא חוזרת אליי 14 שנה, כנראה שאני עושה עבודה טובה",
    by: "תמי",
    years: 14,
    reviewsLabel: "מה הן מספרות",
    reviews: [
      { photo: { src: "assets/img/tami-at-work", w: 514, h: 470, alt: "תמי מחליקה שיער ללקוחה בסלון", pos: "50% 40%" }, caption: "14 שנים ביחד" },
      { text: "שנתיים אחרי ההחלקה האחרונה שלה… ככה אני אוהבת שאתן חוזרות", by: "תמי" },
      { ph: "צילום מסך של המלצה" },
      { ph: "צילום מסך של המלצה" },
      { ph: "צילום מסך של המלצה" },
      { ph: "צילום מסך של המלצה" },
      { ph: "צילום מסך של המלצה" },
      { photo: { src: "assets/img/tami-with-client", w: 514, h: 530, alt: "תמי מחבקת לקוחה בסלון", pos: "40% 30%" }, caption: "יותר ממספרה — זאת האווירה" }
    ]
  },

  beads: {
    label: "BEAD EXTENSIONS",
    title: "תוספות בשיטת החרוזים",
    media: { ph: "תוספות בשיטת החרוזים — לפני/אחרי" },
    headline: "אורך ונפח, בהתאמה אישית.",
    steps: [
      { title: "התאמת גוון ומרקם לשיער שלך" },
      { title: "שיטת החרוזים", fact: { label: "חום או דבק", key: "beadMethod" } },
      { title: "תחזוקה", fact: { label: "כל כמה זמן", key: "beadCare" } }
    ],
    link: { label: "לפרטים בוואטסאפ", wa: "היי תמי, אשמח לפרטים על תוספות שיער בשיטת החרוזים" }
  },

  academy: {
    label: "THE ACADEMY",
    title: "ללמוד מהמומחית.",
    sub: "קורסים והכשרות מקצועיות בהחלקות ובתוספות שיער.",
    courses: [
      { en: "STRAIGHTENING COURSE", he: "קורס החלקות שיער" },
      { en: "BEAD EXTENSIONS COURSE", he: "קורס תוספות בשיטת החרוזים" }
    ],
    details: ["למי זה מתאים", "משך", "מה מקבלים"],
    cta: "לפרטים על המחזור הבא",
    waTemplate: "היי תמי, אשמח לפרטים על {course}",
    media: { ph: "תמונה מהקורס / בוגרות" }
  },

  results: {
    label: "RESULTS",
    title: "עוד מהעבודות.",
    items: [
      { src: "assets/img/result-blonde-sleek", w: 514, h: 913, alt: "שיער בלונד ארוך וחלק אחרי החלקה", pos: "50% 45%" },
      { src: "assets/img/result-dark-gloss-2", w: 685, h: 913, small: 480, alt: "שיער כהה ומבריק אחרי החלקה", pos: "50% 50%" },
      { src: "assets/img/result-sleek-with-tami", w: 514, h: 913, alt: "לקוחה עם שיער חלק ארוך לצד תמי בסלון", pos: "45% 50%" },
      { src: "assets/img/result-brown-reception", w: 685, h: 913, small: 480, alt: "שיער חום חלק ומבריק בסלון של תמי", pos: "40% 55%" },
      { src: "assets/img/result-dark-reception", w: 514, h: 913, alt: "שיער כהה חלק אחרי החלקה, מבט מאחור", pos: "55% 50%" },
      { src: "assets/img/result-dark-cape", w: 514, h: 913, alt: "שיער כהה חלק על גלימה של תמי פיסחה", pos: "55% 45%" },
      { ph: "תוצאה מהאינסטגרם" },
      { ph: "תוצאה מהאינסטגרם" },
      { ph: "תוצאה מהאינסטגרם" },
      { ph: "תוצאה מהאינסטגרם" }
    ],
    more: "לעוד באינסטגרם"
  },

  about: {
    label: "ABOUT",
    title: "קצת עליי",
    portrait: { src: "assets/img/tami-portrait", w: 360, h: 450, alt: "תמי פיסחה, מומחית להחלקות שיער", pos: "50% 30%" },
    side: { src: "assets/img/tami-salon-door", w: 514, h: 425, alt: "תמי פותחת את דלת הסלון בבוקר", pos: "60% 30%" },
    // {years} is replaced by facts.years (or an X pill)
    letter: "אני תמי. כבר {years} שנים שאני מחליקה שיער, ומה שהכי משמח אותי זה לקוחות שחוזרות אליי שנה אחרי שנה. אצלי כל החלקה נעשית בסבלנות ובדיוק, כי השיער שלך מגיע לו.",
    signature: "Tami"
  },

  faq: {
    label: "FAQ",
    title: "שאלות נפוצות",
    items: [
      { q: "כמה זמן מחזיקה ההחלקה?", a: null },
      { q: "האם ההחלקה פוגעת בשיער?", a: null },
      { q: "מתי אפשר לחפוף?", a: null },
      { q: "אפשר להחליק שיער צבוע?", a: null },
      { q: "כמה זמן לוקח הטיפול?", a: null },
      { q: "איך קובעים תור?", a: "שולחים הודעה בוואטסאפ ונמצא יחד זמן שמתאים." }
    ]
  },

  booking: {
    label: "BOOKING",
    title: "השיער שחלמת עליו מחכה.",
    primary: { label: "לתיאום בוואטסאפ", wa: "היי תמי, אשמח לתאם תור להחלקה" }
  },

  float: { label: "וואטסאפ לתמי", wa: "היי תמי, אשמח לקבוע תור" },

  footer: { line: "TAMI PISHHA · HAIR STRAIGHTENING · REHOVOT" }
};
