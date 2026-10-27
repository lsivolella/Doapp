import { ArrowLeft, ArrowRight, CircleAlert } from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router';

import { useCategorias } from '@/hooks/useCategorias';
import { ApiError } from '@/services/api';
import type { SolicitacaoRequisicao } from '@/services/solicitacoes';
import AvisoPrivacidade from './AvisoPrivacidade';
import { botaoIcone, botaoPrimario, botaoSecundario, linkTexto } from './estilos';
import EtapaCategoriaUrgencia from './EtapaCategoriaUrgencia';
import EtapaOQuePrecisa from './EtapaOQuePrecisa';
import EtapaRevisar from './EtapaRevisar';
import Etapas from './Etapas';
import {
    errosDaApi,
    errosDaEtapa,
    etapaDoPrimeiroErro,
    paraRequisicao,
    temErros,
    validar,
    type CampoFormulario,
    type Erros,
    type Formulario,
} from './formulario';
import SolicitacaoCard from './SolicitacaoCard';

const TEXTOS = {
    cadastro: {
        titulo: 'Fazer um pedido',
        sair: 'Sair sem publicar',
        ultimaEtapa: 'Revisar e publicar',
        pergunta: 'Tudo certo para publicar?',
        enviar: 'Publicar pedido',
        enviando: 'Publicando…',
    },
    edicao: {
        titulo: 'Editar pedido',
        sair: 'Sair sem salvar',
        ultimaEtapa: 'Revisar e salvar',
        pergunta: 'Tudo certo para salvar?',
        enviar: 'Salvar alterações',
        enviando: 'Salvando…',
    },
};

const AVISO_ERROS = 'Falta pouco: confira o que está destacado abaixo.';

interface FormularioSolicitacaoProps {
    modo: 'cadastro' | 'edicao';
    inicial: Formulario;
    /** Para onde vão o "voltar" da primeira etapa e o link de sair. */
    saidaPara: string;
    aoEnviar: (dados: SolicitacaoRequisicao) => Promise<void>;
}

/** Assistente em 3 etapas para fazer ou editar um pedido. Valida cada etapa antes de avançar. */
function FormularioSolicitacao({ modo, inicial, saidaPara, aoEnviar }: FormularioSolicitacaoProps) {
    const textos = TEXTOS[modo];
    const nomesEtapas = ['O que você precisa', 'Categoria e urgência', textos.ultimaEtapa];
    const cabecalhos = [
        { titulo: 'Do que você precisa?', texto: 'Conte com suas palavras. Quanto mais claro, mais fácil para alguém ajudar.' },
        { titulo: 'Que tipo de item e para quando?', texto: 'Assim seu pedido chega a quem tem itens parecidos para doar.' },
        { titulo: textos.pergunta, texto: 'É assim que as pessoas vão ver o seu pedido. Se quiser mudar algo, toque em “Alterar”.' },
    ];
    const ultimaEtapa = nomesEtapas.length - 1;

    const [formulario, setFormulario] = useState(inicial);
    const [etapa, setEtapa] = useState(0);
    const [erros, setErros] = useState<Erros>({});
    const [aviso, setAviso] = useState<string | null>(null);
    const [enviando, setEnviando] = useState(false);
    const tituloEtapa = useRef<HTMLHeadingElement>(null);
    const { categorias, carregando: carregandoCategorias, erro: erroCategorias } = useCategorias();

    const nomeCategoria = categorias.find((categoria) => categoria.id === formulario.categoriaId)?.nome;

    function alterar<C extends CampoFormulario>(campo: C, valor: Formulario[C]) {
        setFormulario((atual) => ({ ...atual, [campo]: valor }));
        setErros((atuais) => ({ ...atuais, [campo]: undefined }));
    }

    /** Troca de etapa e leva o foco ao título dela, para quem usa leitor de tela saber onde está. */
    function irPara(nova: number, novoAviso: string | null = null) {
        setEtapa(nova);
        setAviso(novoAviso);
        requestAnimationFrame(() => tituloEtapa.current?.focus());
    }

    function mostrarErros(novosErros: Erros, mensagem = AVISO_ERROS) {
        setErros(novosErros);
        irPara(etapaDoPrimeiroErro(novosErros, etapa), mensagem);
    }

    async function enviar(evento: FormEvent) {
        evento.preventDefault();

        if (etapa < ultimaEtapa) {
            const errosEtapa = errosDaEtapa(validar(formulario), etapa);
            if (temErros(errosEtapa)) mostrarErros(errosEtapa);
            else irPara(etapa + 1);
            return;
        }

        const todosErros = validar(formulario);
        if (temErros(todosErros)) {
            mostrarErros(todosErros);
            return;
        }

        setEnviando(true);
        setAviso(null);
        try {
            await aoEnviar(paraRequisicao(formulario));
        } catch (e) {
            const doServidor = e instanceof ApiError ? errosDaApi(e.campos) : {};
            if (temErros(doServidor)) mostrarErros(doServidor, (e as ApiError).message);
            else setAviso(e instanceof ApiError ? e.message : 'Não foi possível enviar. Tente de novo em instantes.');
        } finally {
            setEnviando(false);
        }
    }

    return (
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 md:gap-7 md:px-6 md:py-8">
            <div className="flex items-center justify-between gap-4">
                <div className="flex min-w-0 items-center gap-2">
                    {etapa > 0 ? (
                        <button type="button" onClick={() => irPara(etapa - 1)} className={botaoIcone} aria-label="Voltar para a etapa anterior">
                            <ArrowLeft className="size-6" aria-hidden />
                        </button>
                    ) : (
                        <Link to={saidaPara} className={botaoIcone} aria-label="Voltar">
                            <ArrowLeft className="size-6" aria-hidden />
                        </Link>
                    )}
                    <h1 className="text-title-3 leading-tight md:text-title-1">{textos.titulo}</h1>
                </div>
                <Link to={saidaPara} className={linkTexto}>
                    {textos.sair}
                </Link>
            </div>

            <Etapas nomes={nomesEtapas} atual={etapa} />

            <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
                <form
                    noValidate
                    onSubmit={enviar}
                    className="flex min-w-0 flex-1 flex-col gap-7 rounded-3xl border border-border/15 bg-surface p-5 md:p-8"
                >
                    <div className="flex flex-col gap-2">
                        <p className="text-caption-medium text-muted">
                            Etapa {etapa + 1} de {nomesEtapas.length}
                        </p>
                        <h2 ref={tituloEtapa} tabIndex={-1} className="text-title-3 leading-tight outline-none md:text-title-2">
                            {cabecalhos[etapa].titulo}
                        </h2>
                        <p className="text-body-l leading-normal text-muted">{cabecalhos[etapa].texto}</p>
                    </div>

                    {aviso && (
                        <div role="alert" className="flex items-start gap-2.5 rounded-xl bg-highlight p-4 text-body leading-normal">
                            <CircleAlert className="mt-px size-5 shrink-0" aria-hidden />
                            {aviso}
                        </div>
                    )}

                    {etapa === 0 && <EtapaOQuePrecisa formulario={formulario} erros={erros} alterar={alterar} />}
                    {etapa === 1 && (
                        <EtapaCategoriaUrgencia
                            formulario={formulario}
                            erros={erros}
                            alterar={alterar}
                            categorias={categorias}
                            carregandoCategorias={carregandoCategorias}
                            erroCategorias={erroCategorias}
                        />
                    )}
                    {etapa === ultimaEtapa && (
                        <EtapaRevisar formulario={formulario} nomeCategoria={nomeCategoria} irPara={(nova) => irPara(nova)} />
                    )}

                    <div className="flex flex-wrap justify-end gap-3 border-t border-border/10 pt-6">
                        {etapa > 0 && (
                            <button type="button" onClick={() => irPara(etapa - 1)} className={`${botaoSecundario} flex-1 sm:flex-none`}>
                                Voltar
                            </button>
                        )}
                        <button type="submit" disabled={enviando} className={`${botaoPrimario} flex-2 sm:flex-none`}>
                            {etapa < ultimaEtapa ? (
                                <>
                                    Continuar
                                    <ArrowRight className="size-5" aria-hidden />
                                </>
                            ) : enviando ? (
                                textos.enviando
                            ) : (
                                textos.enviar
                            )}
                        </button>
                    </div>
                </form>

                {etapa < ultimaEtapa && (
                    <aside className="hidden flex-col gap-4 lg:flex lg:w-80 xl:w-96">
                        <h2 className="text-subtitle">Como seu pedido vai aparecer</h2>
                        <SolicitacaoCard
                            titulo={formulario.titulo}
                            descricao={formulario.descricao}
                            nomeCategoria={nomeCategoria}
                            urgencia={formulario.urgencia}
                            localizacao={{ bairro: formulario.bairro, cidade: formulario.cidade }}
                        />
                        <AvisoPrivacidade titulo="Sua privacidade">
                            Seu nome, telefone e e-mail não aparecem no pedido. A conversa acontece só pelo Doapp.
                        </AvisoPrivacidade>
                    </aside>
                )}
            </div>
        </div>
    );
}

export default FormularioSolicitacao;
