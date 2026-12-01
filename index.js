const http = require('http');
const TelegramBot = require('node-telegram-bot-api');

const PORT = process.env.PORT || 3000;
http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('Kinnara Market Bot is alive!');
}).listen(PORT, () => {
    console.log(`HTTP Keep-Alive Server listening on port ${PORT}`);
});

const BOT_TOKEN = '8666396262:AAH1orKkOJZvGin4SV016PumKakfUYFUwyU';
const bot = new TelegramBot(BOT_TOKEN, { polling: true });

const AUTHORIZED_STAFF_IDS = [
    '2006437268', // Owner Chat ID
    '7957640470'  // Admin (@CEO_ALINA) Chat ID
];

bot.on('callback_query', async (query) => {
    const adminId = String(query.from.id);
    const data = query.data || '';

    if (!AUTHORIZED_STAFF_IDS.includes(adminId)) {
        return bot.answerCallbackQuery(query.id, {
            text: "❌ သင်သည် Admin မဟုတ်ပါ။",
            show_alert: true
        });
    }

    if (!data.startsWith('reply_')) return;

    const parts = data.split('_');
    const action = parts[1];
    const customerChatId = parts.slice(2).join('_');

    if (!customerChatId || customerChatId === 'unknown') {
        return bot.answerCallbackQuery(query.id, {
            text: "⚠️ Customer ID ရှာမတွေ့ပါ။",
            show_alert: true
        });
    }

    let messageToCustomer = "";
    let alertNoticeText = "";

    if (action === 'wait') {
        messageToCustomer = "⏳ ခဏစောင့်ပေးပါရှင့်... အော်ဒါအား စစ်ဆေးလျက်ရှိပါသည်။";
        alertNoticeText = "Customer ထံ 'စောင့်ပါ' စာပို့ပြီးပါပြီ။";
    } else if (action === 'received') {
        messageToCustomer = "✅ ငွေရရှိပါသည်! အော်ဒါအား ဆက်လက် လုပ်ဆောင်ပေးနေပါသည်။";
        alertNoticeText = "Customer ထံ 'ရရှိပါသည်' စာပို့ပြီးပါပြီ။";
    } else if (action === 'done') {
        messageToCustomer = "🛒 ဝယ်ယူထားသော Items / Diamonds များ ထည့်ပေးပြီးပါပြီ။ ကျေးဇူးတင်ပါသည်!";
        alertNoticeText = "Customer ထံ 'ထည့်ပြီး' စာပို့ပြီးပါပြီ။";
    } else {
        return;
    }

    try {
        await bot.sendMessage(customerChatId, messageToCustomer);
        await bot.answerCallbackQuery(query.id, {
            text: alertNoticeText,
            show_alert: false
        });
    } catch (err) {
        console.error("Error sending reply to customer:", err);
        await bot.answerCallbackQuery(query.id, {
            text: "❌ စာပို့မရပါ (Customer က Bot ကို /start မနှိပ်ထားရင် သို့မဟုတ် Block ထားရင် မရပါ)",
            show_alert: true
        });
    }
});

bot.on('message', (msg) => {
    const chatId = String(msg.chat.id);

    if (AUTHORIZED_STAFF_IDS.includes(chatId)) return;

    const senderName = (msg.from?.first_name || '') + (msg.from?.last_name ? " " + msg.from.last_name : "");
    const usernameTag = msg.from?.username ? `@${msg.from.username}` : "No Username";

    const notifyText =
        `💬 Customer စာရောက်လာပါသည်\n\n` +
        `👤 Name: ${senderName || 'Customer'} (${usernameTag})\n` +
        `🆔 ID: ${chatId}\n` +
        `💬 Message:\n${msg.text || '[Attachment/Media]'}`;

    AUTHORIZED_STAFF_IDS.forEach((staffId) => {
        bot.sendMessage(staffId, notifyText);
    });
});

bot.on('polling_error', (err) => {
    console.error("Polling error:", err.message);
});

console.log("Kinnara Market Bot Server is Running...");
