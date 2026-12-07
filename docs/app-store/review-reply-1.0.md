# رد موئل على ملاحظات أبل (Guideline 2.1 - Information Needed)

يُلصق في App Store Connect: في الرد على رسالة المراجعة، وفي خانة **Notes** ضمن **App Review Information**.
ويُرفق معه تسجيل الشاشة من الآيفون.

```
Hello App Review team, thank you for reviewing Mawil. Please find the requested information below. A screen recording from a physical iPhone running the latest iOS is attached.

1. Screen recording
Attached. It starts from launching the app and shows the typical flow: home screen, browsing the law library and opening a law and its articles, asking a legal question in "Ask Mawil" and opening a cited article, the services screen, and the about screen.
This version (1.0) has no account registration or login, no user-generated content shared with other users, and no paid content or purchases.

2. Purpose and target audience
Mawil is an Arabic legal reference app for people in Saudi Arabia (and later the other GCC countries). It helps individuals, employees, business owners and students find and understand laws. The problem it solves: official legal texts are spread across many sources and hard to search. Mawil gathers official Saudi laws and regulations in one place, article by article, and lets users ask questions in plain Arabic and get answers that cite the exact law and article number, so they can verify the text themselves. It provides general legal information, not legal advice, as stated in our Terms of Use (linked from the About screen: https://mawil-app.com/terms).

3. How to access the main features
No login or demo account is needed; all features are available immediately after launching the app.
- Library tab: choose Saudi Arabia, pick any law, and read its articles.
- Home / Ask Mawil: type a question such as "كم مدة الإجازة السنوية للعامل؟" (How long is an employee's annual leave?). The answer cites articles; tap a citation to read the full article text.
- Services tab: shows the legal services categories (lawyers and consultations, legal translation, arbitration, company formation). Requesting a service opens the Mawil website in an in-app browser.
- About: information about Mawil and its sources.

4. External services used
- Anthropic Claude API: generates the answers in "Ask Mawil", grounded only in the law texts retrieved from our database.
- Mawil web backend hosted on Vercel (mawil-app.com): serves the law library and the Ask Mawil API.
- Law texts are taken from public official sources: the Saudi Ministry of Justice legal portal (laws.moj.gov.sa) and the Umm Al-Qura official gazette (uqn.gov.sa), plus published compilations of the laws with their implementing regulations.
- No analytics, advertising or tracking services are used.

5. Regional differences
The app works the same way in all regions. Its content is in Arabic and currently covers Saudi laws.

6. Regulated industry / third-party material
Mawil does not provide legal representation or legal advice and does not act as a law firm. It provides access to public legal texts published by government sources (laws and official gazette publications are public), and AI explanations that cite those texts. Our Terms of Use state that this information is general and is not legal advice, and that professional advice is provided only by licensed specialists. Service requests are handled on our website, where professionals are verified before they are listed.

7. In-App Purchase
None. The app is free and has no purchases or paid features.

Thank you.
```
