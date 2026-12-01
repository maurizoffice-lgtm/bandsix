<script>
/* ================= MOCK C: reading + writing + speaking items ================= */
/* mdl11 and mdl12 have 2 questions each (one detail question removed) so Reading has exactly 50, as in the real test. */
POOL.cw.push(
 {id:"mcw7", mock:true, title:"Wetlands",
  text:"Wetlands are areas where water covers the soil for much of the year, and they rank among the most productive ecosystems on Earth. Their dense vegetation filters pollutants from runoff before it reaches rivers and lakes. During heavy rainfall, the spongy ground absorbs large volumes of water, which reduces the risk of downstream flooding. Despite these benefits, drainage for agriculture and construction has eliminated roughly a third of the world's wetlands since 1970."},
 {id:"mcw8", mock:true, title:"Early Cartography",
  text:"Before satellites, mapmakers relied on a combination of travellers' accounts and painstaking surveying. Medieval maps were often shaped as much by religious belief as by geographical knowledge, placing sacred sites at the centre of the page. The invention of accurate chronometers in the eighteenth century finally allowed sailors to determine longitude at sea. Consequently, coastlines that had been drawn from rough estimates were gradually corrected, and navigation became considerably safer."},
 {id:"mcw9", mock:true, title:"Fermentation",
  text:"Fermentation is a metabolic process in which microorganisms break down sugars without using oxygen. Humans have exploited it for thousands of years to produce bread, cheese, wine and many other foods. Beyond improving flavour, fermentation preserves food because the acids and alcohol it creates discourage the growth of harmful bacteria. Modern researchers are also examining whether fermented products support the diversity of microbes living in the human gut."}
);
POOL.daily.push(
 {id:"mdl9", mock:true, kind:"Notice", title:"Campus Parking: New Permit System",
  text:"Starting with the spring term, parking permits for Lots B and C will be issued per semester instead of per year. Permits cost $120 per semester for students living off campus and are not available to residents of university housing, who may use Lot D free of charge. Permit holders who park without a displayed permit will receive a $40 fine. Applications must be submitted online by January 20. Late applications will be processed only if spaces remain, and the permit fee will not be prorated.",
  qs:[
   {q:"Who is eligible to buy a permit for Lot B?", o:["Anyone with a student card","Students living off campus","Residents of university housing","Staff members only"], a:1, ex:"Genehmigungen gibt es nur für Studierende außerhalb des Campus-Wohnens."},
   {q:"What happens to a student who applies after January 20?", o:["The application is rejected automatically","The student pays a reduced fee","The application may be accepted if spaces are left","The student receives a $40 fine"], a:2, ex:"Späte Anträge werden nur bearbeitet, wenn Plätze übrig sind."},
   {q:"The word \"prorated\" is closest in meaning to", o:["reduced in proportion to the time used","paid in advance","refunded in full","calculated per vehicle"], a:0, ex:"prorate = anteilig berechnen."}
  ]},
 {id:"mdl10", mock:true, kind:"Email", title:"Subject: Thesis submission reminder",
  text:"Dear Ms. Okafor,\nThis is a reminder that the deadline for uploading your final thesis to the university repository is March 14. Please submit the PDF together with the signed declaration of authorship, which must be scanned and attached as a separate file. If you wish to delay public access to your thesis because it contains confidential company data, you may request an embargo of up to two years using the form on our website. Requests received after the deadline cannot be considered.\nKind regards,\nDaniel Reyes, Library Services",
  qs:[
   {q:"What must Ms. Okafor submit in addition to the thesis?", o:["A request for an embargo","A signed declaration of authorship","A letter from her employer","A printed copy of the thesis"], a:1, ex:"Die unterschriebene Eigenständigkeitserklärung als separate Datei."},
   {q:"Why might a student request an embargo?", o:["To receive an extension of the deadline","To keep sensitive information from being published immediately","To submit the thesis in a different format","To avoid signing the declaration"], a:1, ex:"Sperrvermerk bei vertraulichen Firmendaten."},
   {q:"What can be inferred about embargo requests?", o:["They are automatically approved","They must be made before the deadline","They last at least two years","They are handled by the supervisor"], a:1, ex:"Nach der Frist eingegangene Anträge werden nicht berücksichtigt."}
  ]},
 {id:"mdl11", mock:true, kind:"Text message chain", title:"Priya → Tom",
  text:"Priya (14:05): Library group room is taken till 4. Want to move to the café instead?\nTom (14:07): Too loud for the stats problem set. What about the seminar room on the 2nd floor?\nPriya (14:08): Needs a booking and the desk closes at 3 for lunch, I think\nTom (14:10): Ugh. OK, café, but only if we can get the corner table. I'll bring headphones just in case.\nPriya (14:11): Deal. I'll grab coffee and save the table, you bring the textbook.",
  qs:[
   {q:"Why do they rule out the seminar room?", o:["It is too far away","It must be booked and the desk may be closed","It is reserved until four","It has no space for textbooks"], a:1, ex:"Buchung nötig, Schalter evtl. in der Mittagspause."},
   {q:"What will Priya do?", o:["Bring the textbook","Book the seminar room","Reserve the table and buy coffee","Borrow headphones"], a:2, ex:"Sie holt Kaffee und hält den Tisch frei."}
  ]},
 {id:"mdl12", mock:true, kind:"Advertisement", title:"Riverside Community Garden",
  text:"Grow your own vegetables this summer! Raised garden plots (4 m × 2 m) at Riverside Community Garden are now available for the season from April to October. Annual fee: $65, which includes water, compost and use of shared tools. Beginners are welcome, and free workshops are held on the first Saturday of each month. Plots are assigned by lottery on March 10 if applications exceed the number available. Members must tend their plot at least once a week or risk losing it.",
  qs:[
   {q:"How are plots assigned if demand is high?", o:["First come, first served","By a lottery","By a waiting list ranked by experience","By payment of the fee"], a:1, ex:"Losverfahren am 10. März."},
   {q:"What must members do to keep their plot?", o:["Attend every workshop","Visit and tend it weekly","Grow only vegetables","Pay again in July"], a:1, ex:"Mindestens einmal pro Woche pflegen."}
  ]}
);
POOL.acad.push(
 {id:"mac5", mock:true, title:"Tardigrades and Cryptobiosis",
  text:"Tardigrades, microscopic animals often called water bears, are renowned for surviving conditions that would kill nearly any other creature. They have been exposed to temperatures close to absolute zero, to pressures far exceeding those at the bottom of the ocean, and even to the vacuum of space. The secret lies in a state known as cryptobiosis. When their environment dries out, tardigrades retract their legs, expel almost all of their body water and reduce their metabolism to a level that is barely measurable. In this dormant form, called a tun, they can remain viable for years.\n\nUntil recently, scientists assumed that tardigrades protected their cells with a sugar called trehalose, which many other drought-tolerant organisms produce. Surprisingly, tardigrades make very little of it. Instead, researchers discovered that they synthesize special proteins that appear to form a glass-like matrix around fragile cellular structures, preventing them from collapsing as water disappears. When introduced into bacteria, some of these proteins improved the bacteria's ability to survive drying, which has raised hopes that the mechanism could be used to stabilize vaccines without refrigeration. Yet the experiments are at an early stage, and it remains unclear whether the effect will be strong enough for practical use.",
  qs:[
   {q:"According to paragraph 1, what happens when a tardigrade enters the tun state?", o:["It grows a protective shell","Its metabolism drops to an almost undetectable level","It absorbs additional water","It moves to a warmer location"], a:1, ex:"Der Stoffwechsel sinkt auf kaum messbares Niveau."},
   {q:"The word \"viable\" in paragraph 1 is closest in meaning to", o:["capable of surviving","easy to detect","visibly active","genetically stable"], a:0, ex:"viable = lebensfähig."},
   {q:"What did scientists find surprising about tardigrades?", o:["They produce little trehalose despite surviving drying","They cannot survive in space","They need sugar to enter dormancy","They synthesize no proteins during dormancy"], a:0, ex:"Man erwartete Trehalose, doch sie bilden kaum welche."},
   {q:"Why does the author mention bacteria in paragraph 2?", o:["To show that tardigrades feed on them","To illustrate that the proteins may have uses outside tardigrades","To explain how tardigrades reproduce","To argue that bacteria are more resilient"], a:1, ex:"Die Proteine verbesserten die Trocknungstoleranz von Bakterien."},
   {q:"What does the author imply in the final sentence?", o:["The vaccine application has already been proven","The practical value of the proteins is still uncertain","Refrigeration will soon be unnecessary","The experiments have failed"], a:1, ex:"Frühes Stadium, unklar ob der Effekt praktisch ausreicht."}
  ]},
 {id:"mac6", mock:true, title:"Public Goods and the Free-Rider Problem",
  text:"Economists define a public good as one that is non-excludable and non-rival: once it is provided, no one can be prevented from using it, and one person's use does not diminish its availability to others. National defense and street lighting are standard examples. Because people can enjoy such goods whether or not they have paid for them, many have an incentive to let others bear the cost. This is known as the free-rider problem, and it explains why voluntary contributions alone tend to leave public goods underprovided.\n\nTraditionally, governments have solved the problem through compulsory taxation. However, experimental research suggests that human behavior is more complex than the pure self-interest assumed in basic models. In laboratory games, participants typically contribute substantial amounts at first, but contributions decline when they observe others giving less. Interestingly, cooperation recovers when participants are allowed to penalize non-contributors, even at a personal cost. These findings have led some scholars to argue that social norms and informal sanctions can sustain cooperation in small communities, although they doubt that such mechanisms scale to large, anonymous societies.",
  qs:[
   {q:"According to paragraph 1, what characterizes a non-rival good?", o:["It can only be used by paying customers","One person's use does not reduce what is available to others","It is always provided by the government","It cannot be consumed by large groups"], a:1, ex:"Nicht-rival: Nutzung durch einen mindert nicht die Verfügbarkeit."},
   {q:"The word \"incentive\" in paragraph 1 is closest in meaning to", o:["motivation","obligation","warning","opportunity cost"], a:0, ex:"incentive = Anreiz."},
   {q:"Why do voluntary contributions tend to be insufficient?", o:["People do not value public goods","Individuals can benefit without paying","Public goods are too expensive to produce","Governments forbid private provision"], a:1, ex:"Man profitiert auch ohne zu zahlen."},
   {q:"What do the laboratory games show about cooperation?", o:["Participants never contribute voluntarily","Contributions fall when others give less but can recover with punishment","Penalties always reduce contributions","Cooperation is unaffected by others' behavior"], a:1, ex:"Beiträge sinken, erholen sich aber bei Sanktionsmöglichkeit."},
   {q:"What can be inferred about the scholars mentioned in the last sentence?", o:["They believe taxation is unnecessary in every society","They are skeptical that informal norms work in large societies","They reject the experimental findings","They think small communities cannot cooperate"], a:1, ex:"Sie bezweifeln, dass Normen in großen anonymen Gesellschaften skalieren."}
  ]}
);
POOL.bas.push(
 {id:"mbs21", mock:true, skill:"wordorder", ctx:"How did the presentation go?", pre:"", ans:["It was","much better","than","I had expected"], post:".", extra:"most"},
 {id:"mbs22", mock:true, skill:"indirect", ctx:"What did the technician want to know?", pre:"He asked", ans:["whether","the problem","had occurred","before"], post:".", extra:"did"},
 {id:"mbs23", mock:true, skill:"passive", ctx:"What happened to the old library?", pre:"", ans:["It","has been","converted into","a lecture hall"], post:".", extra:"has converted"},
 {id:"mbs24", mock:true, skill:"conditional", ctx:"Why didn't you call me yesterday?", pre:"", ans:["If I","had known","you were waiting,","I would have called"], post:".", extra:"would know"},
 {id:"mbs25", mock:true, skill:"inversion", ctx:"Did the team expect to win?", pre:"", ans:["Not only","did they win,","but they also","broke the record"], post:".", extra:"they did"},
 {id:"mbs26", mock:true, skill:"relative", ctx:"Which candidate got the job?", pre:"It was the one", ans:["whose","application","impressed","the committee"], post:".", extra:"who"},
 {id:"mbs27", mock:true, skill:"verbpattern", ctx:"Why is she late again?", pre:"She", ans:["forgot","to set","her alarm","last night"], post:".", extra:"setting"},
 {id:"mbs28", mock:true, skill:"comparison", ctx:"Should I postpone talking to my boss?", pre:"", ans:["The longer","you wait,","the harder","it gets"], post:".", extra:"more"},
 {id:"mbs29", mock:true, skill:"passive", ctx:"Is the report ready yet?", pre:"", ans:["It","still needs","to be","reviewed"], post:".", extra:"reviewing"},
 {id:"mbs30", mock:true, skill:"indirect", ctx:"Could you tell me about the tour?", pre:"I would like to know", ans:["whether","the guide","speaks","German"], post:".", extra:"does"}
);
POOL.email.push(
 {id:"mem3", mock:true, situation:"You rented a room in a shared apartment for the coming semester. Two weeks before you are due to move in, the landlord, Mr. Hansen, informs you that the room's heating is broken and will not be repaired until after the start of the semester.",
  task:"Write an email to Mr. Hansen. In your email, do the following:",
  bullets:["Express your concern about the situation.","Ask when the repair is likely to be completed.","Propose a solution that would work for you until then."]}
);
POOL.disc.push(
 {id:"mds3", mock:true, course:"Environmental Economics",
  prof:{name:"Dr. Alvarez", text:"Several countries are considering a tax on products with a high carbon footprint, such as beef and air travel. Supporters say higher prices would change consumer behavior and fund climate programs. Opponents argue that such taxes burden low-income households the most and that regulation or subsidies for greener alternatives would be fairer. Which approach would you favor, and why?"},
  posts:[{name:"Hannah", text:"I favor the tax. Prices send a clear signal, and the revenue could be returned to households as a rebate, which would protect people with low incomes while still rewarding greener choices."},{name:"Omar", text:"I would choose subsidies. People cannot switch to greener options if those options are unaffordable or unavailable, so making alternatives cheaper changes behavior without punishing anyone."}]}
);
POOL.repeat.push(
 {id:"mrp3", mock:true, scene:"Museum Visitor Orientation", desc:"You are a new volunteer at a science museum. Listen to the coordinator and repeat what she says.", v:"glassy",
  items:["Welcome to the Science Museum.","Coats and bags can be stored in the lockers.","The planetarium show begins every hour on the hour.","Photography is permitted, but flash is not allowed.","School groups should gather at the information desk before their tour.","The interactive exhibits on the second floor are closed for maintenance until noon.","If a visitor needs assistance, please contact a member of staff rather than trying to resolve the situation yourself."]}
);
POOL.interview.push(
 {id:"miv3", mock:true, topic:"Technology and daily life", v:"buttery", intro:"Hello, and thank you for joining our survey about how technology shapes everyday routines.",
  qs:["How do you usually keep track of your tasks and appointments?","Some people feel that they spend too much time on their phones. What is your opinion?","Do you think artificial intelligence will make most jobs easier or less secure? Explain.","If you could invent a new app to solve a daily problem, what would it do and why?"]}
);
</script>
