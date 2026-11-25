import type { LocalSugerido } from '@/services/localizacao';

function semAcento(texto: string) {
    return texto.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('pt-BR').replace(/\s+/g, ' ').trim();
}

/**
 * Sugestão que corresponde exatamente ao que a pessoa digitou ("Savassi" ou
 * "Savassi, Belo Horizonte"), sem diferenciar acento nem maiúsculas. No teste
 * de usabilidade, quem digitava o bairro certo e não tocava na lista recebia um
 * erro e achava que tinha escrito errado. Com mais de uma igual, vale a
 * primeira, que é a mais relevante para o serviço de mapas; o campo mostra a
 * cidade escolhida, então dá para trocar.
 */
export function sugestaoExata(texto: string, sugestoes: LocalSugerido[]) {
    const digitado = semAcento(texto).replace(/\s*[,-]\s*/g, ', ');
    return sugestoes.find((local) => {
        const bairro = semAcento(local.bairro);
        const cidade = semAcento(local.cidade);
        return [bairro, `${bairro}, ${cidade}`, `${bairro}, ${cidade}, ${semAcento(local.uf)}`].includes(digitado);
    });
}
