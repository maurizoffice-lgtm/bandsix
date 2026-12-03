// IELTS Academic reading training pool (original practice content, not ETS/IELTS/Cambridge material)


// ---------------------------------------------------------------- TRUE / FALSE / NOT GIVEN drills
IELTS_ADD('irtf', [
{
  id: "t_irtf_1",
  title: "How geckos cling to walls",
  text: [
    "For centuries, the ability of geckos to run up walls and across ceilings puzzled observers. Aristotle mentioned it in the fourth century BC, and later naturalists proposed a variety of explanations, ranging from tiny suction cups to some form of glue. Neither idea survived close examination. Geckos leave no sticky residue behind, and they cling just as well in a vacuum, where suction cannot work.",
    "The real answer lies in the structure of the animal's toes. Each toe pad is covered with ridges, and each ridge carries thousands of hair-like structures called setae. A single seta is roughly a tenth of the width of a human hair, and its tip splits into hundreds of even finer branches ending in flat plates known as spatulae. Because these plates are so small, they can make extremely close contact with almost any surface, including ones that appear perfectly smooth to the human eye.",
    "At such tiny distances, a weak attraction between molecules, known as the van der Waals force, comes into play. Each individual contact is feeble, but a gecko has hundreds of millions of spatulae, and together they generate a remarkable grip. Calculations suggest that if every spatula on a gecko's feet were engaged at once, the animal could support far more than its own body weight. In practice, only a small fraction is in contact at any moment, which still leaves a large safety margin.",
    "Equally impressive is how easily geckos let go. Rather than pulling a foot straight off a surface, a gecko peels its toes away from the tip, changing the angle of the setae until the attraction disappears. This allows it to take many steps per second without getting stuck. The pads also appear to clean themselves: dirt particles tend to bond more strongly to the surface than to the setae, so after a few steps the toes are clear again.",
    "Not all geckos possess these pads, however. Some species that live mainly on the ground have lost them, which suggests that the adhesive system has evolved, and disappeared, more than once in the group's history.",
    "Engineers have been trying to copy the gecko's method for more than two decades. Synthetic dry adhesives built from microscopic fibres are now used in some robotic grippers, which can pick up delicate objects without leaving marks. However, artificial versions still wear out far more quickly than the real thing, and nobody has yet produced one that matches the gecko's combination of strength, reusability and self-cleaning."
  ].join("\n\n"),
  groups: [
    {k:'tfng', instr: "Do the following statements agree with the information given in the passage? Choose TRUE if the statement agrees with the information, FALSE if the statement contradicts the information, or NOT GIVEN if there is no information on this.", qs: [
      {q:"Aristotle was the first person to write about the climbing ability of geckos.", a:2, ex:"Im Text steht nur, dass Aristoteles es „mentioned“ hat – ob er der Erste war, wird nicht gesagt."},
      {q:"Geckos are able to hold on to surfaces even where there is no air.", a:0, ex:"„they cling just as well in a vacuum“ – im Vakuum gibt es keine Luft, also stimmt die Aussage."},
      {q:"A single seta is about ten times wider than a human hair.", a:1, ex:"Eine Seta ist „roughly a tenth of the width of a human hair“, also zehnmal schmaler, nicht breiter."},
      {q:"Geckos cannot grip surfaces that look completely smooth to people.", a:1, ex:"Die Spatulae haften an „almost any surface, including ones that appear perfectly smooth to the human eye“ – das Gegenteil der Aussage."},
      {q:"A gecko releases its foot by changing the angle of its setae.", a:0, ex:"Der Gecko löst die Zehen, indem er „the angle of the setae“ verändert, bis die Anziehung verschwindet."},
      {q:"Geckos that live on the ground can run faster than climbing species.", a:2, ex:"Über bodenlebende Arten heißt es nur, dass sie die Haftpolster verloren haben; über ihre Geschwindigkeit sagt der Text nichts."},
      {q:"Adhesives modelled on gecko feet are already used in some robots.", a:0, ex:"„Synthetic dry adhesives … are now used in some robotic grippers“ – das bestätigt die Aussage."}
    ]}
  ]
},
{
  id: "t_irtf_2",
  title: "Urban heat islands",
  text: [
    "On a calm summer evening, the centre of a large city can be several degrees warmer than the surrounding countryside. This phenomenon, known as the urban heat island, was first described in the early nineteenth century by Luke Howard, an amateur meteorologist who compared temperature records from London with those taken outside the city. Since then, it has been documented in cities on every inhabited continent.",
    "Several factors combine to produce the effect. Asphalt roads and dark roofs absorb a large share of the sunlight that falls on them and store it as heat. Cities also have far fewer plants than rural areas, and therefore lose an important natural cooling mechanism: the evaporation of water from leaves and soil. Tall buildings trap heat between them and reduce the wind that might otherwise carry it away, while vehicles, factories and air-conditioning units release additional waste heat into the streets.",
    "Perhaps surprisingly, the difference between city and countryside is usually greatest at night rather than during the day. Rural land cools quickly after sunset, whereas the materials of the city release the heat they have stored over many hours. The size of the effect also depends on the weather. On cloudy, windy nights the contrast may almost disappear, while on clear, still nights it can reach its maximum.",
    "The consequences go beyond discomfort. Higher temperatures increase the demand for electricity to run air conditioners, which in turn produces more waste heat. During heatwaves, the lack of cooling at night is a serious health risk, particularly for elderly people and those with heart or breathing problems. Heat also speeds up the chemical reactions that form ground-level ozone, so hot cities often suffer from poorer air quality as well.",
    "City authorities have tried a range of responses. Planting trees along streets and in parks is among the most popular, since trees provide shade and cool the air through evaporation. Its benefits take years to appear, however, as a young tree provides little shade. Roofs can be painted with reflective coatings or covered with plants, and some cities have opened up rivers that were once buried underground. Reflective roofs work immediately, although some studies suggest that in winter they slightly increase heating costs, because the building absorbs less of the sun's warmth.",
    "No single measure is enough on its own, and planners increasingly argue that heat should be considered from the very beginning when new districts are designed, rather than treated as a problem to be solved afterwards."
  ].join("\n\n"),
  groups: [
    {k:'tfng', instr: "Do the following statements agree with the information given in the passage? Choose TRUE if the statement agrees with the information, FALSE if the statement contradicts the information, or NOT GIVEN if there is no information on this.", qs: [
      {q:"Luke Howard was a professional scientist employed to study London's climate.", a:1, ex:"Howard war „an amateur meteorologist“ – also gerade kein angestellter Berufswissenschaftler."},
      {q:"Urban heat islands have been recorded in cities across all inhabited continents.", a:0, ex:"„documented in cities on every inhabited continent“ entspricht genau der Aussage."},
      {q:"The urban heat island effect is generally stronger during the day than at night.", a:1, ex:"Der Unterschied ist „usually greatest at night rather than during the day“ – das Gegenteil."},
      {q:"Waste heat from vehicles is the most important cause of urban heat islands.", a:2, ex:"Fahrzeuge werden nur als einer von mehreren Faktoren genannt; eine Rangfolge der Ursachen gibt der Text nicht."},
      {q:"Hot weather in cities can make air pollution worse.", a:0, ex:"Hitze beschleunigt die Bildung von „ground-level ozone“, daher „poorer air quality“."},
      {q:"Planting trees is cheaper than applying reflective roof coatings.", a:2, ex:"Der Text vergleicht nur, wie schnell die Maßnahmen wirken, nicht ihre Kosten."},
      {q:"Reflective roofs may lead to higher heating bills in winter.", a:0, ex:"„in winter they slightly increase heating costs“ bestätigt die Aussage."}
    ]}
  ]
},
{
  id: "t_irtf_3",
  title: "Why public libraries still matter",
  text: [
    "Every few years, a commentator announces that the public library has had its day. Why, the argument goes, should local governments pay for buildings full of printed books when almost any text can be found online within seconds? It is a neat argument, and in my view it is almost entirely wrong.",
    "It is true that the number of books borrowed has fallen in many countries over the past two decades. But measuring a library by its loans is rather like measuring a hospital by the number of bandages it hands out. Libraries today are where people without a reliable internet connection apply for jobs, where students without a quiet room at home come to revise, and where older residents learn to use the digital services that governments increasingly insist on. None of these activities appears in the borrowing figures.",
    "I am not suggesting that libraries should remain unchanged. Some have been slow to adapt, keeping rigid opening hours that suit staff better than the public, and treating any noise as a crime. The most successful branches I have visited are those that have abandoned the idea of silence everywhere and instead offer separate spaces for quiet study, group work and children's activities. Longer evening and weekend opening, in particular, seems to me far more important than investing in the latest technology.",
    "Critics often point to the cost of keeping buildings open. Yet the sums involved are modest compared with most public services, and closing a branch rarely saves as much as expected. Once it has gone, the people who depended on it simply turn to other services, such as job centres, schools and health clinics, which then bear the cost instead.",
    "There is also a quieter argument, and to my mind the most persuasive one. A library is one of very few indoor places where a person can spend an entire afternoon without being expected to buy anything. In towns where cafés and shopping centres have replaced most public spaces, that is not a small thing.",
    "Volunteers can help to run a library, and many do so admirably, but relying on them entirely is a mistake. Professional librarians bring skills in finding and judging information that are, if anything, more necessary in an age of online misinformation than they were before. Libraries will not survive merely because people feel nostalgic about them. They will survive if they continue to give communities things that nothing else provides."
  ].join("\n\n"),
  groups: [
    {k:'ynng', instr: "Do the following statements agree with the claims of the writer? Choose YES if the statement agrees with the claims of the writer, NO if the statement contradicts the claims of the writer, or NOT GIVEN if it is impossible to say what the writer thinks about this.", qs: [
      {q:"The claim that public libraries are no longer needed is largely mistaken.", a:0, ex:"Der Autor nennt das Argument „almost entirely wrong“ – er stimmt also zu, dass die Behauptung falsch ist."},
      {q:"The fall in borrowing has been greatest among young people.", a:2, ex:"Der Autor sagt nur, dass die Ausleihen insgesamt gesunken sind; zu Altersgruppen äußert er sich nicht."},
      {q:"Some libraries have opening hours that are more convenient for employees than for visitors.", a:0, ex:"„rigid opening hours that suit staff better than the public“ entspricht der Aussage."},
      {q:"Libraries should invest in new technology rather than extend their opening hours.", a:1, ex:"Längere Öffnungszeiten sind für ihn „far more important than investing in the latest technology“ – das Gegenteil."},
      {q:"Most people who visit libraries today go there mainly to use the internet.", a:2, ex:"Er nennt Internetnutzung als ein Beispiel unter mehreren, sagt aber nicht, dass dies der Hauptgrund für die meisten Besucher ist."},
      {q:"The fact that visitors do not have to spend money is the strongest reason for keeping libraries.", a:0, ex:"Diesen Punkt nennt er „to my mind the most persuasive one“ – ein Ort, an dem man nichts kaufen muss."},
      {q:"Libraries could be run entirely by volunteers without any loss of quality.", a:1, ex:"„relying on them entirely is a mistake“, weil Fachkräfte wichtige Fähigkeiten mitbringen – also Widerspruch."}
    ]}
  ]
}
]);

// ---------------------------------------------------------------- Matching headings drills
IELTS_ADD('irhd', [
{
  id: "t_irhd_1",
  title: "Sleep across the animal kingdom",
  text: [
    "A  For a long time, sleep was studied almost entirely in humans and a handful of laboratory mammals. Researchers assumed that it was a feature of animals with large, complex brains, and that creatures such as insects or worms merely had periods of reduced activity. Over the past few decades, however, sleep-like states have been identified in fruit flies, bees, worms and even jellyfish, which have no brain at all. This has forced scientists to reconsider when, and why, sleep first appeared.",
    "B  Defining sleep in such animals is not straightforward, since researchers cannot always record brain activity. Instead, they rely on behavioural criteria. A sleeping animal is typically still, adopts a characteristic posture and is slower to respond to stimuli such as light or touch. Most importantly, if it is prevented from resting, it later sleeps for longer or more deeply, as if making up for a debt. This 'rebound' is regarded as the clearest sign that a genuine need, rather than simple inactivity, is involved.",
    "C  The amount of sleep varies enormously between species. Some bats spend around twenty hours a day asleep, whereas giraffes and elephants in the wild may manage only two or three. Body size offers part of the explanation: large plant-eaters must spend many hours feeding, and animals that are vulnerable to predators cannot afford long periods of unconsciousness. Diet, habitat and whether an animal sleeps in a protected place all seem to play a role as well.",
    "D  Some animals have found ingenious ways to rest without losing awareness altogether. Dolphins and several species of bird can sleep with one half of the brain while the other half remains alert, often keeping open the eye that is connected to the waking half. This allows a dolphin to keep swimming and surfacing to breathe, and a bird at the edge of a flock to watch for danger. Frigatebirds have even been recorded sleeping in this way while flying over the ocean, though only for a few minutes at a time.",
    "E  Why sleep exists at all remains one of biology's open questions. Several functions have been proposed: saving energy, repairing cells, clearing waste products from the brain and strengthening memories. Each of these is supported by some evidence, but none seems able to explain on its own why almost every animal studied sleeps, given that sleep leaves it exposed to danger. Many researchers now suspect that sleep serves different purposes in different groups of animals.",
    "F  Whatever its function, the discovery of sleep in simple animals has had practical benefits. Because fruit flies and worms share many genes with humans and are cheap and quick to breed, they have become valuable tools for identifying genes that influence sleep. Several such genes, first found in flies, have later been linked to sleep disorders in people."
  ].join("\n\n"),
  groups: [
    {k:'match', sub:'headings', instr:"The reading passage has six paragraphs, A–F. Choose the correct heading for each paragraph from the list of headings below.",
     opts:["i  Competing explanations for a near-universal behaviour", "ii  Sleeping while staying partly awake", "iii  The risks of losing sleep in humans", "iv  A belief that had to be revised", "v  Simple creatures as useful research models", "vi  Why some animals never sleep", "vii  Identifying sleep through behaviour", "viii  How sleep changes with age", "ix  Explaining large differences between species"],
     qs: [
      {q:"Paragraph A", a:3, ex:"Die Annahme, nur Tiere mit großem Gehirn schliefen, musste aufgegeben werden: „This has forced scientists to reconsider“."},
      {q:"Paragraph B", a:6, ex:"Schlaf wird ohne Hirnmessung über „behavioural criteria“ erkannt (Stillliegen, Haltung, Rebound)."},
      {q:"Paragraph C", a:8, ex:"Es geht um die großen Unterschiede („varies enormously between species“) und mögliche Gründe wie Körpergröße und Fressfeinde."},
      {q:"Paragraph D", a:1, ex:"Delfine und Vögel schlafen „with one half of the brain while the other half remains alert“."},
      {q:"Paragraph E", a:0, ex:"Mehrere mögliche Funktionen werden genannt, aber keine erklärt allein, warum „almost every animal studied sleeps“."},
      {q:"Paragraph F", a:4, ex:"Fruchtfliegen und Würmer sind „valuable tools“, um Schlafgene zu finden."}
    ]},
    {k:'mcq', instr: "Choose the correct letter, A, B, C or D.", qs: [
      {q:"According to the writer, what is the clearest evidence that an animal is genuinely asleep?", o:["It remains completely still for long periods.", "It reacts slowly to light or touch.", "It sleeps more after being kept from resting.", "It adopts a typical body position."], a:2, ex:"Der „rebound“ – längerer oder tieferer Schlaf nach Schlafentzug – gilt als „the clearest sign“. Die anderen Merkmale werden nur als typisch genannt."},
      {q:"What does the writer say about frigatebirds?", o:["They sleep for long periods while flying.", "They can sleep for short periods in flight.", "They sleep more than most other seabirds.", "They close both eyes when sleeping at sea."], a:1, ex:"Sie schlafen im Flug, aber „only for a few minutes at a time“ – also nur kurz."}
    ]}
  ]
},
{
  id: "t_irhd_2",
  title: "The box that changed world trade",
  text: [
    "A  Before the 1950s, loading a cargo ship was slow, labour-intensive work. Goods arrived at the docks in sacks, barrels, crates and bales of every size, and teams of dockworkers carried or lifted each item on board and arranged it in the hold by hand. A large vessel might need a week or more to load and unload, and it was often said that ships spent almost as much time in port as they did at sea. Theft and damage were common, adding further to the cost of moving goods.",
    "B  The man usually credited with changing this was Malcom McLean, an American trucking businessman. Frustrated by the hours his lorries spent waiting at ports, he reasoned that it would be far simpler to lift the entire trailer body onto a ship than to unpack its contents. In 1956 he sent a converted tanker, the Ideal X, from Newark to Houston carrying fifty-eight metal boxes. The voyage itself was unremarkable; what mattered was that the cost of loading turned out to be a small fraction of the usual amount.",
    "C  The container did not spread overnight. Different companies used boxes of different sizes, so a container belonging to one firm often could not be handled by another firm's cranes or ships. It took years of negotiation before international standards for dimensions and corner fittings were agreed in the late 1960s. Once they were, a box could travel from a factory by lorry, train and ship without its contents ever being touched.",
    "D  The effects on ports were dramatic. Container ships needed deep water, huge cranes and vast areas of flat land to stack boxes, which old city-centre docks could not provide. New terminals were built on the edges of cities or in entirely new locations, and many historic waterfronts fell into decline before eventually being redeveloped as housing and offices. At the same time, the number of dockworkers needed fell sharply, leading to bitter disputes in several countries.",
    "E  For the wider economy, the most important consequence was a dramatic fall in the cost of shipping goods over long distances. Transport became so cheap and reliable that manufacturers could produce components in one country, assemble them in another and sell the finished product on a third continent. Many economists regard the container as at least as important as trade agreements in explaining the growth of world trade since the 1960s.",
    "F  The system is not without problems. Because trade between regions is unbalanced, millions of empty containers have to be shipped back each year, at considerable cost. In some years several thousand boxes are lost overboard in storms, and the sheer volume of traffic means that customs officers can physically inspect only a small proportion of the containers arriving at a port."
  ].join("\n\n"),
  groups: [
    {k:'match', sub:'headings', instr:"The reading passage has six paragraphs, A–F. Choose the correct heading for each paragraph from the list of headings below.",
     opts:["i  Unexpected benefits for city waterfronts", "ii  A businessman's practical solution", "iii  Difficulties that remain today", "iv  Why containers were adopted so quickly", "v  The slow and costly way cargo used to be handled", "vi  How cheaper transport reshaped manufacturing", "vii  The need for shared technical standards", "viii  The rise of the largest shipping companies", "ix  New locations and fewer jobs at the docks"],
     qs: [
      {q:"Paragraph A", a:4, ex:"Beschrieben wird die alte, langsame und teure Verladung von Hand („slow, labour-intensive work“, Diebstahl, Schäden)."},
      {q:"Paragraph B", a:1, ex:"Der Spediteur McLean hatte die einfache Idee, den ganzen Anhängeraufbau aufs Schiff zu heben."},
      {q:"Paragraph C", a:6, ex:"Container verbreiteten sich gerade nicht schnell („did not spread overnight“), bis gemeinsame „international standards“ vereinbart waren."},
      {q:"Paragraph D", a:8, ex:"Neue Terminals am Stadtrand und „the number of dockworkers needed fell sharply“. Die Umnutzung alter Ufer ist nur ein Nebenpunkt."},
      {q:"Paragraph E", a:5, ex:"Billiger Transport erlaubte es, Teile in einem Land zu fertigen und in einem anderen zu montieren."},
      {q:"Paragraph F", a:2, ex:"„The system is not without problems“: leere Container, Verluste auf See, kaum Kontrollen."}
    ]},
    {k:'mcq', instr: "Choose the correct letter, A, B, C or D.", qs: [
      {q:"Why did McLean first think of using containers?", o:["He wanted to reduce theft from ships.", "Shipping companies asked him to find a cheaper method.", "He had previously worked as a dockworker.", "His lorries were delayed for long periods at ports."], a:3, ex:"Er war „frustrated by the hours his lorries spent waiting at ports“. Diebstahl wird zwar erwähnt, aber nicht als sein Motiv."},
      {q:"What point does the writer make about empty containers?", o:["Many of them are lost in storms.", "Sending them back is expensive.", "Customs officers inspect them carefully.", "They are mainly used for trade within one region."], a:1, ex:"Leere Container müssen zurückgeschickt werden, „at considerable cost“, weil der Handel unausgeglichen ist."}
    ]}
  ]
},
{
  id: "t_irhd_3",
  title: "Cleaning old paintings",
  text: [
    "A  When visitors admire an old master painting in a museum, they rarely consider that what they see may differ considerably from what the artist intended. Over the centuries, paintings are affected by light, changes in humidity, smoke from candles and dirt from city air, and above all by the varnish applied to protect them. Most traditional varnishes made from natural resins turn yellow or brown as they age, so that a bright blue sky may appear green and pale skin may look golden.",
    "B  The removal of old varnish has always been controversial. In the mid-twentieth century, the cleaning of several famous works in a major European gallery provoked a heated public debate. Critics argued that the restorers had removed not only dirt and varnish but also delicate final layers of paint, known as glazes, which the artists had applied to soften their colours. Defenders replied that the critics had simply grown used to dirty pictures and mistook a brown film for artistic subtlety.",
    "C  Modern conservation has been shaped by the lessons of such disputes, and two principles are now widely accepted. The first is that any treatment should be reversible, so that materials added today can be removed by future conservators who may have better techniques. The second is minimal intervention: conservators aim to stabilise a work and do only what is necessary, rather than attempting to make it look new. Where paint has been lost, gaps are often filled with fine lines or dots that blend in from a distance but can be distinguished close up.",
    "D  Science has also changed the profession. X-ray and infrared imaging allow conservators to look beneath the surface and discover drawings or earlier compositions that the artist later painted over. Tiny samples, often smaller than a grain of sand, can be analysed to identify the pigments used, which sometimes helps to date a work or to reveal later additions by other hands. Such techniques have occasionally exposed forgeries, when a pigment turned out to have been invented long after the supposed artist had died.",
    "E  Despite these advances, conservators insist that their work remains a matter of judgement as well as science. Deciding how far to clean a painting means deciding which moment in its history should be presented: the day it left the artist's studio, or the state in which generations of viewers have known it. No laboratory test can answer that question, and many conservators now prefer to discuss major decisions openly with curators and, increasingly, with the public."
  ].join("\n\n"),
  groups: [
    {k:'match', sub:'headings', instr:"The reading passage has five paragraphs, A–E. Choose the correct heading for each paragraph from the list of headings below.",
     opts:["i  The high cost of restoring famous works", "ii  How age changes what viewers see", "iii  Evidence of forgery in a famous collection", "iv  Scientific methods for examining paintings", "v  A dispute about what was removed", "vi  Rules that guide modern treatment", "vii  Training to become a conservator", "viii  A decision that remains partly subjective"],
     qs: [
      {q:"Paragraph A", a:1, ex:"Licht, Schmutz und vergilbter Firnis verändern das Bild: ein blauer Himmel „may appear green“."},
      {q:"Paragraph B", a:4, ex:"Kritiker warfen den Restauratoren vor, auch „glazes“ entfernt zu haben – ein öffentlicher Streit."},
      {q:"Paragraph C", a:5, ex:"Zwei „principles are now widely accepted“: Reversibilität und minimaler Eingriff."},
      {q:"Paragraph D", a:3, ex:"Röntgen, Infrarot und Pigmentanalyse. Fälschungen werden nur nebenbei („occasionally“) erwähnt, nicht eine bestimmte Sammlung."},
      {q:"Paragraph E", a:7, ex:"Die Arbeit bleibt „a matter of judgement“; „No laboratory test can answer that question“."}
    ]},
    {k:'mcq', instr: "Choose the correct letter, A, B, C or D.", qs: [
      {q:"Why are areas of lost paint often filled with fine lines or dots?", o:["to make the repair invisible from every distance", "so that the repair can be recognised when viewed closely", "because this is cheaper than repainting the area", "to imitate the technique used by the original artist"], a:1, ex:"Die Ergänzungen fallen aus der Ferne nicht auf, „can be distinguished close up“."},
      {q:"According to the final paragraph, what do many conservators now prefer to do?", o:["rely on laboratory tests for every decision", "return paintings to their exact original state", "share important decisions with other people", "avoid cleaning paintings altogether"], a:2, ex:"Sie besprechen große Entscheidungen „openly with curators and, increasingly, with the public“."}
    ]}
  ]
}
]);

// ---------------------------------------------------------------- Completion drills
IELTS_ADD('irgc', [
{
  id: "t_irgc_1",
  title: "How limestone caves form",
  text: [
    "Limestone caves are among the most spectacular landscapes on Earth, yet they are produced by a remarkably slow chemical process. Limestone consists largely of calcium carbonate, often formed from the shells and skeletons of marine organisms that accumulated on ancient sea floors. On its own, pure water dissolves this rock only very slightly. Rainwater, however, absorbs carbon dioxide as it falls through the air and, more importantly, as it soaks through soil, where decaying plants and animals release large quantities of the gas. The result is a weak acid, capable of dissolving the rock over time.",
    "The acidic water does not attack the limestone evenly. It moves along cracks and along the boundaries between layers of rock, known as bedding planes, gradually widening them into channels. Most cave systems begin at or just below the water table, the level below which the ground is completely saturated. Here, water fills every opening and dissolution can proceed in all directions, creating tubes with a rounded cross-section. If the water level later falls, perhaps because a nearby river cuts its valley deeper, these tubes are left filled with air, and streams flowing along their floors may cut downwards, producing passages shaped like a keyhole.",
    "Once a cave contains air, the opposite process can begin. Water dripping from the ceiling releases some of its carbon dioxide into the cave atmosphere, which makes it less able to hold dissolved calcium carbonate. A tiny ring of mineral is left behind with each drop, and over thousands of years these rings build into hollow, straw-like tubes. When a straw becomes blocked, water flows down its outside, and it thickens into the familiar cone-shaped stalactite. Where drips land on the floor, stalagmites grow upwards to meet them, sometimes joining to form a column.",
    "The growth of these formations is extremely slow, often less than a millimetre a year, and is affected by the climate above ground. For this reason, scientists can cut thin slices from stalagmites and read their layers rather like tree rings, using changes in their chemistry to reconstruct past rainfall and temperature over many thousands of years. Caves are also fragile environments: the breath and body heat of large numbers of visitors can alter humidity and temperature, and touching formations with bare hands leaves oils that stop them growing."
  ].join("\n\n"),
  groups: [
    {k:'gap', limit:2, instr:"Complete the summary below. Choose NO MORE THAN TWO WORDS from the passage for each answer.", qs: [
      {q:"Limestone is made mainly of calcium carbonate, often from the remains of sea creatures. Rainwater becomes slightly acidic by absorbing carbon dioxide, especially while it passes through the ___.", acc:["soil"], ex:"„more importantly, as it soaks through soil“ – dort setzen verrottende Pflanzen und Tiere viel CO₂ frei."},
      {q:"The acid gradually widens cracks and ___ into channels.", acc:["bedding planes"], ex:"Das Wasser fließt entlang von Rissen und den Schichtgrenzen, „known as bedding planes“."},
      {q:"Most caves begin close to the ___, below which the rock is completely saturated.", acc:["water table"], ex:"„Most cave systems begin at or just below the water table“."},
      {q:"If a nearby river deepens its ___, the water level drops and streams may cut keyhole-shaped passages.", acc:["valley"], ex:"„because a nearby river cuts its valley deeper“ – danach sinkt der Wasserspiegel."},
      {q:"Drips from the ceiling leave rings of mineral that slowly build into hollow ___.", acc:["tubes","straw-like tubes"], ex:"Die Ringe bilden „hollow, straw-like tubes“; „tubes“ allein oder „straw-like tubes“ (ein Wort mit Bindestrich) sind korrekt."},
      {q:"Since their growth reflects the climate above ground, slices of ___ can reveal past rainfall and temperature.", acc:["stalagmites"], ex:"„scientists can cut thin slices from stalagmites and read their layers rather like tree rings“."},
      {q:"Visitors can damage caves, for example by leaving ___ on formations when they touch them.", acc:["oils"], ex:"Berührungen mit bloßen Händen hinterlassen „oils that stop them growing“."}
    ]}
  ]
},
{
  id: "t_irgc_2",
  title: "Building tall with timber",
  text: [
    "For most of the twentieth century, tall buildings meant steel and concrete. Wood was regarded as suitable for houses and small structures but too weak, too unpredictable and too likely to burn for anything larger. In recent decades, however, a material called cross-laminated timber, or CLT, has begun to change this view.",
    "CLT was developed in Austria and Germany in the 1990s. It is made by gluing layers of sawn boards on top of one another, with the grain of each layer running at right angles to the one below. An odd number of layers is normally used, most commonly three, five or seven. This crossed arrangement prevents the panels from warping and gives them strength in both directions, so that they can be used for walls, floors and roofs. The panels are cut to exact sizes in a factory, complete with openings for windows and doors, and are then delivered to the site ready for assembly.",
    "Supporters point to several advantages. Because the panels arrive ready-made, construction is considerably faster than with traditional methods, and building sites are quieter and produce less waste. The finished structure is also much lighter, which can reduce the size of the foundations required. The environmental argument is perhaps the strongest: trees absorb carbon dioxide as they grow, and this carbon remains stored in the wood for the life of the building, whereas producing cement releases large amounts of the gas.",
    "The most common concern is fire. Surprisingly, thick timber panels perform well in fires. The outer surface burns to form a layer of char, which insulates the wood behind it and slows further burning, so that the panel keeps much of its strength for a predictable period. Engineers can therefore calculate how thick a panel needs to be to remain standing for the required time. Moisture is a greater practical risk: if panels become wet during construction and are then enclosed before they dry, they may develop mould or decay.",
    "There are also doubts about supply. If timber construction expands rapidly, critics warn, demand for wood could encourage unsustainable logging unless forests are carefully certified and managed. Price is another obstacle in some markets, where CLT remains more expensive than concrete, partly because only a few factories produce it.",
    "Even so, the height of timber buildings has risen steadily. Several residential towers of more than fifteen storeys now exist, usually combining CLT with a central core for lifts and stairs."
  ].join("\n\n"),
  groups: [
    {k:'gap', limit:1, instr:"Complete the notes below. Choose ONE WORD AND/OR A NUMBER from the passage for each answer.", qs: [
      {q:"Cross-laminated timber (CLT) – origin: developed in Austria and Germany in the ___", acc:["1990s","1990's"], ex:"„CLT was developed in Austria and Germany in the 1990s.“"},
      {q:"Structure: boards glued in layers, each layer's grain at right ___ to the one below", acc:["angles"], ex:"„with the grain of each layer running at right angles to the one below“."},
      {q:"Usual number of layers: three, five or ___", acc:["seven","7"], ex:"„most commonly three, five or seven“."},
      {q:"Production: panels cut to size, with openings, in a ___", acc:["factory"], ex:"„The panels are cut to exact sizes in a factory“."},
      {q:"Advantage: lighter structure, so smaller ___ are needed", acc:["foundations"], ex:"„which can reduce the size of the foundations required“."},
      {q:"Fire: the outer surface turns into ___, which protects the wood inside", acc:["char"], ex:"„The outer surface burns to form a layer of char, which insulates the wood behind it“."},
      {q:"Moisture: wet panels enclosed too early may suffer mould or ___", acc:["decay"], ex:"„they may develop mould or decay“."},
      {q:"Cost: in some markets more expensive than ___", acc:["concrete"], ex:"„CLT remains more expensive than concrete“."}
    ]}
  ]
},
{
  id: "t_irgc_3",
  title: "The spacing effect",
  text: [
    "In the 1880s, the German psychologist Hermann Ebbinghaus carried out a series of memory experiments on the one subject he had easy access to: himself. He memorised long lists of meaningless syllables such as 'DAX' or 'BOK', chosen so that he could not link them to words he already knew, and then measured how much he remembered after different intervals. Two of his findings have influenced research ever since. The first was the 'forgetting curve': memory declines very rapidly in the hours after learning and then more gradually. The second was that he needed fewer repetitions in total when he spread his practice over several days than when he crammed it into a single session.",
    "This second finding, now called the spacing effect, has been confirmed in hundreds of later studies, with learners of all ages and with material ranging from vocabulary to medical procedures. In a typical experiment, two groups study the same material for the same total time. One group studies in a single block, the other in several shorter sessions separated by gaps. On a test given immediately afterwards, the first group often performs as well or even better. On a test a week or a month later, however, the spaced group usually remembers considerably more.",
    "Why should spacing help? One explanation is that when material is repeated after a delay, the learner must make an effort to retrieve it, and this effortful recall strengthens the memory more than easy repetition does. Another suggests that studying on different occasions links the information to a greater variety of contexts, providing more routes by which it can later be recalled. The two explanations are not mutually exclusive, and both may contribute.",
    "The ideal gap depends on how long the information needs to be retained. Research suggests that if a test is a week away, reviewing material a day or two after first learning it works well, whereas for knowledge needed in a year's time, gaps of several weeks are more effective.",
    "Despite the strength of the evidence, spacing is surprisingly rarely used. Many students prefer cramming because it produces a feeling of fluency: the material seems familiar after repeated reading, which they mistake for lasting learning. Teachers, too, often organise courses so that each topic is covered once and then left behind. Some digital flashcard apps now schedule reviews automatically, increasing the interval each time an item is answered correctly."
  ].join("\n\n"),
  groups: [
    {k:'gap', limit:2, instr:"Complete the sentences below. Choose NO MORE THAN TWO WORDS from the passage for each answer.", qs: [
      {q:"Ebbinghaus chose meaningless syllables so that he could not connect them to ___ he already knew.", acc:["words"], ex:"„chosen so that he could not link them to words he already knew“."},
      {q:"According to the forgetting curve, memory falls fastest in the ___ after learning.", acc:["hours"], ex:"„memory declines very rapidly in the hours after learning and then more gradually“."},
      {q:"In a typical spacing experiment, both groups study for the same ___.", acc:["total time"], ex:"„two groups study the same material for the same total time“."},
      {q:"Learners who study in a single block may do just as well on a test given ___.", acc:["immediately afterwards","immediately"], ex:"„On a test given immediately afterwards, the first group often performs as well or even better.“"}
    ]},
    {k:'gap', limit:3, instr:"Answer the questions below. Choose NO MORE THAN THREE WORDS from the passage for each answer.", qs: [
      {q:"What kind of recall is thought to strengthen memory more than easy repetition? ___", acc:["effortful recall","effortful"], ex:"„this effortful recall strengthens the memory more than easy repetition does“."},
      {q:"What feeling leads many students to prefer cramming? ___", acc:["fluency","feeling of fluency"], ex:"Pauken erzeugt „a feeling of fluency“, das mit dauerhaftem Lernen verwechselt wird."},
      {q:"What type of app can plan reviews automatically? ___", acc:["digital flashcard apps","flashcard apps","digital flashcard","flashcard","digital flashcard app","flashcard app"], ex:"„Some digital flashcard apps now schedule reviews automatically“."}
    ]}
  ]
}
]);

// ---------------------------------------------------------------- MCQ / matching features / sentence endings drills
IELTS_ADD('irmc', [
{
  id: "t_irmc_1",
  title: "Disappearing languages",
  text: [
    "Of the roughly seven thousand languages spoken in the world today, linguists estimate that around forty per cent are endangered. Many have only a few hundred speakers, most of them elderly. Languages have always disappeared, of course, but the current rate of loss is thought to be far higher than at any time in the past, driven by urbanisation, migration and the dominance of a small number of global languages in education, media and business.",
    "A language rarely dies because its speakers are forbidden to use it, although this has happened. More often, the process is gradual and almost invisible. Parents who speak a minority language decide that their children will have better opportunities if they grow up speaking the national language, and stop using their own at home. The children may understand the old language but never speak it confidently, and their own children do not learn it at all. Within three generations, a language that was spoken by an entire community can be reduced to a handful of elderly speakers.",
    "Why should this matter to anyone other than the speakers themselves? Linguists offer several answers. Each language represents a distinct way of organising experience: some, for instance, describe locations using compass directions rather than 'left' and 'right', and studying them has challenged assumptions about how the mind represents space. Languages also carry detailed knowledge of local plants, animals and environments, much of which has never been written down. When the last fluent speakers die, this knowledge may disappear with them.",
    "Efforts to document endangered languages have increased considerably since the 1990s. Linguists record conversations, stories and songs, and produce dictionaries and grammars. Yet documentation alone does not keep a language alive; a language survives only if people continue to use it in daily life. Some of the most successful revival projects have involved 'language nests', in which young children are cared for by fluent elderly speakers who speak to them only in the endangered language. Such programmes, pioneered by Māori communities in New Zealand in the early 1980s, have since been adapted elsewhere.",
    "The example usually cited as the most remarkable revival is Hebrew, which for many centuries was used mainly for reading and prayer before becoming the everyday language of millions of people in the twentieth century. Most linguists caution, however, that Hebrew's case was unusual, since it was supported by strong political and religious motivation and by a large population willing to adopt it. For smaller communities, a more realistic aim may be to ensure that a language continues to be spoken alongside a majority language, rather than to replace it."
  ].join("\n\n"),
  groups: [
    {k:'mcq', instr: "Choose the correct letter, A, B, C or D.", qs: [
      {q:"What does the writer say about the present loss of languages?", o:["It is mainly caused by governments banning minority languages.", "It is happening faster than in earlier periods.", "It affects all of the world's seven thousand languages.", "It has slowed down since the 1990s."], a:1, ex:"„the current rate of loss is thought to be far higher than at any time in the past“. Verbote kommen laut Text nur selten vor."},
      {q:"According to the second paragraph, a language typically disappears when", o:["speakers are punished for using it.", "children are taught it only at school.", "elderly speakers move to the cities.", "parents decide not to pass it on to their children."], a:3, ex:"Eltern hören auf, die Sprache zu Hause zu sprechen, weil sie sich für ihre Kinder bessere Chancen erhoffen. Verbote sind laut Text „rarely“ die Ursache."},
      {q:"The writer mentions languages that use compass directions in order to", o:["show how such languages have changed ideas about the mind.", "explain why some languages are difficult to learn.", "prove that 'left' and 'right' exist in every language.", "describe how speakers find their way in unfamiliar places."], a:0, ex:"Die Untersuchung solcher Sprachen „has challenged assumptions about how the mind represents space“."},
      {q:"What is the writer's view of documenting languages?", o:["It has not been necessary since the 1990s.", "It is the most effective way to save a language.", "It is valuable but not sufficient on its own.", "It should concentrate mainly on songs and stories."], a:2, ex:"„documentation alone does not keep a language alive“ – Dokumentation ist nützlich, reicht aber allein nicht."},
      {q:"What happens in a 'language nest'?", o:["Elderly people are taught the national language.", "Young children hear only the endangered language from older speakers.", "Parents and children attend language classes together.", "Linguists record the speech of young children."], a:1, ex:"Kleine Kinder werden von älteren Muttersprachlern betreut, „who speak to them only in the endangered language“."},
      {q:"Why do most linguists regard the revival of Hebrew as unusual?", o:["It had never been used for reading.", "It took place within a single generation.", "It replaced several other languages at once.", "It was backed by strong motivation and many willing speakers."], a:3, ex:"Hebräisch hatte „strong political and religious motivation“ und „a large population willing to adopt it“."},
      {q:"What does the writer suggest is a realistic aim for small language communities?", o:["keeping their language in use alongside a majority language", "making their language the main language of their region", "recording every remaining speaker of the language", "following the example of Hebrew as closely as possible"], a:0, ex:"Realistisch sei, dass die Sprache „continues to be spoken alongside a majority language, rather than to replace it“."}
    ]}
  ]
},
{
  id: "t_irmc_2",
  title: "Why music sends shivers down the spine",
  text: [
    "Most people have experienced it: a passage of music produces a shiver down the spine or a tingling at the back of the neck. Psychologists call these sensations 'musical chills', and over the past two decades they have become a popular subject of research, partly because they offer a measurable sign of a strong emotional response.",
    "Early work focused on what happens in the body. Dr Hannah Velde, who monitored listeners' skin conductance and heart rate, found that chills were accompanied by the same physical changes as other moments of intense arousal. She argues that chills are best understood as a by-product of the body's alarm system: a sudden change in the music is briefly treated as a possible threat, and when the listener realises there is no danger, the fear turns into pleasure.",
    "Professor Tomás Ribeiro is unconvinced by this explanation. In his view, the defining feature of chill-inducing passages is not surprise but expectation. Analysing hundreds of passages that listeners had marked, he found that most occurred at moments the music had been building towards for some time, such as the return of a main theme or the entry of a full choir. The pleasure, he claims, comes from a prediction being fulfilled after a delay, not from shock.",
    "Dr Amira Haddad has looked at the question from a different angle, asking why some people experience chills often and others almost never. Her surveys suggest that the strongest predictor is not musical training but a personality trait known as 'openness to experience', which includes curiosity and a strong interest in art and ideas. Musicians, she notes, are no more likely to get chills than non-musicians with a similar personality.",
    "Dr Kenji Morimoto has investigated whether the effect depends on culture. Playing the same recordings to listeners from several countries, he found that the precise moments that produced chills varied considerably with the listeners' musical background, but that sudden increases in loudness and the entry of a solo voice produced chills in almost every group. He concludes that some triggers are learned while others appear to be shared across cultures.",
    "Finally, Professor Ruth Okafor has drawn attention to the social side of the experience. She points out that chills are reported more often at live concerts than when people listen alone, and suggests that the sense of sharing an emotion with others may intensify the response. Like Ribeiro, she rejects the idea that chills are essentially a reaction to danger, describing them instead as a sign of emotional connection.",
    "Despite their disagreements, all five researchers accept that chills are linked to the brain's reward system, the same circuits involved in responses to food and other pleasures. The debate is about what activates that system in the case of music."
  ].join("\n\n"),
  groups: [
    {k:'match', sub:'features', instr:"Look at the following statements and the list of researchers below. Match each statement with the correct researcher, A–E. NB You may use any letter more than once.",
     opts:["A  Dr Hannah Velde", "B  Professor Tomás Ribeiro", "C  Dr Amira Haddad", "D  Dr Kenji Morimoto", "E  Professor Ruth Okafor"],
     qs: [
      {q:"Chills are more likely when people listen as part of an audience.", a:4, ex:"Okafor: Chills werden „more often at live concerts than when people listen alone“ berichtet."},
      {q:"Chills occur when a listener's expectation is satisfied after a wait.", a:1, ex:"Ribeiro: „a prediction being fulfilled after a delay, not from shock“."},
      {q:"A person's character predicts chills better than their musical education.", a:2, ex:"Haddad: der stärkste Prädiktor ist „not musical training but a personality trait“."},
      {q:"Chills start as a reaction to something that might be dangerous.", a:0, ex:"Velde: eine plötzliche Änderung wird „briefly treated as a possible threat“."},
      {q:"Certain musical features cause chills in listeners from many different backgrounds.", a:3, ex:"Morimoto: Lautstärkesprünge und eine Solostimme lösten Chills „in almost every group“ aus."},
      {q:"Bodily measurements show that chills resemble other states of strong excitement.", a:0, ex:"Velde maß Hautleitfähigkeit und Puls: dieselben Veränderungen wie bei „other moments of intense arousal“."},
      {q:"Chills are a sign of emotional connection rather than fear.", a:4, ex:"Okafor beschreibt Chills „as a sign of emotional connection“. Ribeiro lehnt die Gefahrenthese zwar auch ab, spricht aber von erfüllter Erwartung."}
    ]}
  ]
},
{
  id: "t_irmc_3",
  title: "The science of sourdough",
  text: [
    "Bread made with commercial yeast is a relatively recent invention. For most of history, bakers raised their dough using a 'starter': a mixture of flour and water in which wild yeasts and bacteria have been allowed to grow. Bread made in this way, now usually called sourdough, has enjoyed a remarkable revival, and scientists have become increasingly interested in the complex community of microbes that makes it possible.",
    "A starter is created simply by mixing flour and water and leaving it at room temperature. The microbes come mainly from the flour itself, and to a lesser extent from the baker's hands and the surrounding kitchen. Over the first week or so, the community changes rapidly as different species compete, but if the starter is regularly 'fed' with fresh flour and water, it eventually settles into a stable mixture dominated by a small number of yeast species and lactic acid bacteria.",
    "The two groups of organisms play different roles. The yeasts produce most of the carbon dioxide that makes the dough rise, along with small amounts of alcohol that evaporate during baking. The bacteria, which typically outnumber the yeasts by a large margin, produce lactic and acetic acids. These acids give sourdough its characteristic sour taste and also lower the pH of the dough, which helps to prevent the growth of mould and allows the bread to stay fresh for longer than most bread made with commercial yeast.",
    "Bakers can influence the balance between these processes. A warmer, wetter starter tends to favour lactic acid, which produces a mild, creamy sourness, while a cooler, stiffer starter encourages more acetic acid, the sharper acid also found in vinegar. The type of flour matters as well: wholegrain flours contain more nutrients for the microbes and usually ferment faster than white flour.",
    "The long fermentation of sourdough may also have nutritional benefits. Grains contain a compound called phytic acid, which binds to minerals such as iron and zinc and makes them harder for the body to absorb. During slow fermentation, enzymes break down much of this compound. Some people who have difficulty digesting ordinary bread report that they tolerate sourdough better, although sourdough made from wheat is not safe for people with coeliac disease, since fermentation does not remove enough gluten.",
    "Perhaps the most surprising finding of recent research is how varied starters are. A large international study of several hundred home starters found that no two contained exactly the same mix of microbes, and that where a starter came from explained surprisingly little of this variation."
  ].join("\n\n"),
  groups: [
    {k:'match', sub:'endings', instr:"Complete each sentence with the correct ending, A–J, below.",
     opts:["A  the flour used to make it.", "B  the baker's hands and the kitchen.", "C  a stable mixture dominated by a few species.", "D  the yeasts in the starter.", "E  keep fresh for a longer time.", "F  a sharper, vinegar-like sourness.", "G  a mild, creamy sourness.", "H  certain minerals easier for the body to absorb.", "I  bread suitable for people with coeliac disease.", "J  explains relatively little about its mix of microbes."],
     qs: [
      {q:"The microbes in a new starter come mainly from", a:0, ex:"„The microbes come mainly from the flour itself“; Hände und Küche nur „to a lesser extent“."},
      {q:"Feeding a starter regularly eventually produces", a:2, ex:"Er „settles into a stable mixture dominated by a small number of yeast species and lactic acid bacteria“."},
      {q:"Most of the gas that makes sourdough rise is produced by", a:3, ex:"„The yeasts produce most of the carbon dioxide that makes the dough rise“ – die Bakterien liefern die Säuren."},
      {q:"The acids made by the bacteria help sourdough", a:4, ex:"Die Säuren senken den pH-Wert und „allows the bread to stay fresh for longer“."},
      {q:"A cool, stiff starter tends to give bread", a:5, ex:"Er fördert „acetic acid, the sharper acid also found in vinegar“. Mild und cremig wird es bei warmem, feuchtem Starter."},
      {q:"The breakdown of phytic acid during fermentation may make", a:7, ex:"Phytinsäure bindet Eisen und Zink und macht sie schwer aufnehmbar; Enzyme bauen sie ab. Für Zöliakie-Betroffene ist Weizen-Sauerteig dagegen „not safe“."},
      {q:"The place where a starter comes from", a:9, ex:"„where a starter came from explained surprisingly little of this variation“."}
    ]}
  ]
}
]);

// ---------------------------------------------------------------- Full passages
IELTS_ADD('irp', [
{
  id: "t_irp_1",
  title: "Fresh water from the sea",
  text: [
    "A  Almost all of the water on Earth is in the oceans, and only a small proportion of the rest is fresh water that is easy to reach in rivers, lakes and underground aquifers. As populations grow and droughts become more frequent in many regions, the idea of turning seawater into drinking water has moved from the edges of water policy towards its centre. Today there are well over fifteen thousand desalination plants operating around the world, and in some dry countries they supply the majority of the water that comes out of household taps.",
    "B  The basic principle has been understood for a very long time. Ancient writers observed that water evaporating from the sea leaves its salt behind, and sailors on long voyages sometimes boiled seawater and collected the steam to produce drinkable water. The first large-scale plants, built in the mid-twentieth century, worked on the same principle. Seawater was heated, often in a series of chambers at progressively lower pressure so that it boiled at lower temperatures, and the vapour was condensed as fresh water. These thermal plants were reliable but consumed enormous quantities of energy, which is why they were built mainly in places where oil and gas were cheap.",
    "C  Since the 1980s, a different method has gradually taken over. In reverse osmosis, seawater is pushed at high pressure against a membrane with pores so small that water molecules can pass through while most dissolved salts cannot. Early membranes were fragile and easily blocked, but steady improvements in their materials have made them both more durable and more efficient. Equally important has been the introduction of energy recovery devices, which capture the pressure of the salty water leaving the membranes and use it to help pressurise the incoming seawater. As a result, the energy needed to produce a cubic metre of fresh water by reverse osmosis has fallen to a fraction of what it was forty years ago, and the method now accounts for most of the world's desalination capacity.",
    "D  Even so, desalination remains more expensive than most conventional sources of water. Pushing water through a membrane requires a great deal of electricity, and physics sets a lower limit on how little energy the process can ever use. Modern plants are already within a few times of that theoretical minimum, so further dramatic savings are unlikely to come from the membranes themselves. Engineers instead focus on reducing other costs, such as pre-treating the seawater to remove sand and organic matter, and building plants close to the towns they serve to cut the cost of pumping water inland.",
    "E  The environmental effects of desalination cause greater concern than its price. The process produces a highly concentrated salty liquid known as brine, and for every litre of fresh water a plant typically discharges more than a litre of brine back into the sea. Because brine is denser than seawater, it tends to sink and spread along the seabed, where it can harm organisms that cannot tolerate changes in salinity. The brine may also contain chemicals used to clean the membranes and prevent the growth of algae. In addition, the pipes that draw seawater into a plant can trap fish and suck in eggs and larvae.",
    "F  These problems are not impossible to manage. Well-designed outlets spread the brine through many small openings so that it mixes quickly with the surrounding water, and some plants dilute it before release. Intakes can be placed beneath the seabed, where sand acts as a natural filter, or fitted with screens and slow-flowing openings that allow fish to swim away. Researchers are also investigating ways to extract useful minerals such as magnesium and lithium from brine, although so far none of these methods has proved commercially viable on a large scale.",
    "G  Perhaps the most significant debate concerns energy and climate. A plant powered by electricity from coal or gas adds to the greenhouse gas emissions that are contributing to the very droughts it is meant to address. For this reason, several new projects have been linked to solar or wind farms, and because a plant can store its output in tanks and reservoirs, it can be run harder when renewable electricity is plentiful. Critics argue, however, that desalination should be a last resort. Repairing leaking pipes, recycling wastewater and encouraging households and farmers to use water more carefully, they point out, are usually cheaper and less damaging. Most water planners now take a middle position: desalination is unlikely to solve the world's water problems on its own, but in coastal cities with few alternatives it has become an essential part of the supply."
  ].join("\n\n"),
  groups: [
    {k:'match', sub:'info', instr:"The reading passage has seven paragraphs, A–G. Which paragraph contains the following information? NB You may use any letter more than once.",
     opts:["A","B","C","D","E","F","G"],
     qs: [
      {q:"a description of how fish can be protected from being drawn into a plant", a:5, ex:"Absatz F: Ansaugöffnungen mit „screens and slow-flowing openings that allow fish to swim away“. Absatz E nennt nur das Problem."},
      {q:"a reference to the use of desalinated water on ships in the past", a:1, ex:"Absatz B: „sailors on long voyages sometimes boiled seawater“."},
      {q:"an explanation of why better membranes will not greatly reduce energy use in future", a:3, ex:"Absatz D: Anlagen sind schon nahe am theoretischen Minimum, „so further dramatic savings are unlikely to come from the membranes themselves“."},
      {q:"an example of how plants can adjust to changes in the supply of electricity", a:6, ex:"Absatz G: Wasser lässt sich speichern, daher kann die Anlage laufen, „when renewable electricity is plentiful“."},
      {q:"a mention of where early large plants were usually built", a:1, ex:"Absatz B: thermische Anlagen standen „mainly in places where oil and gas were cheap“."}
    ]},
    {k:'tfng', instr: "Do the following statements agree with the information given in the passage? Choose TRUE if the statement agrees with the information, FALSE if the statement contradicts the information, or NOT GIVEN if there is no information on this.", qs: [
      {q:"The first reverse osmosis membranes were easily damaged.", a:0, ex:"„Early membranes were fragile and easily blocked“ – zerbrechlich heißt leicht zu beschädigen."},
      {q:"Most new desalination plants are built and run by private companies.", a:2, ex:"Über Eigentümer oder Betreiber der Anlagen sagt der Text nichts."},
      {q:"Brine usually stays near the surface after it is released into the sea.", a:1, ex:"Sole ist dichter als Meerwasser und „tends to sink and spread along the seabed“ – also das Gegenteil."},
      {q:"Extracting minerals from brine is already profitable on a large scale.", a:1, ex:"„none of these methods has proved commercially viable on a large scale“ widerspricht der Aussage."}
    ]},
    {k:'gap', limit:1, instr:"Complete the summary below. Choose ONE WORD ONLY from the passage for each answer.", qs: [
      {q:"A desalination plant that uses electricity from coal or gas may worsen the ___ it is supposed to help with.", acc:["droughts","drought"], ex:"Die Emissionen tragen zu „the very droughts it is meant to address“ bei."},
      {q:"For this reason, some new plants have been connected to solar or ___ farms.", acc:["wind"], ex:"„several new projects have been linked to solar or wind farms“."},
      {q:"Because output can be stored in tanks and ___, a plant can work harder when renewable power is plentiful.", acc:["reservoirs"], ex:"„because a plant can store its output in tanks and reservoirs“."},
      {q:"Critics would rather see measures such as repairing leaking pipes and recycling ___.", acc:["wastewater"], ex:"Kritiker nennen „Repairing leaking pipes, recycling wastewater“ als günstigere Alternativen."}
    ]}
  ]
},
{
  id: "t_irp_2",
  title: "The invention of standard time",
  text: [
    "Today it seems obvious that every clock in a town, region or country should show the same time. For most of human history, however, this was neither possible nor necessary. Each place kept its own local time, based on the position of the sun: noon was the moment when the sun stood highest in the sky. Because the Earth rotates from west to east, noon arrives slightly later the further west one travels, about four minutes later for every degree of longitude. In England, the city of Bristol was roughly ten minutes behind London, and the clock on its corn exchange still has two minute hands, one showing local time and the other London time.",
    "As long as people travelled no faster than a horse, these differences hardly mattered. A traveller arriving in a new town simply adjusted his watch, if he owned one. The railways changed this. Trains made it possible to cross a country in hours, and timetables that listed departures in dozens of different local times were confusing for passengers and, more seriously, dangerous for railway companies running trains in both directions on a single track.",
    "Britain, with its early and dense rail network, was the first country to address the problem. In 1840 the Great Western Railway began using London time throughout its network, and other companies soon followed. By the end of the decade, most British railways had adopted what became known as 'railway time', based on the observatory at Greenwich. From the early 1850s, time signals were sent along telegraph wires from Greenwich to towns across the country, allowing clocks to be set accurately. Many towns quickly adopted railway time for their public clocks, but others held out for years, and it was not until 1880 that Greenwich time became the legal time throughout Great Britain.",
    "The situation in the United States was far more complicated. The country stretched across more than fifty degrees of longitude, and each railway company set its own time, usually that of its headquarters or of a major city on its route. Large stations sometimes displayed several clocks, each showing the time used by a different company. Proposals for a national system had circulated for years, but the federal government showed little interest, and in the end the railways acted on their own. On 18 November 1883, American and Canadian railways switched to a system of standard time zones, each one hour apart. In many towns, clocks were stopped or turned back at noon, and the date became known as 'the day of two noons'.",
    "Not everyone welcomed the change. Some newspapers complained that railway companies had no right to decide the time for everyone, and a few cities refused to give up local time, which they regarded as the true time given by nature. It was not until 1918 that standard time zones were made law across the United States, thirty-five years after the railways had introduced them.",
    "Meanwhile, the question had become international. A Canadian railway engineer, Sandford Fleming, had campaigned since the 1870s for a worldwide system of time zones. According to a story he often told, his interest began when he missed a train in Ireland because a timetable had printed the wrong time. In 1884, delegates from twenty-five nations met in Washington, D.C., to choose a single prime meridian, the line of zero longitude from which all others would be measured. Greenwich was chosen, largely because most of the world's shipping already relied on charts based on it. The decision was not unanimous: France abstained and continued to use the Paris meridian for several more decades.",
    "It is often assumed that the Washington conference created the modern system of time zones. In fact, it did not. Delegates agreed on a prime meridian and a 'universal day' for scientific purposes, but they left each country free to decide its own civil time. Time zones based on Greenwich spread only gradually over the following decades, and even today many do not follow neat one-hour steps. Several countries use zones that differ from their neighbours by half an hour or even three-quarters of an hour, and some very large countries use a single time across their entire territory, so that in some regions the sun may rise long after people have arrived at work.",
    "The history of standard time is a reminder that something which now appears natural was once the subject of fierce argument. Time, it turned out, was not simply given by the sun; it was a matter of agreement, and agreements, as the railway companies discovered, require someone willing to take the first step."
  ].join("\n\n"),
  groups: [
    {k:'tfng', instr: "Do the following statements agree with the information given in the passage? Choose TRUE if the statement agrees with the information, FALSE if the statement contradicts the information, or NOT GIVEN if there is no information on this.", qs: [
      {q:"Local time in Bristol was ahead of London time.", a:1, ex:"Bristol lag „roughly ten minutes behind London“ – also zurück, nicht voraus."},
      {q:"Telegraph signals enabled towns to set their clocks to Greenwich time.", a:0, ex:"„time signals were sent along telegraph wires from Greenwich … allowing clocks to be set accurately“."},
      {q:"Every British town adopted railway time for its public clocks as soon as it was introduced.", a:1, ex:"Viele Städte übernahmen sie schnell, „but others held out for years“ – also nicht alle sofort."},
      {q:"Some American stations showed different times on separate clocks.", a:0, ex:"„Large stations sometimes displayed several clocks, each showing the time used by a different company.“"},
      {q:"The switch to time zones in 1883 led to several train accidents.", a:2, ex:"Über Unfälle nach der Umstellung 1883 sagt der Text nichts; Gefahren werden nur allgemein für die Zeit davor erwähnt."},
      {q:"Sandford Fleming was employed by an Irish railway company.", a:2, ex:"Fleming war „A Canadian railway engineer“ und verpasste einen Zug in Irland – für wen er arbeitete, steht nicht im Text."}
    ]},
    {k:'gap', limit:2, instr:"Complete the sentences below. Choose NO MORE THAN TWO WORDS from the passage for each answer.", qs: [
      {q:"Because clocks were stopped or turned back at noon, 18 November 1883 was called 'the day of ___'.", acc:["two noons"], ex:"„the date became known as 'the day of two noons'“."},
      {q:"A few cities kept local time because they saw it as the ___ given by nature.", acc:["true time"], ex:"„which they regarded as the true time given by nature“."},
      {q:"Greenwich was chosen mainly because most of the world's ___ already relied on charts based on it.", acc:["shipping"], ex:"„largely because most of the world's shipping already relied on charts based on it“."}
    ]},
    {k:'mcq', instr: "Choose the correct letter, A, B, C or D.", qs: [
      {q:"According to the writer, why did differences in local time become a problem?", o:["More people began to own watches.", "Faster travel made timetables confusing and unsafe.", "Towns started to compete with one another.", "Public clocks became less accurate."], a:1, ex:"Mit der Eisenbahn waren Fahrpläne in vielen Ortszeiten „confusing for passengers and … dangerous“."},
      {q:"What does the writer say about the 1884 conference in Washington?", o:["It created the system of time zones used today.", "All the nations present voted for Greenwich.", "It allowed each country to choose its own civil time.", "It was organised by Sandford Fleming."], a:2, ex:"Die Delegierten „left each country free to decide its own civil time“. Frankreich enthielt sich, die Zeitzonen entstanden erst später."},
      {q:"Why does the writer mention countries whose zones differ by half an hour?", o:["to show that time zones still do not follow one neat pattern", "to criticise countries that ignored the conference", "to explain why Greenwich was chosen", "to argue that time zones should be abolished"], a:0, ex:"Beispiel dafür, dass viele Zonen „do not follow neat one-hour steps“."},
      {q:"What is the writer's main point in the final paragraph?", o:["The sun remains the most reliable way to measure time.", "The railway companies acted against the public interest.", "Scientific progress made standard time unavoidable.", "Standard time is the result of human agreement rather than nature."], a:3, ex:"„Time … was not simply given by the sun; it was a matter of agreement“."}
    ]}
  ]
}
]);
