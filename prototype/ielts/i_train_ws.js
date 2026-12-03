// IELTS Academic training pool: Writing Task 1/2 and Speaking Parts 1-3 (original content, invented data)

IELTS_ADD('it1', [
  {
    id: "t_it1_1",
    title: "Cycling to work in four cities",
    prompt: "The bar chart below shows the percentage of commuters who travelled to work by bicycle in four cities in 2005, 2010, 2015 and 2020.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.\n\nWrite at least 150 words.",
    chart: {
      type: 'bar', unit: "%",
      labels: ["2005", "2010", "2015", "2020"],
      series: [
        { name: "Northport", values: [8, 11, 15, 22] },
        { name: "Lakeview", values: [14, 13, 12, 12] },
        { name: "Eastbridge", values: [3, 5, 9, 16] },
        { name: "Riverton", values: [19, 17, 14, 10] }
      ]
    }
  },
  {
    id: "t_it1_2",
    title: "Visitors to three museums",
    prompt: "The line graph below shows the number of visitors to three museums in a capital city between 2000 and 2020.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.\n\nWrite at least 150 words.",
    chart: {
      type: 'line', unit: "thousand visitors",
      labels: ["2000", "2004", "2008", "2012", "2016", "2020"],
      series: [
        { name: "Science Museum", values: [420, 460, 530, 610, 680, 390] },
        { name: "Art Gallery", values: [510, 500, 470, 450, 440, 260] },
        { name: "History Museum", values: [180, 240, 300, 330, 410, 230] }
      ]
    }
  },
  {
    id: "t_it1_3",
    title: "Household energy use, 1990 and 2020",
    prompt: "The pie charts below show how energy was used in an average household in one country in 1990 and in 2020.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.\n\nWrite at least 150 words.",
    chart: {
      type: 'pie',
      pies: [
        { title: "1990", parts: [
          { name: "Heating", value: 58 },
          { name: "Hot water", value: 20 },
          { name: "Cooking", value: 9 },
          { name: "Lighting", value: 7 },
          { name: "Electronic devices", value: 6 }
        ] },
        { title: "2020", parts: [
          { name: "Heating", value: 44 },
          { name: "Hot water", value: 18 },
          { name: "Cooking", value: 7 },
          { name: "Lighting", value: 4 },
          { name: "Electronic devices", value: 27 }
        ] }
      ]
    }
  },
  {
    id: "t_it1_4",
    title: "University students in online courses",
    prompt: "The table below shows the number of university students (in thousands) who took at least one fully online course in five countries in 2012, 2017 and 2022.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.\n\nWrite at least 150 words.",
    chart: {
      type: 'table',
      columns: ["Country", "2012", "2017", "2022"],
      rows: [
        ["Country A", "35", "88", "210"],
        ["Country B", "120", "165", "190"],
        ["Country C", "12", "20", "74"],
        ["Country D", "64", "61", "95"],
        ["Country E", "8", "41", "48"]
      ]
    }
  },
  {
    id: "t_it1_5",
    title: "Recycling glass bottles",
    prompt: "The diagram below shows the process of recycling used glass bottles.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.\n\nWrite at least 150 words.",
    chart: {
      type: 'process',
      steps: [
        "Used bottles are placed in public collection containers",
        "Bottles are transported by truck to a recycling plant",
        "Bottles are sorted by colour: clear, green and brown",
        "Labels, caps and other contaminants are removed",
        "The glass is crushed into small pieces called cullet",
        "Cullet is mixed with sand, soda ash and limestone",
        "The mixture is melted in a furnace at about 1,500 °C",
        "Molten glass is shaped into new bottles in moulds",
        "New bottles are cooled, inspected and sent to drinks companies"
      ]
    }
  },
  {
    id: "t_it1_6",
    title: "How students spend their monthly budget",
    prompt: "The bar chart below shows the average monthly spending of full-time students in one country on five categories in 2010 and 2020.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.\n\nWrite at least 150 words.",
    chart: {
      type: 'bar', unit: "US dollars",
      labels: ["Rent", "Food", "Transport", "Books and materials", "Leisure"],
      series: [
        { name: "2010", values: [380, 210, 60, 55, 120] },
        { name: "2020", values: [560, 240, 45, 30, 115] }
      ]
    }
  }
]);

IELTS_ADD('it2', [
  {
    id: "t_it2_1",
    kind: 'opinion',
    prompt: "Some people believe that universities should focus mainly on preparing students for employment rather than on providing a broad education.\n\nTo what extent do you agree or disagree?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.\n\nWrite at least 250 words."
  },
  {
    id: "t_it2_2",
    kind: 'discussion',
    prompt: "Some people think that the growing use of artificial intelligence in the workplace will create more jobs than it destroys. Others believe it will lead to widespread unemployment.\n\nDiscuss both these views and give your own opinion.\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.\n\nWrite at least 250 words."
  },
  {
    id: "t_it2_3",
    kind: 'problem',
    prompt: "In many large cities, the cost of housing has risen much faster than people's incomes.\n\nWhat problems does this cause? What measures could be taken to solve them?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.\n\nWrite at least 250 words."
  },
  {
    id: "t_it2_4",
    kind: 'advantages',
    prompt: "An increasing number of companies now allow their employees to work from home for several days each week.\n\nDo the advantages of this development outweigh the disadvantages?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.\n\nWrite at least 250 words."
  },
  {
    id: "t_it2_5",
    kind: 'two-part',
    prompt: "Many people today buy far more clothes than they need, and much of this clothing is thrown away after only a short time.\n\nWhy do people buy so many clothes? What effect does this have on the environment?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.\n\nWrite at least 250 words."
  },
  {
    id: "t_it2_6",
    kind: 'opinion',
    prompt: "Governments should tax unhealthy foods and drinks heavily in order to improve public health.\n\nTo what extent do you agree or disagree?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.\n\nWrite at least 250 words."
  }
]);

IELTS_ADD('isp1', [
  {
    id: "t_isp1_1",
    topic: "Your hometown",
    qs: [
      "Where is your hometown?",
      "What do you like most about living there?",
      "Has your hometown changed much since you were a child?",
      "Is it a good place for young people? Why or why not?",
      "Would you like to live there in the future?"
    ]
  },
  {
    id: "t_isp1_2",
    topic: "Music",
    qs: [
      "What kind of music do you usually listen to?",
      "When do you listen to music most during the day?",
      "Did you learn to play a musical instrument as a child?",
      "Do you prefer listening to music alone or with other people?"
    ]
  },
  {
    id: "t_isp1_3",
    topic: "Mornings",
    qs: [
      "Are you a morning person?",
      "What do you usually do in the first hour after you wake up?",
      "Is your morning routine different at the weekend?",
      "Do you usually eat breakfast? Why or why not?",
      "Would you like to change anything about your mornings?"
    ]
  },
  {
    id: "t_isp1_4",
    topic: "Weather",
    qs: [
      "What is the weather usually like where you live?",
      "What kind of weather do you like best?",
      "Does the weather ever affect your mood?",
      "Do you check the weather forecast regularly?"
    ]
  },
  {
    id: "t_isp1_5",
    topic: "Shopping",
    qs: [
      "Do you enjoy going shopping?",
      "Do you prefer shopping online or in shops? Why?",
      "What was the last thing you bought for yourself?",
      "Is there a shop near your home that you visit often?",
      "Do you think you spend too much money on shopping?"
    ]
  },
  {
    id: "t_isp1_6",
    topic: "Photographs",
    qs: [
      "Do you like taking photos?",
      "What do you usually take photos of?",
      "Do you keep printed photos or only digital ones?",
      "Do you like being in photos yourself? Why or why not?"
    ]
  }
]);

IELTS_ADD('isp2', [
  {
    id: "t_isp2_1",
    topic: "A skill you learned",
    card: "Describe a useful skill you learned outside school or university.",
    bullets: ["what the skill is", "when and how you learned it", "who helped you learn it"],
    last: "and explain why this skill is useful to you.",
    follow: ["Do you think you will learn any other skills like this in the future?"]
  },
  {
    id: "t_isp2_2",
    topic: "A place in nature",
    card: "Describe a natural place you visited that you particularly enjoyed.",
    bullets: ["where it was", "when you went there", "who you went with", "what you did there"],
    last: "and explain why you enjoyed it so much.",
    follow: ["Would you like to go back there one day?"]
  },
  {
    id: "t_isp2_3",
    topic: "A piece of technology",
    card: "Describe a piece of technology that you use almost every day (not your phone).",
    bullets: ["what it is", "when you got it", "how often and for what you use it"],
    last: "and explain how your life would be different without it.",
    follow: ["Did you find it easy to learn how to use it?"]
  },
  {
    id: "t_isp2_4",
    topic: "A person who helped you",
    card: "Describe a person who helped you at an important moment in your life.",
    bullets: ["who this person is", "how you know them", "what situation you were in", "what they did to help you"],
    last: "and explain how you felt about their help.",
    follow: ["Have you ever thanked this person for what they did?"]
  },
  {
    id: "t_isp2_5",
    topic: "A local event",
    card: "Describe a public event or celebration that takes place in your town or city.",
    bullets: ["what the event is", "when and where it happens", "what people do there"],
    last: "and explain why it is important to the people who live there.",
    follow: ["Do you usually go to this event?"]
  },
  {
    id: "t_isp2_6",
    topic: "A decision you made",
    card: "Describe an important decision you made in the last few years.",
    bullets: ["what the decision was", "when you made it", "what options you had", "who you talked to about it"],
    last: "and explain whether you think it was the right decision.",
    follow: ["Was it difficult for you to make this decision?"]
  }
]);

IELTS_ADD('isp3', [
  {
    id: "t_isp3_1",
    topic: "Learning skills",
    qs: [
      "Which practical skills do you think schools should teach but often do not?",
      "Is it better to learn a skill from a teacher or by teaching yourself, for example with online videos?",
      "Why do some adults find it harder to learn new skills than children do?",
      "Do you think employers value practical skills more than academic qualifications nowadays?",
      "How might the skills people need change over the next twenty years?"
    ]
  },
  {
    id: "t_isp3_2",
    topic: "People and the natural world",
    qs: [
      "Why do many people who live in cities feel a need to spend time in nature?",
      "Should access to national parks and protected areas be limited to protect them?",
      "What are the effects of large numbers of tourists on natural places?",
      "Whose responsibility is it to protect the natural environment: governments, companies or individuals?",
      "Do you think children today have enough contact with nature?"
    ]
  },
  {
    id: "t_isp3_3",
    topic: "Technology in everyday life",
    qs: [
      "How has technology changed the way families spend time together?",
      "Why do some older people find new technology difficult to accept?",
      "Do you think people rely too much on technology to solve everyday problems?",
      "Should companies be required to make their products easier to repair?",
      "What kinds of technology do you think will become common in homes in the future?"
    ]
  },
  {
    id: "t_isp3_4",
    topic: "Helping others",
    qs: [
      "Why are some people more willing than others to help strangers?",
      "Do you think people help their neighbours less than they did in the past?",
      "Should young people be encouraged to do voluntary work? How?",
      "Is it the role of the government or of families to look after people who need help?",
      "How can technology make it easier for people to support each other?"
    ]
  },
  {
    id: "t_isp3_5",
    topic: "Public events and traditions",
    qs: [
      "Why do communities hold public festivals and celebrations?",
      "Are traditional celebrations becoming less important to young people?",
      "What are the advantages and disadvantages of large events for a city's economy?",
      "Should public money be spent on organising festivals and cultural events?",
      "How has globalisation affected local traditions?"
    ]
  },
  {
    id: "t_isp3_6",
    topic: "Making decisions",
    qs: [
      "At what age do you think young people should be allowed to make important decisions for themselves?",
      "Do people today have too many choices in their lives? Why might this be a problem?",
      "Is it better to make decisions quickly or to take a long time to think?",
      "How much should parents influence their children's choices of study or career?",
      "Why do some leaders find it difficult to admit that a decision was wrong?"
    ]
  }
]);
