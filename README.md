# thought-customer (thoughts-angular)

לקוח **Angular 20** לאפליקציית "הגיגים": צפייה בהגיגים, פרטי הגיג, תגובות, לייקים, הרשמה והתחברות, העלאת הגיג, צ'אט AI, ויצירת קשר. האפליקציה בנויה עם **SSR** (רינדור בצד שרת) ומתחברת ל־**API ב־Spring** (ברירת מחדל בקוד: `http://localhost:8080`).

---

## דרישות מקדימות

- [Node.js](https://nodejs.org/) (גרסה תואמת ל־Angular 20 — לרוב LTS עדכני)
- `npm`
- שרת ה־API רץ ונגיש (ראו סעיף "שרת ו־CORS")

---

## התקנה והרצה

```bash
npm install
npm start
```

הדפדפן: **http://localhost:4200/** (ריענון אוטומטי בעת שינוי קבצים).

בנייה לפרודקשן:

```bash
npm run build
```

פלט ב־`dist/thoughtsAngular/`.

הרצת השרת אחרי בניית SSR (כפי שמוגדר ב־`package.json`):

```bash
npm run serve:ssr:thoughtsAngular
```

---

## חיבור ל־API

כל השירותים תחת `src/app/services/` מצביעים על בסיס כמו:

`http://localhost:8080/api/...`

(משתמשים, הגיגים, קטגוריות, גילאים, תגובות, לייקים וכו').

- אם ה־API רץ על כתובת או פורט אחר — צריך לעדכן את ה־`baseUrl` בכל שירות (או בעתיד: קובץ `environment` מרכזי).
- יש **אינטרספטור HTTP** ב־`src/app/interceptors/http-request.interceptor.ts` שמוסיף `withCredentials: true` לבקשות — חשוב לעוגיות / סשן כשהדפדפן והשרת בדומיינים שונים. חלק מהקריאות בשירותים מגדירות זאת שוב במפורש.

**CORS:** השרת חייב לאפשר את מקור הפרונט (למשל `http://localhost:4200`) ולתמוך ב־credentials אם נעשה שימוש בעוגיות.

---

## נתיבים בעמוד (Routing)

מוגדרים ב־`src/app/app.routes.ts`:

| נתיב | תיאור |
|------|--------|
| `/` | דף הבית — רשימת הגיגים |
| `/thoughtDetails/:id` | פרטי הגיג (תיקיית הקוד: `thought-details/`) |
| `/sign-in`, `/sign-up` | התחברות והרשמה |
| `/my-account` | החשבון שלי |
| `/upload-thought` | העלאת הגיג |
| `/add-response` | הוספת תגובה |
| `/contact-us` | יצירת קשר |
| `**` | דף לא נמצא |

צ'אט ה־AI מוטמע בפריסה הראשית (`app` / `home-page`) ולא כנתיב נפרד.

---

## מבנה תיקיות (עיקרי)

```
src/app/
├── add-response/       # טופס תגובה
├── ai-chat/            # רכיב צ'אט AI
├── contact-us/
├── footer/, header/
├── home-page/
├── interceptors/       # אינטרספטורי HTTP
├── models/             # מודלים (DTO וכו')
├── my-account/
├── not-found/
├── services/           # קריאות ל־API
├── sign-in/, sign-up/
├── thought-details/    # דף פרטי הגיג (URL נשאר thoughtDetails)
├── upload-thought/
├── app.config.ts       # הגדרות אפליקציה (HTTP, router, SSR)
├── app.routes.ts
└── app.routes.server.ts  # מצבי רינדור ל־SSR (כולל דינמי ל־thoughtDetails)
```

---

## טכנולוגיות

- Angular 20, TypeScript, RxJS  
- `@angular/ssr` — רינדור בשרת  
- SweetAlert2 — הודעות למשתמש  
- בדיקות יחידה (אופציונלי): `npm test`

---

## Git

אל תשמרו **סיסמאות או Personal Access Tokens** בתוך כתובת ה־`git remote`. אם דלף טוקן — בטלו אותו ב־GitHub והגדירו מחדש אימות (למשל SSH או Credential Manager).

---

## רישיון ופרטים נוספים

הפרויקט מסומן כ־`private` ב־`package.json`. לשאלות סביבת ריצה או פריסה — לפי הסכם עם בעלת הפרויקט.
