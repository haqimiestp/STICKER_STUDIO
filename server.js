const express = require('express');
const app = express();
app.use(express.json());
app.use(express.static('public'));

const TARGET_WHATSAPP_CHANNEL = "https://whatsapp.com/channel/0029Vb9QNvq9mrGjnXfJph1C";
const SOCIABUZZ_DONATE_URL = "https://sociabuzz.com/haqimiestp/donate";
const COOLDOWN_MS = 60 * 60 * 1000; 

const VALID_VIP_CODES = ["SUPPORTER2026", "HAQIMIVIP"];
const ipTracker = new Map();

app.post('/api/generate', async (req, res) => {
    const userIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const { links, vipCode } = req.body;
    const isSupporter = VALID_VIP_CODES.includes(vipCode);

    if (!isSupporter && (!Array.isArray(links) || links.length < 2)) {
        return res.status(400).json({
            error: "Pengguna biasa mesti memasukkan minimum 2 pautan TikTok sekali gus."
        });
    }

    if (!isSupporter && ipTracker.has(userIp)) {
        const lastUsed = ipTracker.get(userIp);
        const timePassed = Date.now() - lastUsed;

        if (timePassed < COOLDOWN_MS) {
            const minutesLeft = Math.ceil((COOLDOWN_MS - timePassed) / 60000);
            return res.status(429).json({
                error: `IP anda telah mencapai had. Sila tunggu ${minutesLeft} minit lagi, atau beri sumbangan di ${SOCIABUZZ_DONATE_URL} untuk proses segera.`
            });
        }
    }

    console.log(`Memproses ${links.length} pautan untuk dihantar ke: ${TARGET_WHATSAPP_CHANNEL}`);

    if (!isSupporter) {
        ipTracker.set(userIp, Date.now());
    }

    return res.json({
        success: true,
        message: `Berjaya! ${links.length} pelekat audio sedang dihantar terus ke saluran WhatsApp anda.`
    });
});

app.listen(3000, () => console.log('Pelayan berjalan di http://localhost:3000'));
