const OpenAI = require('openai');

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

/**
 * Analyze resume for ATS compatibility
 * @param {string} resumeText - The extracted resume text
 * @returns {Object} - Analysis results with score, keywords, and suggestions
 */
async function analyzeResumeWithAI(resumeText) {
  try {
    // Check if API key is configured
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_openai_api_key_here') {
      throw new Error('OpenAI API key is not configured. Please add your API key to the .env file.');
    }

    const prompt = `Analyze this resume for ATS (Applicant Tracking System) compatibility.

Resume:
${resumeText.substring(0, 4000)}

Provide a detailed analysis in the following JSON format:
{
  "atsScore": <number between 0-100>,
  "missingKeywords": [<array of 5-10 important technical keywords that are missing>],
  "suggestions": [<array of 5-10 specific improvement suggestions>]
}

Focus on:
1. Technical keywords and skills
2. Format and structure
3. Achievement quantification
4. Industry-standard terminology
5. Readability and clarity

Return ONLY valid JSON, no additional text.`;

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are an expert ATS system analyzer and career coach. Provide detailed, actionable feedback on resumes.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 1000
    });

    const content = response.choices[0].message.content.trim();
    
    // Parse JSON response
    let analysis;
    try {
      analysis = JSON.parse(content);
    } catch (parseError) {
      // If parsing fails, extract JSON from response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        analysis = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Failed to parse AI response');
      }
    }

    // Validate and return
    return {
      atsScore: analysis.atsScore || 0,
      missingKeywords: analysis.missingKeywords || [],
      suggestions: analysis.suggestions || []
    };
  } catch (error) {
    console.error('OpenAI API Error (Resume Analysis):', error);
    
    // Provide more specific error messages
    if (error.message && error.message.includes('API key')) {
      throw new Error(error.message);
    } else if (error.status === 401 || error.code === 'invalid_api_key') {
      throw new Error('Invalid OpenAI API key. Please check your API key in the .env file.');
    } else if (error.status === 429 || error.code === 'insufficient_quota') {
      throw new Error('OpenAI API quota exceeded. Please check your OpenAI account billing.');
    } else if (error.code === 'model_not_found') {
      throw new Error('OpenAI model not available. Please check your API access.');
    } else if (error.message) {
      throw new Error(`AI Analysis Error: ${error.message}`);
    } else {
      throw new Error('Failed to analyze resume with AI. Please try again later.');
    }
  }
}

/**
 * Generate interview question based on role and difficulty
 * @param {string} role - The job role (Frontend, Backend, etc.)
 * @param {string} difficulty - Difficulty level (Easy, Medium, Hard)
 * @returns {string} - Generated interview question
 */
async function generateInterviewQuestion(role, difficulty) {
  try {
    const prompt = `Generate one ${difficulty.toLowerCase()} level technical interview question for a ${role} developer role.

Requirements:
- The question should be practical and commonly asked in real interviews
- It should test core concepts and problem-solving skills
- For ${difficulty} level, adjust complexity accordingly
- Return ONLY the question, no additional text or formatting`;

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are an expert technical interviewer with years of experience. Generate realistic, high-quality interview questions.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.8,
      max_tokens: 200
    });

    return response.choices[0].message.content.trim();
  } catch (error) {
    console.error('OpenAI API Error (Question Generation):', error);
    
    // Provide more specific error messages
    if (error.status === 401 || error.code === 'invalid_api_key') {
      throw new Error('Invalid OpenAI API key');
    } else if (error.status === 429 || error.code === 'insufficient_quota') {
      throw new Error('OpenAI API quota exceeded');
    } else if (error.message) {
      throw new Error(`Failed to generate question: ${error.message}`);
    } else {
      throw new Error('Failed to generate interview question');
    }
  }
}

/**
 * Evaluate candidate's answer to interview question
 * @param {string} role - The job role
 * @param {string} difficulty - Difficulty level
 * @param {string} question - The interview question
 * @param {string} answer - Candidate's answer
 * @returns {Object} - Evaluation with score, feedback, strengths, and improvements
 */
async function evaluateAnswer(role, difficulty, question, answer) {
  try {
    const prompt = `Evaluate this interview answer for a ${role} developer position (${difficulty} level).

Question:
${question}

Candidate's Answer:
${answer}

Provide a detailed evaluation in the following JSON format:
{
  "score": <number between 0-100>,
  "feedback": "<2-3 paragraph constructive feedback>",
  "strengths": [<array of 2-4 specific strengths in the answer>],
  "improvements": [<array of 2-4 specific areas for improvement>]
}

Evaluate based on:
1. Technical accuracy
2. Clarity of explanation
3. Completeness
4. Practical understanding
5. Communication skills

Be constructive and specific. Return ONLY valid JSON, no additional text.`;

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are an expert technical interviewer providing constructive feedback to candidates. Be fair, specific, and encouraging.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 800
    });

    const content = response.choices[0].message.content.trim();
    
    // Parse JSON response
    let evaluation;
    try {
      evaluation = JSON.parse(content);
    } catch (parseError) {
      // If parsing fails, extract JSON from response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        evaluation = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Failed to parse AI response');
      }
    }

    // Validate and return
    return {
      score: evaluation.score || 0,
      feedback: evaluation.feedback || 'No feedback available',
      strengths: evaluation.strengths || [],
      improvements: evaluation.improvements || []
    };
  } catch (error) {
    console.error('OpenAI API Error (Answer Evaluation):', error);
    
    // Provide more specific error messages
    if (error.status === 401 || error.code === 'invalid_api_key') {
      throw new Error('Invalid OpenAI API key');
    } else if (error.status === 429 || error.code === 'insufficient_quota') {
      throw new Error('OpenAI API quota exceeded');
    } else if (error.message) {
      throw new Error(`Failed to evaluate answer: ${error.message}`);
    } else {
      throw new Error('Failed to evaluate answer with AI');
    }
  }
}

module.exports = {
  analyzeResumeWithAI,
  generateInterviewQuestion,
  evaluateAnswer
};
