import { useLayoutEffect, useReducer, useRef, type ReactNode } from 'react';

import { DOACAO } from '@/config/doacao';
import { useCategorias } from '@/hooks/useCategorias';
import { ApiError } from '@/services/api';
import * as doacoes from '@/services/doacoes';
import type { Doacao } from '@/types/doacao';

import { CadastroDoacaoContext, type CadastroDoacao } from './contexto';
import { cadastroReducer, estadoInicial, type EstadoCadastro } from './estado';
import { campoDaApi, formularioDaDoacao, rascunhoDoFormulario, type Erros, type FormularioDoacao } from './formulario';
import { etapaDoCampo, hojeLocal, primeiraEtapaComErro, TOTAL_ETAPAS, validarEtapa } from './validacao';

interface CadastroDoacaoProviderProps {
    rascunho?: Doacao;
    edicao?: boolean;
    children: ReactNode;
}

const ERRO_INESPERADO = 'Algo deu errado. Tente de novo em instantes.';

function errosDaApi(erro: unknown): { erros: Erros; erroGeral: string } {
    if (!(erro instanceof ApiError)) return { erros: {}, erroGeral: ERRO_INESPERADO };
    const erros: Erros = {};
    for (const { campo, mensagem } of erro.campos) {
        const nome = campoDaApi(campo);
        if (nome && !erros[nome]) erros[nome] = mensagem;
    }
    return { erros, erroGeral: erro.message };
}

function ehCategoriaAlimentos(nome: string | undefined) {
    return nome === DOACAO.categoriaAlimentos;
}

function estadoDaEdicao(doacao: Doacao): EstadoCadastro {
    return cadastroReducer(estadoInicial, { tipo: 'carregar', doacao, etapa: TOTAL_ETAPAS });
}

function estadoDoRascunho(rascunho: Doacao | undefined): EstadoCadastro {
    if (!rascunho) return estadoInicial;
    const contexto = { ehAlimento: ehCategoriaAlimentos(rascunho.categoria?.nome), hoje: hojeLocal() };
    const pendente = primeiraEtapaComErro(formularioDaDoacao(rascunho), contexto);
    return cadastroReducer(estadoInicial, { tipo: 'carregar', doacao: rascunho, etapa: pendente?.etapa ?? TOTAL_ETAPAS });
}

function CadastroDoacaoProvider({ rascunho, edicao = false, children }: CadastroDoacaoProviderProps) {
    const [estado, dispatch] = useReducer(
        cadastroReducer,
        rascunho,
        (doacao) => (edicao && doacao ? estadoDaEdicao(doacao) : estadoDoRascunho(doacao)),
    );
    const fotosRemovidas = useRef<string[]>([]);
    const { categorias, carregando: carregandoCategorias } = useCategorias();

    const atual = useRef(estado);
    useLayoutEffect(() => {
        atual.current = estado;
    }, [estado]);

    const criacao = useRef<Promise<Doacao | null> | null>(null);

    const categoriaEscolhida = categorias.find((categoria) => categoria.id === estado.formulario.categoriaId);
    const ehAlimento = ehCategoriaAlimentos(categoriaEscolhida?.nome);

    function contextoValidacao(formulario: FormularioDoacao) {
        const nome = categorias.find((categoria) => categoria.id === formulario.categoriaId)?.nome;
        return { ehAlimento: ehCategoriaAlimentos(nome), hoje: hojeLocal() };
    }

    async function salvar(): Promise<Doacao | null> {
        const { id, formulario } = atual.current;
        if (!id && criacao.current) return criacao.current;

        dispatch({ tipo: 'salvando' });
        const operacao = (async () => {
            try {
                const dados = rascunhoDoFormulario(formulario);
                const salva = id ? await doacoes.atualizarRascunho(id, dados) : await doacoes.criarRascunho(dados);
                dispatch({ tipo: 'salvo', doacao: salva });
                return salva;
            } catch (erro) {
                if (!id) criacao.current = null;
                dispatch({ tipo: 'falhou', ...errosDaApi(erro) });
                return null;
            }
        })();
        if (!id) criacao.current = operacao;
        return operacao;
    }

    async function salvarEdicao(): Promise<Doacao | null> {
        const { id, formulario } = atual.current;
        if (!id) return null;
        dispatch({ tipo: 'salvando' });
        try {
            const editada = await doacoes.editarDoacao(id, rascunhoDoFormulario(formulario));
            for (const fotoId of fotosRemovidas.current) {
                await doacoes.removerFoto(id, fotoId);
            }
            fotosRemovidas.current = [];
            dispatch({ tipo: 'salvo', doacao: { ...editada, fotos: formulario.fotos } });
            return editada;
        } catch (erro) {
            const { erros, erroGeral } = errosDaApi(erro);
            const [primeiro] = Object.keys(erros) as (keyof Erros)[];
            if (primeiro) dispatch({ tipo: 'irPara', etapa: etapaDoCampo(primeiro) });
            dispatch({ tipo: 'falhou', erros, erroGeral });
            return null;
        }
    }

    async function garantirRascunho(): Promise<string | null> {
        return atual.current.id ?? (await salvar())?.id ?? null;
    }

    const valor: CadastroDoacao = {
        estado,
        categorias,
        carregandoCategorias,
        categoriaEscolhida,
        ehAlimento,
        edicao,

        alterar(campos) {
            const trocouCategoria = 'categoriaId' in campos && campos.categoriaId !== atual.current.formulario.categoriaId;
            dispatch({ tipo: 'alterar', campos: trocouCategoria ? { ...campos, validade: '', naoPerecivel: false } : campos });
        },

        irParaEtapa(etapa) {
            if (etapa <= atual.current.etapaMaxima) dispatch({ tipo: 'irPara', etapa });
        },

        voltar() {
            dispatch({ tipo: 'irPara', etapa: atual.current.etapa - 1 });
        },

        async continuar() {
            const { etapa, formulario } = atual.current;
            const erros = validarEtapa(etapa, formulario, contextoValidacao(formulario));
            if (Object.keys(erros).length > 0) {
                dispatch({ tipo: 'falhou', erros });
                return false;
            }
            if (!edicao && !(await salvar())) return false;
            dispatch({ tipo: 'irPara', etapa: etapa + 1 });
            return true;
        },

        async salvarRascunho() {
            return (await salvar()) !== null;
        },

        async adicionarFotos(arquivos) {
            const { fotos } = DOACAO;
            const vagas = fotos.maximo - atual.current.formulario.fotos.length - atual.current.enviandoFotos;
            const aceitos = arquivos.filter((arquivo) =>
                (fotos.tiposPermitidos as readonly string[]).includes(arquivo.type)
                && arquivo.size <= fotos.tamanhoMaximoMb * 1024 * 1024);
            const enviar = aceitos.slice(0, Math.max(vagas, 0));

            const avisos: string[] = [];
            if (aceitos.length < arquivos.length) {
                avisos.push(`Use fotos JPG, PNG ou WEBP de até ${fotos.tamanhoMaximoMb} MB.`);
            }
            if (enviar.length < aceitos.length) {
                avisos.push(`Você pode adicionar até ${fotos.maximo} fotos.`);
            }
            if (enviar.length === 0) {
                if (avisos.length) dispatch({ tipo: 'falhou', erros: { ...atual.current.erros, fotos: avisos.join(' ') } });
                return;
            }

            dispatch({ tipo: 'enviandoFotos', quantidade: enviar.length });
            const id = await garantirRascunho();
            if (!id) {
                dispatch({ tipo: 'enviandoFotos', quantidade: -enviar.length });
                return;
            }
            for (const arquivo of enviar) {
                try {
                    dispatch({ tipo: 'fotoAdicionada', foto: await doacoes.enviarFoto(id, arquivo) });
                } catch (erro) {
                    avisos.push(erro instanceof ApiError ? (erro.campos[0]?.mensagem ?? erro.message) : ERRO_INESPERADO);
                } finally {
                    dispatch({ tipo: 'enviandoFotos', quantidade: -1 });
                }
            }
            if (avisos.length) dispatch({ tipo: 'falhou', erros: { ...atual.current.erros, fotos: avisos.join(' ') } });
        },

        async removerFoto(fotoId) {
            if (edicao) {
                fotosRemovidas.current.push(fotoId);
                dispatch({ tipo: 'alterar', campos: { fotos: atual.current.formulario.fotos.filter((foto) => foto.id !== fotoId) } });
                return;
            }
            const { id } = atual.current;
            try {
                if (id) await doacoes.removerFoto(id, fotoId);
                dispatch({ tipo: 'fotoRemovida', fotoId });
            } catch (erro) {
                dispatch({ tipo: 'falhou', erroGeral: errosDaApi(erro).erroGeral });
            }
        },

        tornarCapa(fotoId) {
            const { fotos } = atual.current.formulario;
            const capa = fotos.find((foto) => foto.id === fotoId);
            if (capa) dispatch({ tipo: 'alterar', campos: { fotos: [capa, ...fotos.filter((foto) => foto !== capa)] } });
        },

        async publicar() {
            const { formulario, sujo } = atual.current;
            const pendente = primeiraEtapaComErro(formulario, contextoValidacao(formulario));
            if (pendente) {
                dispatch({ tipo: 'irPara', etapa: pendente.etapa });
                dispatch({ tipo: 'falhou', erros: pendente.erros });
                return null;
            }

            if (edicao) return salvarEdicao();

            const id = sujo || !atual.current.id ? (await salvar())?.id : atual.current.id;
            if (!id) return null;

            dispatch({ tipo: 'salvando' });
            try {
                const publicada = await doacoes.publicarDoacao(id);
                dispatch({ tipo: 'salvo', doacao: publicada });
                return publicada;
            } catch (erro) {
                const { erros, erroGeral } = errosDaApi(erro);
                const [primeiro] = Object.keys(erros) as (keyof Erros)[];
                if (primeiro) dispatch({ tipo: 'irPara', etapa: etapaDoCampo(primeiro) });
                dispatch({ tipo: 'falhou', erros, erroGeral });
                return null;
            }
        },

        async descartar() {
            const { id } = atual.current;
            if (edicao || !id) return true;
            try {
                await doacoes.descartarRascunho(id);
                return true;
            } catch (erro) {
                dispatch({ tipo: 'falhou', erroGeral: errosDaApi(erro).erroGeral });
                return false;
            }
        },
    };

    return <CadastroDoacaoContext.Provider value={valor}>{children}</CadastroDoacaoContext.Provider>;
}

export default CadastroDoacaoProvider;
