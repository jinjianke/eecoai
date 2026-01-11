document.addEventListener('DOMContentLoaded', () => {
    const aiClient = new AIClient();
    let chatHistory = [];
    
    // DOM元素
    const chatMessages = document.getElementById('chat-messages');
    const userInput = document.getElementById('user-input');
    const sendBtn = document.getElementById('send-btn');
    const modelSelect = document.getElementById('model');
    const apiKeyInput = document.getElementById('api-key');
    const saveKeyBtn = document.getElementById('save-key');
    
    // 初始化API密钥输入框
    modelSelect.addEventListener('change', () => {
        const currentKey = aiClient.getApiKey(modelSelect.value);
        apiKeyInput.value = currentKey;
    });
    
    // 保存API密钥
    saveKeyBtn.addEventListener('click', () => {
        const model = modelSelect.value;
        const key = apiKeyInput.value;
        if (key) {
            aiClient.saveApiKey(model, key);
            showNotification('API密钥已保存', 'success');
        } else {
            showNotification('请输入API密钥', 'error');
        }
    });
    
    // 输入框自适应高度
    userInput.addEventListener('input', () => {
        userInput.style.height = 'auto';
        userInput.style.height = Math.min(userInput.scrollHeight, 120) + 'px';
    });
    
    // 发送消息（点击按钮）
    sendBtn.addEventListener('click', sendMessage);
    
    // 发送消息（按下Enter，Shift+Enter换行）
    userInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });
    
    // 发送消息函数
    async function sendMessage() {
        const message = userInput.value.trim();
        if (!message) return;
        
        const model = modelSelect.value;
        const apiKey = aiClient.getApiKey(model);
        
        if (!apiKey) {
            showNotification('请先保存API密钥', 'error');
            return;
        }
        
        // 添加用户消息到历史记录
        const userMsg = { role: 'user', content: message };
        chatHistory.push(userMsg);
        addMessageToChat(userMsg, 'user');
        
        // 清空输入框
        userInput.value = '';
        userInput.style.height = 'auto';
        
        // 显示打字动画
        const typingElement = addTypingIndicator();
        
        try {
            // 调用AI API
            const response = await aiClient.sendMessage(model, chatHistory, apiKey);
            
            // 移除打字动画
            typingElement.remove();
            
            // 添加AI回复到历史记录
            const assistantMsg = { role: 'assistant', content: response };
            chatHistory.push(assistantMsg);
            addMessageToChat(assistantMsg, 'assistant');
        } catch (error) {
            // 移除打字动画
            typingElement.remove();
            
            // 显示错误消息
            const errorMsg = { role: 'assistant', content: `错误: ${error.message}` };
            addMessageToChat(errorMsg, 'assistant');
        }
    }
    
    // 添加消息到聊天界面
    function addMessageToChat(message, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}`;
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        contentDiv.textContent = message.content;
        
        const infoDiv = document.createElement('div');
        infoDiv.className = 'message-info';
        infoDiv.textContent = new Date().toLocaleTimeString();
        
        messageDiv.appendChild(contentDiv);
        contentDiv.appendChild(infoDiv);
        chatMessages.appendChild(messageDiv);
        
        // 滚动到底部
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
    
    // 添加打字指示器
    function addTypingIndicator() {
        const typingDiv = document.createElement('div');
        typingDiv.className = 'message assistant';
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        
        const typingIndicator = document.createElement('div');
        typingIndicator.className = 'typing-indicator';
        
        for (let i = 0; i < 3; i++) {
            const dot = document.createElement('div');
            dot.className = 'typing-dot';
            typingIndicator.appendChild(dot);
        }
        
        contentDiv.appendChild(typingIndicator);
        typingDiv.appendChild(contentDiv);
        chatMessages.appendChild(typingDiv);
        
        // 滚动到底部
        chatMessages.scrollTop = chatMessages.scrollHeight;
        
        return typingDiv;
    }
    
    // 显示通知
    function showNotification(message, type = 'info') {
        // 创建通知元素
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 12px 24px;
            border-radius: 4px;
            color: white;
            font-weight: 500;
            z-index: 1000;
            animation: slideInRight 0.3s ease-out;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
        `;
        
        // 设置背景色
        if (type === 'success') {
            notification.style.backgroundColor = '#2ecc71';
        } else if (type === 'error') {
            notification.style.backgroundColor = '#e74c3c';
        } else {
            notification.style.backgroundColor = '#3498db';
        }
        
        // 添加动画样式
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideInRight {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            @keyframes slideOutRight {
                from {
                    transform: translateX(0);
                    opacity: 1;
                }
                to {
                    transform: translateX(100%);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
        
        // 添加到页面
        document.body.appendChild(notification);
        
        // 3秒后移除
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => {
                notification.remove();
                style.remove();
            }, 300);
        }, 3000);
    }
    
    // 初始化
    function init() {
        const currentKey = aiClient.getApiKey(modelSelect.value);
        apiKeyInput.value = currentKey;
        
        // 添加欢迎消息
        const welcomeMsg = {
            role: 'assistant',
            content: '您好！我是AI助手，支持DeepSeek和豆包模型。请选择模型并保存API密钥，然后开始对话吧！'
        };
        addMessageToChat(welcomeMsg, 'assistant');
    }
    
    // 启动初始化
    init();
});