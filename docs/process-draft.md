# LedgerLens: design process

> Draft. Items in **[brackets]** need your input or a screenshot. Remove this note before sharing.

**Prototype:** [link] · homepage `index.html`, sample client portal `portal.html`
**Built with:** HTML, Tailwind CSS, a little JavaScript, three.js for the opening lens. Figma for tokens and early layouts. Claude Code as a pair programmer (see section 6).

---

## 1. What I designed for

The brief sets the scene, so here is only how I read it. LedgerLens is bought by an advisory-firm partner and used by a business owner who is not a finance specialist, in a few minutes before an advisor call. I designed for one outcome: the owner can say what deserves attention this month, point to the evidence, and send the advisor a question that carries its own context, without treating an observed change as a confirmed cause.

## 2. Assumptions, task flow and early exploration

**Assumptions** (to confirm with a real firm):

- The firm closes the month and publishes each client's figures. LedgerLens does not connect to bank accounts.
- Each client has one named advisor (in the sample, Ana).
- The comparison that matters is the latest month against the previous one.
- The owner reads English and dollar amounts. Localization is out of scope.

**Task flow.** My first picture of the flow was short: open the month, read the insights, and from an insight reach a place (a page, a drawer or a modal) to send the advisor a comment with its context attached. What I got wrong at first was the starting screen. Looking at the data the brief provides, I gave it three equal priorities: a summary, the insights and the spending by category. Section 3 explains how that changed. The final flow:

1. Overview: see the month and which insight to look at first.
2. Evidence: open an insight, see the comparison period and the categories behind it.
3. Incomplete information: notice the $2,400 payment with an unclear category, already included in the total.
4. Question: draft or adapt a question to the advisor. The period and figures are attached automatically.
5. Confirmation: see what was sent and what happens next, then return to the overview.

**Market references.** I looked at how products in this space present themselves on their websites, mainly to see how a landing page for advisory firms is usually structured and what it leads with:

| Product | What the site leads with |
|---|---|
| Fathom | Reports for advisors and a commentary writer |
| Syft Analytics | Drill-down from a total to the transactions behind it |
| Spotlight Reporting | A downloadable sample report |
| Reach Reporting | Dashboards and a client portal |
| Uncat | Uncategorized transactions passed between accountant and client |
| QuickBooks Finance Agent | AI insights for the owner |

Two things shaped the work: a sample you can explore is a common way to sell to firms, and an uncategorized transaction is a workflow accountants already deal with, which made the $2,400 payment worth its own insight.

**Early exploration.** I started on paper.

![Dashboard options](img/sketch-1-dashboard-options.png)
*Three dashboard layouts: a large panel with four small insight cards; a summary with a chart whose points open a detailed popover; and a summary over a category table with a side panel. The note reads "hover with a detailed popover", an idea that survived as the category breakdown that appears when you hover the spending bar in the evidence drawer.*

![Homepage](img/sketch-3-landing.png)
*Homepage structure: a hero with copy on the left and floating product cards on the right, a value section with two items, a large block for the walkthrough video, and a row of features below it. The shipped homepage keeps this order.*

Then I built the components I expected to need (cards, buttons, badges, inputs, type) in Figma.

**Tokens before screens.** I defined color with Ceni, a tool I built for this kind of project. It creates color palettes, maps them to semantic tokens, lets me test those tokens on sample interface elements, and exports them for use in a design system. It also checks contrast as I map each color. Ceni maps each semantic token (surface, text, border, status, action) to a palette step in light and dark, and shows its contrast against the surfaces it sits on. That gave me three things I relied on later:

- Contrast was checked at the token level before any screen existed, so every text color I used already had a known ratio against its background.
- The same token names live in Figma and in the code (for example `text/tertiary`, `status/warning`, `action/primary`), so a decision made in one place carried over to the other.
- Mapping light and dark, even though only light ships, forced every token to have one clear job. When I later needed a new color, such as the 5% tint behind a badge, it became a new token instead of a one-off hex value.

I prototyped in HTML instead of Figma. I already had the homepage motion in mind, and it was faster to see it working in a browser. HTML also deploys to GitHub Pages. The cost was that layout iteration was slower than in Figma, and the Figma file fell behind the code.

## 3. Alternatives and trade-offs

**Leading with the categories versus leading with the insights.** My first version of the portal opened on the list of categories and how much each one changed in the month, with the insights beside it **[screenshot: first version, as it was then]**. It was complete, and it looked like the data-heavy dashboards I usually design. Rereading the brief, I saw the cost: six categories, two months and their changes put a lot of visual weight on the first screen and pulled attention away from the insights, which is what the brief asks the owner to start from. The owner would have to work out the story from the table on their own.

I moved to progressive disclosure. The overview shows the month and four ranked insights; the category list became evidence that opens from an insight. The trade-off is one extra step to see every category. This was the part I was least sure about, because the data set is small and I was worried the screen would feel empty. So I went back to Figma and to paper, and sketched the overview again:

![Second overview sketch](img/sketch-2-overview.png)
*Sketched while reworking the overview. The three groups from the first version (categories with month and change, insights, summary) are reordered: a short summary with spending, revenue and one bar on top, a row of four insight cards below, and the categories moved out of the first screen. The shipped overview follows this sketch closely.*

It ended up easier to read.

**A chat with the advisor versus a single question.** My first idea for reaching the advisor was a chat. I dropped it because a chat suggests the advisor will answer right away, and the brief only asks for a way to send the advisor a question with its context. How and when the advisor replies is not described, so I did not design it. The confirmation states what happens next instead: Ana reviews the records, her reply appears in LedgerLens, and until then the causes stay unconfirmed.

**The category table.** I considered separate November and December columns, each with a bar. I chose one row per category with two bars instead: one for December, one for November, on the same scale across all rows. Each row then answers two questions: how big this category is compared with the others, and how it changed from last month.

**One drawer per insight versus one drawer with anchors.** Every insight is backed by the same evidence, so separate drawers would repeat the same table four times. I kept one drawer, titled "Evidence behind the spending change". Each card opens it at its own part: the spending vs. revenue comparison, the $2,400 payment, the Other category or Software. The section is highlighted briefly so the eye lands in the right place.

**The 59% bar.** On the overview, a bar shows spending as a share of revenue. In review it was unlabeled and read like a profitability score. I considered removing it. I kept it and added a label and the comparison: "Spending as a share of revenue · November: 51%".

## 4. Final hierarchy, language and visual decisions

**What the owner should look at first.** The brief asks for a small set of insights whose relative importance the owner can understand, and warns against turning every change into an urgent alert. So each insight carries a priority, on one scale, worded as an order of reading:

- **Review first**: spending grew faster than revenue (+$14,000, +21.9% vs. +$7,000, +5.6%). This is the signal: the gap between the two lines.
- **Check next**: a $2,400 payment in Other has an unclear category. It is incomplete information that affects the main signal, already included in the total.
- **For context**: Other is over 40% of spending; Software rose 50%. They are true and useful, but they need no action.

The labels describe an order of reading, not a level of danger, and red is not used anywhere in the insights. I put the spending-versus-revenue gap first because it is the change an owner most needs to see: costs are growing faster than income. The $2,400 payment comes second because it is a detail inside that change, not a separate problem. This order is my judgment, not something I verified; it is the first thing I would check in interviews with owners.

**Language for someone who is not a finance specialist**

- Dollars first, percentages second: "+$14,000 · +21.9%".
- Every number comes with its comparison: "vs. November: $64,000". The page title says "Your December 2026, compared with November 2026".
- Spending and revenue bars share one dollar scale (revenue is drawn at half the length of spending). Percentages of different bases would make spending look four times worse instead of two.
- The drawer separates "What we know" from "What we don't know yet: why these categories increased. Ana hasn't reviewed the causes yet."
- Plain words: "unclear category", "already included in the total", "Ask Ana about this".

**What goes into the question and what doesn't**

- **Included automatically:** the period (Dec 2026 vs. Nov 2026), spending and revenue for both months, the largest increases (Other +$6,000, Contractors +$4,500), and the $2,400 payment that needs a category, already in the total.
- **Suggested question:** "December spending rose $14,000 (+21.9%). Can you review the Other category and confirm the $2,400 payment without a clear category?" It states a fact and asks; it does not guess a cause.
- **Left out:** any cause the owner might assume, profitability conclusions, account or transaction-level detail, and the insights marked For context.
- **Why a fixed set:** to keep the prototype simple, the attached context is the same for every question. In a next version the owner would choose what to attach, including the For context insights, and see exactly what the advisor will receive before sending.

**Confirmation.** After sending, the owner sees their question, a note that the figures were attached, and "What happens next": Ana reviews the records, her reply appears in LedgerLens, and until then the reasons stay unconfirmed. Reopening shows the question already sent instead of an empty form, so it is hard to send the same question twice by accident. Back on the overview, the insight shows "Question sent to Ana". The portal says on every screen that it is a sample and nothing is sent.

**Color.** Lime is the brand color, not an interface color. It marks the brand where people meet it: the homepage's main actions, the walkthrough video, its closing card and the favicon. Inside the portal I kept it out on purpose. In finance, green reads as "good", and the product should not color a change as good or bad before the advisor has reviewed it. The portal stays neutral, so the little color it uses always means something: amber and blue for priority, purple and gray for the charts.

**Two primary buttons**

- On the homepage, the main actions use the lime brand button. It belongs to the marketing page and sits well against the warm green of the hero photo.
- In the app, the primary action is an inverted neutral: near-black in light mode. The status token for success is green, and a lime action button next to it would blur "this is an action" with "this is fine". Lime also cannot carry text on white (about 1.2:1 contrast); it only works as a background with dark text (about 17:1) or on dark surfaces.

**Typography.** Stack Sans Text throughout the app, in four styles defined in Figma: H1 32 Medium, H2 21 Light, B1 16 Regular, B2 14 Regular. Three reasons:

- It has true tabular figures. With tabular numerals on, "111111" and "000000" render at the same width (checked in the browser), so values line up in the category table.
- It is neutral enough not to compete with the data.
- The "1" is clearly different from a lowercase "l". The lowercase "l" and capital "I" are nearly identical, as in most grotesques, but that pair barely appears in this content.

I wanted a typeface that was sober, simple and legible, and I avoided the usual defaults such as Inter so the product would not look like every other dashboard. Given the deadline, I did not compare alternatives or test the Headline and Notch cuts of Stack Sans, and I spent my type decisions on the app rather than the homepage.

I started from a modular scale (base 18, ratio 1.309) but left it for the app: its steps jump too far for a dense screen. The app uses four sizes instead: 32, 21, 16 and 14 px. Stack Sans runs large and heavy compared with most sans-serifs, so the 21 px headings use the Light weight to sit at a similar visual weight. The font is from Google Fonts. It has no italic, which I did not plan to use. The tabular figures were a happy discovery after choosing it, not the reason I chose it.

**Known typography risks:** Light at 21 px is thin on a light background, and most secondary text is 14 px, which is small on a phone.

**Homepage.** Competitors' sites are plain and look alike, so I treated motion as the way to stand out: a firm comparing vendors should remember this one even without knowing what "motion design" is. The hero image is AI-generated (Higgsfield), not a real person. It stands for the buyer looking toward what they need; I tried a few other images, but this composition fit the idea of focus best. The name LedgerLens suggested focus, so the hero uses a lens motif. A short lens opening (under one second), then the focus moves over the headline and the three product cards, which blur everything outside it. Then the page explains who it is for, how a month works (a video that starts from the month-end spreadsheet and turns into the portal), what reaches the firm, and what LedgerLens does not do. The motion is skipped for people who prefer reduced motion, and the lens gives up after 1.5 s if three.js has not loaded.

## 5. Checks

All checks are my own review; I did not test with other people. Where I measured something, the number is below.

**The brief's scenario, step by step**

1. The owner opens the portal and sees "Your December 2026, compared with November 2026". The first card, marked Review first, says spending grew faster than revenue.
2. They open it. The drawer opens on the comparison: spending +$14,000 (+21.9%) against revenue +$7,000 (+5.6%), with the period in the subtitle.
3. They scroll to the categories. Other has the largest increase, and its note says "1 payment without a clear category". Expanded, it shows $31,600 classified and $2,400 with an unclear category, already included in the Other total. From the overview, the Check next card opens the drawer right at that payment.
4. They choose "Ask Ana about this". The suggested question appears in the field; they can use it or write their own. Sending an empty field shows an error.
5. They send. The confirmation shows the question and what happens next. "Back to overview" returns to the same card, now marked "Question sent to Ana".

**Exceptions:** the incomplete-information state (the $2,400 payment), an empty question, and reopening after sending.

**Responsive.** Checked at 1280 px and at 390 px. On a phone, the four smaller categories collapse behind "Show 4 smaller categories", action buttons stack full width, and the homepage hero shows a product card that is otherwise beside the photo. **[Add before/after screenshots. Tablet width not checked separately.]**

**Accessibility**

- **Keyboard and focus:** every card, the drawer and the dialog work from the keyboard. Esc closes the drawer and returns focus to the card that opened it, including when the drawer was opened from a direct link. The homepage has a "Skip to content" link, and the mobile menu closes with Esc.
- **Contrast:** the lightest body text (tertiary) is 5.9:1 on white, and the suggested-question text is 5.4:1. Priority badges use the status token for text with a 5% tint behind it: 4.3:1 in light mode, just under AA for 14 px text. This is a known gap to fix at the token level.
- **Color vision:** I avoided relying on red against green anywhere in the insights, the pair most color-blind people confuse. Priority uses amber and blue, and the charts use purple against gray. I checked the palette with a color-blindness module I am adding to Ceni, and every semantic token was tested for contrast against the theme's background colors (section 2).
- **Meaning without color:** priority always has a text label and an icon. Bars are decorative and every value is also written as text. The 59% bar has a text alternative.
- **Motion:** reduced motion turns off the lens, the focus tour, growing bars and counters. The evidence drawer never animates its numbers, because it is where the owner reads and checks them.
- **Screen readers:** values in the portal appear complete instead of counting up, so a screen reader never reads a half-counted figure.

## 6. Iterations, and how I used AI

**Changes made after checking**

- From a dense dashboard to progressive disclosure (section 3).
- Insight cards that open the drawer at their own evidence. Before, all four opened the same view, which made the cards feel interchangeable.
- One dollar scale for spending and revenue, which earlier had two different scales on different screens.
- Labels: "Missing information" became "Check next", so priority stays on one scale. "Almost half" became "over 40%", which is more exact and less alarming.
- No entrance animation in the evidence drawer. It delayed reading.
- The opening lens shortened from about 4 s to under 1 s, and the focus tour from 3.2 s to 1.6 s.

**How I directed and checked the AI.** I used Claude Code to write and refactor the HTML, run reviews against the brief, and test the prototype in a scripted browser (keyboard paths, focus return, mobile width, contrast ratios). I also used it to write the prompt for a technical drawing of a camera, generated with GPT, which became the 3D lens; the hero image came from Higgsfield. The very first homepage was a one-line prompt to get the code started, which is why it was aimed at the wrong audience. I checked each output by eye, in the browser inspector and in the code, including whether the semantic tokens were actually used. I rejected work that fell short, for example several animations that were too slow. Other times I overruled it:

- It darkened the badge text to pass contrast. I rejected that and set the rule: status token for text, the same token at 5% for the background.
- It proposed removing the 59% bar. I accepted at first, then reverted it and asked for a label instead.
- The entrance animations also ran inside the evidence drawer. I had them removed there.
- It used text arrows ("←", "→") as icons. I required SVG icons.
- I found that drawer highlights were stacking up when it reopened, and had it fixed.

## 7. Limitations and next steps

**Limitations**

- Sending is simulated. Reloading the page resets the "question sent" state.
- Only the light theme ships, although the tokens exist for dark.
- Priority badges sit at 4.3:1 contrast in light mode (section 5).
- The spending-to-revenue bar edges toward a profitability reading, which the brief does not ask for. **[to review: keep with its label, or remove]**
- Time: about 7.5 hours over three days.
- The Figma file has the tokens and the main components, but not every screen. The HTML prototype is the source of truth.
- No research with owners or advisors. The order of the insights is my own judgment.
- The context attached to the question is fixed. Next, the owner would pick which insights and figures to attach.

**Next research question.** When owners read "What we know / What we don't know yet", do they actually keep an observed change separate from a cause, or do they still write causes into their questions?

**Proposed measures** (to test, not results)

- **Task accuracy:** in a moderated session, the share of owners who correctly state the comparison period and the two headline changes after one minute on the overview.
- **Evidence findability:** time and clicks from the overview to the $2,400 payment, with and without the Check next card.
- **Question clarity:** score each sent question on three points: cites the period, cites at least one figure, asks instead of asserting a cause.

**One success metric for the firm:** the share of advisor calls where the client's question arrived before the call with the figures attached, and the advisor rates it as useful for preparation.
