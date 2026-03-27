import { Bot, Keyboard, session } from 'grammy';
import { conversations, createConversation } from '@grammyjs/conversations';
import { startVccFlow, startAddressFlow } from './handlers.js';
import { config } from '../config.js';

export let bot;

export const keyboard = new Keyboard()
    .text('▤ Start VCC').text('⌂ Start Address')
    .resized()
    .persistent(); // Keeps it open

export function initBot() {
    if (!config.bot_token || config.bot_token === 'YOUR_TELEGRAM_BOT_TOKEN_HERE') {
        throw new Error('Bot token is not set in config.json');
    }

    bot = new Bot(config.bot_token);

    // Context & Session
    bot.use(session({ initial: () => ({}) }));
    bot.use(conversations());

    // Register conversations
    bot.use(createConversation(startVccFlow));
    bot.use(createConversation(startAddressFlow));

    // Command Handlers
    bot.command('start', async (ctx) => {
        await ctx.reply(
            `<b>Welcome to GenVCCBot!</b>\n\nPilih menu di bawah untuk memulai:`,
            { parse_mode: 'HTML', reply_markup: keyboard }
        );
    });

    // Keyboard Handlers
    bot.hears('▤ Start VCC', async (ctx) => {
        await ctx.conversation.enter('startVccFlow');
    });

    bot.hears('⌂ Start Address', async (ctx) => {
        await ctx.conversation.enter('startAddressFlow');
    });

    // Error handler
    bot.catch((err) => {
        const ctx = err.ctx;
        console.error(`Error while handling update ${ctx.update.update_id}:`);
        console.error(err.error);
    });
}
