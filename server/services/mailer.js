import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  host: 'smtp.gmail.com',
  port: 587,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

export async function sendDayPlan(userEmail, userName, dayData, dayNumber) {
  const exercisesHtml = dayData.exercises.map((exercise, index) => `
    <tr style="border-bottom: 1px solid #e0e0e0;">
      <td style="padding: 12px 8px; text-align: left;">${index + 1}. <strong>${exercise.name}</strong></td>
      <td style="padding: 12px 8px; text-align: center;">${exercise.sets} sets</td>
      <td style="padding: 12px 8px; text-align: center;">${exercise.reps} reps</td>
      <td style="padding: 12px 8px; text-align: center;">${exercise.restSeconds}s rest</td>
    </tr>
    <tr>
      <td colspan="4" style="padding: 8px; color: #666; font-size: 14px; font-style: italic;">
        💡 ${exercise.instructions}
      </td>
    </tr>
  `).join('');

  const motivationalQuotes = [
    "The only bad workout is the one that didn't happen.",
    "Progress, not perfection.",
    "Your body can stand almost anything. It's your mind you have to convince.",
    "Every rep counts. Every set matters.",
    "Stronger than yesterday."
  ];
  const quote = motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)];

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 10px 10px 0 0; text-align: center; }
        .header h1 { margin: 0; font-size: 28px; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .focus-badge { display: inline-block; background: #667eea; color: white; padding: 8px 16px; border-radius: 20px; font-size: 14px; margin-bottom: 20px; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th { background: #667eea; color: white; padding: 12px 8px; text-align: center; }
        .quote { background: #f0f0f0; padding: 20px; border-left: 4px solid #667eea; margin-top: 30px; font-style: italic; color: #555; }
        .footer { text-align: center; margin-top: 30px; color: #888; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🏋️ FitnessGPT</h1>
          <p style="margin: 10px 0 0 0; opacity: 0.9;">Day ${dayNumber}: ${dayData.focus}</p>
        </div>
        <div class="content">
          <p>Hey ${userName}! 👋</p>
          <p>Here's your exercise plan for <strong>Day ${dayNumber}</strong>. Let's crush it!</p>

          <span class="focus-badge">🎯 ${dayData.focus}</span>
          <p style="margin-top: 10px;">⏱️ Estimated time: <strong>${dayData.estimatedMinutes} minutes</strong></p>

          <table>
            <thead>
              <tr>
                <th style="width: 40%; text-align: left; padding-left: 8px;">Exercise</th>
                <th>Sets</th>
                <th>Reps</th>
                <th>Rest</th>
              </tr>
            </thead>
            <tbody>
              ${exercisesHtml}
            </tbody>
          </table>

          <div class="quote">
            "${quote}"
          </div>

          <div class="footer">
            <p>Stay consistent, stay strong! 💪</p>
            <p>FitnessGPT - Your AI Personal Trainer</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;

  await transporter.sendMail({
    from: `"FitnessGPT" <${process.env.EMAIL_USER}>`,
    to: userEmail,
    subject: `FitnessGPT — Your Day ${dayNumber} Exercise Plan`,
    html
  });
}

export async function sendUpgradeReminder(userEmail, userName) {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; padding: 30px; border-radius: 10px; text-align: center; }
        .content { background: #f9f9f9; padding: 30px; margin-top: 20px; border-radius: 10px; }
        .cta-button { display: inline-block; background: #f5576c; color: white; padding: 15px 30px; text-decoration: none; border-radius: 30px; font-weight: bold; margin-top: 20px; }
        .footer { text-align: center; margin-top: 30px; color: #888; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🌟 Complete Your Fitness Journey</h1>
        </div>
        <div class="content">
          <p>Hey ${userName}!</p>
          <p>Congratulations on completing your first 7-day plan! 🎉</p>
          <p>You've made great progress, and we'd love to help you continue your fitness journey.</p>
          <p><strong>Upgrade to FitnessGPT Pro</strong> to get:</p>
          <ul>
            <li>✅ Unlimited weekly plans</li>
            <li>✅ Advanced AI personalization</li>
            <li>✅ Progress tracking & analytics</li>
            <li>✅ Priority email support</li>
          </ul>
          <p style="text-align: center;">
            <a href="${process.env.CLIENT_URL}/upgrade" class="cta-button">Upgrade to Pro - PKR 999/month</a>
          </p>
          <div class="footer">
            <p>FitnessGPT - Your AI Personal Trainer</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;

  await transporter.sendMail({
    from: `"FitnessGPT" <${process.env.EMAIL_USER}>`,
    to: userEmail,
    subject: 'FitnessGPT Pro — Continue Your Fitness Journey',
    html
  });
}
