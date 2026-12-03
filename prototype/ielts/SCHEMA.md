# IELTS Academic content schema (Bandsix practice app)

You write ORIGINAL practice content for an IELTS Academic trainer used by German-speaking students
(level: realistic IELTS Academic, aiming at bands 6.5–8; mix of easier and harder questions like the real test).
Never copy or paraphrase real IELTS / Cambridge / British Council / IDP test material. Invent everything:
topics, names, numbers, texts. Texts in English, explanations ("ex") in German (1–2 sentences, explain WHY,
quote the relevant words of the text/script). Never refer to option letters (A/B/C…) in "ex" because options get
shuffled; refer to the content instead.

## File format
Write plain JavaScript (no <script> tags, no imports) to the file path you are given. Only call:

    IELTS_ADD('<type>', [ {item}, {item}, ... ]);

Use double-quoted JS strings or template-free strings; escape quotes properly. The file must parse with
`node --check`. Run `node --check <file>` yourself before finishing.

## Question groups (reading and listening)
Every reading/listening item has `groups`: an array of question groups, shown in order, numbered continuously.

    {k:'mcq',   instr:"Choose the correct letter, A, B, C or D.", qs:[{q, o:[4 options], a:<index>, ex}]}
    {k:'mcq3',  instr:"Choose the correct letter, A, B or C.",    qs:[{q, o:[3 options], a, ex}]}   // listening style
    {k:'tfng',  instr:"Do the following statements agree with the information given in the passage? ...", qs:[{q:statement, a:0|1|2, ex}]}  // 0 TRUE, 1 FALSE, 2 NOT GIVEN
    {k:'ynng',  instr:"Do the following statements agree with the claims of the writer? ...", qs:[{q, a:0|1|2, ex}]}  // 0 YES, 1 NO, 2 NOT GIVEN
    {k:'match', sub:'headings'|'info'|'features'|'endings', instr:"...", opts:["i  Heading text", "ii  ...", ...] or ["A  Name", ...], qs:[{q:"Paragraph B", a:<index into opts>, ex}]}
    {k:'gap',   instr:"Complete the notes below. Write ONE WORD AND/OR A NUMBER for each answer.", limit:1|2|3, qs:[{q:"text with ___ where the answer goes", acc:["answer","accepted variant"], ex}]}

Rules:
- `match` sub: 'headings' = heading per paragraph (opts "i  …", "ii  …"; q "Paragraph B"); 'info' = which paragraph contains a statement (opts are paragraph letters "A", "B", …; q is the statement; letters may be used more than once – say so in instr); 'features' = match statements to people/places/theories (opts "A  Dr Lena Ortiz" …); 'endings' = complete each sentence with the correct ending (opts are endings, 2–3 more than questions).
- Short-answer questions = `gap` whose q is a question followed by " ___", e.g. "What material was used for the first roof? ___".
- `gap`: exactly one `___` per q. `acc` = all acceptable spellings/variants (e.g. ["10.30","10:30"], ["colour","color"], ["15","fifteen"]). The answer must be taken word-for-word from the text/script (reading) or heard in the script (listening), respect the word limit, and be unambiguous (no second word in the text could also fit).
- `match` headings: more headings than paragraphs (2–3 distractors). Matching features/names: options can be used more than once only if instr says so ("You may use any letter more than once.").
- TRUE/FALSE/NOT GIVEN must be clear-cut: FALSE = the text says the opposite; NOT GIVEN = the text says nothing either way. Balance answers (not all TRUE).
- MCQ: exactly one correct option; distractors use words from the text (paraphrase traps). Vary the position of the correct answer.
- Questions within a group follow the order of the text (except headings/matching-information).

## IDs
Use the id prefix you are given (e.g. "mA_" for mock A, "t_" for training) + type + number, e.g. "mA_il1", "t_irtf_2". All ids unique. Mock items get `mock:true`.

## Reading item
    {id, mock?:true, title, text, groups}
- `text`: paragraphs separated by "\n\n". For heading/matching-information tasks, start each paragraph with its letter and a space: "A  First paragraph…" (letter, two spaces).
- Training drills (types irtf, irhd, irgc, irmc): ~350–550 words, 6–8 questions focused on that question type.
- Full passages (type irp): 750–900 words, 13 or 14 questions in 2–3 groups of different kinds (like a real passage).

## Listening item (types il1, il2, il3, il4) — 10 questions each, the full IELTS part
    {id, mock?:true, title, setting, lines:[["Speaker name","voice","text"], ...], groups}
- voices: "airy" (British woman), "glassy" (Australian man), "buttery" (American man), "rounded" (American woman). Prefer airy and glassy (British/Australian), give each speaker one fixed voice.
- Part 1 (il1): everyday conversation between 2 people (e.g. booking, enquiry), ~600–750 words; mostly form/note/table completion (gap, often ONE WORD AND/OR A NUMBER) incl. a spelled-out name ("That's H-A-R-T-L-E-Y") and numbers/dates; maybe 3 mcq3 at the end.
- Part 2 (il2): monologue in an everyday social context (tour guide, radio, induction talk), ~700–850 words; mcq3 + match (e.g. "Which facility …" with options A–G) or gap.
- Part 3 (il3): conversation of 2–3 people in an academic context (students and tutor discussing an assignment), ~750–900 words; mcq3 + match (opinions/features).
- Part 4 (il4): academic lecture monologue, ~800–950 words; note completion (gap, ONE WORD only), maybe a short mcq3 block.
- Natural spoken English with distractors: the speaker first mentions a wrong option, then corrects it ("We were going to meet on the 14th… actually, make that the 16th"). Each answer is said clearly once.
- Lines: split monologues into lines of 1–4 sentences (one speaker per line).

## Writing items
    IELTS_ADD('it1', [{id, mock?, title, prompt, chart}])
- `prompt`: the task wording ("The chart below shows … Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.")
- `chart` one of:
    {type:'bar', unit:"%", labels:["2000","2010","2020"], series:[{name:"Germany", values:[..]}, ...]}  // grouped bars, 2–4 series, 3–6 labels
    {type:'line', unit:"million", labels:[...years], series:[...2–4 series]}
    {type:'pie', title2:"…", parts:[{name, value}], ...}  // optional second pie: {type:'pie', pies:[{title, parts:[{name,value}]}, {title, parts}]}
    {type:'table', columns:["Country","1990","2020"], rows:[["Japan","12","19"], ...]}
    {type:'process', steps:["Raw clay is dug from the ground", "…" (6–10 steps)]}
  Values must be internally consistent (pies sum to 100).

    IELTS_ADD('it2', [{id, mock?, prompt, kind}])   // kind: 'opinion' | 'discussion' | 'problem' | 'advantages' | 'two-part'
- `prompt`: statement + instruction ("To what extent do you agree or disagree?" etc.) + "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."

## Speaking items
    IELTS_ADD('isp1', [{id, mock?, topic, qs:[4 or 5 short questions about a familiar topic]}])
    IELTS_ADD('isp2', [{id, mock?, topic, card:"Describe a …", bullets:["what it was","when …","who …"], last:"and explain why …", follow:["one short rounding-off question"]}])
    IELTS_ADD('isp3', [{id, mock?, topic, qs:[4 or 5 abstract discussion questions linked to the Part 2 topic]}])
- For mocks, isp3 must match the isp2 topic of the same mock.

## Quality bar
- Accurate facts in academic texts (or clearly fictional but plausible; no invented "studies" with fake real names of institutions).
- No German-specific or offensive content; neutral international settings.
- After writing, re-read every question and solve it from the text alone. Fix anything with two possible answers.
