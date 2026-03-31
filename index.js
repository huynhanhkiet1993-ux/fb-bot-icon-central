import express from "express";
import fetch from "node-fetch";

const app = express();
app.use(express.json());

const PAGE_ACCESS_TOKEN = process.env.PAGE_ACCESS_TOKEN;
const VERIFY_TOKEN = "123456";

app.get("/webhook", (req, res) => {
  if (
    req.query["hub.mode"] === "subscribe" &&
    req.query["hub.verify_token"] === VERIFY_TOKEN
  ) {
    return res.status(200).send(req.query["hub.challenge"]);
  }
  res.sendStatus(403);
});

app.post("/webhook", async (req, res) => {
  const body = req.body;

  if (body.object === "page") {
    for (const entry of body.entry) {
      const webhook_event = entry.messaging[0];
      const sender_psid = webhook_event.sender.id;

      if (webhook_event.message) {
        const userMsg = webhook_event.message.text;
        const reply = handleMessage(userMsg);
        await sendMessage(sender_psid, reply);
      }
    }
    res.status(200).send("EVENT_RECEIVED");
  } else {
    res.sendStatus(404);
  }
});

function handleMessage(msg) {
  msg = msg.toLowerCase();

  if (msg.includes("giá")) {
    return "Dạ hiện tại Icon Central giá khoảng 3 – 5 tỷ/căn tùy vị trí ạ. Anh/chị đang tìm tầm bao nhiêu để em lọc căn đẹp gửi mình nha?";
  }

  if (msg.includes("pháp lý")) {
    return "Dạ dự án có sổ hồng riêng từng căn, công chứng sang tên ngay ạ.";
  }

  if (msg.includes("đầu tư")) {
    return "Dạ Dĩ An giáp TP.HCM, dân cư đông, nhà phố thương mại nên rất dễ cho thuê hoặc kinh doanh ạ.";
  }

  return "Dạ anh/chị đang quan tâm mua ở hay đầu tư ạ? Ngân sách khoảng bao nhiêu để em tư vấn chuẩn hơn cho mình nha!";
}

async function sendMessage(psid, response) {
  await fetch(`https://graph.facebook.com/v18.0/me/messages?access_token=${PAGE_ACCESS_TOKEN}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      recipient: { id: psid },
      message: { text: response },
    }),
  });
}

app.listen(3000, () => console.log("Bot đang chạy..."));
