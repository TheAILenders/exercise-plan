import Groq from 'groq-sdk';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export async function generatePlan({ age, height, weight, goal, level }) {
  const prompt = `You are a certified personal trainer and sports scientist. Generate a detailed 7-day exercise plan for a person with these stats:
- Age: ${age} years
- Height: ${height} cm
- Weight: ${weight} kg
- Goal: ${goal}
- Fitness level: ${level}

Return ONLY a valid JSON array with 7 objects. Each object:
{
  day: 1,
  focus: 'Upper Body Strength',
  estimatedMinutes: 40,
  exercises: [
    { name: 'Push-ups', sets: 3, reps: '12-15', restSeconds: 60, instructions: 'Keep core tight, lower chest to floor' }
  ]
}
No explanation. No markdown. Only the raw JSON array.`;

  try {
    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'system',
          content: 'You are a certified personal trainer. Return ONLY valid JSON, no markdown, no explanations.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 4096
    });

    const responseContent = completion.choices[0]?.message?.content;

    if (!responseContent) {
      throw new Error('No response from Groq API');
    }

    // Parse the JSON response
    const planData = JSON.parse(responseContent.trim());

    if (!Array.isArray(planData) || planData.length !== 7) {
      throw new Error('Invalid plan format: expected array of 7 days');
    }

    return planData;
  } catch (error) {
    console.error('Groq API error:', error);
    throw new Error('Failed to generate exercise plan');
  }
}
