// ponte entre o jogo e o programa (só estas funções; o jogo não tem acesso ao computador)
'use strict';
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('AdvanPC', {
  salvar: (nome, texto) => ipcRenderer.invoke('arquivo:salvar', nome, texto),
  sair: () => ipcRenderer.send('app:sair'),
  procurarAtualizacao: () => ipcRenderer.send('atualizacao:procurar', location.href),
  atualizar: () => ipcRenderer.send('atualizacao:instalar'),
  aoAvisar: (f) => ipcRenderer.on('atualizacao', (e, tipo, valor) => f(tipo, valor)),
});
