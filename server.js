const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const {
    Client,
    LocalAuth
} = require('whatsapp-web.js');

const qrcode = require('qrcode-terminal');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static('public'));


// HISTÓRICO EM MEMÓRIA
let historicoMensagens = [];


// CLIENT WHATSAPP
const client = new Client({

    authStrategy: new LocalAuth(),

    puppeteer: {
        headless: true,
        args: ['--no-sandbox']
    }

});


// QR CODE
client.on('qr', qr => {

    console.log('\nESCANEIE O QR CODE:\n');

    qrcode.generate(qr, {
        small: true
    });

});


// WHATSAPP PRONTO
client.on('ready', async () => {

    console.log('\nWHATSAPP CONECTADO\n');

    // PEGA TODOS OS CHATS
    const chats = await client.getChats();

    // PROCURA O GRUPO
    const grupo = chats.find(chat =>
        chat.isGroup &&
        chat.name === 'O.S MANUTENÇÃO'
    );

    if (!grupo) {

        console.log('Grupo não encontrado');
        return;

    }

    console.log('Grupo encontrado!');

    // LIMPA HISTÓRICO ANTIGO
    historicoMensagens = [];

    // PEGA HISTÓRICO
    const mensagens = await grupo.fetchMessages({
        limit: 70
    });

    console.log(
        `Carregadas ${mensagens.length} mensagens`
    );

    // ORDENA
    mensagens.sort((a, b) =>
        a.timestamp - b.timestamp
    );

    // ENVIA TODAS
    for (const message of mensagens) {

        await enviarMensagem(message);

    }

});


// NOVAS MENSAGENS
client.on('message_create', async message => {

    try {

        const chat = await message.getChat();

        // SOMENTE GRUPOS
        if (!chat.isGroup) return;

        // SOMENTE O GRUPO
        if (chat.name !== 'O.S MANUTENÇÃO') return;

        await enviarMensagem(message);

    } catch (erro) {

        console.log(erro);

    }

});


// CONEXÃO DO NAVEGADOR
io.on('connection', socket => {

    console.log('Navegador conectado');

    // ENVIA HISTÓRICO
    socket.emit(
        'historico',
        historicoMensagens
    );

});


// FUNÇÃO PRINCIPAL
async function enviarMensagem(message) {

    try {

        // IGNORA MENSAGENS DO SISTEMA
        if (
            message.type === 'e2e_notification' ||
            message.type === 'notification_template' ||
            message.type === 'group_notification'
        ) {
            return;
        }

        // PEGA CONTATO
        const contato = await message.getContact();

        const nome =
            contato.pushname ||
            contato.name ||
            contato.number ||
            'Usuário';

        // OBJETO DA MENSAGEM
        const data = {

            autor: nome,

            mensagem: message.body || '',

            timestamp: message.timestamp,

            dataHora: new Date(
                message.timestamp * 1000
            ).toLocaleString('pt-BR'),

            tipo: message.type,

            midia: null

        };

        // SE TIVER MIDIA
        if (message.hasMedia) {

            const media =
                await message.downloadMedia();

            if (media) {

                data.midia = {

                    mimetype: media.mimetype,
                    data: media.data

                };

            }

        }

        // ENVIA PRO FRONT
        io.emit('novaMensagem', data);

        // SALVA NO HISTÓRICO
        historicoMensagens.push(data);

        // LIMITA TAMANHO
        if (historicoMensagens.length > 200) {

            historicoMensagens.shift();

        }

    } catch (erro) {

        console.log(
            'Erro ao processar mensagem:',
            erro
        );

    }

}


// SERVIDOR
const PORT =
    process.env.PORT || 3000;

server.listen(PORT, () => {

    console.log(
        `Servidor rodando na porta ${PORT}`
    );

});


// INICIA
client.initialize();