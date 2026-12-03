// Mock test A: Reading (3 passages, 40 questions), Writing (Task 1 + Task 2), Speaking (Parts 1-3).
// Original practice content, not taken from any official IELTS material.

IELTS_ADD('irp', [
  {
    id: "mA_irp1",
    mock: true,
    title: "Harvesting Water from Fog",
    text: "A  In some of the driest places on Earth, the air itself carries a hidden supply of water. Along certain desert coastlines, cold ocean currents cool the air above them, producing dense banks of fog that drift inland on most mornings, yet rain may not fall for years at a time. For centuries, people living in such regions noticed that trees and shrubs on exposed hillsides stayed green while the surrounding land remained bare, and that water dripped steadily from their leaves after a foggy night. The observation was simple, but it contained the principle behind one of the most modest technologies used today to supply drinking water: the fog collector.\n\n" +
      "B  A fog droplet is extremely small, typically between one and forty micrometres across, far too light to fall as rain. It remains suspended in the air and moves with the wind. When the wind pushes such droplets against a solid object, however, some of them strike its surface and stick. As more droplets arrive, they merge into larger drops which eventually become heavy enough to run downwards under gravity. A modern fog collector imitates this process using a vertical sheet of fine mesh stretched between two posts. Droplets caught by the threads of the mesh combine, trickle down into a gutter along the bottom edge, and are carried by a pipe to a storage tank.\n\n" +
      "C  The amount of water a collector can produce varies enormously. On a good site, a single square metre of mesh might yield several litres a day, while on a poor one it may produce almost nothing. Three conditions matter most. First, the fog must be frequent and contain a reasonable quantity of liquid water. Second, there must be a steady wind to move the fog through the mesh; still air leaves the droplets hanging in place. Third, the surrounding landscape must channel the fog towards the collectors rather than away from them. For this reason, the best locations are usually ridges or slopes facing the prevailing wind, at an altitude where clouds regularly touch the ground. Before any project begins, engineers normally install small test collectors and record their output for at least a year, since a site that performs well in one season may be disappointing in another.\n\n" +
      "D  Designers have spent decades trying to improve the mesh itself. The earliest large collectors used a type of plastic netting originally sold to protect crops from the sun, chiefly because it was cheap and widely available. It captured only a small fraction of the droplets passing through it. If the holes in a mesh are too large, most droplets simply flow through them; if they are too small, the mesh behaves almost like a wall, and the wind, together with the fog it carries, is diverted around the edges. Researchers have therefore experimented with the size and spacing of the threads, with coatings that help water drain more quickly, and with three-dimensional structures that give droplets more surfaces to land on. Some newer materials are claimed to collect two or three times as much water as traditional netting under the same conditions.\n\n" +
      "E  Technical efficiency, however, is only part of the story. Several early projects failed not because the collectors did not work but because nobody in the community had been given responsibility for them. Nets torn by storms were left unrepaired, and pipes blocked by dust or insects were not cleared. Later schemes placed far greater emphasis on training local residents and on involving them in decisions from the start. In many cases, the people who use the water now build, repair and manage the collectors themselves, which has made projects both cheaper to maintain and more likely to survive once outside organisations have left.\n\n" +
      "F  The water itself is generally of good quality. Because fog forms when moisture in the air condenses, it contains relatively little salt or other dissolved material, and tests at many sites have found that it meets international standards for drinking water with little or no treatment. Nevertheless, collectors located close to roads, factories or mines can capture airborne pollutants along with the moisture, so regular testing remains necessary. The tanks that store the water must also be kept clean and covered to prevent contamination after collection.\n\n" +
      "G  Fog collection is not a solution for every dry region. It depends on a particular combination of geography and climate, and it can supply only modest quantities of water: enough for drinking, cooking and small gardens, but rarely enough for large-scale agriculture or industry. Yet where conditions are right, its advantages are considerable. A collector needs no fuel or electricity, has no moving parts, and can be assembled from materials that are inexpensive and easy to transport. For communities that would otherwise rely on water delivered by truck over long distances, a row of nets on a hillside can mean a reliable supply that is under their own control.",
    groups: [
      {
        k: 'match', sub: 'headings',
        instr: "Reading Passage 1 has seven paragraphs, A–G. Choose the correct heading for paragraphs B–G from the list of headings below.",
        opts: [
          "i  The cost of delivering water by road",
          "ii  Why some schemes broke down and how this was addressed",
          "iii  How tiny particles become a usable supply",
          "iv  Government funding for desert research",
          "v  Finding the right spot",
          "vi  A safe resource that still needs checking",
          "vii  How cold currents create coastal fog",
          "viii  Experiments with the collecting surface",
          "ix  Weighing up what the method can and cannot do"
        ],
        qs: [
          { q: "Paragraph B", a: 2, ex: "Absatz B erklärt, wie winzige Nebeltröpfchen am Netz hängen bleiben, sich vereinigen und über Rinne und Rohr in einen Tank gelangen („merge into larger drops … carried by a pipe to a storage tank“)." },
          { q: "Paragraph C", a: 4, ex: "Absatz C nennt die Bedingungen für einen guten Standort („the best locations are usually ridges or slopes facing the prevailing wind“) und die Testmessungen vorab." },
          { q: "Paragraph D", a: 7, ex: "Absatz D beschreibt die Versuche, das Netzmaterial zu verbessern („Designers have spent decades trying to improve the mesh itself“)." },
          { q: "Paragraph E", a: 1, ex: "Frühe Projekte scheiterten, weil niemand verantwortlich war („nobody in the community had been given responsibility“); später wurden Anwohner geschult und beteiligt." },
          { q: "Paragraph F", a: 5, ex: "Das Wasser ist meist trinkbar („meets international standards“), muss aber wegen möglicher Schadstoffe regelmäßig getestet werden („regular testing remains necessary“)." },
          { q: "Paragraph G", a: 8, ex: "Absatz G stellt Grenzen („not a solution for every dry region“, nur kleine Mengen) und Vorteile („its advantages are considerable“) gegenüber. Der Lkw-Transport wird nur am Rande erwähnt." }
        ]
      },
      {
        k: 'tfng',
        instr: "Do the following statements agree with the information given in Reading Passage 1? Write TRUE if the statement agrees with the information, FALSE if the statement contradicts the information, NOT GIVEN if there is no information on this.",
        qs: [
          { q: "Long before modern collectors existed, people had observed that fog provided moisture to plants on exposed slopes.", a: 0, ex: "Absatz A: „For centuries, people … noticed that trees and shrubs on exposed hillsides stayed green … water dripped steadily from their leaves after a foggy night.“" },
          { q: "Fog droplets fall to the ground as soon as the wind stops blowing.", a: 1, ex: "Die Tröpfchen sind „far too light to fall as rain“ und bei Windstille bleiben sie hängen: „still air leaves the droplets hanging in place“. Das Gegenteil wird also gesagt." },
          { q: "A location that produces good results at one time of year may produce poor results at another.", a: 0, ex: "Absatz C: „a site that performs well in one season may be disappointing in another“." },
          { q: "The netting used in the first large collectors had originally been sold for use in agriculture.", a: 0, ex: "Absatz D: „plastic netting originally sold to protect crops from the sun“." },
          { q: "The newer mesh materials cost more to produce than traditional netting.", a: 2, ex: "Der Text sagt nur, dass neuere Materialien zwei- bis dreimal so viel Wasser sammeln sollen; über ihre Kosten steht nichts." },
          { q: "Local residents who manage fog collectors are usually paid for their work.", a: 2, ex: "Absatz E sagt, dass Anwohner die Anlagen bauen, reparieren und verwalten, aber nichts über eine Bezahlung." },
          { q: "Water from fog collectors normally needs extensive treatment before it is safe to drink.", a: 1, ex: "Absatz F: Das Wasser erfüllt Trinkwasserstandards „with little or no treatment“, also das Gegenteil von umfangreicher Aufbereitung." }
        ]
      }
    ]
  },
  {
    id: "mA_irp2",
    mock: true,
    title: "The Loss of the Night",
    text: "A  For most of human history, the night sky was dark enough for people to see thousands of stars and the faint band of the Milky Way. Today, a large proportion of people living in towns and cities have never seen it. The glow from streetlights, buildings, car parks and advertising screens is scattered by particles in the atmosphere, creating a dome of brightness known as skyglow that can be seen from many kilometres away. Astronomers were the first to complain, since skyglow washes out the faint objects they wish to study. Over the past three decades, however, it has become clear that the consequences of artificial light reach far beyond astronomy.\n\n" +
      "B  Life on Earth evolved under a reliable cycle of bright days and dark nights, and many organisms use that cycle as a signal. Light, or its absence, tells animals when to feed, rest, migrate and reproduce, and tells plants when to open their flowers or prepare for winter. Because these responses developed over millions of years, they are often extremely sensitive. In some species, even a light far weaker than a full moon is enough to change behaviour. When human lighting extends the day artificially, it does not simply make the night brighter; it can send misleading information to any organism that relies on darkness to keep time.\n\n" +
      "C  Insects provide the most visible example. Anyone who has stood under a streetlight on a summer evening has seen moths and other flying insects circling it. Many of these insects remain trapped near the lamp until they die of exhaustion or are eaten by bats and birds that have learned to hunt there. Others are drawn away from the areas where they would normally feed and lay eggs. Because night-flying insects pollinate many wild plants, the effects may spread further. Field experiments in which meadows were lit at night have recorded fewer visits by pollinating insects to flowers and, in some plants, a reduction in the number of seeds produced.\n\n" +
      "D  Other animals are confused by light in different ways. Newly hatched sea turtles find the ocean by moving towards the brightest horizon, which on a natural beach is the sky above the sea. Where hotels and roads are lit behind the beach, many young turtles crawl inland instead, where they may be killed by traffic or dry out in the sun. Migrating birds, many of which travel at night, can be drawn towards brightly lit buildings, particularly in cloudy weather, and some die in collisions with walls and windows. Even trees respond: in several cities, observers have noted that trees growing close to streetlights keep their leaves later into the autumn than trees of the same species further away.\n\n" +
      "E  Humans are not immune. Our internal body clock is regulated partly by melatonin, a hormone produced in the evening as light levels fall. Exposure to bright light at night, especially light containing a large blue component, can delay or reduce the release of melatonin and shift the timing of sleep. Researchers are still debating how far ordinary outdoor lighting contributes to this effect compared with the light from screens inside the home, and it would be wrong to claim that a streetlight outside a bedroom window is necessarily harmful to health. Nevertheless, many health organisations now recommend keeping bedrooms dark and reducing exposure to bright light late in the evening.\n\n" +
      "F  The spread of light-emitting diodes, or LEDs, has complicated the picture. LEDs use far less electricity than older lamps and last much longer, so many cities have replaced their streetlights to save money and reduce carbon emissions. However, many early LED installations produced a cold white light rich in blue wavelengths, the type most likely to disturb wildlife and human sleep. Moreover, because LED lighting is so cheap to operate, some places have responded by installing more lights or leaving them on for longer, so that the total amount of light emitted has risen even as energy use per lamp has fallen.\n\n" +
      "G  Unlike many forms of pollution, light pollution can be reduced almost immediately: when a lamp is switched off, its effect disappears. Several practical measures are now widely recommended. Fittings can be shielded so that light is directed downwards onto the road rather than sideways or up into the sky. Lamps can be chosen with warmer colours containing less blue light. Lighting can be dimmed in the middle of the night, when few people are outside, or controlled by sensors that switch lamps on only when someone approaches. Some towns have adopted part-night lighting, turning off selected streetlights between midnight and early morning.\n\n" +
      "H  Such changes have sometimes met resistance, largely because people associate light with safety. Residents may fear that darker streets will lead to more crime or accidents. The evidence on this point is mixed, and the effects appear to depend greatly on local circumstances, so most experts recommend that changes be introduced gradually and monitored carefully. What is clear is that much of the light produced at night serves no purpose at all: it illuminates empty roads, unoccupied buildings or the sky itself. Reducing this waste would benefit wildlife, save energy and return at least some of the stars to people who have never seen them.",
    groups: [
      {
        k: 'match', sub: 'info',
        instr: "Reading Passage 2 has eight paragraphs, A–H. Which paragraph contains the following information? You may use any letter more than once.",
        opts: ["A", "B", "C", "D", "E", "F", "G", "H"],
        qs: [
          { q: "an example of animals that benefit from artificial light", a: 2, ex: "Absatz C: Insekten werden gefressen von „bats and birds that have learned to hunt there“ – diese Tiere nutzen das Licht aus." },
          { q: "a reference to a seasonal change that is delayed by artificial light", a: 3, ex: "Absatz D: Bäume nahe Straßenlaternen „keep their leaves later into the autumn“." },
          { q: "mention of a group of specialists who raised concerns before others did", a: 0, ex: "Absatz A: „Astronomers were the first to complain“." },
          { q: "a reason why the public may oppose reductions in lighting", a: 7, ex: "Absatz H: „people associate light with safety“ und fürchten mehr Kriminalität oder Unfälle." },
          { q: "an explanation of why some living things react to very small amounts of light", a: 1, ex: "Absatz B: „Because these responses developed over millions of years, they are often extremely sensitive.“" }
        ]
      },
      {
        k: 'mcq',
        instr: "Choose the correct letter, A, B, C or D.",
        qs: [
          { q: "What did field experiments in meadows lit at night show?", o: ["Moths stopped flying in the lit areas.", "Pollinating insects visited flowers less often.", "Bats caught most of the insects near the lamps.", "Wild plants produced more flowers than usual."], a: 1, ex: "Absatz C: Die Experimente verzeichneten „fewer visits by pollinating insects to flowers“. Fledermäuse werden zwar erwähnt, aber nicht als Ergebnis der Experimente." },
          { q: "What does the writer say about outdoor lighting and human sleep?", o: ["It has been proven to cause serious illness.", "It affects sleep more than screens in the home do.", "It increases the amount of melatonin people produce.", "Its exact contribution is still uncertain."], a: 3, ex: "Absatz E: „Researchers are still debating how far ordinary outdoor lighting contributes to this effect“ – der Anteil ist also unklar. Melatonin wird durch Licht verringert, nicht erhöht." },
          { q: "Why has the switch to LEDs not always reduced the total amount of light at night?", o: ["LEDs are much brighter than the lamps they replaced.", "LEDs need to be replaced more frequently.", "Their low running costs have encouraged more lighting.", "Cities could not afford LEDs with warmer colours."], a: 2, ex: "Absatz F: „because LED lighting is so cheap to operate, some places have responded by installing more lights or leaving them on for longer“. LEDs halten sogar länger." },
          { q: "What is the main point of the final paragraph?", o: ["Darker streets have been shown to increase crime.", "Much of the light used at night is unnecessary.", "Changes to lighting should be made as quickly as possible.", "Local residents should decide how their streets are lit."], a: 1, ex: "Absatz H: „much of the light produced at night serves no purpose at all“. Die Belege zur Kriminalität sind „mixed“, und Änderungen sollen schrittweise erfolgen." }
        ]
      },
      {
        k: 'gap',
        instr: "Complete the sentences below. Choose NO MORE THAN TWO WORDS from the passage for each answer.",
        limit: 2,
        qs: [
          { q: "Newly hatched sea turtles move towards the brightest ___, so lights behind a beach can lead them inland.", acc: ["horizon"], ex: "Absatz D: „find the ocean by moving towards the brightest horizon“." },
          { q: "Migrating birds are particularly likely to be attracted to lit buildings in ___ weather.", acc: ["cloudy"], ex: "Absatz D: „particularly in cloudy weather“." },
          { q: "Light fittings can be ___ so that light is directed downwards onto the road.", acc: ["shielded"], ex: "Absatz G: „Fittings can be shielded so that light is directed downwards onto the road“." },
          { q: "Switching off selected streetlights between midnight and early morning is known as ___.", acc: ["part-night lighting", "part night lighting"], ex: "Absatz G: „Some towns have adopted part-night lighting, turning off selected streetlights between midnight and early morning.“" }
        ]
      }
    ]
  },
  {
    id: "mA_irp3",
    mock: true,
    title: "Mending the Throwaway Economy",
    text: "Every year, enormous quantities of electrical goods, clothing and furniture are discarded, often not because they have stopped working entirely but because a single component has failed. This is commonly blamed on consumers, who are said to prefer novelty to durability and to replace their possessions long before they need to. I believe this explanation is far too convenient. Most people, given a genuine choice, would rather keep a familiar object that works than spend money on a replacement. The trouble is that the choice is rarely a genuine one.\n\n" +
      "Consider what happens when a household appliance breaks. The owner may find that the manufacturer does not sell spare parts, or sells them only to approved technicians. The casing may be glued rather than screwed together, so that opening it causes further damage. Repair manuals, which were once routinely supplied with appliances, are now often unavailable to the public. And in countries where wages are high, the cost of labour frequently makes a repair more expensive than a new product manufactured cheaply abroad. In such circumstances, throwing the item away is not a sign of wastefulness; it is a rational response to the options available.\n\n" +
      "Defenders of the present system usually make two arguments. The first is that products are now so complex that amateur repair is dangerous, and that restricting access to parts therefore protects consumers. There is some truth in this for devices containing high-voltage components or large batteries. But it hardly explains why the hinge of a laptop or the drawer of a refrigerator should be impossible to replace. The second argument is that rapid replacement drives innovation: newer models are more energy-efficient, so discarding old ones may even benefit the environment. This, too, holds only in limited cases. For smartphones, laptops and many other small electronic devices, the greater part of the environmental impact over their lifetime is caused not while they are being used but before they reach the shop, through the mining of raw materials, the production of components and transport. Extending the life of an existing phone or computer by a few years therefore usually saves far more than any efficiency gain from a new one. Large appliances that consume a great deal of electricity, such as very old refrigerators, are a different matter, and here early replacement can sometimes be justified.\n\n" +
      "What, then, would make repair a realistic option? Legislation is part of the answer. Several governments have begun to require manufacturers to make spare parts available for a fixed number of years after a product is sold, and to supply repair information to independent repairers. Such rules are welcome, but I suspect they will achieve less than their supporters hope unless they are accompanied by changes in design. A spare part is of little use if the product must be destroyed in order to fit it. Products should be designed from the outset so that they can be taken apart with ordinary tools, and simple labels showing how repairable a product is could help buyers to reward the manufacturers who achieve this.\n\n" +
      "Taxation matters too. In most economies, labour is taxed heavily, while raw materials and energy are taxed comparatively lightly. This structure makes it cheap to manufacture new goods and expensive to pay someone to fix old ones. Some economists have therefore proposed shifting part of the tax burden away from labour and towards the use of resources. A modest step in this direction, such as a reduced rate of sales tax on repair services, has been tried in a few countries. The results so far are difficult to judge, partly because the reductions were small, but the principle seems to me entirely sound: if we want more repair, we should stop making it artificially expensive.\n\n" +
      "Community initiatives reveal another side of the problem. In many cities, volunteers now run regular events at which people bring broken items and learn to fix them with expert help. Their direct impact on waste is small; a single event might save a few dozen objects from the bin. Their importance lies elsewhere. Participants often report that they had assumed their broken item was beyond repair, only to discover that the fault was a simple one. Such experiences challenge the widespread belief that modern products are mysterious and untouchable, and they rebuild a kind of practical confidence that was once common.\n\n" +
      "It would be naive to suggest that repair can replace manufacturing altogether, or that every object deserves to be kept for ever. Some products genuinely reach the end of their useful life, and some technological improvements are well worth having. My argument is a narrower one: that the balance between repairing and replacing has been tilted, by design, by law and by taxation, much further towards replacement than either consumers or the environment would choose. Restoring that balance would not require anyone to sacrifice comfort or convenience. It would simply mean that the option of repair, which most people say they want, became a realistic one again.",
    groups: [
      {
        k: 'ynng',
        instr: "Do the following statements agree with the claims of the writer in Reading Passage 3? Write YES if the statement agrees with the claims of the writer, NO if the statement contradicts the claims of the writer, NOT GIVEN if it is impossible to say what the writer thinks about this.",
        qs: [
          { q: "Consumers' preference for new things is the main reason why goods are thrown away.", a: 1, ex: "Der Autor nennt diese Erklärung „far too convenient“ und meint, die meisten Menschen würden ihre Dinge lieber behalten; Schuld seien fehlende echte Wahlmöglichkeiten." },
          { q: "Restricting access to parts is reasonable for certain kinds of device.", a: 0, ex: "„There is some truth in this for devices containing high-voltage components or large batteries.“" },
          { q: "Replacing certain large appliances early may be the better choice for the environment.", a: 0, ex: "„Large appliances that consume a great deal of electricity, such as very old refrigerators, are a different matter, and here early replacement can sometimes be justified.“" },
          { q: "Repairability labels have already changed the buying habits of consumers in several countries.", a: 2, ex: "Der Autor schlägt solche Labels nur vor („could help buyers“); ob sie irgendwo schon eingeführt wurden oder etwas bewirkt haben, sagt er nicht." },
          { q: "Volunteer repair events considerably reduce the amount of waste a city produces.", a: 1, ex: "„Their direct impact on waste is small“ – das widerspricht der Aussage." }
        ]
      },
      {
        k: 'mcq',
        instr: "Choose the correct letter, A, B, C or D.",
        qs: [
          { q: "What does the writer say about repair manuals?", o: ["They are too technical for most owners to follow.", "They are sold only to approved technicians.", "They used to be provided with appliances as a matter of course.", "They have largely been replaced by information online."], a: 2, ex: "„Repair manuals, which were once routinely supplied with appliances, are now often unavailable to the public.“ Nur an zugelassene Techniker verkauft werden laut Text die Ersatzteile, nicht die Anleitungen." },
          { q: "Why does the writer mention the hinge of a laptop?", o: ["to show that some parts fail more often than others", "to suggest that safety cannot explain every restriction on repair", "to give an example of a dangerous component", "to illustrate how expensive labour has become"], a: 1, ex: "Nach dem Sicherheitsargument heißt es: „it hardly explains why the hinge of a laptop … should be impossible to replace“ – Sicherheit erklärt also nicht alle Einschränkungen." },
          { q: "According to the writer, most of the environmental impact of a smartphone occurs", o: ["while it is being charged and used.", "when it is finally thrown away.", "before it goes on sale.", "when it is repaired."], a: 2, ex: "Der größte Teil entsteht „not while they are being used but before they reach the shop“, also durch Rohstoffabbau, Produktion und Transport." },
          { q: "What is the writer's view of reduced sales tax on repair services?", o: ["He believes it has already proved successful.", "He supports the idea even though the evidence is unclear.", "He doubts whether the principle behind it is correct.", "He thinks the reductions should be small at first."], a: 1, ex: "„The results so far are difficult to judge … but the principle seems to me entirely sound“ – er unterstützt die Idee trotz unklarer Ergebnisse." }
        ]
      },
      {
        k: 'match', sub: 'endings',
        instr: "Complete each sentence with the correct ending, A–H, below.",
        opts: [
          "A  consumers are generally unwilling to pay for repairs.",
          "B  labour is taxed much more heavily than resources.",
          "C  the balance has been shifted too far towards replacement.",
          "D  the options open to the owner make repair impractical.",
          "E  reducing the volume of goods that are thrown away.",
          "F  products are also designed so that they can be taken apart.",
          "G  newer models always use less energy than older ones.",
          "H  changing people's assumptions about what can be fixed."
        ],
        qs: [
          { q: "Throwing away a broken appliance can be a sensible decision when", a: 3, ex: "„throwing the item away is not a sign of wastefulness; it is a rational response to the options available“ – fehlende Teile, verklebte Gehäuse und hohe Lohnkosten." },
          { q: "Laws requiring spare parts may have only a limited effect unless", a: 5, ex: "Gesetze erreichen weniger, „unless they are accompanied by changes in design“: Produkte sollen sich „taken apart with ordinary tools“ lassen." },
          { q: "New goods are cheap and repairs are expensive partly because", a: 1, ex: "„labour is taxed heavily, while raw materials and energy are taxed comparatively lightly“." },
          { q: "The writer believes the real value of community repair events lies in", a: 7, ex: "Die direkte Wirkung auf Müll ist gering; wichtig ist, dass sie „challenge the widespread belief that modern products are mysterious and untouchable“." },
          { q: "The writer's central argument is that, because of design, law and taxation,", a: 2, ex: "„the balance between repairing and replacing has been tilted … much further towards replacement than either consumers or the environment would choose“." }
        ]
      }
    ]
  }
]);

IELTS_ADD('it1', [
  {
    id: "mA_it1",
    mock: true,
    title: "Weekly leisure time spent on three activities",
    prompt: "The graph below shows the average number of hours per week that adults in one country spent on three leisure activities between 1995 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.",
    chart: {
      type: 'line',
      unit: "hours per week",
      labels: ["1995", "2000", "2005", "2010", "2015", "2020"],
      series: [
        { name: "Watching television", values: [15.2, 15.8, 14.9, 13.1, 11.4, 9.8] },
        { name: "Using the internet for leisure", values: [0.5, 1.8, 4.2, 7.5, 10.9, 13.6] },
        { name: "Reading books and magazines", values: [4.1, 3.9, 3.6, 3.4, 3.3, 3.5] }
      ]
    }
  }
]);

IELTS_ADD('it2', [
  {
    id: "mA_it2",
    mock: true,
    kind: 'opinion',
    prompt: "Some people believe that universities should require all students to take courses outside their main subject, for example in art, history or science, even if these courses are not directly related to their future careers. To what extent do you agree or disagree? Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
  }
]);

IELTS_ADD('isp1', [
  {
    id: "mA_isp1",
    mock: true,
    topic: "Mornings",
    qs: [
      "Are you usually a morning person?",
      "What is the first thing you do after you wake up?",
      "Do you have the same routine on weekdays and at weekends?",
      "Did you get up earlier when you were a child than you do now?",
      "Is there anything you would like to change about your mornings?"
    ]
  }
]);

IELTS_ADD('isp2', [
  {
    id: "mA_isp2",
    mock: true,
    topic: "Repairing things",
    card: "Describe a time when you repaired or fixed something.",
    bullets: ["what the item was", "what was wrong with it", "how you repaired it"],
    last: "and explain how you felt after you had repaired it.",
    follow: ["Do you often repair things yourself?"]
  }
]);

IELTS_ADD('isp3', [
  {
    id: "mA_isp3",
    mock: true,
    topic: "Repairing things",
    qs: [
      "Why do many people today choose to replace things rather than repair them?",
      "Do you think practical skills such as repairing things should be taught at school? Why or why not?",
      "Who should be responsible for making products last longer: manufacturers, governments or consumers?",
      "How has people's attitude to owning possessions changed compared with your grandparents' generation?",
      "Do you think the trend towards buying new products will continue in the future?"
    ]
  }
]);
