// ==========================================================================
// Configuração da comunicação com o backend Django (via axios)
// ==========================================================================

export const BACKEND = "http://localhost:8000";
export const API = BACKEND + "/arcade/api/";

// Obtém o token CSRF que o Django guarda no cookie "csrftoken"
// (necessário nos pedidos POST, PUT e DELETE de utilizadores autenticados)
export const getCSRFToken = () => {
    const linha = document.cookie.split('; ').find(row => row.startsWith('csrftoken='));
    if (linha) {
        return linha.split('=')[1];
    }
    return '';
};

// Configuração para pedidos GET: envia o cookie da sessão
export const comSessao = {withCredentials: true};

// Configuração para pedidos POST / PUT / DELETE com dados em JSON
export const comCSRF = () => {
    return {headers: {'X-CSRFToken': getCSRFToken()}, withCredentials: true};
};

// Configuração para pedidos que enviam ficheiros (imagens)
export const comFicheiros = () => {
    return {
        headers: {'X-CSRFToken': getCSRFToken(), 'Content-Type': 'multipart/form-data'},
        withCredentials: true
    };
};

// Os URLs das imagens vêm do Django na forma "/arcade/media/..."
export const media = (url) => {
    if (!url) {
        return '';
    }
    if (url.startsWith('http')) {
        return url;
    }
    return BACKEND + url;
};

// Extrai a mensagem de erro enviada pelo backend ({msg: "..."})
export const mensagemErro = (err, padrao) => {
    if (err.response && err.response.data && err.response.data.msg) {
        return err.response.data.msg;
    }
    return padrao;
};
