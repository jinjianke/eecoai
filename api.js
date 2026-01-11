class AIClient {
    constructor() {
        this.apiKeys = this.loadApiKeys();
    }
    
    loadApiKeys() {
        const keys = localStorage.getItem('apiKeys');
        return keys ? JSON.parse(keys) : {};
    }
    
    saveApiKey(model, key) {
        this.apiKeys[model] = key;
        localStorage.setItem('apiKeys', JSON.stringify(this.apiKeys));
    }
    
    getApiKey(model) {
        return this.apiKeys[model] || '';
    }
    
    async callDeepSeek(messages, apiKey) {
        if (!apiKey) {
            throw new Error('DeepSeek API密钥不能为空');
        }
        
        const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'deepseek-chat',
                messages: messages,
                temperature: 0.7,
                max_tokens: 1024
            })
        });
        
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(`DeepSeek API错误: ${errorData.error?.message || response.statusText}`);
        }
        
        const data = await response.json();
        return data.choices[0].message.content;
    }
    
    async callDoubao(messages, apiKey) {
        if (!apiKey) {
            throw new Error('豆包API密钥不能为空');
        }
        
        // 豆包API格式转换
        const doubaoMessages = messages.map(msg => ({
            role: msg.role === 'user' ? 'user' : 'assistant',
            content: msg.content
        }));
        
        const response = await fetch('https://api.doubao.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'ERNIE-Bot',
                messages: doubaoMessages,
                temperature: 0.7,
                max_tokens: 1024
            })
        });
        
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(`豆包API错误: ${errorData.error?.message || response.statusText}`);
        }
        
        const data = await response.json();
        return data.choices[0].message.content;
    }
    
    async sendMessage(model, messages, apiKey) {
        switch (model) {
            case 'deepseek':
                return await this.callDeepSeek(messages, apiKey);
            case 'doubao':
                return await this.callDoubao(messages, apiKey);
            default:
                throw new Error('不支持的AI模型');
        }
    }
}