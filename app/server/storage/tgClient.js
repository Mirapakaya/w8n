

export class TgClient {
  constructor(token, channelId) {
    this.token = token;
    this.channelId = channelId;
    this.baseUrl = `https://api.telegram.org/bot${token}`;
  }

  async sendMessage(text) {
    const res = await fetch(`${this.baseUrl}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: this.channelId,
        text,
      }),
    });
    return res.json();
  }

  async sendDocument(buffer, filename) {
    const form = new FormData();
    form.append('chat_id', this.channelId);
    form.append('document', new Blob([buffer]), filename);
    
    const res = await fetch(`${this.baseUrl}/sendDocument`, {
      method: 'POST',
      body: form,
    });
    return res.json();
  }

  async getFile(fileId) {
    const res = await fetch(`${this.baseUrl}/getFile?file_id=${fileId}`);
    const data = await res.json();
    if (!data.ok) throw new Error('Failed to get file metadata');
    
    const fileRes = await fetch(`https://api.telegram.org/file/bot${this.token}/${data.result.file_path}`);
    const arrayBuffer = await fileRes.arrayBuffer();
    return Buffer.from(arrayBuffer);
  }

  async deleteMessage(messageId) {
    const res = await fetch(`${this.baseUrl}/deleteMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: this.channelId,
        message_id: messageId,
      }),
    });
    return res.json();
  }
}
