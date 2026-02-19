/**
 * Variáveis globais para armazenar o estado atual do jogo.
 */
let solucaoExata = [];
let tabuleiroAtual = [];

/**
 * Função principal que inicializa o jogo com base na dificuldade.
 * Atualizada com os níveis 'muitofacil' e 'muitodificil'.
 * @param {string} dificuldade
 */
function iniciarJogo(dificuldade) {
    document.getElementById('mensagem').innerText = '';
    document.getElementById('btn-verificar').disabled = false;
    
    // Gera um tabuleiro 9x9 preenchido com 0s
    let tabuleiroVazio = Array(9).fill().map(() => Array(9).fill(0));
    
    // Preenche o tabuleiro gerando uma solução válida e aleatória
    preencherTabuleiro(tabuleiroVazio);
    solucaoExata = JSON.parse(JSON.stringify(tabuleiroVazio)); // Clona a matriz

    // Determina quantas células apagar com base no nível escolhido
    let celulasParaRemover = 0;
    
    if (dificuldade === 'muitofacil') celulasParaRemover = 20;  // Remove 20 (Deixa 61)
    if (dificuldade === 'facil') celulasParaRemover = 30;       // Remove 30 (Deixa 51)
    if (dificuldade === 'medio') celulasParaRemover = 45;       // Remove 45 (Deixa 36)
    if (dificuldade === 'dificil') celulasParaRemover = 55;     // Remove 55 (Deixa 26)
    
    // Matematicamente, 17 é o mínimo de dicas para um Sudoku ter solução única.
    // 81 total - 17 dicas = 64 casas a serem removidas.
    if (dificuldade === 'muitodificil') celulasParaRemover = 64; 

    // Remove os números aleatoriamente para criar o puzzle
    tabuleiroAtual = JSON.parse(JSON.stringify(solucaoExata));
    let removidas = 0;
    
    // Loop ajustado para garantir que a quantidade exata de células seja removida
    while (removidas < celulasParaRemover) {
        let linha = Math.floor(Math.random() * 9);
        let coluna = Math.floor(Math.random() * 9);
        
        if (tabuleiroAtual[linha][coluna] !== 0) {
            tabuleiroAtual[linha][coluna] = 0;
            removidas++;
        }
    }

    renderizarTabuleiro();
}

/**
 * Renderiza o tabuleiro no HTML criando inputs numéricos dinamicamente.
 */
function renderizarTabuleiro() {
    const divTabuleiro = document.getElementById('tabuleiro-sudoku');
    divTabuleiro.innerHTML = ''; // Limpa o tabuleiro anterior

    for (let l = 0; l < 9; l++) {
        for (let c = 0; c < 9; c++) {
            let input = document.createElement('input');
            input.type = 'number';
            input.min = 1;
            input.max = 9;
            input.className = 'celula';
            input.dataset.linha = l;
            input.dataset.coluna = c;

            // Formatação visual dos blocos 3x3
            if ((c + 1) % 3 === 0 && c !== 8) input.classList.add('borda-direita');
            if ((l + 1) % 3 === 0 && l !== 8) input.classList.add('borda-inferior');

            // Se for um número que já veio do puzzle, ele fica bloqueado (readonly)
            if (tabuleiroAtual[l][c] !== 0) {
                input.value = tabuleiroAtual[l][c];
                input.readOnly = true;
                input.classList.add('readonly');
            }

            // Impede que o usuário digite mais de um número ou o número zero
            input.addEventListener('input', function(e) {
                if (this.value.length > 1) this.value = this.value.slice(0, 1);
                if (this.value === '0') this.value = '';
            });

            divTabuleiro.appendChild(input);
        }
    }
}

/**
 * Verifica se os números preenchidos pelo usuário batem com a solucaoExata.
 */
function verificarSolucao() {
    let inputs = document.querySelectorAll('.celula');
    let vitoria = true;
    let preenchidos = 0;

    inputs.forEach(input => {
        let l = input.dataset.linha;
        let c = input.dataset.coluna;
        let valor = parseInt(input.value);

        if (input.value !== '') {
            preenchidos++;
            // Se o valor digitado for diferente da solução gerada
            if (valor !== solucaoExata[l][c]) {
                vitoria = false;
                input.style.color = 'red'; // Feedback visual rápido
            } else {
                if(!input.readOnly) input.style.color = '#007bff';
            }
        } else {
            vitoria = false; // Tem campo vazio
        }
    });

    const msg = document.getElementById('mensagem');
    if (preenchidos < 81) {
        msg.textContent = 'Preencha todas as casas antes de verificar!';
        msg.className = 'erro';
    } else if (vitoria) {
        msg.textContent = 'Parabéns! Você resolveu o Sudoku!';
        msg.className = 'sucesso';
    } else {
        msg.textContent = 'Existem erros no tabuleiro. Tente novamente.';
        msg.className = 'erro';
    }
}

/**
 * Algoritmo de Backtracking para preencher o tabuleiro gerando uma solução.
 */
function preencherTabuleiro(tab) {
    for (let l = 0; l < 9; l++) {
        for (let c = 0; c < 9; c++) {
            if (tab[l][c] === 0) {
                // Embaralha de 1 a 9 para garantir que todo jogo seja inédito
                let numeros = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5);
                
                for (let n of numeros) {
                    if (posicaoValida(tab, l, c, n)) {
                        tab[l][c] = n;
                        if (preencherTabuleiro(tab)) return true; // Caminho certo
                        tab[l][c] = 0; // Caminho errado (Backtrack)
                    }
                }
                return false; // Nenhum número serviu, precisa voltar e refazer
            }
        }
    }
    return true; // Tabuleiro completo
}

/**
 * Verifica as regras básicas do Sudoku para validar uma inserção.
 */
function posicaoValida(tab, linha, coluna, num) {
    // Verifica linha e coluna
    for (let i = 0; i < 9; i++) {
        if (tab[linha][i] === num || tab[i][coluna] === num) return false;
    }
    // Verifica o quadrante 3x3 correspondente
    let inicioLinha = Math.floor(linha / 3) * 3;
    let inicioColuna = Math.floor(coluna / 3) * 3;
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            if (tab[inicioLinha + i][inicioColuna + j] === num) return false;
        }
    }
    return true;
}