// Neural Network Background Node Animation
const canvas = document.getElementById('neural-canvas');
const ctx = canvas.getContext('2d');

let previousScrollPosition = window.scrollY;

function updateNavigationVisibility() {
    const currentScrollPosition = window.scrollY;
    const scrollingDown = currentScrollPosition > previousScrollPosition;

    if (currentScrollPosition <= 20 || !scrollingDown) {
        document.body.classList.remove('nav-hidden');
    } else {
        document.body.classList.add('nav-hidden');
    }

    previousScrollPosition = currentScrollPosition;
}

window.addEventListener('scroll', updateNavigationVisibility, { passive: true });
updateNavigationVisibility();

let width, height;
let particles = [];

function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
}

window.addEventListener('resize', resize);
resize();

class Particle {
    constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 1.2;
        this.vy = (Math.random() - 0.5) * 1.2;
        this.radius = Math.random() * 2 + 1;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;

        if (this.x < 0 || this.x > width) this.vx = -this.vx;
        if (this.y < 0 || this.y > height) this.vy = -this.vy;
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = '#00f2fe';
        ctx.fill();
    }
}

function initParticles() {
    particles = [];
    const count = Math.floor((width * height) / 12000);
    for (let i = 0; i < count; i++) {
        particles.push(new Particle());
    }
}

initParticles();

function animate() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();

        for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < 130) {
                ctx.beginPath();
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.strokeStyle = `rgba(0, 242, 254, ${1 - dist / 130})`;
                ctx.lineWidth = 0.6;
                ctx.stroke();
            }
        }
    }
    requestAnimationFrame(animate);
}

animate();

const nepaliDateElement = document.getElementById('nepali-date');
const nepalTimeElement = document.getElementById('nepal-time');

if (nepaliDateElement && nepalTimeElement) {
    const nepalDateFormatter = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Kathmandu',
        year: 'numeric',
        month: 'numeric',
        day: 'numeric'
    });
    const nepalTimeFormatter = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Kathmandu',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
    });

    function updateNepaliDate() {
        const dateParts = Object.fromEntries(
            nepalDateFormatter.formatToParts(new Date())
                .filter(part => part.type !== 'literal')
                .map(part => [part.type, Number(part.value)])
        );
        const nepalLocalDate = new Date(dateParts.year, dateParts.month - 1, dateParts.day, 12);

        nepaliDateElement.textContent = new NepaliDate(nepalLocalDate).format('DD ddd YYYY', 'np').trim();
        nepalTimeElement.textContent = nepalTimeFormatter.format(new Date());
    }

    updateNepaliDate();
    window.setInterval(updateNepaliDate, 1000);
}

const chatbot = document.createElement('div');
chatbot.className = 'twozero-chat';
chatbot.innerHTML = `
    <button class="twozero-chat-toggle" type="button" aria-label="Open chat with Jeete" aria-expanded="false">
        <i class="fas fa-comment-dots" aria-hidden="true"></i>
        <span>Chat with us</span>
    </button>
    <section class="twozero-chat-panel" aria-label="Chat with Jeete" hidden>
        <header class="twozero-chat-header">
            <div>
                <strong>Jeete's assistant</strong>
                <span>Ask about printing or design services</span>
            </div>
            <button class="twozero-chat-close" type="button" aria-label="Close chat">
                <i class="fas fa-xmark" aria-hidden="true"></i>
            </button>
        </header>
        <div class="twozero-chat-messages" role="log" aria-live="polite" aria-relevant="additions">
            <p class="twozero-chat-message assistant">Hi! I can help with Jeete's services. What would you like to know?</p>
        </div>
        <form class="twozero-chat-form">
            <label class="twozero-chat-sr-only" for="twozero-chat-input">Your message</label>
            <input id="twozero-chat-input" name="message" maxlength="4000" autocomplete="off" placeholder="Type your question..." required>
            <button type="submit" aria-label="Send message"><i class="fas fa-paper-plane" aria-hidden="true"></i></button>
        </form>
        <p class="twozero-chat-status" role="status" aria-live="polite"></p>
    </section>
`;
document.body.appendChild(chatbot);

const chatToggle = chatbot.querySelector('.twozero-chat-toggle');
const chatPanel = chatbot.querySelector('.twozero-chat-panel');
const chatClose = chatbot.querySelector('.twozero-chat-close');
const chatMessages = chatbot.querySelector('.twozero-chat-messages');
const chatForm = chatbot.querySelector('.twozero-chat-form');
const chatInput = chatbot.querySelector('.twozero-chat-form input');
const chatSubmit = chatbot.querySelector('.twozero-chat-form button');
const chatStatus = chatbot.querySelector('.twozero-chat-status');
let conversation = [];

function setChatOpen(isOpen) {
    chatPanel.hidden = !isOpen;
    chatToggle.setAttribute('aria-expanded', String(isOpen));
    chatToggle.setAttribute('aria-label', isOpen ? 'Close chat with Jeete' : 'Open chat with Jeete');
    if (isOpen) chatInput.focus();
}

function addChatMessage(content, role) {
    const messageElement = document.createElement('p');
    messageElement.className = 'twozero-chat-message ' + role;
    messageElement.textContent = content;
    chatMessages.appendChild(messageElement);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

chatToggle.addEventListener('click', function () {
    setChatOpen(chatPanel.hidden);
});
chatClose.addEventListener('click', function () {
    setChatOpen(false);
    chatToggle.focus();
});
document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && !chatPanel.hidden) {
        setChatOpen(false);
        chatToggle.focus();
    }
});

chatForm.addEventListener('submit', async function (event) {
    event.preventDefault();
    const content = chatInput.value.trim();
    if (!content || chatSubmit.disabled) return;

    addChatMessage(content, 'user');
    chatInput.value = '';
    chatInput.disabled = true;
    chatSubmit.disabled = true;
    chatStatus.textContent = 'Sending...';

    const pendingConversation = conversation.concat({ role: 'user', content: content });
    while (pendingConversation.length > 20) pendingConversation.splice(0, 2);
    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify({ messages: pendingConversation })
        });
        let result;
        try {
            result = await response.json();
        } catch (error) {
            throw new Error(response.ok
                ? 'The chat service returned an unreadable response. Please try again.'
                : 'The chat service is unavailable. Please try again later.');
        }
        if (!response.ok) {
            throw new Error(result && result.error && result.error.message
                ? result.error.message
                : 'The chat service could not respond. Please try again.');
        }
        if (!result || typeof result.reply !== 'string' || !result.reply.trim()) {
            throw new Error('The chat service returned an empty response. Please try again.');
        }

        addChatMessage(result.reply, 'assistant');
        conversation = pendingConversation.concat({ role: 'assistant', content: result.reply });
        while (conversation.length > 20) conversation.splice(0, 2);
        chatStatus.textContent = '';
    } catch (error) {
        chatStatus.textContent = error.message || 'Unable to send your message. Please try again.';
    } finally {
        chatInput.disabled = false;
        chatSubmit.disabled = false;
        if (!chatPanel.hidden) chatInput.focus();
    }
});