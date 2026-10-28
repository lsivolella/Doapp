import CampoTexto from '@/components/CampoTexto';
import { SOLICITACAO } from '@/config/solicitacao';
import { type AlterarCampo, type Erros, type Formulario } from './formulario';

interface EtapaOQuePrecisaProps {
    formulario: Formulario;
    erros: Erros;
    alterar: AlterarCampo;
}

function EtapaOQuePrecisa({ formulario, erros, alterar }: EtapaOQuePrecisaProps) {
    return (
        <>
            <CampoTexto
                rotulo="Título"
                obrigatorio
                valor={formulario.titulo}
                aoMudar={(valor) => alterar('titulo', valor)}
                maximo={SOLICITACAO.tituloMaximo}
                erro={erros.titulo}
                dica="Ex.: “casaco infantil tamanho 8” ajuda mais que “roupas”."
            />
            <CampoTexto
                rotulo="Descrição"
                multilinha
                valor={formulario.descricao}
                aoMudar={(valor) => alterar('descricao', valor)}
                maximo={SOLICITACAO.descricaoMaximo}
                erro={erros.descricao}
                dica="Para quem é, tamanho, quantidade… Não escreva telefone nem endereço: a conversa acontece pelo Doapp."
            />
        </>
    );
}

export default EtapaOQuePrecisa;
