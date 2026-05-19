window.onload = () => {

    const socket = io();

    const chat =
        document.getElementById('chat');

    console.log('Frontend iniciado');


    // HISTÓRICO
    socket.on('historico', dados => {

        console.log(
            'Histórico recebido:',
            dados
        );

        chat.innerHTML = '';

        dados.forEach(data => {

            adicionarMensagem(data);

        });

    });


    // NOVAS MENSAGENS
    socket.on('novaMensagem', data => {

        console.log(
            'Nova mensagem:',
            data
        );

        adicionarMensagem(data);

    });


    // FUNÇÃO PRINCIPAL
    function adicionarMensagem(data) {

        // ÚLTIMA MENSAGEM
        const ultima =
            chat.lastElementChild;

        // VERIFICA SE É PACK DE IMAGEM
        const podeAgruparImagem =

            ultima &&
            ultima.dataset.autor === data.autor &&
            ultima.dataset.tipo === 'imagem' &&
            data.midia &&
            data.midia.mimetype.startsWith('image');



        // =========================
        // IMAGENS
        // =========================

        if (
            data.midia &&
            data.midia.mimetype.startsWith('image')
        ) {

            const htmlImagem = `

                <img
                    src="data:${data.midia.mimetype};base64,${data.midia.data}"
                    class="imagemGrid"
                    onclick="abrirImagem(this.src)"
                >   

            `;

            // AGRUPA NO MESMO PACK
            if (podeAgruparImagem) {

                const grid =
                    ultima.querySelector(
                        '.gridImagens'
                    );

                grid.innerHTML += htmlImagem;

                return;

            }

            // NOVA MENSAGEM
            const div =
                document.createElement('div');

            div.classList.add('msg');

            div.dataset.autor =
                data.autor;

            div.dataset.tipo =
                'imagem';

            div.innerHTML = `

                <div class="topoMsg">

                    ${
                        ultima &&
                        ultima.dataset.autor === data.autor
                        ? ''
                        :
                        `
                        <div class="autor">
                            ${data.autor}
                        </div>
                        `
                    }

                    <div class="data">
                        ${data.dataHora}
                    </div>

                </div>

                <div class="gridImagens">

                    ${htmlImagem}

                </div>

            `;

            chat.appendChild(div);

        }



        // =========================
        // ÁUDIO
        // =========================

        else if (
            data.midia &&
            data.midia.mimetype.startsWith('audio')
        ) {

            const div =
                document.createElement('div');

            div.classList.add('msg');

            div.dataset.autor =
                data.autor;

            div.innerHTML = `

                <div class="topoMsg">

                    ${
                        ultima &&
                        ultima.dataset.autor === data.autor
                        ? ''
                        :
                        `
                        <div class="autor">
                            ${data.autor}
                        </div>
                        `
                    }

                    <div class="data">
                        ${data.dataHora}
                    </div>

                </div>

                <audio controls>

                    <source
                        src="data:${data.midia.mimetype};base64,${data.midia.data}">

                </audio>

            `;

            chat.appendChild(div);

        }



        // =========================
        // VÍDEO
        // =========================

        else if (
            data.midia &&
            data.midia.mimetype.startsWith('video')
        ) {

            const div =
                document.createElement('div');

            div.classList.add('msg');

            div.dataset.autor =
                data.autor;

            div.innerHTML = `

                <div class="topoMsg">

                    ${
                        ultima &&
                        ultima.dataset.autor === data.autor
                        ? ''
                        :
                        `
                        <div class="autor">
                            ${data.autor}
                        </div>
                        `
                    }

                    <div class="data">
                        ${data.dataHora}
                    </div>

                </div>

                <video controls class="video">

                    <source
                        src="data:${data.midia.mimetype};base64,${data.midia.data}">

                </video>

            `;

            chat.appendChild(div);

        }



        // =========================
        // TEXTO
        // =========================

        else {

            const div =
                document.createElement('div');

            div.classList.add('msg');

            div.dataset.autor =
                data.autor;

            div.innerHTML = `

                <div class="topoMsg">

                    ${
                        ultima &&
                        ultima.dataset.autor === data.autor
                        ? ''
                        :
                        `
                        <div class="autor">
                            ${data.autor}
                        </div>
                        `
                    }

                    <div class="data">
                        ${data.dataHora}
                    </div>

                </div>

                <div class="texto">

                    ${data.mensagem || ''}

                </div>

            `;

            chat.appendChild(div);

        }


        // SCROLL AUTOMÁTICO
        chat.scrollTop =
            chat.scrollHeight;

    }


    // BOTÃO
    window.atualizarPagina = () => {

        location.reload();

    };

    // MODAL IMAGEM

const modal =
    document.getElementById('modalImagem');

const imagemExpandida =
    document.getElementById('imagemExpandida');

const fecharModal =
    document.getElementById('fecharModal');


// ABRIR
window.abrirImagem = (src) => {

    modal.style.display = 'flex';

    imagemExpandida.src = src;

};


// FECHAR BOTÃO
fecharModal.onclick = () => {

    modal.style.display = 'none';

};


// FECHAR FORA
modal.onclick = (e) => {

    if (e.target === modal) {

        modal.style.display = 'none';

    }

};


// FECHAR ESC
document.addEventListener(
    'keydown',
    e => {

        if (e.key === 'Escape') {

            modal.style.display = 'none';

        }

    }
);

};