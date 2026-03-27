export function formatIdentity(identity) {
    return `<blockquote><b>⌂ VCC BILLING ADDRESS</b></blockquote>

<b>Name:</b> <code>${identity.name}</code>
<b>Country:</b> <code>${identity.country}</code>
<b>Address:</b> <code>${identity.address}</code>
<b>City:</b> <code>${identity.city}</code>
<b>State:</b> <code>${identity.state}</code>
<b>Zip:</b> <code>${identity.zip}</code>`;
}

export function formatProgressMessage(bin, targetLive, progress, total, liveCards, isDone = false) {
    const title = isDone ? '<blockquote><b>▤ VCC GENERATOR [DONE]</b></blockquote>' : '<blockquote><b>▤ VCC GENERATOR</b></blockquote>';
    const subheader = isDone 
        ? `<b>BIN:</b> <code>${bin}</code>\n<b>Total Checked:</b> ${total} cards\n` 
        : `<b>BIN:</b> <code>${bin}</code>\n<b>Target:</b> ${targetLive} LIVE\n\n<i>✦ Checking... ${progress} cards | Found: ${liveCards.length}</i>\n`;

    let cardsStr = '';
    if (liveCards.length > 0) {
        cardsStr = '\n<blockquote>' + liveCards.map(c => `✓ <code>${c.cardNum}|${c.month}|${c.year}|${c.cvv}</code> (Live)`).join('\n') + '</blockquote>';
    }

    return `${title}\n${subheader}${cardsStr}`;
}
