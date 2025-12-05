
// Chat applicatie met localStorage voor persistentie
class ChatApp {
    constructor() {
        this.currentChat = 'Jane';
        this.chats = this.loadChats();
        this.groupMembers = ['Jane', 'Johan', 'Julieta', 'Josie', 'Jezus'];
        this.currentUser = 'Jij'; // Jouw naam
        this.init();
    }

    // Laad chats uit localStorage of gebruik default data
    loadChats() {
        const saved = localStorage.getItem('freefood_chats');
        if (saved) {
            return JSON.parse(saved);
        }
        
        // Default chats inclusief groep
        return {
            '🌟 Team Groep': [
              
            ],
            'Jane': [
               
            ],
            'Johan': [
                
            ],
            'Julieta': [],
            'Josie': [
                
            ],
            'Jezus': [],
            'Jessie': [],
            'Jeremy': [],
            'Jonah': [],
            'Jameson': []
        };
    }

    // Sla chats op in localStorage
    saveChats() {
        localStorage.setItem('freefood_chats', JSON.stringify(this.chats));
    }

    init() {
        this.attachEventListeners();
        this.renderMessages();
        this.updateChatHeader();
    }

    isGroupChat(chatName) {
        return chatName.includes('Groep') || chatName.includes('Team');
    }

    attachEventListeners() {
        // Chat selectie
        const chatItems = document.querySelectorAll('.chat-item');
        chatItems.forEach(item => {
            item.addEventListener('click', (e) => {
                const contactName = item.querySelector('.contact-name').textContent;
                this.selectChat(contactName);
            });
        });

        // Bericht versturen met Enter toets
        const messageInput = document.querySelector('.message-input');
        messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage();
            }
        });

        // Bericht versturen met send knop
        const sendBtn = document.querySelector('.send-btn');
        sendBtn.addEventListener('click', () => {
            this.sendMessage();
        });

        // Zoekfunctionaliteit
        const searchInput = document.querySelector('.search-input');
        searchInput.addEventListener('input', (e) => {
            this.filterChats(e.target.value);
        });
    }

    selectChat(contactName) {
        this.currentChat = contactName;
        
        // Update actieve status van chat items
        const chatItems = document.querySelectorAll('.chat-item');
        chatItems.forEach(item => {
            const name = item.querySelector('.contact-name').textContent;
            if (name === contactName) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });

        // Render berichten van geselecteerde chat
        this.renderMessages();
        this.updateChatHeader();
        
        // Focus op input veld
        document.querySelector('.message-input').focus();
    }

    updateChatHeader() {
        const chatHeaderTitle = document.querySelector('.chat-header-title');
        chatHeaderTitle.textContent = this.currentChat;
    }

    renderMessages() {
        const messagesArea = document.querySelector('.messages-area');
        messagesArea.innerHTML = '';

        const messages = this.chats[this.currentChat] || [];
        const isGroup = this.isGroupChat(this.currentChat);
        
        messages.forEach(message => {
            const messageEl = this.createMessageElement(message, isGroup);
            messagesArea.appendChild(messageEl);
        });

        // Scroll naar beneden
        messagesArea.scrollTop = messagesArea.scrollHeight;
    }

    createMessageElement(message, isGroup) {
        const messageRow = document.createElement('div');
        const isMe = message.sender === 'me';
        messageRow.className = `message-row ${isMe ? 'right' : 'left'}`;

        const messageBubble = document.createElement('div');
        messageBubble.className = `message-bubble ${isMe ? 'sent' : 'received'}`;
        
        // Voeg naam toe bij groepschats (behalve voor eigen berichten)
        if (isGroup && !isMe) {
            const senderName = document.createElement('div');
            senderName.className = 'sender-name';
            senderName.textContent = message.sender;
            messageBubble.appendChild(senderName);
        }
        
        const messageText = document.createElement('div');
        messageText.textContent = message.text;
        messageBubble.appendChild(messageText);

        messageRow.appendChild(messageBubble);
        return messageRow;
    }

    sendMessage() {
        const messageInput = document.querySelector('.message-input');
        const text = messageInput.value.trim();

        if (text === '') return;

        const isGroup = this.isGroupChat(this.currentChat);

        // Creëer nieuw bericht
        const newMessage = {
            sender: 'me',
            text: text,
            timestamp: Date.now(),
            isGroup: isGroup
        };

        // Voeg toe aan chats
        if (!this.chats[this.currentChat]) {
            this.chats[this.currentChat] = [];
        }
        this.chats[this.currentChat].push(newMessage);

        // Sla op in localStorage
        this.saveChats();

        // Render opnieuw
        this.renderMessages();

        // Clear input
        messageInput.value = '';
        messageInput.focus();

        // Bij groepschat: simuleer dat anderen ook reageren
        if (isGroup) {
            setTimeout(() => {
                const randomPerson = this.groupMembers[Math.floor(Math.random() * this.groupMembers.length)];
                this.receiveGroupMessage(randomPerson, this.getRandomGroupResponse());
            }, 2000 + Math.random() * 3000);
        } else {
            // Bij normale chat: simuleer antwoord
            if (Math.random() > 0.5) {
                setTimeout(() => {
                    this.receiveMessage(this.getRandomResponse());
                }, 1000 + Math.random() * 2000);
            }
        }
    }

    receiveMessage(text) {
        const newMessage = {
            sender: 'them',
            text: text,
            timestamp: Date.now()
        };

        if (!this.chats[this.currentChat]) {
            this.chats[this.currentChat] = [];
        }
        this.chats[this.currentChat].push(newMessage);

        this.saveChats();
        this.renderMessages();
    }

    receiveGroupMessage(senderName, text) {
        const isGroup = this.isGroupChat(this.currentChat);
        
        const newMessage = {
            sender: senderName,
            text: text,
            timestamp: Date.now(),
            isGroup: isGroup
        };

        if (!this.chats[this.currentChat]) {
            this.chats[this.currentChat] = [];
        }
        this.chats[this.currentChat].push(newMessage);

        this.saveChats();
        
        // Alleen renderen als we nog steeds in deze chat zitten
        if (this.currentChat.includes('Groep')) {
            this.renderMessages();
        }
    }

    getRandomResponse() {
        const responses = [
           
        ];
        return responses[Math.floor(Math.random() * responses.length)];
    }

    

    filterChats(searchTerm) {
        const chatItems = document.querySelectorAll('.chat-item');
        const term = searchTerm.toLowerCase();

        chatItems.forEach(item => {
            const name = item.querySelector('.contact-name').textContent.toLowerCase();
            if (name.includes(term)) {
                item.style.display = 'flex';
            } else {
                item.style.display = 'none';
            }
        });
    }

    // Nieuwe chat toevoegen
    addNewChat(contactName) {
        if (!this.chats[contactName]) {
            this.chats[contactName] = [];
            this.saveChats();
            
            // Voeg chat item toe aan sidebar
            const chatList = document.querySelector('.chat-list');
            const newChatItem = this.createChatItemElement(contactName);
            chatList.appendChild(newChatItem);
            
            // Selecteer nieuwe chat
            this.selectChat(contactName);
        }
    }

    // Nieuwe groep maken
    createGroup(groupName, members = []) {
        const fullGroupName = '🌟 ' + groupName;
        
        if (!this.chats[fullGroupName]) {
            this.chats[fullGroupName] = [
                {
                    sender: 'System',
                    text: `Groep "${groupName}" is aangemaakt!`,
                    timestamp: Date.now(),
                    isGroup: true
                }
            ];
            this.saveChats();
            
            // Voeg groep toe aan sidebar
            const chatList = document.querySelector('.chat-list');
            const newChatItem = this.createChatItemElement(fullGroupName, true);
            chatList.insertBefore(newChatItem, chatList.firstChild);
            
            // Selecteer nieuwe groep
            this.selectChat(fullGroupName);
            
            console.log(`Groep "${groupName}" aangemaakt!`);
        } else {
            console.log('Deze groep bestaat al!');
        }
    }

    createChatItemElement(contactName, isGroup = false) {
        const button = document.createElement('button');
        button.className = 'chat-item';
        
        const avatarClass = isGroup ? 'avatar group-avatar' : 'avatar';
        
        button.innerHTML = `
            <div class="${avatarClass}">
                <svg class="avatar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    ${isGroup ? 
                        '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path>' :
                        '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle>'
                    }
                </svg>
            </div>
            <span class="contact-name">${contactName}</span>
        `;
        
        button.addEventListener('click', () => {
            this.selectChat(contactName);
        });
        
        return button;
    }

    // Clear alle chats (voor testing)
    clearAllChats() {
        if (confirm('Weet je zeker dat je alle chats wilt verwijderen?')) {
            localStorage.removeItem('freefood_chats');
            this.chats = this.loadChats();
            this.renderMessages();
            alert('Alle chats zijn gewist!');
        }
    }
}

// Start de applicatie wanneer de pagina geladen is
document.addEventListener('DOMContentLoaded', () => {
    window.chatApp = new ChatApp();
    
    // Maak functies beschikbaar in console
    console.log('Chat app geladen!');
    console.log('Gebruik window.chatApp.clearAllChats() om alle chats te wissen.');
    console.log('Gebruik window.chatApp.addNewChat("Naam") om een nieuwe chat toe te voegen.');
    console.log('Gebruik window.chatApp.createGroup("Groep Naam") om een nieuwe groep te maken.');
});
