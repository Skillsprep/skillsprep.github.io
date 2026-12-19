module.exports = {
  slug: "freshers",
  name: "Freshers",
  title: "Freshers Interview Preparation: Common Questions",
  description: "Interview preparation for freshers: explaining projects, having no experience, salary talks, not knowing an answer and online interview setup.",
  intro: "These questions come up for almost every fresher, whatever the field. They are about how you present yourself and your work, not about one technology. The sample answers show a structure and a tone. Use your own facts, because interviewers can tell when an answer is borrowed.",
  questions: [
    {
      id: "introduce-projects",
      q: "Explain your final-year project.",
      level: "Medium",
      explanation: "Interviewers use your project to test whether you really understood the work. A clear order is: the problem, what you built, the tools you used and why, your own part, a challenge you faced and the result. Be ready for follow-up questions on any technology you mention, and do not claim work your team did without saying so.",
      answer: "Our project is a web app that helps students book lab slots. The problem was that slots were managed on paper and clashed often. I built the booking logic and the database in Python and SQL while a teammate built the screens. The hardest part was stopping two people from booking the same slot, which I solved by checking availability inside one database transaction.",
      example: "Structure: problem, solution, tools and why, your role, one challenge and how you solved it, result. Practise saying it in two minutes and again in five.",
      related: ["no-experience", "dont-know-the-answer", "hr/tell-me-about-yourself"]
    },
    {
      id: "no-experience",
      q: "You have no work experience. Why should we consider you?",
      level: "Easy",
      explanation: "Employers hiring freshers expect no work history, so stay calm and shift to evidence of ability and attitude. Use projects, internships, competitions, certifications you actually finished, leadership in clubs and the speed at which you learn. Pick the items that relate to the job and be ready to explain them.",
      answer: "I do not have a full-time job yet, but I have built two projects that use the tools in your job description, and I completed an internship where I worked on a real dataset. I learn quickly, and I am ready to spend the first months building on what I know.",
      example: "Two or three items of evidence linked to the role, followed by a sentence on your willingness to learn. Avoid apologising or listing school duties that do not relate to the job.",
      related: ["introduce-projects", "hr/why-should-we-hire-you", "hr/low-grades-or-backlogs"]
    },
    {
      id: "questions-to-ask",
      q: "Do you have any questions for us?",
      level: "Easy",
      explanation: "Saying 'no' can look like you are uninterested. Ask two or three questions that show you thought about the job and are not answered by the website. Good topics are what a typical first project looks like, how new joiners are trained and how success is measured in the first months. Do not start with salary or leave, which can come later in the process.",
      answer: "Yes, I have two questions. What would a typical first project look like for someone joining this team? And how does the team help new joiners learn in the first few months?",
      example: "Ask about the work, the team and the learning. Avoid questions the company site already answers, and avoid asking about holidays or pay in a first round.",
      related: ["hr/why-this-company", "salary-expectation"]
    },
    {
      id: "salary-expectation",
      q: "What are your salary expectations?",
      level: "Hard",
      explanation: "This is awkward for freshers because you may not know what is typical. Do some research before the interview, using the job listing, public salary information for similar roles and what campus placement offers in your college were. Give a reasonable range, not a single figure, say you are flexible and show that growth and learning also matter. In campus drives the company often announces the package, so you may not be asked at all.",
      answer: "Based on my research on similar entry-level roles, I expect a package within the usual range for freshers in this field, and I am open to discussing it. I care as much about learning and growth in the role, and I trust that your offer will be fair for the position.",
      example: "Research first, give a range if you have to name a number, stay flexible, and never lie about your current pay. If you are unsure, it is fine to ask what range the company has in mind for the role.",
      related: ["questions-to-ask", "hr/where-in-five-years"]
    },
    {
      id: "dont-know-the-answer",
      q: "What should you do when you do not know the answer to a question?",
      level: "Medium",
      explanation: "Guessing confidently can be worse than admitting a gap. Say what you do know, say honestly that you are not sure of the rest, and show how you would find out or reason it through. Interviewers often care more about how you think and how honest you are than about one fact. Do not go silent for a long time, and thank the interviewer if they give a hint.",
      answer: "I would say, 'I am not fully sure about that, but here is what I do know,' and then explain the related idea I understand. If it fits, I would add how I would find the answer, for example by checking the documentation or testing a small example.",
      example: "A short, honest answer with related knowledge and a plan to check beats a confident wrong answer. Ask a clarifying question if the question itself is unclear.",
      related: ["introduce-projects", "hr/strengths-and-weaknesses"]
    },
    {
      id: "last-24-hours",
      q: "How should you prepare in the last 24 hours before an interview?",
      level: "Easy",
      explanation: "The night before is for consolidating, not learning new topics. Re-read your resume and be ready to explain every line, revise the main points of your projects, skim the job description and the company's website, and prepare two or three questions to ask. Pack your documents and plan your route or test your connection if it is online. Sleep matters more than one more hour of study.",
      answer: "I would re-read my resume and project notes, skim the job description, revise key concepts from my skills list and prepare my questions. I would arrange documents and clothes, check the route or my internet, and go to bed on time.",
      example: "A short checklist: resume and projects, job description, a few concepts, questions to ask, documents and logistics, sleep.",
      related: ["online-interview-setup", "introduce-projects"]
    },
    {
      id: "online-interview-setup",
      q: "How do you prepare for a video interview?",
      level: "Easy",
      explanation: "Technical problems and a poor setup distract from your answers. Test your internet, camera, microphone and the meeting software beforehand. Sit in a quiet spot with light in front of you, not behind, keep the camera at eye level and look towards it when you speak. Keep water, a notepad and a copy of your resume nearby, silence your phone and join a few minutes early.",
      answer: "I would test the link, camera and microphone the day before, choose a quiet spot with light on my face, and join a few minutes early. I would keep my resume, a notepad and water nearby, and close other apps and notifications.",
      example: "Check the sound, the light and the background, have a backup plan such as a phone hotspot, and look at the camera when you answer.",
      related: ["last-24-hours", "dont-know-the-answer"]
    }
  ]
};
