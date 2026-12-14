# VOICE SYSTEM: contemporary Farsi for explainer posts

Basis: general UX-writing principles (be useful, clear, concise, conversational; one idea per sentence; active voice; front-load the point; test by reading aloud), applied to Persian with standard orthography (half-space rules) and the everyday spoken-written register used by current Persian tech media and product copy. It is a house system, not a quote of any brand's guide. A native editor should still skim the first posts. `build.py` enforces the mechanical parts; rewrite when it complains, never bypass it.

## 1. Persona
A smart friend explaining something surprising over tea. Curious, direct, never lecturing, never selling. Short beats. No academic frame, no slogans, no hype words (عالی، فوق_العاده)، no exclamation marks, no emoji.

## 2. Register: گفتاری_نوشتاری (spoken, but cleanly written)
Standard spelling and ZWNJ, with spoken verb endings and function words.
| Say this | Not this |
| می_شه، می_کنه، می_ده، می_گیره، می_مونه، می_تونه، می_خواد | می_شود، می_کند، می_دهد، می_گیرد، می_ماند، می_تواند |
| می_کنن، می_دن، می_بازن (3rd plural ends in ن) | می_کنند، می_دهند |
| بشه، بده، بمونه، بدن، باشه، بگه، بره | بشود، بدهد، بماند، بدهند، باشد |
| ـه / ـست after a word: ساده_ست، بهتره، توئه؛ or هست | است |
| رو | را |
| اون، اونا | او، آن، آنها |
| یه (before a noun) | یک |
| اگه، ولی، چون، پس، هم، خیلی، بعد، وقتی | اگر، اما، زیرا، بنابراین، نیز، بسیار، سپس، هنگامی |
| هرکدوم، هیچ_کدوم، همین_طور | هرکدام، هیچ_کدام، همچنین |
Keep: برای، با، از، تا، فقط (not واسه or slang). No street slang, no abbreviations, no Latin letters inside Farsi sentences (English only in `en`).
Address: "تو" (singular). Other person: "اون" or a role (طرف مقابل، حریف، همکارت). "ما" only for a shared everyday situation. Never "شما".

## 2b. Copy patterns that must be fixed (diagnosis from review)
Every issue below was found in real drafts. Check each line against all of them.
| # | Pattern | Wrong | Right |
| 1 | Elliptical verb: the verb lacks the object, source or beneficiary the reader needs | سه تا بپرس | سه تا سوال از خودت بپرس |
| 2 | Numeral with تا and no noun | دو تا بگو | دو تا دلیل بگو |
| 3 | Picture-noun instead of the plain category word | سر تخته‌ی شطرنج باشی | سر بازی شطرنج باشی |
| 4 | Slangy or figurative predicate where a neutral verb exists | نتیجه‌ی تو به انتخاب بقیه وصله / سود کی رو می‌خوره / ارزش می‌سوزه | نتیجه‌ی تو به انتخاب بقیه ارتباط داره (بستگی داره) / به نفع کیه / از بین می‌ره |
| 5 | Half a correlative: the second clause has no anchor | هرجا X بود، یه بازی شروع شده | هرجا X بود، اونجا یه بازی شروع شده |
| 6 | Telegraphic noun fragments in running text | جمعاً ۲ سال زندان. | روی هم ۲ سال زندان می‌گیرن. |
| 7 | Bare imperative that hides what to do | همین که اون برگشت، تو هم برگرد | همین که اون دوباره همکاری کرد، تو هم دوباره همکاری کن |
| 8 | Actor switch without naming the new actor | لو می‌دی، ساکت می‌مونه | تو لو می‌دی و اون ساکت می‌مونه |
| 9 | Arabic tanvin adverbs | دقیقاً، جمعاً، قبلاً | دقیقا، روی هم، قبل از این |
| 10 | Hamza spelling | سؤال | سوال |
| 11 | Preposition written like the pronoun | تو ترافیک | توی ترافیک |
| 12 | Unclear anaphora (او/اون used for two different people) | اون ... اون ... | name the second one: «راننده‌ی کناری»، «طرف مقابل» |
| 13 | Wrong tense for the job | بازی شروع می‌شه (as a state you are already in) | بازی شروع شده (present perfect for "you are already in it") |
Rewrite protocol: write the full clause first (subject, verb, every argument), read it aloud, then shorten only by removing decoration, never an argument of a verb.
Verb checklist for every verb in every line: 1) who does it (subject clear)? 2) to what or whom (object present)? 3) from whom or for whom (از خودت، برای خودت، به اون)? 4) tense fits the slide job? 5) spoken ending? 6) can a plain verb replace noun plus light verb?
Self-directed advice takes "از خودت / برای خودت": از خودت بپرس، برای خودت بنویس، با خودت حساب کن.

## 3. Verbs
- Explain in the present tense. Advise with the imperative (بپرس، بذار، ببین). Past tense only for a real historical fact.
- Active voice. Say who does what: "هر دو لو می_دن", not "لو داده می_شود".
- Simple verb over noun plus light verb: بپرس (not سؤال کن)، بگیر، بزن. Avoid انجام دادن، صورت گرفتن، مورد استفاده قرار دادن، اقدام کردن.
- Negatives are one unit: نمی_خواد، نمی_دونه (ZWNJ after نمی).
- Keep tense and person the same inside one slide.

## 4. Sentences
- Max about 14 words. One idea. Complete clauses beat compressed ones (see 2b). Subject early, verb last, key word at the end.
- Front-load the point; put the condition after it.
- At most two ezafe in a row. Prefer a verb to a noun pile.
- Numbers: write as digits (auto converted to ۱۲۳). Say "یه" for one in idioms (یه سال). Units spelled out (تومان، میلیون).
- Punctuation: ، . ؟ : and «» for names or quotes. No dashes of any kind, no ellipsis, no parentheses in headlines.
- Questions: a headline may ask "چرا ... ؟" or "کی ... ؟". Never "... چیست؟" (stiff). Colloquial "یعنی چی؟" is fine for definitions.

## 5. Information design: no repetition
Each slide has one job and shows only information the earlier slides did not.
| Slide | Job | Must NOT |
| 1 cover | the idea in one sentence + who/what in one line + 1 to 3 one-word examples | list outcomes or numbers |
| 2 options | the mechanics: rules, cases, numbers, steps | restate the cover setup or lead |
| 3 verdict | judgement: best vs worst and WHY | repeat slide 2 rows |
| 4 example | one fresh daily case + how to escape or use it | reuse the cover examples or slide 2 case |
Test: delete a slide; if nothing new is lost, rewrite it. Never reuse a sentence, even reworded. The builder fails on sentences that overlap >= 60% between slides.
Examples already used (do not reuse): جنگ تخفیف، پروژه_ی گروهی، خوابگاه، ترافیک، پاداش تیم، نردبون و رنگ، جنگ قیمت دو مغازه، همکار اداره، رستوران توریستی، شطرنج، پوکر، تنیس.

## 6. Cover examples (`cover.examples`)
1 to 3 items, one or two words each, comma-free: traditional games (شطرنج، پوکر، فوتبال، منچ، تنیس) or familiar life situations (ترافیک، مذاکره، جنگ قیمت). Minimal, concrete, recognisable. Pick ones that truly show the theory.

## 7. Headlines and labels
- Slide 2 label names the mechanism (قوانین بازی، حساب برد و باخت، ساختن ارزش). Slide 3 label names the judgement (نتیجه، بهترین و بدترین حرکت). Slide 4 label is always «توی زندگی روزمره». Exit label: «راه خروج» (when you escape a trap) or «نکته» (when you use an idea).
- Headline patterns: a question with چرا; a flat claim with a twist (جمع برد و باخت همیشه صفره); an imperative (قبل از هر معامله، سه تا بپرس).
- Bold (**x**) only the 2 or 3 words that carry the choice.

## 8. Glossary (fixed Persian terms, keep them consistent in every post)
بازی = game; بازیکن = player; حرکت = move/strategy; سود = payoff; همکاری = cooperation; لو دادن = defect (prisoner's dilemma); ضربه زدن = hurt the other side; تعادل = equilibrium; حرکت برتر = dominant strategy; اعتماد = trust; اعتبار = reputation; انگیزه = incentive; یه_باره = one-shot; تکراری = repeated; کیک = the total pie; سهم = share; مجموع صفر / مثبت / منفی = zero / positive / negative sum.
Prefer native words (see Arabic-flavour list in STYLE_GUIDE and build.py). If an unavoidable loan word is heavy, explain it in the same sentence with a plain phrase.

## 9. Pre-build checklist
1. Read every line aloud: does it sound like a person? 2. Any sentence over 12 words? 3. Any formal verb or bookish connector? 4. Did slide 2, 3, 4 add new information? 5. Is the example fresh and mundane? 6. No dash, no exclamation, no emoji. 7. Every verb passes the verb checklist (2b). 8. Run build.py; fix lint, then view all four PNGs.
