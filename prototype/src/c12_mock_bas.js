<script>
POOL.bas.push(
 {id:"mbs1", mock:true, skill:"wordorder", ctx:"How was your trip to Lisbon?", pre:"", ans:["We enjoyed","the food","more than","anything else"], post:".", extra:"most"},
 {id:"mbs2", mock:true, skill:"indirect", ctx:"Do you know when the exam starts?", pre:"I'm not sure", ans:["what time","it","is supposed","to start"], post:".", extra:"does it"},
 {id:"mbs3", mock:true, skill:"passive", ctx:"Why is the road closed?", pre:"", ans:["It","is being","resurfaced","this week"], post:".", extra:"resurfacing"},
 {id:"mbs4", mock:true, skill:"conditional", ctx:"Are you coming to the party?", pre:"", ans:["I would","come","if I","didn't have work"], post:".", extra:"will"},
 {id:"mbs5", mock:true, skill:"relative", ctx:"Who is that woman?", pre:"She's the professor", ans:["whose","research","I mentioned","last week"], post:".", extra:"who"},
 {id:"mbs6", mock:true, skill:"inversion", ctx:"Was the speech good?", pre:"", ans:["Never","have I","heard","such a convincing argument"], post:".", extra:"I have"},
 {id:"mbs7", mock:true, skill:"verbpattern", ctx:"What did your manager say?", pre:"She", ans:["asked","me","to finish","the report today"], post:".", extra:"finishing"},
 {id:"mbs8", mock:true, skill:"comparison", ctx:"Is the new laptop faster?", pre:"", ans:["It's","twice","as fast as","my old one"], post:".", extra:"faster"},
 {id:"mbs9", mock:true, skill:"indirect", ctx:"What did the receptionist ask?", pre:"She wanted to know", ans:["how long","I","would be","staying"], post:".", extra:"would I"},
 {id:"mbs10", mock:true, skill:"verbpattern", ctx:"Why did you stop running?", pre:"I", ans:["stopped","to","catch","my breath"], post:".", extra:"catching"},
 {id:"mbs11", mock:true, skill:"passive", ctx:"Has the decision been made?", pre:"", ans:["It","is expected","to be announced","on Friday"], post:".", extra:"announcing"},
 {id:"mbs12", mock:true, skill:"conditional", ctx:"Why didn't you take the job?", pre:"", ans:["Had the salary","been higher,","I would","have accepted it"], post:".", extra:"If"},
 {id:"mbs13", mock:true, skill:"relative", ctx:"Which book should I read first?", pre:"", ans:["The one","that","the professor","recommended"], post:".", extra:"whose"},
 {id:"mbs14", mock:true, skill:"inversion", ctx:"Did you understand the instructions?", pre:"", ans:["Only after","reading them twice","did I","understand them"], post:".", extra:"I did"},
 {id:"mbs15", mock:true, skill:"wordorder", ctx:"How often do you go to the gym?", pre:"I", ans:["usually","go","three times","a week"], post:".", extra:"going"},
 {id:"mbs16", mock:true, skill:"comparison", ctx:"Did you like the sequel?", pre:"", ans:["It wasn't","nearly as","good as","the original"], post:".", extra:"better"},
 {id:"mbs17", mock:true, skill:"verbpattern", ctx:"Are you nervous about the interview?", pre:"I'm", ans:["not used","to","speaking","in front of panels"], post:".", extra:"speak"},
 {id:"mbs18", mock:true, skill:"indirect", ctx:"Can you tell me where the station is?", pre:"Sorry, I don't know", ans:["where","the","nearest station","is"], post:".", extra:"is it"},
 {id:"mbs19", mock:true, skill:"passive", ctx:"Who designed this building?", pre:"", ans:["It","was designed","by","a Danish architect"], post:".", extra:"designing"},
 {id:"mbs20", mock:true, skill:"relative", ctx:"Why did you choose this café?", pre:"", ans:["It's the place","where","we","first met"], post:".", extra:"which"}
);
POOL.email.push(
 {id:"mem1", mock:true, situation:"You signed up for a weekend workshop on data visualization offered by your university. Two days before the workshop, you received an email saying that the location has changed, but the new address is not included.",
  task:"Write an email to the workshop organizer, Ms. Patel. In your email, do the following:",
  bullets:["Explain the problem with the email you received.","Ask for the information you need.","Ask one additional question about the workshop."]},
 {id:"mem2", mock:true, situation:"You are the treasurer of a student club. A member, Jordan, paid the annual membership fee twice by mistake and has asked for a refund. The club's bank account can only be accessed by the president, who is traveling until next month.",
  task:"Write an email to Jordan. In your email, do the following:",
  bullets:["Confirm that you have noticed the double payment.","Explain why the refund will be delayed.","Offer a possible alternative solution."]}
);
POOL.disc.push(
 {id:"mds1", mock:true, course:"Urban Planning",
  prof:{name:"Dr. Morgan", text:"Many cities face a shortage of affordable housing. Some experts argue that cities should allow taller buildings in central neighborhoods. Others believe the money would be better spent on improving public transport so people can live farther away and still commute easily. Which approach do you think is more effective, and why?"},
  posts:[{name:"Elena", text:"Taller buildings are the better option. Building more homes where the jobs are reduces commuting altogether, and it uses land more efficiently instead of spreading cities outward."},{name:"Kwame", text:"I'd invest in public transport. Many residents oppose tall buildings in historic areas, and good transport opens up cheaper neighborhoods to everyone, not just people who can afford new apartments."}]},
 {id:"mds2", mock:true, course:"Psychology",
  prof:{name:"Professor Liu", text:"Some schools have started banning smartphones during the entire school day, including breaks. Supporters say this improves concentration and social interaction. Critics argue that students need to learn to manage technology responsibly rather than having it taken away. What is your view on such bans, and why?"},
  posts:[{name:"Mia", text:"I support full bans. Even during breaks, phones keep students isolated, and studies show that concentration improves when phones are out of reach."},{name:"Lucas", text:"I disagree. Banning phones doesn't teach self-control, which students will need at university and at work. Schools should teach responsible use instead."}]}
);
POOL.repeat.push(
 {id:"mrp1", mock:true, scene:"Train Station Information", desc:"You are training to work at a train station information desk. Listen to your supervisor and repeat what she says.", v:"airy",
  items:["Welcome to Central Station.","Tickets can be bought at the machines.","The next train to the airport leaves from platform four.","Please keep your luggage with you at all times.","Passengers with bicycles should use the last carriage of the train.","Delays are displayed on the screens above the main entrance and on our app.","If your connection has been cancelled, our staff at the service center will help you find an alternative route."]},
 {id:"mrp2", mock:true, scene:"Car Rental Desk", desc:"You are working at a car rental desk at an airport. Listen to your supervisor and repeat what he says.", v:"glassy",
  items:["Good afternoon, do you have a booking?","May I see your driving licence, please?","The car comes with a full tank of fuel.","Please return it with a full tank as well.","An additional driver can be added to the contract for a small daily fee.","If you notice any damage before you leave, please mark it on this form and take a photo.","Our shuttle bus will take you back to the terminal after you have returned the car in parking area three."]}
);
POOL.interview.push(
 {id:"miv1", mock:true, topic:"Learning and education", v:"buttery", intro:"Thanks for joining our interview about how people learn new skills.",
  qs:["What is a skill you have learned recently, and how did you learn it?","Do you think online courses can replace classroom teaching? Why or why not?","Some people believe that failure is an important part of learning. Do you agree? Explain.","If you could change one thing about how universities teach, what would it be and why?"]},
 {id:"miv2", mock:true, topic:"Cities and living", v:"airy", intro:"Hello, and thank you for taking part in our study about where people like to live.",
  qs:["Do you prefer living in a city or in the countryside? Why?","What is one thing your hometown could do to become a better place to live?","Some people think that cities should spend more money on parks than on new shopping centers. What is your opinion?","How do you think cities will change in the next thirty years?"]}
);
/* shuffle answer positions of mock items */
(function(){
  for (const key of ['daily','acad','lconv','lann','ltalk']) for (const it of POOL[key]) if (it.mock) it.qs.forEach((q,i)=>__shuf(q, __h(it.id+'#m'+i)%4));
  for (const it of POOL.lcr) if (it.mock) __shuf(it, __h(it.id+'m')%4);
})();
/* the mock tests use ONLY mock items, which never appear in training */
MOCKS.length = 0;
MOCKS.push(
 {id:"A", name:"Probetest A",
  reading:{cw:["mcw1","mcw2","mcw3"], daily:["mdl1","mdl2","mdl3","mdl4"], acad:["mac1","mac2"]},
  listening:{lcr:Array.from({length:19},(_,i)=>"mlc"+(i+1)), lconv:["mcv1","mcv2","mcv3","mcv4","mcv5"], lann:["man1","man2","man3"], ltalk:["mtk1","mtk2","mtk3"]},
  writing:{bas:Array.from({length:10},(_,i)=>"mbs"+(i+1)), email:["mem1"], disc:["mds1"]},
  speaking:{repeat:["mrp1"], interview:["miv1"]}},
 {id:"B", name:"Probetest B",
  reading:{cw:["mcw4","mcw5","mcw6"], daily:["mdl5","mdl6","mdl7","mdl8"], acad:["mac3","mac4"]},
  listening:{lcr:Array.from({length:19},(_,i)=>"mlc"+(i+20)), lconv:["mcv6","mcv7","mcv8","mcv9","mcv10"], lann:["man4","man5","man6"], ltalk:["mtk4","mtk5","mtk6"]},
  writing:{bas:Array.from({length:10},(_,i)=>"mbs"+(i+11)), email:["mem2"], disc:["mds2"]},
  speaking:{repeat:["mrp2"], interview:["miv2"]}},
 {id:"C", name:"Probetest C",
  reading:{cw:["mcw7","mcw8","mcw9"], daily:["mdl9","mdl10","mdl11","mdl12"], acad:["mac5","mac6"]},
  listening:{lcr:Array.from({length:19},(_,i)=>"mlc"+(i+39)), lconv:["mcv11","mcv12","mcv13","mcv14","mcv15"], lann:["man7","man8","man9"], ltalk:["mtk7","mtk8","mtk9"]},
  writing:{bas:Array.from({length:10},(_,i)=>"mbs"+(i+21)), email:["mem3"], disc:["mds3"]},
  speaking:{repeat:["mrp3"], interview:["miv3"]}},
 {id:"D", name:"Probetest D",
  reading:{cw:["mcw10","mcw11","mcw12"], daily:["mdl13","mdl14","mdl15","mdl16"], acad:["mac7","mac8"]},
  listening:{lcr:Array.from({length:19},(_,i)=>"mlc"+(i+58)), lconv:["mcv16","mcv17","mcv18","mcv19","mcv20"], lann:["man10","man11","man12"], ltalk:["mtk10","mtk11","mtk12"]},
  writing:{bas:Array.from({length:10},(_,i)=>"mbs"+(i+31)), email:["mem4"], disc:["mds4"]},
  speaking:{repeat:["mrp4"], interview:["miv4"]}}
);
</script>
