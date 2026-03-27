import pLimit from 'p-limit';
import pRetry from 'p-retry';
import { HttpClient } from './http-client.js';

// --- LUHN GENERATOR ---
function getLuhnDigit(numberStr) {
    let sum = 0;
    let isSecond = true;

    for (let i = numberStr.length - 1; i >= 0; i--) {
        let digit = parseInt(numberStr[i]);
        if (isSecond) {
            digit *= 2;
            if (digit > 9) digit -= 9;
        }
        sum += digit;
        isSecond = !isSecond;
    }

    return (sum * 9) % 10;
}

export function generateRandomCard(binFormat) {
    let cardNum = binFormat.replace(/x/gi, '');
    
    // Fill to 15 digits
    while (cardNum.length < 15) {
        cardNum += Math.floor(Math.random() * 10);
    }
    
    // Add 16th Luhn digit
    cardNum += getLuhnDigit(cardNum);
 
    const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
    const currentYear = new Date().getFullYear();
    const year = String(currentYear + Math.floor(Math.random() * 5) + 1);
    const cvv = String(Math.floor(Math.random() * 900) + 100);

    return { cardNum, month, year, cvv };
}

// --- CHECKER (CHKR.CC) ---
async function checkChkrGate(client, cardData) {
    const { cardNum, month, year, cvv } = cardData;
    const formattedData = `${cardNum}|${month}|${year}|${cvv}`;

    const response = await client.doRequest({
        url: 'https://api.chkr.cc/',
        method: 'POST',
        headers: {
            "sec-ch-ua-platform": '"Windows"',
            "Referer": "https://chkr.cc/",
            "Content-Type": "application/json; charset=utf-8",
        },
        body: JSON.stringify({
            data: formattedData,
            charge: false 
        }),
        responseType: 'json'
    });

    if (response.statusCode === 200) {
        const body = response.body;
        if (body && body.status) {
            const statusStr = body.status.toLowerCase();
            if (statusStr.includes('live') || statusStr.includes('approved')) {
                return { status: 'live', msg: body.message || 'Approved' };
            } else if (statusStr.includes('die') || statusStr.includes('declined')) {
                return { status: 'die', msg: body.message || 'Declined' };
            }
        }
        return { status: 'unknown', msg: body?.status || 'Unknown Response' };
    }
    
    if (response.statusCode === 429) {
        throw new Error('RATE_LIMIT');
    }
    
    return { status: 'unknown', msg: `HTTP ${response.statusCode}` };
}

// Main check function with retry logic
export async function checkCard(client, cardData) {
    try {
        // Here we use pRetry to handle rate limits automatically
        const result = await pRetry(
            async () => {
                try {
                    return await checkChkrGate(client, cardData);
                } catch (e) {
                    if (e.message === 'RATE_LIMIT') {
                        // Throw to retry
                        throw e;
                    }
                    return { status: 'unknown', msg: e.message };
                }
            },
            {
                retries: 3,
                minTimeout: 2000,
                maxTimeout: 5000,
                onFailedAttempt: error => {
                    // We could log this if needed, but it's handled silently for now
                }
            }
        );
        return result;
    } catch (e) {
         return { status: 'unknown', msg: 'Check failed after retries' };
    }
}
