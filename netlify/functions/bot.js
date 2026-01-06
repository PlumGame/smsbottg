const lastResponseTime = new Map();

export const handler = async (event) => {
  const TOKEN = process.env.BOT_TOKEN;
  const TELEGRAM_API = `https://api.telegram.org/bot${TOKEN}`;

  const body = JSON.parse(event.body);

  if (!body.message?.text) {
    return { statusCode: 200 };
  }

  const message = body.message;

  // ❌ игнор ботов
  if (message.from?.is_bot) {
    return { statusCode: 200 };
  }

  const chatId = message.chat.id;
  const text = message.text.toLowerCase();
  const now = Date.now();

  const KEY_PHRASE = "номер новой почты";

  const isUA = /[іїєґ]|(нова пошта)/i.test(text);

  const RESPONSE_UA = `Нова Пошта №92
м. Дніпро
Запорізьке шосе 28В

📬 Індекс 49111
🗃 НП92|пчтм20509|пчтмTelki45678|пчтмАТБ5010`;

  const RESPONSE_RU = `Новая Почта №92
г. Днепр
Запорожское шоссе 28В

📬 Индекс 49111
🗃 НП92|пчтм20509|пчтмTelki45678|пчтмАТБ5010`;

  if (!text.includes(KEY_PHRASE)) {
    return { statusCode: 200 };
  }

  const lastTime = lastResponseTime.get(chatId) || 0;

  // ⏱ антиспам 60 сек
  if (now - lastTime < 60_000) {
    await fetch(`${TELEGRAM_API}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: isUA
          ? "⏳ Повторіть через 1 хвилину"
          : "⏳ Повторите через 1 минуту",
        reply_to_message_id: message.message_id,
      }),
    });

    return { statusCode: 200 };
  }

  // ✅ основной ответ
  await fetch(`${TELEGRAM_API}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text: isUA ? RESPONSE_UA : RESPONSE_RU,
      reply_to_message_id: message.message_id,
    }),
  });

  lastResponseTime.set(chatId, now);

  return { statusCode: 200 };
};
