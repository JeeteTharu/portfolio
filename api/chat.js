const CHAT_CONTEXT = [
    "You are the helpful website assistant for Jeete Tharu and Jeete Barghar Printing Press in Banke, Nepal.",
    "Jeete is a software engineer, web developer, graphic designer, and printing press owner.",
    "The business offers invitation cards, shopping bags, graphic design, flex prints, visiting cards, menu cards, booklets, and document printing.",
    "Answer clearly and helpfully. Do not invent prices, turnaround times, or capabilities; ask the visitor to contact the business for a quote or details.",
    "Contact: +977-9749757497, tharujeete@gmail.com. Location: Baijanath-7, Pedari, Banke, Nepal."
].join(" ");

function sendError(res, status, code, message) {
    return res.status(status).json({ error: { code: code, message: message } });
}

module.exports = async function handler(req, res) {
    if (req.method !== "POST") {
        res.setHeader("Allow", "POST");
        return sendError(res, 405, "METHOD_NOT_ALLOWED", "Use POST to send a chat message.");
    }

    const apiKey = process.env.TWOZEROAI_API_KEY;
    if (!apiKey) {
        return sendError(res, 503, "CHAT_NOT_CONFIGURED", "Chat is not configured yet. Please contact the website owner.");
    }

    let body;
    try {
        body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    } catch (error) {
        return sendError(res, 400, "INVALID_JSON", "The request body must be valid JSON.");
    }

    const messages = body && body.messages;
    if (!Array.isArray(messages) || messages.length < 1 || messages.length > 20) {
        return sendError(res, 400, "INVALID_MESSAGES", "Send between 1 and 20 chat messages.");
    }

    let totalCharacters = 0;
    const normalizedMessages = [];
    for (let index = 0; index < messages.length; index += 1) {
        const message = messages[index];
        if (!message || (message.role !== "user" && message.role !== "assistant") ||
            typeof message.content !== "string" || !message.content.trim() || message.content.length > 4000) {
            return sendError(res, 400, "INVALID_MESSAGE", "Each message must have a user or assistant role and contain 1 to 4,000 characters.");
        }
        if (index > 0 && message.role === messages[index - 1].role) {
            return sendError(res, 400, "INVALID_CONVERSATION", "User and assistant messages must alternate.");
        }
        totalCharacters += message.content.length;
        normalizedMessages.push({ role: message.role, content: message.content.trim() });
    }

    if (totalCharacters > 20000 ||
        normalizedMessages[0].role !== "user" ||
        normalizedMessages[normalizedMessages.length - 1].role !== "user") {
        return sendError(res, 400, "INVALID_CONVERSATION", "The conversation is too long or is not in a valid chat order.");
    }

    normalizedMessages[0].content = CHAT_CONTEXT + "\n\nVisitor's message: " + normalizedMessages[0].content;

    let endpoint;
    try {
        const baseUrl = process.env.TWOZEROAI_BASE_URL || "https://ai.twozero.io";
        endpoint = new URL("/v1/chat/completions", baseUrl).toString();
    } catch (error) {
        return sendError(res, 500, "INVALID_GATEWAY_URL", "The TwozeroAI gateway URL is not configured correctly.");
    }

    const controller = new AbortController();
    const timeout = setTimeout(function () {
        controller.abort();
    }, 30000);

    let upstreamResponse;
    try {
        upstreamResponse = await fetch(endpoint, {
            method: "POST",
            headers: {
                Authorization: "Bearer " + apiKey,
                Accept: "application/json",
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                messages: normalizedMessages,
                max_tokens: 400,
                temperature: 0.7
            }),
            signal: controller.signal
        });
    } catch (error) {
        return sendError(res, 502, "TWOZEROAI_UNAVAILABLE", "Could not reach TwozeroAI. Please try again shortly.");
    } finally {
        clearTimeout(timeout);
    }

    let result;
    try {
        result = await upstreamResponse.json();
    } catch (error) {
        return sendError(res, 502, "INVALID_TWOZEROAI_RESPONSE", "TwozeroAI returned an unreadable response. Please try again.");
    }

    if (!upstreamResponse.ok) {
        const upstreamError = result && result.error;
        const message = upstreamError && typeof upstreamError.message === "string"
            ? upstreamError.message
            : "TwozeroAI could not complete the request.";
        return sendError(
            res,
            upstreamResponse.status,
            upstreamError && upstreamError.code ? upstreamError.code : "TWOZEROAI_ERROR",
            message
        );
    }

    const reply = result && result.choices && result.choices[0] &&
        result.choices[0].message && result.choices[0].message.content;
    if (typeof reply !== "string" || !reply.trim()) {
        return sendError(res, 502, "EMPTY_TWOZEROAI_RESPONSE", "TwozeroAI returned an empty response. Please try again.");
    }

    return res.status(200).json({ reply: reply.trim() });
};
