// Mock test A – IELTS Academic Listening (Parts 1–4, 40 questions). Original content.

IELTS_ADD('il1', [
{
  id: "mA_il1", mock: true,
  title: "Booking a sailing course",
  setting: "A man phones a sailing school to book a place on a beginners' course.",
  lines: [
    ["Jess", "airy", "Good morning, Harbourview Sailing School, Jess speaking. How can I help?"],
    ["Daniel", "glassy", "Oh, hi. I'm ringing about your beginners' course. I saw it advertised and I'd like to sign up, if there are still places left."],
    ["Jess", "airy", "Lovely. Were you thinking of the weekday evening course or the weekend one?"],
    ["Daniel", "glassy", "The evening one, I think. I work during the day, and my weekends are usually pretty full anyway."],
    ["Jess", "airy", "No problem. I'll just take a few details first. Can I have your name, please?"],
    ["Daniel", "glassy", "Yeah, it's Daniel Fenwick."],
    ["Jess", "airy", "And could you spell the surname for me?"],
    ["Daniel", "glassy", "Sure. It's F-E-N-W-I-C-K."],
    ["Jess", "airy", "Thanks. Right, the evening course. We've got one starting on the ninth of June... oh, hang on, I'm sorry, that one's just filled up. The next one begins on the sixteenth of June. Would that suit you?"],
    ["Daniel", "glassy", "The sixteenth is fine, yes."],
    ["Jess", "airy", "Great. It runs on Tuesday and Thursday evenings, from six until half past eight, over four weeks. So that's eight sessions altogether."],
    ["Daniel", "glassy", "And how much does it cost? I'm sure the website said three hundred and eighty pounds."],
    ["Jess", "airy", "Ah, that's the price of the weekend course, because the sessions there are a lot longer. The evening course is three hundred and forty pounds, and that includes all the equipment."],
    ["Daniel", "glassy", "Oh, that's a bit better than I expected, actually."],
    ["Jess", "airy", "Can I take your address?"],
    ["Daniel", "glassy", "It's 27 Kestrel Road. Kestrel, like the bird. That's in Westbury."],
    ["Jess", "airy", "Lovely. And a contact number?"],
    ["Daniel", "glassy", "My mobile is 07931 448 205."],
    ["Jess", "airy", "Thanks. Now, about what to bring. We provide wetsuits, buoyancy aids and helmets, so you don't need to buy anything. Some people like to bring their own sailing gloves, but that's entirely up to you. The one thing you really must bring is a towel, and a change of clothes as well, because believe me, you will get wet."],
    ["Daniel", "glassy", "Ha, I'm sure. OK."],
    ["Jess", "airy", "Next, we ask everyone this. Do you have any medical conditions our instructors should know about?"],
    ["Daniel", "glassy", "Well, I broke my wrist a couple of years ago, but that's completely healed now, so it's not a problem. The only real thing is that I've got asthma. It's quite mild, but I always carry an inhaler."],
    ["Jess", "airy", "OK, I'll put down asthma. Just keep the inhaler in the waterproof bag on the boat and the instructor will know where it is."],
    ["Daniel", "glassy", "Will do."],
    ["Jess", "airy", "And just for our records, how did you hear about us? Was it through our website?"],
    ["Daniel", "glassy", "Not really. A friend at work mentioned you ages ago, but I never did anything about it until I saw your advert in the local newspaper last week."],
    ["Jess", "airy", "Oh good, it's nice to know that the advert's working. Have you got any other questions?"],
    ["Daniel", "glassy", "A few practical ones, yeah. Where's the best place to park?"],
    ["Jess", "airy", "Well, our own car park is tiny, and it's really just for the instructors. There's the public car park on the seafront, but that's very expensive in summer. Most of our students leave their cars at the supermarket on Mill Lane. It's free after six, and it's only a five-minute walk from there."],
    ["Daniel", "glassy", "Perfect. And what happens if the weather's bad? Do you cancel?"],
    ["Jess", "airy", "If it's only raining, we go out anyway, because you're wet in any case. But if the wind's too strong, we don't cancel and we don't move it to the weekend either. Instead we run a theory class in the clubhouse, things like knots, safety rules and reading the weather."],
    ["Daniel", "glassy", "That sounds useful. Is there anything I need to do before the first evening? Do I pay a deposit now?"],
    ["Jess", "airy", "No, there's no deposit. You can pay the full amount on the first evening. And we expect you to be able to swim fifty metres, but we don't test you on that. What you do need to do beforehand is fill in our online health form. I'll email you the link today."],
    ["Daniel", "glassy", "Great. Thanks very much for your help."],
    ["Jess", "airy", "You're welcome, Daniel. See you on the sixteenth!"]
  ],
  groups: [
    { k: 'gap', instr: "Complete the form below. Write ONE WORD AND/OR A NUMBER for each answer.", limit: 1, qs: [
      { q: "Name: Daniel ___", acc: ["Fenwick"], ex: "Der Name wird buchstabiert: „F-E-N-W-I-C-K“." },
      { q: "Course start date: ___ June", acc: ["16", "16th", "sixteenth"], ex: "Der Kurs am 9. Juni ist voll („that one's just filled up“), der nächste beginnt „on the sixteenth of June“." },
      { q: "Price of evening course: £___", acc: ["340"], ex: "380 Pfund kostet der Wochenendkurs; „The evening course is three hundred and forty pounds“." },
      { q: "Address: 27 ___ Road, Westbury", acc: ["Kestrel"], ex: "„It's 27 Kestrel Road. Kestrel, like the bird.“" },
      { q: "Must bring: a ___ and a change of clothes", acc: ["towel"], ex: "Handschuhe sind freiwillig („entirely up to you“); Pflicht ist: „The one thing you really must bring is a towel“." },
      { q: "Medical condition: ___", acc: ["asthma"], ex: "Das Handgelenk ist „completely healed“ und zählt nicht; „The only real thing is that I've got asthma.“" },
      { q: "Heard about the school from: an advert in the local ___", acc: ["newspaper"], ex: "Ein Kollege hatte die Schule erwähnt, angemeldet hat er sich aber nach der Anzeige: „your advert in the local newspaper“." }
    ]},
    { k: 'mcq3', instr: "Choose the correct letter, A, B or C.", qs: [
      { q: "Where does Jess say most students park?", o: ["in the sailing school's car park", "in the public car park on the seafront", "at a supermarket nearby"], a: 2, ex: "Der eigene Parkplatz ist für die Lehrer, der am Strand ist teuer; „Most of our students leave their cars at the supermarket on Mill Lane.“" },
      { q: "What happens if the wind is too strong?", o: ["The session is moved to the weekend.", "The students have a lesson indoors.", "The session is cancelled and refunded."], a: 1, ex: "„we don't cancel and we don't move it to the weekend either. Instead we run a theory class in the clubhouse“." },
      { q: "What must Daniel do before the first session?", o: ["complete a form online", "pay a deposit", "pass a swimming test"], a: 0, ex: "Es gibt keine Anzahlung und keinen Schwimmtest; „What you do need to do beforehand is fill in our online health form.“" }
    ]}
  ]
}
]);

IELTS_ADD('il2', [
{
  id: "mA_il2", mock: true,
  title: "Volunteer induction at a nature reserve",
  setting: "A warden welcomes new volunteers at Larkfield Nature Reserve.",
  lines: [
    ["Martin", "glassy", "Good morning, everyone, and welcome to Larkfield Nature Reserve. My name's Martin, and I'm the senior warden here. Thanks for giving up your Saturday morning. I'll start with a bit of background and then go through how volunteering works."],
    ["Martin", "glassy", "A lot of visitors assume that the reserve used to be farmland, and it's true that sheep grazed along the edges for a while. But the lakes you'll see this morning only exist because this whole site was a gravel quarry until 1987. When the digging stopped, the pits filled with water, and nature did the rest."],
    ["Martin", "glassy", "Today the reserve covers about sixty hectares, with three lakes, areas of reed bed and a strip of woodland along the stream. More than a hundred and forty species of bird have been recorded here, and in winter we sometimes see otters, if you're very patient."],
    ["Martin", "glassy", "Now, what will you actually be doing? In previous years, most of our volunteer effort went into building paths, and we're quite proud of them. As for visitors, we already get more than enough, so we're not trying to attract more people. This year, the priority is getting rid of an invasive plant, Himalayan balsam, which is spreading along the stream and pushing out the native flowers."],
    ["Martin", "glassy", "A few rules. We supply gloves and boots, so please don't feel you have to buy anything. There's no minimum commitment either. Come once a month or every week, whatever suits you. But there is one thing we're strict about: nobody uses the cutting tools until they've done the safety session. That runs on the first Saturday of every month."],
    ["Martin", "glassy", "Lunch. I'm afraid we can no longer provide lunch, so please bring your own. People often ask whether volunteers get a discount at the café. We did ask, but the answer was no. What we can offer is free tea and coffee in the volunteer hut, all day."],
    ["Martin", "glassy", "We also rely on you to record any interesting wildlife you see. There's still an old notebook in the hut, but we don't use it any more, so please ignore it. And please don't email me your sightings, because my inbox can't cope! We now ask everyone to log sightings using the reserve's app on their phone. It sends the data straight to our database."],
    ["Martin", "glassy", "Please remember that the reserve is open to the public every day, so you'll often be working alongside visitors. Be friendly, and answer their questions if you can. If anyone gets injured, every team leader is a trained first aider, and there's a first aid kit in each building."],
    ["Martin", "glassy", "Right, let me tell you about some of the places you'll be working in. First, the Heron Hide, which is the wooden building on the east bank. People often tell me it has the best view of the lake, but to be honest, I think the view from the Willow Hide is far better. The important thing about the Heron Hide is that it's closed to the public from March to June, during the nesting season, so the birds aren't disturbed."],
    ["Martin", "glassy", "Then there's the boardwalk across the marsh. We built it last year, and it's wide and completely flat, so people in wheelchairs can get right down to the water's edge. It's one of our most popular features."],
    ["Martin", "glassy", "You might expect us to meet at the visitor centre, but it gets far too crowded at weekends. Volunteers always meet at the tool shed by the main gate. As for the visitor centre itself, you may notice buckets on the floor. The roof has been leaking for months, and it really must be repaired before the winter."],
    ["Martin", "glassy", "Behind the visitor centre is the orchard. Some people think it's been here for decades, but the trees were only planted this spring, so it's our newest feature. They're mostly old local varieties of apple."],
    ["Martin", "glassy", "Finally, the north meadow. At the moment it's just grassland, and in summer it's full of butterflies. From September, though, the north meadow will be where we run outdoor sessions for children from local primary schools, so we'll need some of you to help with that."],
    ["Martin", "glassy", "OK, that's enough talking from me. Let's walk down to the tool shed, and I'll introduce you to the team leaders."]
  ],
  groups: [
    { k: 'mcq3', instr: "Choose the correct letter, A, B or C.", qs: [
      { q: "What was the site used for before it became a nature reserve?", o: ["farming", "military training", "extracting gravel"], a: 2, ex: "Schafe weideten nur am Rand; „this whole site was a gravel quarry until 1987“." },
      { q: "What is the main aim of the volunteer programme this year?", o: ["to remove a plant species", "to attract more visitors", "to build new paths"], a: 0, ex: "Wege wurden früher gebaut, mehr Besucher sind nicht gewünscht; „This year, the priority is getting rid of an invasive plant“." },
      { q: "What does Martin say about volunteering at the reserve?", o: ["Volunteers must come at least twice a month.", "Volunteers need training before using certain equipment.", "Volunteers should bring their own gloves."], a: 1, ex: "Es gibt keine Mindestzahl an Einsätzen und Handschuhe werden gestellt; aber „nobody uses the cutting tools until they've done the safety session“." },
      { q: "What are volunteers offered?", o: ["a free lunch", "a discount at the café", "free hot drinks"], a: 2, ex: "Kein Mittagessen, kein Rabatt im Café; „free tea and coffee in the volunteer hut, all day“." },
      { q: "How should volunteers record wildlife sightings?", o: ["in a notebook", "with a mobile app", "by email"], a: 1, ex: "Das Notizbuch wird nicht mehr benutzt, E-Mails sind unerwünscht; „log sightings using the reserve's app on their phone“." }
    ]},
    { k: 'match', sub: 'features', instr: "What does Martin say about each of the following places? Choose FIVE answers from the box and write the correct letter, A–G, next to each place.",
      opts: ["A  is closed to the public at certain times", "B  needs repairs", "C  is new this year", "D  is accessible to wheelchair users", "E  is where volunteers meet", "F  has the best view of the lake", "G  will be used for school groups"],
      qs: [
        { q: "the Heron Hide", a: 0, ex: "Die beste Aussicht hat laut Martin die Willow Hide; die Heron Hide „is closed to the public from March to June“." },
        { q: "the boardwalk", a: 3, ex: "Er wurde letztes Jahr gebaut (also nicht neu in diesem Jahr) und „people in wheelchairs can get right down to the water's edge“." },
        { q: "the visitor centre", a: 1, ex: "Treffpunkt ist der Geräteschuppen, nicht das Besucherzentrum; dessen Dach „really must be repaired before the winter“." },
        { q: "the orchard", a: 2, ex: "„the trees were only planted this spring, so it's our newest feature“." },
        { q: "the north meadow", a: 6, ex: "„From September ... the north meadow will be where we run outdoor sessions for children from local primary schools“." }
      ]}
  ]
}
]);

IELTS_ADD('il3', [
{
  id: "mA_il3", mock: true,
  title: "Research project on student cycling",
  setting: "Two students, Lena and Josh, discuss their research project on cycling to campus with their tutor, Dr Okafor.",
  lines: [
    ["Dr Okafor", "buttery", "Come in, both of you. So, you've sent me the draft of your project on why students do or don't cycle to campus. Before we get into the details, remind me why you chose this topic."],
    ["Josh", "glassy", "Well, partly because I cycle in every day, but Lena doesn't, so that wasn't really the reason."],
    ["Lena", "airy", "No, the main thing was that the university has announced a bike-share scheme for next year. We thought our findings might actually be useful to the people planning it."],
    ["Josh", "glassy", "And it's not as if there's a lack of research. There are quite a few recent studies on student travel, so we weren't filling a gap exactly."],
    ["Dr Okafor", "buttery", "Fair enough. A practical reason is a good one. Now, you mentioned in your email that the first questionnaire didn't go well. What happened?"],
    ["Lena", "airy", "It wasn't the response rate. We got nearly two hundred replies, which was more than we'd hoped for. And it only took about five minutes to complete, so length wasn't the issue."],
    ["Josh", "glassy", "The problem was the wording. We asked whether people cycled 'regularly', and it turned out some people took that to mean every day and others meant once a month. So the answers were impossible to compare."],
    ["Lena", "airy", "We'd shared the link on the student union's pages and handed out cards with a QR code in the library, so getting people to take part was easy. It was the data itself that let us down."],
    ["Dr Okafor", "buttery", "That's a very common mistake, and a useful one to write about in your report. So what's the next step?"],
    ["Lena", "airy", "We wondered about comparing our results with another university."],
    ["Dr Okafor", "buttery", "I'd advise against that. You simply don't have the time before the deadline. And I know you were thinking of dropping the weather data, but I'd keep it, it's interesting. What would really add depth is a small number of follow-up interviews. Say eight or ten people, to find out what's behind the numbers."],
    ["Josh", "glassy", "OK, that's doable. We can ask people who left their email at the end of the questionnaire."],
    ["Dr Okafor", "buttery", "Good. So, what were your main findings? Anything unexpected?"],
    ["Lena", "airy", "Well, we'd assumed that saving money would be the main reason people cycle. It was important, about a third mentioned it, but health came out on top."],
    ["Josh", "glassy", "And most cyclists live within three miles of campus, which is what we'd expected. But the thing that really surprised us was that hardly anyone gave safety as a reason for not cycling. We were sure that would be the biggest factor. In fact, the most common complaint was the lack of secure bike parking."],
    ["Dr Okafor", "buttery", "Interesting. And how are you planning to present all this in your presentation?"],
    ["Lena", "airy", "I'd thought about a table with all the figures."],
    ["Dr Okafor", "buttery", "Tables are fine in an appendix, but they're hard to read on a slide. And pie charts get cluttered with this many categories. I think the strongest thing you've got is that map showing where respondents live, with a different colour for each type of transport."],
    ["Josh", "glassy", "So, the map, then. We'll build the presentation around that."],
    ["Dr Okafor", "buttery", "Right, let me give you some feedback on the draft report, section by section. The introduction is a reasonable length, but you say the same thing about the bike-share scheme twice, once in the first paragraph and again at the end. Cut one of them."],
    ["Lena", "airy", "Oh, I hadn't noticed that."],
    ["Dr Okafor", "buttery", "The literature review reads well, but you've only cited four studies. That's not enough for a project at this level. I'd like to see more references, at least eight."],
    ["Josh", "glassy", "And the methodology? I was worried that it's too long."],
    ["Dr Okafor", "buttery", "No, the length is about right. But you haven't said anything about the weaknesses of your sample. Most of your respondents were first-year students, and you need to acknowledge that as a limitation."],
    ["Lena", "airy", "What about the results? Should we move them earlier?"],
    ["Dr Okafor", "buttery", "No, the order is standard, leave it. Actually, the results section is the best part. It's very clearly organised, with a separate subsection for each research question."],
    ["Josh", "glassy", "That's good to hear. And the conclusion?"],
    ["Dr Okafor", "buttery", "At the moment it just lists your findings without explaining what they mean, so it's too descriptive. Tell the reader what the university should actually do."],
    ["Lena", "airy", "OK. Thanks, that's really helpful."],
    ["Dr Okafor", "buttery", "You're welcome. The final deadline is the fourteenth of March, but I'd like to see a revised draft about two weeks before that, so there's time for one more round of comments."],
    ["Josh", "glassy", "Fine. We'll send it to you as soon as the interviews are done."]
  ],
  groups: [
    { k: 'mcq3', instr: "Choose the correct letter, A, B or C.", qs: [
      { q: "Why did the students choose cycling as the topic of their project?", o: ["Both of them cycle to the university.", "There has been little research on the subject.", "The university is planning a new cycling scheme."], a: 2, ex: "Nur Josh fährt Rad, und es gibt viele Studien; der Hauptgrund: „the university has announced a bike-share scheme for next year“." },
      { q: "What was the problem with the first questionnaire?", o: ["It took too long to complete.", "One question was understood in different ways.", "Not enough people responded."], a: 1, ex: "Fast 200 Antworten und nur fünf Minuten Dauer; aber „regularly“ wurde mal als täglich, mal als monatlich verstanden." },
      { q: "What does Dr Okafor suggest the students should do next?", o: ["carry out some interviews", "compare their data with another university", "remove the weather data"], a: 0, ex: "Vom Vergleich rät sie ab, die Wetterdaten sollen bleiben; „What would really add depth is a small number of follow-up interviews.“" },
      { q: "What surprised the students most about their findings?", o: ["Saving money was the main reason for cycling.", "Few people mentioned safety as a reason not to cycle.", "Most cyclists lived a long way from the campus."], a: 1, ex: "Gesundheit war der Hauptgrund, die meisten wohnen nah; überraschend war: „hardly anyone gave safety as a reason for not cycling“." },
      { q: "How will the students present their data in the presentation?", o: ["in a table", "using pie charts", "on a map"], a: 2, ex: "Tabellen sind schwer lesbar, Kreisdiagramme zu unübersichtlich; Josh: „So, the map, then.“" }
    ]},
    { k: 'match', sub: 'features', instr: "What comment does Dr Okafor make about each section of the draft report? Choose FIVE answers from the box and write the correct letter, A–G, next to each section.",
      opts: ["A  is too long", "B  needs more references", "C  is clearly organised", "D  contains repetition", "E  should mention a limitation", "F  is too descriptive", "G  should come earlier"],
      qs: [
        { q: "Introduction", a: 3, ex: "Die Länge passt, aber „you say the same thing about the bike-share scheme twice“." },
        { q: "Literature review", a: 1, ex: "Nur vier Studien: „I'd like to see more references, at least eight.“" },
        { q: "Methodology", a: 4, ex: "Nicht zu lang („the length is about right“), aber die Stichprobe aus Erstsemestern muss man „acknowledge ... as a limitation“." },
        { q: "Results", a: 2, ex: "Die Reihenfolge soll bleiben; „It's very clearly organised, with a separate subsection for each research question.“" },
        { q: "Conclusion", a: 5, ex: "„it just lists your findings without explaining what they mean, so it's too descriptive“." }
      ]}
  ]
}
]);

IELTS_ADD('il4', [
{
  id: "mA_il4", mock: true,
  title: "Ice houses and the ice trade",
  setting: "A lecture in a history of technology course about how ice was stored and traded before refrigeration.",
  lines: [
    ["Lecturer", "airy", "Good afternoon. Today we're looking at a technology that most people have never heard of, but which shaped how food and drink were consumed for around two hundred years: the ice house."],
    ["Lecturer", "airy", "An ice house is simply a building designed to store ice through the summer. In Britain they became common on country estates from the late seventeenth century. Now, you might assume that their main purpose was to keep meat fresh through the year. In fact, meat was mostly preserved by salting or smoking. In the early period, ice was really a luxury. It was used to chill wine and to make iced desserts that impressed wealthy guests."],
    ["Lecturer", "airy", "Storing ice was not a new idea, of course. Similar stores existed much earlier in other parts of the world, for example in ancient Persia and China. But British ice houses are particularly well documented, so they're what we'll focus on today."],
    ["Lecturer", "airy", "Let me start with the most distinctive feature of many ice houses, which is their shape. A lot of them were built like an egg standing on its narrow end, mostly underground. People sometimes think this was cheaper to build, but curved brickwork was actually more expensive. The reason was practical: as the ice slowly melted, the water ran down the sloping sides to a drain at the bottom, so it didn't collect around the remaining ice and speed up the melting."],
    ["Lecturer", "airy", "Where did the ice come from? In Britain, it was usually cut from a lake or pond on the estate during the coldest weeks of winter. Teams of workers broke it up with axes and saws and loaded the blocks onto carts. Speed was essential, because a sudden thaw could ruin the whole harvest. The problem was that this ice was often dirty, full of leaves and mud. In the nineteenth century, large quantities of lake ice were imported from Norway. It wasn't cheaper, because of the cost of shipping, but it was valued because it was much cleaner than the local ice."],
    ["Lecturer", "airy", "Now for some practical details of construction. Ice houses were usually built close to the water the ice was taken from, to reduce the distance it had to be carried. They were often surrounded by trees, which provided shade and kept the ground cool. The walls were usually made of brick or stone and could be more than a metre thick."],
    ["Lecturer", "airy", "Inside, the ice was packed in tightly. Between the layers of ice, the workers spread straw, which acted as insulation and stopped the blocks freezing together into one solid mass. The entrance was almost always built facing north, away from the midday sun, and there were often two doors with a small passage between them, to keep warm air out."],
    ["Lecturer", "airy", "So far we've talked about private ice houses. But in the nineteenth century, ice became an international business. The pioneer was a merchant from Boston, in the United States. The ice was cut from frozen ponds near the city and kept in large warehouses until it could be loaded onto ships. In 1806, he sent his first cargo of ice by ship to an island in the Caribbean. Many people laughed at the idea, and much of the ice melted, but over the following decades he improved the insulation of the ships and the storage buildings at each port."],
    ["Lecturer", "airy", "By the 1830s, American ice was being carried on voyages lasting several months, as far as India. The fact that a reasonable proportion of the cargo survived such long journeys shows how effective the insulation had become."],
    ["Lecturer", "airy", "As ice became cheaper, its uses changed. It was no longer just a luxury. One of the most important users was the fishing industry. Packed in ice, fish could be transported by rail to cities far from the coast, which changed the diet of people living inland. Butchers, dairies and breweries also began to rely on ice. And in cities like London, ordinary people could now buy ice cream from street sellers, something that would have been unthinkable a century earlier."],
    ["Lecturer", "airy", "So why don't we see ice houses in use today? From the late nineteenth century, the spread of mechanical refrigeration made natural ice unnecessary. Natural ice also had a growing image problem: as rivers and lakes near cities became more polluted, people started to worry about whether it was safe. Factories could produce ice all year round, and later, domestic fridges removed the need for ice altogether. Many ice houses were abandoned or filled in, although some survive and can still be visited. A few have found a new purpose as winter shelters for bats, which like their cool and stable temperature."],
    ["Lecturer", "airy", "Next week we'll look at how refrigeration itself developed, and its effects on cities. Please read the chapter on the cold chain before then."]
  ],
  groups: [
    { k: 'mcq3', instr: "Choose the correct letter, A, B or C.", qs: [
      { q: "According to the lecturer, what was ice in early British ice houses mainly used for?", o: ["preserving meat through the year", "preparing luxury food and drink", "treating sick people"], a: 1, ex: "Fleisch wurde gesalzen oder geräuchert; Eis war „really a luxury“ für gekühlten Wein und „iced desserts“." },
      { q: "Why were many ice houses built in the shape of an egg?", o: ["so that water could drain away from the ice", "because this shape was cheaper to build", "so that more ice could be stored"], a: 0, ex: "Die gebogenen Wände waren teurer; der Grund: „the water ran down the sloping sides to a drain at the bottom“." },
      { q: "Why was ice from Norway valued in Britain?", o: ["It was cheaper than local ice.", "It was available all year round.", "It was cleaner than local ice."], a: 2, ex: "Wegen der Transportkosten war es nicht billiger, aber „much cleaner than the local ice“." }
    ]},
    { k: 'gap', instr: "Complete the notes below. Write ONE WORD ONLY for each answer.", limit: 1, qs: [
      { q: "Construction: often surrounded by ___ to provide shade", acc: ["trees"], ex: "„They were often surrounded by trees, which provided shade“." },
      { q: "Layers of ice were separated with ___ for insulation", acc: ["straw"], ex: "„Between the layers of ice, the workers spread straw, which acted as insulation“." },
      { q: "The entrance usually faced ___", acc: ["north"], ex: "„The entrance was almost always built facing north, away from the midday sun“." },
      { q: "Ice trade: first cargo from Boston (1806) went to an island in the ___", acc: ["Caribbean"], ex: "„he sent his first cargo of ice by ship to an island in the Caribbean“." },
      { q: "By the 1830s, ice was shipped as far as ___", acc: ["India"], ex: "„American ice was being carried on voyages lasting several months, as far as India“." },
      { q: "Uses: fish packed in ice was transported by ___ to inland cities", acc: ["rail", "railway"], ex: "„fish could be transported by rail to cities far from the coast“." },
      { q: "Decline: caused by the spread of mechanical ___", acc: ["refrigeration"], ex: "„the spread of mechanical refrigeration made natural ice unnecessary“." }
    ]}
  ]
}
]);
