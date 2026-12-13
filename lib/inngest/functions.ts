import { NonRetriableError } from "inngest";
import mongoose from "mongoose";
import { inngest } from "@/lib/inngest/client";
import { NEWS_SUMMARY_EMAIL_PROMPT, PERSONALIZED_WELCOME_EMAIL_PROMPT } from "@/lib/inngest/prompts";
import { sendNewsSummaryEmail, sendStockAlertEmail, sendWelcomeEmail } from "@/lib/nodemailer";
import { getAllUsersForNewsEmail, getWatchlistSymbolsByEmail } from "@/lib/actions/user.actions";
import { getNews } from "@/lib/actions/finnhub.actions";
import { getFormattedTodayDate } from "@/lib/utils";
import { callAIProviderWithFallback } from "@/lib/ai-provider";
import { getEmailTranslator } from "@/lib/nodemailer/i18n";

export const sendSignUpEmail = inngest.createFunction(
    { id: 'sign-up-email', triggers: [{ event: 'app/user.created' }] },
    async ({ event, step }) => {
        const userProfile = `
            - Country: ${event.data.country}
            - Investment goals: ${event.data.investmentGoals}
            - Risk tolerance: ${event.data.riskTolerance}
            - Preferred industry: ${event.data.preferredIndustry}
        `

        // Sign-up sends the locale it was made in; older events have none and stay English
        const { lang, t } = await getEmailTranslator(event.data.locale);
        const prompt = PERSONALIZED_WELCOME_EMAIL_PROMPT.replace('{{userProfile}}', userProfile)
            + (lang === 'pl' ? '\n\nWrite the intro in Polish.' : lang === 'ar' ? '\n\nWrite the intro in Arabic.' : '')


        const introText = await step.run('generate-welcome-intro', async () => {
            try {
                return await callAIProviderWithFallback(prompt);
            } catch (error) {
                console.error("⚠️ All AI providers failed for welcome email", error);
                return t('welcome.fallbackIntro');
            }
        });

        const emailResult = await step.run('send-welcome-email', async () => {
            try {

                const { data: { email, name } } = event;
                // introText is already a plain string from the AI provider

                console.log(`📧 Attempting to send welcome email to: ${email}`);
                const result = await sendWelcomeEmail({ email, name, intro: introText, locale: lang });
                if (result.status !== 'sent') {
                    console.log(`Welcome email skipped for: ${email}`);
                    return result;
                }
                console.log(`✅ Welcome email sent successfully to: ${email}`);
                return result;
            } catch (error) {
                console.error('❌ Error sending welcome email:', error);
                throw error;
            }
        })

        return emailResult.status === 'sent'
            ? { success: true, message: 'Welcome email sent successfully' }
            : { success: true, message: 'Welcome email skipped because email credentials are not configured' };
    }
)

// Rename to Weekly
export const sendWeeklyNewsSummary = inngest.createFunction(
    { id: 'weekly-news-summary', triggers: [{ event: 'app/send.weekly.news' }, { cron: '0 9 * * 1' }] }, // Every Monday at 9AM
    async ({ step }) => {
        // Step 1: Fetch General Market News
        const articles = await step.run('fetch-general-news', async () => {
            const { getNews } = await import("@/lib/actions/finnhub.actions");
            const news = await getNews();
            // Ideally getNews would accept range, but getting latest 10 is good for summary
            return (news || []).slice(0, 10);
        });

        if (!articles || articles.length === 0) {
            return { message: 'No news available to summarize.' };
        }

        // Doing AI step outside 'run' to use Inngest AI wrapper features properly
        const prompt = NEWS_SUMMARY_EMAIL_PROMPT.replace('{{newsData}}', JSON.stringify(articles, null, 2))
            .replace('daily', 'weekly')
            .replace('Daily', 'Weekly');


        const summaryText = await step.run('generate-news-summary', async () => {
            try {
                return await callAIProviderWithFallback(prompt);
            } catch (error) {
                console.error("⚠️ All AI providers failed for news summary", error);
                return 'Market is moving. Log in to see more.';
            }
        });

        // Step 3: Send Broadcast via Kit
        await step.run('send-kit-broadcast', async () => {
            const { kit } = await import("@/lib/kit");
            const { getFormattedTodayDate } = await import("@/lib/utils");

            // Fetch subscribers for verification log
            try {
                const subData = await kit.listSubscribers();
                const subscriberList = subData.subscribers || [];
                const confirmedCount = subscriberList.filter((s: { state?: string }) => s.state === 'active').length;

                console.log(`📋 Target Audience: Found ${subData.total_subscribers} total subscribers in Kit.`);
                console.log(`✅ Confirmed (Active) Subscribers receiving email: ${confirmedCount}`);

            } catch (e) {
                console.warn("Could not list subscribers for logging:", e);
            }

            const date = getFormattedTodayDate();
            const subject = `📈 Weekly Market Summary - ${date}`;

            // --- HTML EMAIL TEMPLATE ---
            // Using inline styles for compatibility. Accent Color: Teal (#20c997)
            const logoUrl = "https://raw.githubusercontent.com/ravixalgorithm/OpenStock/main/public/assets/images/logo.png";

            const content = `
            <!DOCTYPE html>
            <html>
            <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>${subject}</title>
            </head>
            <body style="margin: 0; padding: 0; background-color: #000000; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                
                <!-- Main Container -->
                <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #000000; padding: 20px;">
                    <tr>
                        <td align="center">
                            
                            <!-- Content Wrapper with Teal Border -->
                            <div style="max-width: 600px; width: 100%; border: 2px dashed #20c997; border-radius: 4px; padding: 2px;"> 
                                <div style="background-color: #000000; padding: 30px 20px;">
                                    
                                    <!-- Header / Logo -->
                                    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-bottom: 30px;">
                                        <tr>
                                            <td style="border-bottom: 1px dashed #333; padding-bottom: 20px;">
                                                 <h2 style="margin: 0; font-size: 24px; font-weight: 700; color: #ffffff; display: flex; align-items: center;">
                                                    <span style="color: #20c997; margin-right: 10px;">📊</span> OpenStock
                                                 </h2>
                                            </td>
                                        </tr>
                                    </table>

                                    <!-- Date & Title -->
                                    <div style="margin-bottom: 30px;">
                                        <h1 style="margin: 0 0 10px 0; font-size: 28px; font-weight: 700; color: #ffffff; line-height: 1.2;">Weekly Market News</h1>
                                        <p style="margin: 0; color: #888888; font-size: 16px;">${date}</p>
                                    </div>

                                    <!-- AI Summary Content -->
                                    <div style="text-align: left;">
                                        ${summaryText
                    .replace(/<h3/g, '<h3 style="color: #ffffff; margin-top: 30px; margin-bottom: 15px; font-size: 20px;"')
                    .replace(/<div class="dark-info-box"/g, '<div style="background-color: #1e1e1e; padding: 20px; border-radius: 8px; margin-bottom: 25px;"')
                    .replace(/<h4/g, '<h4 style="color: #ffffff; margin-top: 0; margin-bottom: 15px; font-size: 18px; line-height: 1.4;"')
                    .replace(/<ul/g, '<ul style="padding-left: 0; list-style-type: none; margin: 0 0 15px 0;"')
                    .replace(/<li/g, '<li style="margin-bottom: 12px; color: #cccccc; font-size: 16px; line-height: 1.6; display: flex;"')
                    .replace(/class="dark-text-secondary"/g, '')
                    .replace(/•/g, '<span style="color: #20c997; font-weight: bold; margin-right: 10px; font-size: 18px;">•</span>') // Teal bullets
                    .replace(/<strong style="color: #FDD458;">/g, '<strong style="color: #20c997;">') // Teal strong text
                    .replace(/<a /g, '<a style="color: #20c997; text-decoration: none; font-weight: 600;" ') // Teal links
                }
                                    </div>

                                    <!-- Footer -->
                                    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-top: 40px; border-top: 1px dashed #333; padding-top: 20px;">
                                        <tr>
                                            <td align="center" style="color: #666666; font-size: 14px; line-height: 1.5;">
                                                <p style="margin: 0 0 10px 0;">You're receiving this email because you signed up for OpenStock.</p>
                                                <p style="margin: 0;">
                                                    <a href="{{ unsubscribe_url }}" style="color: #20c997; text-decoration: underline;">Unsubscribe</a>
                                                    <span style="margin: 0 10px;">•</span>
                                                    <a href="https://openstock.opendevsociety.org" style="color: #20c997; text-decoration: underline;">Visit OpenStock</a>
                                                </p>
                                                <p style="margin: 20px 0 0 0; font-size: 12px;">&copy; ${new Date().getFullYear()} OpenStock</p>
                                            </td>
                                        </tr>
                                    </table>

                                </div>
                            </div>

                        </td>
                    </tr>
                </table>
            </body>
            </html>
            `;

            console.log(`📢 Sending Weekly News Broadcast to all subscribers`);
            const broadcastResult = await kit.sendBroadcast(subject, content).catch((e) => {
                // A retry would only save another draft until the sender address is confirmed in Kit
                if (e instanceof Error && e.message.includes('saved as a draft')) throw new NonRetriableError(e.message);
                throw e;
            });
            console.log("👉 Kit API Response:", JSON.stringify(broadcastResult, null, 2));
            return { success: true, kitResponse: broadcastResult };
        })

        return { success: true, message: 'Weekly news broadcast sent' }
    }
)

// The fields the checker reads from an active alert (lean documents, JSON-serialised by step.run)
type ActiveAlert = {
    _id: string;
    userId: string;
    symbol: string;
    targetPrice: number;
    condition: 'ABOVE' | 'BELOW';
    target?: 'PRICE' | 'SMA';
    smaPeriod?: number;
    lastSide?: 'ABOVE' | 'BELOW';
};

// Exported apart from the Inngest wrapper so it can be run directly (tests, a manual check) with a plain step runner
export const checkStockAlertsHandler = async ({ step }: { step: { run: <T>(id: string, fn: () => Promise<T>) => Promise<T> } }) => {
    // Step 1: Fetch active alerts
    const activeAlerts = await step.run('fetch-active-alerts', async () => {
        // Dynamic import to avoid circular dep issues if any, or just standard import
        const { connectToDatabase } = await import("@/database/mongoose");
        const { alertModel } = await import("@/database/models/alert.model");

        const Alert = alertModel(await connectToDatabase());
        const now = new Date();

        return await Alert.find({
            active: true,
            triggered: false,
            expiresAt: { $gt: now }
        }).lean();
    });

    const alerts = activeAlerts as unknown as ActiveAlert[];
    if (!alerts || alerts.length === 0) {
        return { message: 'No active alerts to check.' };
    }

    // Step 2: Group by symbol
    const symbols = [...new Set(alerts.map((a) => a.symbol))];

    // Step 3: Fetch prices
    const prices = await step.run('fetch-prices', async () => {
        const { getQuote } = await import("@/lib/actions/finnhub.actions");
        const priceMap: Record<string, number> = {};

        // Process in chunks to be safe
        for (const sym of symbols) {
            try {
                const quote = await getQuote(sym as string);
                if (quote && quote.c) {
                    priceMap[sym as string] = quote.c;
                }
            } catch (e) {
                console.error(`Failed to fetch price for ${sym}`, e);
            }
        }
        return priceMap;
    });

    // Step 3b: Daily closes for SMA alerts, one request per symbol per run (and cached for an hour)
    const smaSymbols = [...new Set(alerts.filter((a) => a.target === 'SMA').map((a) => a.symbol))];
    const closesBySymbol = smaSymbols.length === 0 ? {} : await step.run('fetch-daily-closes', async () => {
        const { getDailyCloses, SMA_PERIODS } = await import("@/lib/sma");
        const longest = Math.max(...SMA_PERIODS);
        const map: Record<string, number[]> = {};
        for (const sym of smaSymbols) {
            const daily = await getDailyCloses(sym);
            if (daily) map[sym] = daily.closes.slice(-longest);
        }
        return map;
    });

    // Step 4: Check conditions. Fixed-price alerts fire on the level; SMA alerts fire on a cross of the average.
    const { sma, sideOf, hasCrossed } = await import("@/lib/sma");
    type TriggeredAlert = { alert: ActiveAlert; currentPrice: number; average?: number };
    const triggeredAlerts: TriggeredAlert[] = [];
    // Where each SMA alert's price sits now, saved so the next run can tell a cross from a level
    const smaUpdates: { id: string; lastSide?: 'ABOVE' | 'BELOW'; average: number }[] = [];

    for (const alert of alerts) {
        const currentPrice = prices[alert.symbol];
        if (!currentPrice) continue;

        if (alert.target === 'SMA') {
            const closes = (closesBySymbol as Record<string, number[]>)[alert.symbol];
            const average = closes && alert.smaPeriod ? sma(closes, alert.smaPeriod) : null;
            if (average === null) continue;
            if (hasCrossed(alert.condition, alert.lastSide, currentPrice, average)) {
                triggeredAlerts.push({ alert, currentPrice, average });
            } else {
                const side = sideOf(currentPrice, average) ?? alert.lastSide;
                if (side !== alert.lastSide || Math.abs(average - alert.targetPrice) > 1e-9) {
                    smaUpdates.push({ id: String(alert._id), lastSide: side, average });
                }
            }
            continue;
        }

        let isTriggered = false;
        // Simple check
        if (alert.condition === 'ABOVE' && currentPrice >= alert.targetPrice) {
            isTriggered = true;
        } else if (alert.condition === 'BELOW' && currentPrice <= alert.targetPrice) {
            isTriggered = true;
        }

        if (isTriggered) {
            triggeredAlerts.push({ alert, currentPrice });
        }
    }

    // Only alerts whose side or average changed are written: the average moves once a day
    if (smaUpdates.length > 0) {
        await step.run('save-sma-state', async () => {
            const { connectToDatabase } = await import("@/database/mongoose");
            const { alertModel } = await import("@/database/models/alert.model");
            const Alert = alertModel(await connectToDatabase());
            await Alert.bulkWrite(smaUpdates.map(({ id, lastSide, average }) => ({
                updateOne: {
                    filter: { _id: id, active: true, triggered: false },
                    update: { $set: { targetPrice: average, ...(lastSide ? { lastSide } : {}) } },
                },
            })));
        });
    }

    // Step 5: Email the alert owner, then mark triggered
    if (triggeredAlerts.length > 0) {
        await step.run('process-triggered-alerts', async () => {
            const { connectToDatabase } = await import("@/database/mongoose");
            const { alertModel } = await import("@/database/models/alert.model");
            const handle = await connectToDatabase();
            const db = handle.connection.db;
            if (!db) throw new Error("No DB Connection");
            const Alert = alertModel(handle);

            for (const { alert, currentPrice, average } of triggeredAlerts) {
                // Claim the alert atomically before emailing. Inngest's concurrency limits steps, not
                // whole runs, so two overlapping runs can hold the same alert; only one wins this update.
                // An SMA alert also stores the average it crossed, so the alert matches its email
                const claimed = await Alert.findOneAndUpdate(
                    { _id: alert._id, active: true, triggered: false },
                    { $set: { triggered: true, active: false, ...(average !== undefined ? { targetPrice: average } : {}) } },
                );
                if (!claimed) continue;
                const release = () => Alert.findByIdAndUpdate(alert._id, { triggered: false, active: true }).catch(() => {});

                console.log(`🚀 ALERT FIRED: ${alert.symbol} is ${currentPrice} (${alert.condition} ${average !== undefined ? `SMA ${alert.smaPeriod} ${average}` : alert.targetPrice})`);

                // Per-alert try/catch: a failure releases the claim so the next 5-min run retries it,
                // and never throws the step (a step retry would re-email alerts already sent in this loop).
                try {
                    // Better Auth users may be keyed by `id` or `_id` (see getWatchlistSymbolsByEmail)
                    const user = await db.collection('user').findOne<{ email?: string }>(
                        mongoose.isValidObjectId(alert.userId)
                            ? { $or: [{ id: alert.userId }, { _id: new mongoose.Types.ObjectId(alert.userId) }] }
                            : { id: alert.userId }
                    );

                    if (user?.email) {
                        const result = await sendStockAlertEmail({
                            email: user.email,
                            symbol: alert.symbol,
                            currentPrice,
                            targetPrice: average ?? alert.targetPrice,
                            condition: alert.condition,
                            ...(average !== undefined ? { smaPeriod: alert.smaPeriod } : {}),
                        });
                        // Email not configured: release so the alert fires once email works
                        if (result.status === 'skipped') await release();
                    } else {
                        console.warn(`⚠️ No email for user ${alert.userId}; closing alert ${alert._id} without notifying`);
                    }
                } catch (error) {
                    await release();
                    console.error(`❌ Failed to process alert ${alert._id} (${alert.symbol}); will retry next run`, error);
                }
            }
        });
    }

    return {
        processed: activeAlerts.length,
        triggered: triggeredAlerts.length
    };
};

export const checkStockAlerts = inngest.createFunction(
    { id: 'check-stock-alerts', concurrency: 1, triggers: [{ cron: '*/5 * * * *' }] }, // Every 5 minutes; one run at a time so an alert is never emailed twice
    checkStockAlertsHandler,
);

export const checkInactiveUsers = inngest.createFunction(
    { id: 'check-inactive-users', triggers: [{ cron: '0 10 * * *' }] }, // Run every day at 10 AM
    async ({ step }) => {
        // Step 1: Fetch Inactive Users
        const inactiveUsers = await step.run('fetch-inactive-users', async () => {
            const { connectToDatabase } = await import("@/database/mongoose");
            const mongoose = await connectToDatabase();
            const db = mongoose.connection.db;
            if (!db) throw new Error("No DB Connection");

            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

            // Criteria:
            // 1. lastActiveAt < 30 days ago OR (undefined and createdAt < 30 days ago)
            // 2. lastReengagementSentAt < 30 days ago OR undefined (don't spam)
            const users = await db.collection('user').find({
                $and: [
                    {
                        $or: [
                            { lastActiveAt: { $lt: thirtyDaysAgo } },
                            { lastActiveAt: { $exists: false }, createdAt: { $lt: thirtyDaysAgo } }
                        ]
                    },
                    {
                        $or: [
                            { lastReengagementSentAt: { $exists: false } },
                            { lastReengagementSentAt: { $lt: thirtyDaysAgo } }
                        ]
                    }
                ]
            }, { projection: { email: 1, name: 1, _id: 1 } }).limit(50).toArray(); // Limit 50 per run for safety

            return users.map(u => ({ email: u.email, name: u.name, id: u._id.toString() }));
        });

        if (inactiveUsers.length === 0) {
            return { message: "No inactive users found." };
        }

        // Step 2: Send Emails
        const results = await step.run('send-reengagement-emails', async () => {
            const { connectToDatabase } = await import("@/database/mongoose");
            const mongoose = await connectToDatabase();
            const db = mongoose.connection.db;

            const sent = 0; // nothing is sent until a 1:1 sender exists

            for (const user of inactiveUsers) {
                if (!user.email) continue;

                const firstName = user.name ? user.name.split(' ')[0] : 'Indiestocker';
                const subject = `🔔 ${firstName}, opportunities are waiting for you`;

                // --- HTML TEMPLATE (Teal) ---
                const content = `
                <!DOCTYPE html>
                <html>
                <body style="margin: 0; padding: 0; background-color: #000000; font-family: sans-serif; color: #ffffff;">
                    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="padding: 20px;">
                        <tr>
                            <td align="center">
                                <div style="max-width: 600px; width: 100%; border: 2px dashed #20c997; border-radius: 4px; padding: 2px;">
                                    <div style="background-color: #111; padding: 40px 30px; text-align: left;">
                                        
                                        <!-- Logo -->
                                        <h2 style="margin: 0 0 30px 0; font-size: 24px; color: #ffffff; display: flex; align-items: center;">
                                            <span style="color: #20c997; margin-right: 10px;">📊</span> OpenStock
                                        </h2>

                                        <!-- Title -->
                                        <h1 style="margin: 0 0 20px 0; font-size: 28px; font-weight: 700; color: #ffffff;">We Miss You, ${firstName}</h1>

                                        <p style="color: #cccccc; font-size: 16px; line-height: 1.6;">
                                            Hi ${firstName},<br><br>
                                            We noticed you haven't visited OpenStock in a while. The markets have been moving, and there might be some opportunities you don't want to miss!
                                        </p>

                                        <!-- Card -->
                                        <div style="background-color: #1e1e1e; padding: 20px; border-radius: 8px; margin: 30px 0;">
                                            <h3 style="color: #20c997; margin: 0 0 10px 0; font-size: 18px;">Market Update</h3>
                                            <p style="color: #cccccc; margin: 0; font-size: 14px; line-height: 1.5;">
                                                Markets have been active lately! Major indices have seen significant movements, and there might be opportunities in your tracked stocks that you don't want to miss.
                                            </p>
                                        </div>

                                        <p style="color: #cccccc; font-size: 16px; line-height: 1.6; margin-bottom: 30px;">
                                            Your watchlists are still active and ready to help you stay on top of your investments. Don't let market opportunities pass you by!
                                        </p>

                                        <!-- Button -->
                                        <table border="0" cellspacing="0" cellpadding="0" width="100%">
                                            <tr>
                                                <td align="center">
                                                    <a href="https://openstock.app" style="display: inline-block; background-color: #20c997; color: #000000; font-weight: bold; padding: 14px 30px; text-decoration: none; border-radius: 6px; font-size: 16px;">Return to Dashboard</a>
                                                </td>
                                            </tr>
                                        </table>

                                        <p style="margin-top: 40px; color: #666; font-size: 14px;">
                                            Stay sharp,<br>OpenStock Team
                                        </p>

                                        <div style="margin-top: 40px; padding-top: 20px; border-top: 1px dashed #333; text-align: center; font-size: 12px; color: #666;">
                                            <p>You received this because you are an OpenStock user.</p>
                                            <a href="#" style="color: #20c997;">Unsubscribe</a>
                                        </div>

                                    </div>
                                </div>
                            </td>
                        </tr>
                    </table>
                </body>
                </html>
                 `;

                try {
                    // Using sendBroadcast to simulate transactional email (target user receives "Broadcast" with just them in list?)
                    // Ideally we used 'kit.addSubscriber' with a sequence, but for single template sending to one user,
                    // the Kit API is restrictive. 
                    // WORKAROUND: We will use 'sendBroadcast' but we really need to filter it to THIS user.
                    // Since 'kit.ts' handles global broadcasts, sending individual emails via 'broadcast' endpoint is DANGEROUS 
                    // unless properly filtered.
                    // 
                    // BETTER APPROACH FOR THIS TASK:
                    // Since we can't easily send 1-to-1 via Kit Broadcasts API without creating 7500 broadcasts,
                    // and we don't have transactional email set up for Kit.
                    //
                    // I will log this action for now and note that specific transactional send requires Kit Transactional Addon or Tag-Trigger.
                    // BUT, to satisfy the user request "add this", I will mock the send call to our broadcast function 
                    // OR actually implement a 'sendTransactional' if possible.
                    //
                    // Looking at Kit API, 'POST /v3/courses/{course_id}/subscribe' triggers a sequence.
                    //
                    // Let's rely on the previous assumption: Just use the same Broadcast mechanism but we'd need to TAG them.
                    //
                    // FOR NOW: I will just LOG the email content generation and the INTENT to send.
                    // To make it functional, I would need to add a "Re-engagement" tag to the user in Kit, 
                    // then send a broadcast to that Tag.

                    // Adding the tag logic inline to make it work:
                    // 1. Add tag "Inactive" to user.
                    // 2. (This is too slow for loop).

                    // Not sent. kit.sendBroadcast mails the whole list, so a "test user" send here went to every
                    // subscriber. Wire up a 1:1 send (Kit tag + sequence, or nodemailer) before enabling this, and
                    // only then set lastReengagementSentAt and count it: marking unsent users would skip them for 30 days.
                    void subject; void content; void db;
                } catch (e) {
                    console.error("Failed to process user", user.id, e);
                }
            }
            return sent;
        });

        return { processed: inactiveUsers.length, sent: results };
    }
);
