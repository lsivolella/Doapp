import CampoTexto from '@/components/CampoTexto';
import { LIMITE_DESCRICAO, LIMITE_TITULO, type AlterarCampo, type Erros, type Formulario } from './formulario';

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
                maximo={LIMITE_TITULO}
                erro={erros.titulo}
                dica="Ex.: “casaco infantil tamanho 8” ajuda mais que “roupas”."
            />
            <CampoTexto
                rotulo="Descrição"
                multilinha
                valor={formulario.descricao}
                aoMudar={(valor) => alterar('descricao', valor)}
                maximo={LIMITE_DESCRICAO}
                erro={erros.descricao}
                dica="Para quem é, tamanho, quantidade… Não escreva telefone nem endereço: a conversa acontece pelo Doapp."
            />
        </>
    );
}

export default EtapaOQuePrecisa;
