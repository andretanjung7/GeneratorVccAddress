import fs from 'fs';
import path from 'path';

export const config = {
    bot_token: process.env.BOT_TOKEN || '',
    allowed_users: [],
    max_cards_per_request: 50,
    checker_delay_ms: 100,
    max_concurrent_checks: 5
};

export function loadConfig() {
    try {
        const configPath = path.resolve('config.json');
        if (fs.existsSync(configPath)) {
            const data = JSON.parse(fs.readFileSync(configPath, 'utf8'));
            Object.assign(config, data);
            
            // Allow env var override
            if (process.env.BOT_TOKEN) {
                config.bot_token = process.env.BOT_TOKEN;
            }
        }
    } catch (err) {
        console.error("Error loading config:", err.message);
    }
}
