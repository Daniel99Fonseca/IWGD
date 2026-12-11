import moment from "moment";

// ==========================================================================
// Textos (labels) dos valores guardados na base de dados
// ==========================================================================

export const TIPOS_PUBLICACAO = {
    discussao: 'Discussão',
    grupo: 'Procuro grupo',
    atualizacao: 'Atualização oficial',
    anuncio: 'Anúncio',
};

export const CORES_PUBLICACAO = {
    discussao: '#00f0ff',
    grupo: '#39ff14',
    atualizacao: '#ffe600',
    anuncio: '#ff3860',
};

export const TIPOS_EVENTO = {
    torneio: 'Torneio',
    lancamento: 'Lançamento',
    atualizacao: 'Atualização',
    live: 'Live / Stream',
    comunidade: 'Encontro da comunidade',
};

export const ESTADOS_FAVORITO = {
    quero_jogar: 'Quero jogar',
    a_jogar: 'A jogar',
    jogado: 'Jogado',
};

export const ICONES_FAVORITO = {
    quero_jogar: '📌',
    a_jogar: '🕹️',
    jogado: '🏆',
};

export const ESTADOS_JOGO = {
    pendente: 'Pendente',
    aprovado: 'Aprovado',
    rejeitado: 'Rejeitado',
};

export const MOTIVOS_DENUNCIA = {
    spam: 'Spam',
    ofensivo: 'Linguagem ofensiva',
    spoiler: 'Spoiler sem aviso',
    assedio: 'Assédio',
    outro: 'Outro',
};

export const NOMES_NOTAS = ['', 'Fraco', 'Razoável', 'Bom', 'Muito bom', 'Obra-prima'];

// ==========================================================================
// Filtro de linguagem ofensiva (como no exercício de JavaScript: includes())
// ==========================================================================

const PALAVRAS_PROIBIDAS = [
    'merda', 'caralho', 'foda', 'fodase', 'puta', 'cabrão', 'cabrao',
    'otário', 'otario', 'idiota', 'estúpido', 'estupido', 'imbecil',
    'burro', 'palhaço', 'nabo', 'noob de merda', 'lixo humano',
];

export const temLinguagemOfensiva = (texto) => {
    if (!texto) {
        return false;
    }
    const frase = texto.toLowerCase();
    for (const palavra of PALAVRAS_PROIBIDAS) {
        if (frase.includes(palavra)) {
            return true;
        }
    }
    return false;
};

// ==========================================================================
// Datas (biblioteca moment)
// ==========================================================================

export const formatarData = (data) => moment(data).format("DD/MM/YYYY");

export const formatarDataHora = (data) => moment(data).format("DD/MM/YYYY HH:mm");

export const formatarHora = (data) => moment(data).format("HH:mm");

// "há 5 min", "há 3 h", "há 2 dias" ou a data, se for mais antiga
export const tempoDecorrido = (data) => {
    const minutos = moment().diff(moment(data), 'minutes');
    if (minutos < 1) {
        return 'agora mesmo';
    }
    if (minutos < 60) {
        return 'há ' + minutos + ' min';
    }
    const horas = Math.floor(minutos / 60);
    if (horas < 24) {
        return 'há ' + horas + ' h';
    }
    const dias = Math.floor(horas / 24);
    if (dias < 30) {
        return 'há ' + dias + (dias === 1 ? ' dia' : ' dias');
    }
    return formatarData(data);
};

export const anoDe = (data) => moment(data).format("YYYY");

// Contagem decrescente (código do exercício de JavaScript com objetos Date)
export const calcularContagem = (data) => {
    const dataEvento = new Date(data);
    const dataAtual = new Date();
    const dif = Math.floor((dataEvento - dataAtual) / 1000);
    if (dif <= 0) {
        return null;
    }
    return {
        dias: Math.floor(dif / (60 * 60 * 24)),
        horas: Math.floor((dif % (60 * 60 * 24)) / (60 * 60)),
        minutos: Math.floor((dif % (60 * 60)) / 60),
        segundos: dif % 60,
    };
};

// ==========================================================================
// "Vistos recentemente": guardados na localStorage do browser
// ==========================================================================

export const obterVistos = () => {
    const guardado = localStorage.getItem("insertcoin_vistos");
    if (guardado) {
        return JSON.parse(guardado);
    }
    return [];
};

export const registarVisto = (jogo) => {
    const lista = [{id: jogo.id, titulo: jogo.titulo, capa: jogo.capa}];
    for (const visto of obterVistos()) {
        if (visto.id !== jogo.id && lista.length < 6) {
            lista.push(visto);
        }
    }
    localStorage.setItem("insertcoin_vistos", JSON.stringify(lista));
};

export const limparVistos = () => {
    localStorage.removeItem("insertcoin_vistos");
};
