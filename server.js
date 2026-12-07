const express = require('express');
const app = express();
app.use(express.json());
app.use(express.static('public'));

const TARGET_WHATSAPP_CHANNEL = "https://whatsapp.com/channel/0029Vb9QNvq9mrGjnXfJph1C";
const SOCIABUZZ_DONATE_URL = "https://sociabuzz.com/haqimiestp/donate";
const COOLDOWN_MS = 60 * 60 * 1000; // 1 Jam

const VALID_VIP_CODES = ["SUPPORTER2026", "HAQIMIVIP"];
const ipTracker = new Map();

app.post('/api/generate', async (req, res) => {
    const userIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const { link, startTime, endTime, vipCode } = req.body;
    const isSupporter = VALID_VIP_CODES.includes(vipCode);

    if (!link) {
        return res.status(400).json({ error: "Sila masukkan pautan TikTok." });
    }

    // Semak had masa 1 jam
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

    console.log(`Memproses video: ${link} dari ${startTime}s ke ${endTime}s`);
    
    // Simulasi proses penukaran dan penghantaran ke Channel
    await new Promise(resolve => setTimeout(resolve, 3000));

    if (!isSupporter) {
        ipTracker.set(userIp, Date.now());
    }

    return res.json({
        success: true,
        message: `Pelekat audio berjaya dihantar ke saluran WhatsApp!`
    });
});

app.listen(3000, () => console.log('Server aktif di port 3000'));
