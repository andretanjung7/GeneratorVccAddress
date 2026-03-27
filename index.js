import { loadConfig, config } from './src/config.js';
import { initBot, bot } from './src/bot/bot.js';

async function main() {
    console.log("[SYSTEM] Starting GenVCCBot...");
    
    loadConfig();
    
    if (!config.bot_token || config.bot_token === 'YOUR_TELEGRAM_BOT_TOKEN_HERE') {
        console.error("[ERROR] Bot token is missing in config.json. Please update the configuration.");
        process.exit(1);
    }
    
    try {
        initBot();
        bot.start({
            onStart: (botInfo) => {
                console.log(`[SYSTEM] Bot started successfully! @${botInfo.username}`);
            }
        });
    } catch (e) {
        console.error("[ERROR] Failed to start bot:", e.message);
    }
}

main();
