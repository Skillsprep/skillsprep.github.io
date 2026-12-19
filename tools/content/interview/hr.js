module.exports = {
  slug: "hr",
  name: "HR",
  title: "HR Interview Questions and Sample Answers",
  description: "Common HR interview questions for freshers with what the interviewer wants, sample answers you can adapt and examples. Free, no sign-up.",
  intro: "HR rounds check how you communicate, how honest you are about yourself and whether you will work well with others. There is no single correct answer, so the sample answers below show a structure to copy, not words to memorise. Replace every example with something true from your own life.",
  questions: [
    {
      id: "tell-me-about-yourself",
      q: "Tell me about yourself.",
      level: "Easy",
      explanation: "This is an opening question, not a request for your life story. The interviewer wants a short, organised summary that shows who you are in a professional sense. A simple order works well: your current stage (degree and college), one or two relevant strengths or projects, and why you want this role. Keep it to about a minute, and do not repeat your resume line by line.",
      answer: "I am a final-year B.Tech student in Computer Science. Over the last two years I have worked mostly in Python and SQL, and for my final-year project I built a small attendance tracker that my department now uses for one course. I enjoy turning messy data into something people can use, which is why this analyst role interests me.",
      example: "Present, then proof, then purpose: where you are now, one concrete thing you have done, and why this role. Make the proof detail true and specific to you.",
      related: ["why-should-we-hire-you", "where-in-five-years", "freshers/introduce-projects"]
    },
    {
      id: "strengths-and-weaknesses",
      q: "What are your strengths and weaknesses?",
      level: "Easy",
      explanation: "For strengths, pick two that matter for the job and back each with a short example, because a claim without proof is weak. For a weakness, name a real but non-critical one, say what you are doing about it and show progress. Answers such as 'I work too hard' sound rehearsed, and a weakness that is central to the job can hurt you.",
      answer: "One strength is that I finish what I start: in my last semester I kept a team project on schedule by breaking it into weekly tasks. A weakness is that I used to hesitate to speak in meetings. I now prepare one point before each meeting, and I have presented our project updates for the past three months.",
      example: "A genuine weakness paired with a specific action and a sign of progress reads as self-aware. The strength should come with a small story.",
      related: ["tell-me-about-yourself", "why-should-we-hire-you", "low-grades-or-backlogs"]
    },
    {
      id: "why-should-we-hire-you",
      q: "Why should we hire you?",
      level: "Medium",
      explanation: "The interviewer is asking how you fit what they need. Read the job description first and pick the two or three requirements you can match with evidence. Do not compare yourself with other candidates, since you know nothing about them. Close by saying what you will do, such as learning quickly and contributing to the team.",
      answer: "The role needs someone who can work with data in SQL and explain the results clearly. I have used SQL in two projects and presented the findings to my class, so I can contribute from the first month. I also learn new tools quickly, and I will put that effort into getting up to speed on your systems.",
      example: "Match two requirements from the job advert with two pieces of evidence, then end with a commitment. Avoid saying you are the best candidate.",
      related: ["tell-me-about-yourself", "why-this-company", "freshers/no-experience"]
    },
    {
      id: "why-this-company",
      q: "Why do you want to work for this company?",
      level: "Medium",
      explanation: "A generic answer such as 'it is a reputed company' shows you did no homework. Before the interview, read the company's website, its products or services and any recent public announcements, and note one or two things that genuinely interest you. Link them to your own skills or goals. Only say things you have actually read, and do not guess at internal policies or plans.",
      answer: "I read that your team builds software for logistics companies, which is an area where I have done a college project on route planning. I would like to work on products that are used every day, and the training programme for new joiners on your careers page matches how I like to learn.",
      example: "One fact you found yourself, one link to your own experience, and one reason you want to grow there. Skip any claim you cannot back up.",
      related: ["why-should-we-hire-you", "where-in-five-years", "freshers/questions-to-ask"]
    },
    {
      id: "handling-pressure",
      q: "How do you handle pressure or a tight deadline?",
      level: "Medium",
      explanation: "Interviewers want evidence of how you actually behave, so use a real example. The STAR method helps: describe the Situation, your Task, the Action you took and the Result. Good actions include breaking work into parts, deciding what matters most, asking for help early and telling people honestly what can be done in the time.",
      answer: "In my final semester, two project deadlines fell in the same week. I listed what each project still needed, finished the parts that affected marks the most first, and told one teacher early that I needed a two-day extension for a minor section. Both submissions went in complete, and I now plan backwards from deadlines.",
      example: "Situation: two deadlines in one week. Task: submit both. Action: list, prioritise, ask early. Result: both done. Use your own situation and numbers.",
      related: ["conflict-in-a-team", "strengths-and-weaknesses"]
    },
    {
      id: "conflict-in-a-team",
      q: "Tell me about a time you disagreed with a team member.",
      level: "Medium",
      explanation: "The interviewer is looking at your maturity, not at who was right. Choose a small, real disagreement, explain both views fairly, say how you listened and reached a decision, and describe what you learned. Do not blame the other person or choose an example where you simply gave in or simply won.",
      answer: "In a group project, a teammate and I disagreed about whether to use a database or plain files. We each listed what our choice would cost and gain, tested a small prototype of both, and picked the database because it handled our search feature better. We stayed on good terms, and I learned to settle such questions with a quick test.",
      example: "Describe the disagreement neutrally, show how you resolved it with facts or a test, and finish with what you would do again.",
      related: ["handling-pressure", "strengths-and-weaknesses"]
    },
    {
      id: "where-in-five-years",
      q: "Where do you see yourself in five years?",
      level: "Easy",
      explanation: "The interviewer wants to know whether your goals are realistic and whether this role fits them. Talk about skills and responsibility you hope to grow, rather than a title or a promise to stay or leave. Be honest but sensible: showing ambition together with interest in the role is the aim.",
      answer: "In five years I would like to be a confident engineer who can own a feature from design to release and help newer team members. To get there, I plan to learn the company's systems well in the first year and take on larger tasks each year after that.",
      example: "Skills first, then responsibility, then how this job helps. Avoid naming a specific position or saying you want the interviewer's job.",
      related: ["why-this-company", "tell-me-about-yourself"]
    },
    {
      id: "low-grades-or-backlogs",
      q: "Your marks are low in one semester, or you have a backlog. What happened?",
      level: "Hard",
      explanation: "Interviewers ask this to see how you handle an uncomfortable fact, so honesty and ownership matter most. Give the real reason briefly, without excuses or blame, and then show what changed, such as better marks afterwards or a cleared backlog. Never claim a different reason from the one in your record, because it can be checked.",
      answer: "My second-semester marks were lower because I did not manage my time between two labs and exam preparation. I cleared the subject in the next attempt, and my marks have been higher in every semester since. I now plan my study week in advance, and that has made a clear difference.",
      example: "State the reason in one sentence, own it, then give evidence of recovery. Keep the tone calm and short, and move the conversation to what you can do now.",
      related: ["strengths-and-weaknesses", "freshers/no-experience"]
    }
  ]
};
