<script>
/* ===== MOCK TEST D: reading + writing + speaking items ===== */
POOL.cw.push(
 {id:"mcw10", mock:true, title:"Noise Pollution",
  text:"Noise pollution refers to unwanted sound that disturbs human or animal activity. Traffic, construction and air travel are its most common sources in modern cities. Prolonged exposure to loud environments has been linked to sleep disturbance, elevated blood pressure and reduced concentration in children. Wildlife is affected as well, since many birds must sing louder or at higher pitch to be heard above urban noise. Planners therefore use barriers, quieter road surfaces and zoning rules to limit the problem."},
 {id:"mcw11", mock:true, title:"Monsoons",
  text:"A monsoon is a seasonal reversal of the prevailing winds that brings a sharp change in rainfall. In summer, land heats up much faster than the neighbouring ocean, so warm air rises over the continent and moist air is drawn in from the sea. As this humid air climbs over hills and mountains, it cools and releases heavy rain. In winter the pattern turns around, and dry winds blow from the cooler land towards the water. Hundreds of millions of farmers depend on the timing of these rains, so a delay of even a few weeks can damage an entire harvest."},
 {id:"mcw12", mock:true, title:"Vaccination",
  text:"Vaccines train the immune system to recognise a pathogen without causing the disease itself. They typically contain a weakened or inactivated microbe, or a harmless fragment of one. When the body encounters the real organism later, it can respond quickly because specialised memory cells already exist. If a sufficiently large share of a population is immunised, the pathogen struggles to spread, which indirectly protects people who cannot be vaccinated for medical reasons. Public health authorities refer to this effect as herd immunity."}
);
POOL.daily.push(
 {id:"mdl13", mock:true, kind:"Notice", title:"Residence Halls: New Recycling Rules",
  text:"Starting next month, each kitchen in the residence halls will have four bins instead of two: paper, plastic and metal, glass, and food waste. Food waste bags are available free of charge at the front desk and must be emptied into the large brown containers behind each building, not into the kitchen bins. Cleaning staff will check the bins every Monday. If a bin contains the wrong type of waste, it will be left unemptied, and the residents of that kitchen will receive a reminder. After a second reminder, a cleaning fee of $20 will be shared among all residents of the kitchen.",
  qs:[
   {q:"Where should residents put full food waste bags?", o:["In the kitchen bin for food waste","In the large brown containers behind the building","At the front desk","In the paper bin"], a:1, ex:"Volle Biomüllbeutel kommen in die braunen Container hinter dem Gebäude."},
   {q:"What will happen the first time staff find the wrong waste in a bin?", o:["The residents will pay $20","The bin will not be emptied and residents will be reminded","The bin will be removed","Only the person responsible will be fined"], a:1, ex:"Beim ersten Mal: Tonne bleibt voll, Erinnerung an die Bewohner."},
   {q:"What can be inferred about the cleaning fee?", o:["Only the person who made the mistake pays it","It is charged every Monday","Residents may pay it even if they personally sorted their waste correctly","It is charged after the first reminder"], a:2, ex:"Die Gebühr wird unter allen Bewohnern der Küche aufgeteilt."}
  ]},
 {id:"mdl14", mock:true, kind:"Email", title:"Subject: Internship credit approval",
  text:"Dear Ms. Okafor,\nThank you for submitting your internship report. Your supervisor has confirmed the 240 working hours, so you meet the requirement for six credits. Before I can register them, however, your host company needs to complete the evaluation form attached to this message, as the one you uploaded was missing a signature. Once I receive it, registration normally takes about five working days. If you need the credits for the spring enrollment period, which closes on March 14, I recommend forwarding the form to the company today.\nKind regards,\nDaniel Weiss, Internship Office",
  qs:[
   {q:"What is the problem with the form Ms. Okafor uploaded?", o:["It was submitted too late","It did not contain a signature","It listed the wrong number of hours","It was sent to the wrong office"], a:1, ex:"Dem hochgeladenen Formular fehlte eine Unterschrift."},
   {q:"Why does Mr. Weiss suggest forwarding the form today?", o:["The supervisor will leave soon","Registration may otherwise miss the enrollment deadline","The host company is closing","The credits will expire in five days"], a:1, ex:"Registrierung dauert ca. fünf Arbeitstage, Frist 14. März."}
  ]},
 {id:"mdl15", mock:true, kind:"Schedule", title:"Airport Shuttle Timetable",
  text:"Weekdays: departures from Central Station at 6:15, 8:15, 10:15 and 12:15, then every hour until 20:15.\nWeekends: departures every 90 minutes from 7:00 until 19:00.\nJourney time: 35 minutes.\nFares: €9 single, €15 return (return tickets valid for 30 days).\nNote: Luggage over 23 kg is charged an additional €5. Tickets bought on board cost €2 more than tickets bought online.",
  qs:[
   {q:"A traveler must be at the airport by 9:30 on a Wednesday. What is the latest shuttle she can take?", o:["6:15","8:15","10:15","12:15"], a:1, ex:"8:15 + 35 Min. = 8:50; 10:15 käme zu spät."},
   {q:"How much does a return ticket bought on board cost for a passenger without heavy luggage?", o:["€15","€17","€19","€22"], a:1, ex:"15 € + 2 € Aufpreis an Bord = 17 €."},
   {q:"What is true about the weekend service?", o:["It runs less frequently than the weekday evening service","It has a longer journey time","It does not accept return tickets","It ends at 20:15"], a:0, ex:"Alle 90 Min. vs. stündlich abends unter der Woche."}
  ]},
 {id:"mdl16", mock:true, kind:"Advertisement", title:"Campus Kitchen Meal Plan",
  text:"Tired of cooking after long lectures? The Campus Kitchen Meal Plan gives you 40 hot lunches per semester for €190, which works out at less than €5 per meal. Choose from three vegetarian options every day, plus one dish with meat or fish. Meals can be redeemed at any of the four campus canteens but not at the Faculty Club. Unused meals are refunded at €3 each if you apply within two weeks of the end of the semester.",
  qs:[
   {q:"A student has 10 unused meals and applies on time. How much will she receive?", o:["€19","€30","€47.50","€190"], a:1, ex:"10 × 3 € = 30 €."},
   {q:"What does the advertisement say about where meals can be used?", o:["At every dining location on campus","At the four canteens only","At the canteens but not the Faculty Club","Only in the building where the student studies"], a:2, ex:"Vier Mensen, aber nicht der Faculty Club."}
  ]}
);
POOL.acad.push(
 {id:"mac7", mock:true, title:"Mycorrhizal Networks",
  text:"Most land plants live in partnership with fungi. The fungal threads, known as hyphae, wrap around or penetrate the roots and extend far into the soil, where they absorb phosphorus and water that roots alone could not easily reach. In return, the plant supplies the fungus with sugars produced during photosynthesis. Because the hyphae of a single fungus can connect the roots of several plants, ecologists have come to describe the underground system as a network linking whole stands of trees.\n\nIn the 1990s, experiments with radioactive carbon suggested that carbon could pass between neighboring trees through such networks, and popular accounts soon portrayed forests as cooperative communities in which old trees nourish seedlings. Subsequent research has been more cautious. Many studies detected the transfer of carbon but found it too small to affect seedling survival, and some critics point out that the fungus itself may be the main beneficiary of any exchange. Most researchers now agree that the networks exist and matter for nutrient uptake, whereas the claim that they function as deliberate systems of mutual aid remains contested.",
  qs:[
   {q:"According to paragraph 1, what do plants gain from the fungi?", o:["Sugars for growth","Protection from drought only","Phosphorus and water from the soil","Resistance to all disease"], a:2, ex:"Pilze nehmen Phosphor und Wasser auf."},
   {q:"The word \"portrayed\" in paragraph 2 is closest in meaning to", o:["depicted","questioned","replaced","measured"], a:0, ex:"portray = darstellen."},
   {q:"Why does the author mention experiments with radioactive carbon?", o:["To show how nutrient uptake is measured","To explain how the idea of cooperative forests gained support","To prove that fungi harm trees","To criticize the use of radioactive materials"], a:1, ex:"Die Experimente nährten das Bild kooperativer Wälder."},
   {q:"What did later studies often find about carbon transfer between trees?", o:["It did not occur at all","It was too small to affect seedling survival","It only happened in young forests","It harmed the fungi"], a:1, ex:"Transfer nachweisbar, aber zu gering."},
   {q:"What can be inferred about the claim that old trees nourish seedlings?", o:["It has been firmly established","It has been entirely disproved","It is not well supported by current evidence","It applies only to fungi"], a:2, ex:"Die Annahme bewusster gegenseitiger Hilfe ist umstritten."}
  ]},
 {id:"mac8", mock:true, title:"The Invention of Cuneiform",
  text:"Writing appeared in southern Mesopotamia around 3300 BCE, and its earliest purpose was not literature but accounting. Clay tablets from the city of Uruk record deliveries of grain, beer and livestock using small pictures and numerical signs. Scribes pressed a reed stylus into soft clay, and over the following centuries the pictures became abstract wedge-shaped marks, which is why the script is called cuneiform, from the Latin word for wedge. This simplification made writing faster, and it also allowed signs to represent sounds rather than objects alone.\n\nThe latter development was decisive. Once signs could stand for syllables, scribes were able to record the Sumerian language itself, including names, laws and eventually stories such as the epic of Gilgamesh. Literacy remained rare, however. Training in scribal schools lasted years, and the profession was largely confined to the sons of wealthy families, so writing reinforced existing hierarchies as much as it expanded access to knowledge. Because clay survives fire better than papyrus or parchment, archaeologists today possess hundreds of thousands of tablets, a record that is unusually rich for such an early period.",
  qs:[
   {q:"According to paragraph 1, what was the original purpose of writing in Mesopotamia?", o:["Recording stories","Keeping track of goods and deliveries","Writing laws","Teaching children"], a:1, ex:"Frühe Tafeln verzeichnen Lieferungen."},
   {q:"Why is the script called cuneiform?", o:["It was invented in the city of Cuneus","Its marks resemble wedges","It was written with a wedge-shaped knife","It was used by wedge makers"], a:1, ex:"cuneus = Keil."},
   {q:"The phrase \"confined to\" in paragraph 2 is closest in meaning to", o:["limited to","forced upon","freed from","opposed by"], a:0, ex:"confined to = beschränkt auf."},
   {q:"Why does the author mention that signs could stand for syllables?", o:["To explain how a spoken language could be written down in full","To show that writing became slower","To argue that pictures were more accurate","To describe how scribes were trained"], a:0, ex:"Silbenzeichen erlaubten die Aufzeichnung der Sprache."},
   {q:"What can be inferred from the final sentence?", o:["Clay tablets were easier to read than papyrus","The durability of clay explains why so many records survive","Most tablets were destroyed by fire","Papyrus was never used in Mesopotamia"], a:1, ex:"Ton überlebt Feuer besser, daher viele erhaltene Tafeln."}
  ]}
);
POOL.bas.push(
 {id:"mbs31", mock:true, skill:"wordorder", ctx:"What do you do after lectures?", pre:"I", ans:["usually","review","my notes","in the library"], post:".", extra:"reviewing"},
 {id:"mbs32", mock:true, skill:"indirect", ctx:"What did the tour guide ask?", pre:"He asked us", ans:["whether","we","had","booked tickets"], post:".", extra:"had we"},
 {id:"mbs33", mock:true, skill:"passive", ctx:"Is the library open on Sundays?", pre:"No,", ans:["it","has been","closed","since March"], post:".", extra:"closing"},
 {id:"mbs34", mock:true, skill:"conditional", ctx:"Will you go hiking tomorrow?", pre:"", ans:["Only if","the weather","stays","dry"], post:".", extra:"will stay"},
 {id:"mbs35", mock:true, skill:"comparison", ctx:"Is the new tram line faster than the bus?", pre:"", ans:["It takes","half as","long as","the bus does"], post:".", extra:"than"},
 {id:"mbs36", mock:true, skill:"inversion", ctx:"Do companies often grow this fast?", pre:"", ans:["Rarely","do","companies","grow this fast"], post:".", extra:"companies do"},
 {id:"mbs37", mock:true, skill:"verbpattern", ctx:"Did you call the dentist?", pre:"Yes, I", ans:["remembered","to","book","an appointment"], post:".", extra:"booking"},
 {id:"mbs38", mock:true, skill:"comparison", ctx:"Is the new campus bigger?", pre:"", ans:["It's","by far","the largest","in the region"], post:".", extra:"larger"},
 {id:"mbs39", mock:true, skill:"comparison", ctx:"Did the new schedule help?", pre:"", ans:["The earlier","I start,","the more","I get done"], post:".", extra:"most"},
 {id:"mbs40", mock:true, skill:"conditional", ctx:"Do you regret not studying abroad?", pre:"Yes,", ans:["I wish","I had","gone","to Sweden"], post:".", extra:"I would"}
);
POOL.email.push(
 {id:"mem4", mock:true, situation:"Two months ago, you took part in a research study run by the psychology department. You were told you would receive a payment of 40 euros within two weeks. You have not received the money, and an earlier message to the general department address was not answered.",
  task:"Write an email to the study coordinator, Dr. Hale. In your email, do the following:",
  bullets:["Explain which study you took part in and when.","Describe what you were promised and what has happened since.","Ask what you need to do to receive the payment."]}
);
POOL.disc.push(
 {id:"mds4", mock:true, course:"Political Science",
  prof:{name:"Dr. Hernandez", text:"Several countries have lowered the voting age to 16 for local or national elections. Supporters argue that this encourages young people to engage with politics early. Opponents claim that teenagers lack the experience needed to make informed decisions. Do you think the voting age should be lowered to 16, and why?"},
  posts:[{name:"Amara", text:"I support lowering it. People who vote at 16 are more likely to keep voting as adults, and decisions about schools and climate affect them directly, so they deserve a say."},{name:"Tobias", text:"I disagree. Many 16-year-olds still depend on their parents and have little experience with taxes or work. Better civic education in school would prepare them before they get the vote."}]}
);
POOL.repeat.push(
 {id:"mrp4", mock:true, scene:"Farmers Market Stall", desc:"You are helping out at a vegetable stall at a weekly farmers market. Listen to the stall owner and repeat what she says.", v:"airy",
  items:["Good morning, what can I get you?","These tomatoes were picked yesterday.","We grow everything without chemical sprays.","Bags are free, but we prefer that you bring your own.","If you buy three bunches of herbs, the fourth one is free.","We are here every Saturday from eight until one, even when it rains.","If you would like a box of vegetables delivered every week, you can sign up on the list at the end of the table."]}
);
POOL.interview.push(
 {id:"miv4", mock:true, topic:"Media and information", v:"glassy", intro:"Welcome, and thank you for joining our study about how people use media every day.",
  qs:["How do you usually get your news, and how much do you trust it?","Do you think social media has made people better or worse informed? Why?","Some people say that watching a film is just as valuable as reading the book it is based on. What is your opinion?","If you could design a new app to help students, what would it do and why?"]}
);
</script>
