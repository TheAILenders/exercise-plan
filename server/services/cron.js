import cron from 'node-cron';
import User from '../models/User.js';
import Plan from '../models/Plan.js';
import { sendDayPlan, sendUpgradeReminder } from './mailer.js';

// Run every day at 7:00 AM Pakistan time (UTC+5)
// Cron format: minute hour day-of-month month day-of-week
// 7 AM UTC+5 = 2 AM UTC
export function startCronJob() {
  cron.schedule('0 2 * * *', async () => {
    console.log('Running daily email job...');

    try {
      const now = new Date();

      // Find all users with active plans (Pro users or within 7-day window)
      const users = await User.find({
        $or: [
          { isPro: true },
          {
            planStartDate: {
              $exists: true,
              $ne: null
            }
          }
        ]
      }).lean();

      for (const user of users) {
        try {
          if (!user.planStartDate) continue;

          const daysSinceStart = Math.floor(
            (now - new Date(user.planStartDate)) / (1000 * 60 * 60 * 24)
          );
          const dayNumber = daysSinceStart + 1;

          // Skip if day 0 (plan starts today) or day > 7
          if (dayNumber < 1 || dayNumber > 7) {
            // Send upgrade reminder if exactly 7 days completed and not Pro
            if (dayNumber === 8 && !user.isPro) {
              await sendUpgradeReminder(user.email, user.name);
            }
            continue;
          }

          // Get user's plan
          const plan = await Plan.findOne({
            userId: user._id
          }).sort({ generatedAt: -1 });

          if (!plan || !plan.days[dayNumber - 1]) {
            console.log(`No plan found for user ${user._id}, day ${dayNumber}`);
            continue;
          }

          const dayData = plan.days[dayNumber - 1];

          // Send the day's plan
          await sendDayPlan(user.email, user.name, dayData, dayNumber);

          console.log(`Sent Day ${dayNumber} plan to ${user.email}`);

          // Send upgrade reminder on day 7 if not Pro
          if (dayNumber === 7 && !user.isPro) {
            await sendUpgradeReminder(user.email, user.name);
            console.log(`Sent upgrade reminder to ${user.email}`);
          }
        } catch (error) {
          console.error(`Error processing user ${user._id}:`, error.message);
        }
      }

      console.log('Daily email job completed.');
    } catch (error) {
      console.error('Cron job error:', error.message);
    }
  }, {
    timezone: 'UTC'
  });

  console.log('Cron job scheduled for 7:00 AM Pakistan time (UTC+5)');
}
