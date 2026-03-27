import { gotScraping } from 'got-scraping';
import { CookieJar } from 'tough-cookie';

export class HttpClient {
    constructor() {
        this.cookieJar = new CookieJar();
        const isWin = process.platform === 'win32';
        
        // Dynamic Fingerprint: Matches OS
        if (isWin) {
            this.userAgent = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36";
            this.secChUA = '"Google Chrome";v="133", "Chromium";v="133", "Not_A Brand";v="24"';
            this.platformName = "Windows";
            this.headerGeneratorOptions = {
                browsers: [{ name: 'chrome', minVersion: 133, maxVersion: 133 }],
                devices: ['desktop'],
                locales: ['en-US', 'en'],
                operatingSystems: ['windows']
            };
        } else {
            this.userAgent = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36";
            this.secChUA = '"Chromium";v="146", "Not-A.Brand";v="24", "Brave";v="146"';
            this.platformName = "Linux";
            this.headerGeneratorOptions = {
                browsers: [{ name: 'chrome', minVersion: 146, maxVersion: 146 }],
                devices: ['desktop'],
                locales: ['en-US', 'en'],
                operatingSystems: ['linux']
            };
        }

        this.session = gotScraping.extend({
            http2: false,
            headerGeneratorOptions: this.headerGeneratorOptions,
            headers: {
                'user-agent': this.userAgent,
                'sec-ch-ua': this.secChUA,
                'sec-ch-ua-mobile': '?0',
                'sec-ch-ua-platform': `"${this.platformName}"`,
                'accept-language': 'en-US,en;q=0.9',
                'sec-gpc': isWin ? undefined : '1'
            },
            retry: { limit: 0 },
            followRedirect: true,
            cookieJar: this.cookieJar,
            timeout: { request: 15000 } // Tweak timeout as needed for fast checks
        });
    }

    async resetCookies(domainPattern) {
        const cookies = await this.cookieJar.getCookies('https://api.stripe.com');
        for (const cookie of cookies) {
            if (cookie.key.startsWith(domainPattern)) {
                await this.cookieJar.setCookie(`${cookie.key}=; Max-Age=0; Domain=stripe.com; Path=/`, 'https://api.stripe.com');
            }
        }
    }

    async doRequest(options) {
        return await this.session(options);
    }
}
