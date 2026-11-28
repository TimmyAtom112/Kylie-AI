
// =================================
// KYLIE AI — APPLICATION LOGIC
// =================================

// Get interface elements
const userInput = document.getElementById("userInput");
const sendButton = document.getElementById("sendButton");
const conversation = document.getElementById("conversation");
const assistantStatus = document.getElementById("assistantStatus");

// Current conversation memory
let conversationHistory = [];

// Send message function
function sendMessage() {

    const message = userInput.value.trim();

    // Prevent empty messages
    if (message === "") {
        return;
    }

    // Display user's message
    addMessage(message, "user");
    conversationHistory.push({
    role: "user",
    content: message
});

    // Clear input
    userInput.value = "";

    // Update Kylie status
    assistantStatus.textContent = "Kylie is thinking...";

    // Temporary response until AI is connected
    setTimeout(() => {
        addMessage(
            "I'm here! My intelligence system is still being prepared. Soon, we'll be able to have meaningful conversations.",
            "assistant"
        );
        
        speakToUser(
    "I'm here! My intelligence system is still being prepared. Soon, we'll be able to have meaningful conversations."
);
    
conversationHistory.push({
    role: "assistant",
    content: "I'm here! My intelligence system is still being prepared. Soon, we'll be able to have meaningful conversations."
});
        assistantStatus.textContent = "Ready whenever you are.";

    }, 1000);
}

// Display messages
function addMessage(message, sender) {

    const messageElement = document.createElement("div");

    messageElement.classList.add("message", sender);

    const paragraph = document.createElement("p");

    paragraph.textContent = message;

    messageElement.appendChild(paragraph);

    conversation.appendChild(messageElement);

    // Scroll to latest message
    conversation.scrollTop = conversation.scrollHeight;
}

// Send button event
sendButton.addEventListener("click", sendMessage);

// Enter key event
userInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        sendMessage();
    }

});

// Retrieve conversation history
function getConversationHistory() {
    return conversationHistory;
}

// Clear conversation history
function clearConversationHistory() {
    conversationHistory = [];
    conversation.innerHTML = "";

    assistantStatus.textContent = "Conversation cleared.";

    setTimeout(() => {
        assistantStatus.textContent = "Ready whenever you are.";
    }, 2000);
}


// =================================
// KYLIE VOICE INPUT
// =================================

const micButton = document.getElementById("micButton");

const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

if (SpeechRecognition) {

    const recognition = new SpeechRecognition();

    recognition.lang = "en-NG";
    recognition.continuous = false;
    recognition.interimResults = false;

    micButton.addEventListener("click", () => {

        try {
            recognition.start();
            assistantStatus.textContent = "I'm listening...";
            micButton.textContent = "🔴";

        } catch (error) {
            assistantStatus.textContent =
                "Microphone is already active.";
        }

    });

    recognition.onresult = (event) => {

        const transcript =
            event.results[0][0].transcript;

        userInput.value = transcript;

        assistantStatus.textContent =
            "I heard you. Ready to send.";

    };

    recognition.onend = () => {

        micButton.textContent = "🎙";

        if (assistantStatus.textContent === "I'm listening...") {
            assistantStatus.textContent =
                "Ready whenever you are.";
        }

    };

    recognition.onerror = (event) => {

        assistantStatus.textContent =
            "Voice input error: " + event.error;

        micButton.textContent = "🎙";

    };

} else {

    micButton.disabled = true;

    assistantStatus.textContent =
        "Voice input is not supported in this browser.";

}


// =================================
// KYLIE VOICE OUTPUT
// =================================

function speakToUser(message) {
    if (!voiceToggle.checked) return;
    if (!("speechSynthesis" in window)) {
        console.log("Speech synthesis is not supported.");
        return;
    }

    // Stop any previous speech
    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(message);

    speech.lang = "en-NG";
    speech.rate = parseFloat(speechRate.value);
    speech.pitch = 1.05;
    speech.volume = 1;

    speech.onstart = () => {
        assistantStatus.textContent = "Kylie is speaking...";
    };

    speech.onend = () => {
        assistantStatus.textContent = "Ready whenever you are.";
    };

    window.speechSynthesis.speak(speech);
}


// =================================
// KYLIE SETTINGS FUNCTIONALITY
// =================================

const settingsButton = document.querySelector(".settings-btn");
const settingsPanel = document.getElementById("settingsPanel");
const closeSettings = document.getElementById("closeSettings");

const voiceToggle = document.getElementById("voiceToggle");
const speechRate = document.getElementById("speechRate");

// Open settings
settingsButton.addEventListener("click", () => {
    settingsPanel.classList.add("active");
});

// Close settings
closeSettings.addEventListener("click", () => {
    settingsPanel.classList.remove("active");
});

// Voice response control
voiceToggle.addEventListener("change", () => {

    if (!voiceToggle.checked) {
        window.speechSynthesis.cancel();
        assistantStatus.textContent = "Voice responses disabled.";
    } else {
        assistantStatus.textContent = "Ready whenever you are.";
    }

});


// =================================
// KYLIE BACKEND CONNECTION
// =================================

const KYLIE_API_URL = "https://kylie-backend.onrender.com";

async function checkBackendConnection() {

    try {

        const response = await fetch(
            `${KYLIE_API_URL}/api/health`
        );

        if (!response.ok) {
            throw new Error("Server connection failed");
        }

        const data = await response.json();

        console.log("Kylie Backend:", data);

        assistantStatus.textContent =
            "Connected to Kylie's server.";

        console.log("Kylie is online!");

    } catch (error) {

        console.error("Backend Error:", error);

        assistantStatus.textContent =
            "Unable to connect to Kylie server.";

    }

}

// Check connection when the app loads
window.addEventListener("load", checkBackendConnection);
