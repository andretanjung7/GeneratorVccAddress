import pLimit from 'p-limit';
import { generateRandomCard, checkCard } from '../core/vcc.js';
import { generateIdentity } from '../core/identity.js';
import { HttpClient } from '../core/http-client.js';
import { formatIdentity, formatProgressMessage } from './formatter.js';
import { config } from '../config.js';
import { keyboard } from './bot.js';

const client = new HttpClient();

export async function startAddressFlow(conversation, ctx) {
    await ctx.reply("Masukkan Country Code (contoh: US, KR, UK, CA, AU) atau kirim <b>0</b> untuk skip (default US):", { parse_mode: 'HTML', reply_markup: { remove_keyboard: true } });
    const cRes = await conversation.waitFor(':text');
    let country = cRes.msg.text.trim();
    if(country === '0' || country.length < 2) country = 'US';

    await ctx.reply("Masukkan State (contoh: Texas, Seoul) opsional, atau kirim <b>0</b> untuk random:", { parse_mode: 'HTML' });
    const sRes = await conversation.waitFor(':text');
    let state = sRes.msg.text.trim();
    if(state === '0') state = '';

    const identity = generateIdentity(country, state);
    const text = formatIdentity(identity);
    
    await ctx.reply(text, { parse_mode: 'HTML', reply_markup: keyboard });
}

export async function startVccFlow(conversation, ctx) {
    await ctx.reply("Masukkan BIN (6-16 digit) pakai spasi gak masalah:", { reply_markup: { remove_keyboard: true } });
    const binRes = await conversation.waitFor(':text');
    const bin = binRes.msg.text.replace(/\s+/g, '');

    await ctx.reply("Berapa kartu LIVE yang dibutuhkan? (default: 5)");
    const countRes = await conversation.waitFor(':text');
    let targetLive = parseInt(countRes.msg.text.trim());
    if (isNaN(targetLive) || targetLive <= 0) targetLive = 5;
    if (targetLive > config.max_cards_per_request) targetLive = config.max_cards_per_request;

    const limit = pLimit(config.max_concurrent_checks);
    let checkedCount = 0;
    let liveCards = [];
    
    // Initial message
    const initialText = formatProgressMessage(bin, targetLive, 0, 0, liveCards, false);
    const statusMsg = await ctx.reply(initialText, { parse_mode: 'HTML' });
    let lastUpdateStr = initialText;

    while (liveCards.length < targetLive && checkedCount < targetLive * 20) {
        const needed = targetLive - liveCards.length;
        const tasks = [];
        
        for (let i = 0; i < needed * 2; i++) {
            tasks.push(limit(async () => {
                if (liveCards.length >= targetLive) return;
                
                checkedCount++;
                const card = generateRandomCard(bin);
                const res = await checkCard(client, card);

                if (res.status === 'live') {
                    liveCards.push(card);
                }

                // Update periodically or when we find a live one
                if (checkedCount % config.max_concurrent_checks === 0 || liveCards.length >= targetLive) {
                    const latestText = formatProgressMessage(bin, targetLive, checkedCount, checkedCount, liveCards, liveCards.length >= targetLive);
                    
                    if (latestText !== lastUpdateStr) {
                        try {
                            await ctx.api.editMessageText(ctx.chat.id, statusMsg.message_id, latestText, { parse_mode: 'HTML' });
                            lastUpdateStr = latestText;
                        } catch(e) { }
                    }
                }
            }));
        }

        await Promise.all(tasks);
    }

    const finalText = formatProgressMessage(bin, targetLive, checkedCount, checkedCount, liveCards, true);
    if (finalText !== lastUpdateStr) {
        try {
            await ctx.api.editMessageText(ctx.chat.id, statusMsg.message_id, finalText, { parse_mode: 'HTML' });
        } catch(e) {}
    }

    await ctx.reply("<b>⚑ Tugas selesai!</b>", { parse_mode: 'HTML', reply_markup: keyboard });
}
