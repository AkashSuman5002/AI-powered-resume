const GEMINI_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';

const getFallbackText = (type, context = '') => {
  if (type === 'summary') {
    return 'Results-driven graduate and aspiring professional with strong problem-solving skills, hands-on project experience, and a passion for building clean, user-focused digital products.';
  }

  if (type === 'objective') {
    return 'To secure an opportunity where I can apply my technical skills, learn from experienced teams, and contribute to impactful products while growing as a software professional.';
  }

  if (type === 'project') {
    return `Designed a practical, scalable solution focused on usability, maintainability, and clear outcomes. ${context}`.trim();
  }

  if (type === 'skills') {
    return 'React.js, Node.js, Express.js, MongoDB, JavaScript, HTML, CSS, Git, REST APIs, Problem Solving';
  }

  if (type === 'review') {
    return 'Strengths: Good technical foundation and clear project scope. Weaknesses: Add quantified impact and specific outcomes. Improvements: Use action verbs, include metrics, and align keywords to the target role.';
  }

  if (type === 'score') {
    return 'Overall Score: 76/100 | ATS Score: 72/100 | Improvements: add quantified achievements, strengthen summary keywords, and include stronger project outcomes.';
  }

  if (type === 'interview') {
    return '1) Explain your project architecture choices. 2) How did you optimize performance? 3) How do you handle API errors? 4) Describe a debugging challenge you solved. 5) Why this role?';
  }

  if (type === 'improvements') {
    return 'Improve bullets by adding measurable impact, use domain-specific ATS keywords, shorten long sentences, and prioritize achievements over responsibilities.';
  }

  if (type === 'linkedin') {
    return 'Summary: Motivated software developer with hands-on project experience. Objective: Build scalable products and contribute to impactful engineering teams. Skills: React.js, Node.js, Express.js, MongoDB, REST APIs, Git';
  }

  return 'Professional and concise resume content generated from the provided information.';
};

const generateGeminiText = async ({ type, prompt, context }) => {
  if (!process.env.GEMINI_API_KEY) {
    return getFallbackText(type, context);
  }

  try {
    const response = await fetch(`${GEMINI_ENDPOINT}?key=${process.env.GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: prompt }]
          }
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 256
        }
      })
    });

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.map((part) => part.text).join(' ');
    return text || getFallbackText(type, context);
  } catch (error) {
    return getFallbackText(type, context);
  }
};

module.exports = generateGeminiText;
