const unique = (values) => [...new Set(values.map((value) => String(value || "").trim()).filter(Boolean))];

export function buildCompanyPreparationTasks(company, role, resumeGaps = [], experiences = []) {
  const tasks = [];
  const topics = company.topics || {};
  const roleText = String(role || "").toLowerCase();
  const roleSkills = roleText.includes("frontend") ? ["JavaScript", "React", "HTML", "CSS"] :
    roleText.includes("backend") ? ["Node.js", "REST APIs", "Databases", "Authentication"] :
    roleText.includes("full") ? ["JavaScript", "React", "Node.js", "Databases", "REST APIs"] :
    roleText.includes("data") ? ["SQL", "Python", "Statistics", "Data Structures"] :
    ["Data Structures", "Algorithms", "OOP", "DBMS"];

  for (const category of ["DSA", "DBMS", "OS", "OOP", "System Design"]) {
    const values = unique(topics[category] || []);
    values.slice(0, 8).forEach((topic) => tasks.push({
      title: `Revise ${topic}`, description: `Study ${topic} in the context of the ${role} role at ${company.name}; write concise notes and solve practice questions.`,
      category, priority: category === "DSA" ? "High" : "Medium", source: "company",
    }));
  }

  roleSkills.forEach((skill) => tasks.push({
    title: `Prepare role skill: ${skill}`,
    description: `Review core concepts and prepare one practical example demonstrating ${skill} for a ${role} interview.`,
    category: "Role Skills", priority: "High", source: "general",
  }));


  const questionTemplates = [
    (topic) => `Explain ${topic} with a practical example.`,
    (topic) => `What are the common trade-offs, edge cases, and performance considerations in ${topic}?`,
  ];
  for (const category of ["DSA", "DBMS", "OS", "OOP", "System Design"]) {
    unique(topics[category] || []).slice(0, 5).forEach((topic, index) => tasks.push({
      title: `Interview question: ${questionTemplates[index % questionTemplates.length](topic)}`,
      description: `Prepare a structured answer for the ${role} interview at ${company.name}; include a concise explanation, example, and follow-up considerations.`,
      category: "Interview Questions", priority: category === "DSA" ? "High" : "Medium", source: "company",
    }));
  }

  (company.interviewRounds || []).forEach((round) => tasks.push({
    title: `Prepare for ${round.name || "interview round"}`,
    description: round.description || `Understand the expected format and practice for this round.`,
    category: "Interview Process", priority: "High", source: "company",
  }));

  unique(company.behavioralQuestions || []).slice(0, 8).forEach((question) => tasks.push({
    title: question, description: "Draft and rehearse a concise STAR-format response using a genuine personal example.",
    category: "Behavioral", priority: "Medium", source: "company",
  }));

  unique(resumeGaps).slice(0, 8).forEach((gap) => tasks.push({
    title: `Address resume gap: ${gap}`, description: `Build or document credible evidence for ${gap}; update your resume only when you can substantiate the skill.`,
    category: "Resume", priority: "High", source: "resume_gap",
  }));

  if (experiences.length) {
    const commonTopics = unique(experiences.flatMap((item) => String(item.experience || "").split(/[.!?\n]/).map((part) => part.trim()).filter((part) => part.length > 25))).slice(0, 5);
    commonTopics.forEach((insight, index) => tasks.push({
      title: `Review community interview insight ${index + 1}`,
      description: insight.slice(0, 500), category: "Interview Process", priority: "High", source: "interview_experience",
    }));
  }

  const deduped = [];
  const seen = new Set();
  for (const task of tasks) {
    const key = task.title.toLowerCase();
    if (!seen.has(key)) { seen.add(key); deduped.push(task); }
  }
  return deduped.slice(0, 60);
}
