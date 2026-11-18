import { CircleCheck, TriangleAlert } from 'lucide-react';
import { useState, type FormEvent, type ReactNode } from 'react';
import { useNavigate } from 'react-router';

import Button from '@/components/Button/Button';
import ChipGroup from '@/components/ChipGroup';
import CepField from '@/components/Field/CepField';
import PasswordField from '@/components/Field/PasswordField';
import TextField from '@/components/Field/TextField';
import PageHeader from '@/components/PageHeader';
import ErroGeral from '@/features/autenticacao/ErroGeral';
import { useAutenticacao } from '@/features/autenticacao/useAutenticacao';
import LayoutConta from '@/features/conta/LayoutConta';
import CampoCnpj from '@/features/instituicao/CampoCnpj';
import StatusVerificacao from '@/features/instituicao/StatusVerificacao';
import NotificacoesNoCelular from '@/features/push/NotificacoesNoCelular';
import { ApiError } from '@/services/api';
import * as contaService from '@/services/conta';
import { TIPOS_INSTITUICAO, type TipoInstituicao, type Usuario } from '@/types/autenticacao';

type Retorno = { tipo: 'sucesso' | 'erro'; mensagem: string; erro?: ApiError } | null;

function falha(erro: unknown, padrao: string): Retorno {
    if (erro instanceof ApiError) return { tipo: 'erro', mensagem: erro.message, erro };
    return { tipo: 'erro', mensagem: padrao };
}

function Aviso({ retorno }: { retorno: Retorno }) {
    if (!retorno) return null;
    if (retorno.tipo === 'erro') return <ErroGeral mensagem={retorno.mensagem} />;
    return (
        <p role='status' className='flex items-center gap-3 rounded-card bg-sage-soft p-4 text-body text-foreground'>
            <CircleCheck size={18} className='shrink-0 text-sage' aria-hidden />
            {retorno.mensagem}
        </p>
    );
}

function Secao({ id, titulo, descricao, children, perigo = false }: {
    id: string; titulo: string; descricao?: string; children: ReactNode; perigo?: boolean;
}) {
    return (
        <section
            aria-labelledby={id}
            className={`flex flex-col gap-5 rounded-painel bg-surface p-6 shadow-card md:p-8 ${perigo ? 'border-[1.5px] border-danger/40' : ''}`}
        >
            <div className='flex flex-col gap-1'>
                <h2 id={id} className={`font-display text-title-3 font-semibold ${perigo ? 'text-danger' : ''}`}>{titulo}</h2>
                {descricao && <p className='text-body text-muted'>{descricao}</p>}
            </div>
            {children}
        </section>
    );
}

function DadosConta({ usuario }: { usuario: Usuario }) {
    const { atualizarUsuario } = useAutenticacao();
    const instituicao = usuario.tipo === 'INSTITUICAO';
    const [nome, setNome] = useState(usuario.nome);
    const [telefone, setTelefone] = useState(usuario.telefone);
    const [bairro, setBairro] = useState(usuario.localizacao.bairro);
    const [cidade, setCidade] = useState(usuario.localizacao.cidade);
    const [uf, setUf] = useState(usuario.localizacao.uf ?? '');
    const [responsavel, setResponsavel] = useState(usuario.instituicao?.responsavel ?? '');
    const [tipoInstituicao, setTipoInstituicao] = useState<TipoInstituicao>(usuario.instituicao?.tipoInstituicao ?? 'RECEPTORA');
    const [cnpj, setCnpj] = useState(usuario.instituicao?.cnpj ?? '');
    const [salvando, setSalvando] = useState(false);
    const [retorno, setRetorno] = useState<Retorno>(null);
    const erro = (campo: string) => retorno?.erro?.erroDoCampo(campo);

    async function salvar(evento: FormEvent) {
        evento.preventDefault();
        setSalvando(true);
        setRetorno(null);
        try {
            const atualizado = await contaService.atualizar({
                nome, telefone, bairro, cidade, uf,
                ...(instituicao && { tipoInstituicao, responsavel, cnpj: cnpj.trim() || undefined }),
            });
            atualizarUsuario(atualizado);
            setRetorno({ tipo: 'sucesso', mensagem: 'Seus dados foram atualizados.' });
        } catch (e) {
            setRetorno(falha(e, 'Não foi possível salvar seus dados. Tente de novo.'));
        } finally {
            setSalvando(false);
        }
    }

    return (
        <Secao id='titulo-dados' titulo='Seus dados' descricao='Seu e-mail não pode ser alterado por aqui.'>
            <form noValidate onSubmit={salvar} className='flex flex-col gap-5'>
                <TextField label={instituicao ? 'Nome da instituição' : 'Nome'} value={nome} onChange={(e) => setNome(e.target.value)} error={erro('nome')} autoComplete='name' required />
                {instituicao && (
                    <>
                        <TextField label='Responsável' value={responsavel} onChange={(e) => setResponsavel(e.target.value)} error={erro('responsavel') ?? erro('dadosDaInstituicaoValidos')} required />
                        <ChipGroup
                            legend='A instituição'
                            name='tipoInstituicao'
                            options={TIPOS_INSTITUICAO}
                            value={tipoInstituicao}
                            onChange={(valor) => setTipoInstituicao(valor as TipoInstituicao)}
                            error={erro('tipoInstituicao')}
                        />
                        <CampoCnpj value={cnpj} onChange={setCnpj} error={erro('cnpj')} />
                        {usuario.instituicao && <StatusVerificacao instituicao={usuario.instituicao} />}
                    </>
                )}
                <TextField label='Telefone com DDD' type='tel' value={telefone} onChange={(e) => setTelefone(e.target.value)} error={erro('telefone')} autoComplete='tel' required />
                <CepField
                    onEncontrar={(endereco) => {
                        if (endereco.bairro) setBairro(endereco.bairro);
                        setCidade(endereco.cidade);
                        setUf(endereco.uf);
                    }}
                />
                <div className='grid gap-5 md:grid-cols-[1fr_1fr_6rem]'>
                    <TextField label='Bairro' value={bairro} onChange={(e) => setBairro(e.target.value)} error={erro('bairro')} required />
                    <TextField label='Cidade' value={cidade} onChange={(e) => setCidade(e.target.value)} error={erro('cidade')} required />
                    <TextField label='UF' value={uf} onChange={(e) => setUf(e.target.value.toUpperCase())} error={erro('uf')} maxLength={2} required />
                </div>
                <Aviso retorno={retorno} />
                <Button type='submit' variant='dark' loading={salvando} className='self-start'>Salvar alterações</Button>
            </form>
        </Secao>
    );
}

function TrocaSenha() {
    const [senhaAtual, setSenhaAtual] = useState('');
    const [novaSenha, setNovaSenha] = useState('');
    const [salvando, setSalvando] = useState(false);
    const [retorno, setRetorno] = useState<Retorno>(null);
    const erro = (campo: string) => retorno?.erro?.erroDoCampo(campo);

    async function trocar(evento: FormEvent) {
        evento.preventDefault();
        setSalvando(true);
        setRetorno(null);
        try {
            await contaService.alterarSenha(senhaAtual, novaSenha);
            setSenhaAtual('');
            setNovaSenha('');
            setRetorno({ tipo: 'sucesso', mensagem: 'Senha alterada. As sessões em outros aparelhos foram encerradas.' });
        } catch (e) {
            setRetorno(falha(e, 'Não foi possível alterar sua senha. Tente de novo.'));
        } finally {
            setSalvando(false);
        }
    }

    return (
        <Secao id='titulo-senha' titulo='Alterar senha'>
            <form noValidate onSubmit={trocar} className='flex flex-col gap-5'>
                <PasswordField label='Senha atual' value={senhaAtual} onChange={(e) => setSenhaAtual(e.target.value)} error={erro('senhaAtual')} autoComplete='current-password' required />
                <PasswordField label='Nova senha' hint='Pelo menos 8 caracteres.' value={novaSenha} onChange={(e) => setNovaSenha(e.target.value)} error={erro('novaSenha')} autoComplete='new-password' required />
                <Aviso retorno={retorno} />
                <Button type='submit' variant='outline' loading={salvando} className='self-start'>Alterar senha</Button>
            </form>
        </Secao>
    );
}

function ExclusaoConta() {
    const { sair } = useAutenticacao();
    const navigate = useNavigate();
    const [confirmacao, setConfirmacao] = useState('');
    const [excluindo, setExcluindo] = useState(false);
    const [retorno, setRetorno] = useState<Retorno>(null);
    const confirmado = confirmacao.trim() === 'EXCLUIR';

    async function excluir(evento: FormEvent) {
        evento.preventDefault();
        if (!confirmado) return;
        setExcluindo(true);
        setRetorno(null);
        try {
            await contaService.excluir();
            await sair();
            navigate('/', { replace: true });
        } catch (e) {
            setRetorno(falha(e, 'Não foi possível excluir sua conta. Tente de novo.'));
            setExcluindo(false);
        }
    }

    return (
        <Secao id='titulo-excluir' titulo='Excluir conta' perigo
            descricao='Sua conta é desativada e você sai do Doapp. Suas doações e pedidos deixam de aparecer para os outros.'>
            <form noValidate onSubmit={excluir} className='flex flex-col gap-5'>
                <TextField label='Para confirmar, digite EXCLUIR' value={confirmacao} onChange={(e) => setConfirmacao(e.target.value)} autoComplete='off' />
                <Aviso retorno={retorno} />
                <button
                    type='submit'
                    disabled={!confirmado || excluindo}
                    className='inline-flex min-h-12 items-center gap-2 self-start rounded-full bg-danger px-6 text-label font-semibold text-background transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-40'
                >
                    <TriangleAlert size={18} aria-hidden />
                    {excluindo ? 'Excluindo…' : 'Excluir minha conta'}
                </button>
            </form>
        </Secao>
    );
}

function Conta() {
    const { usuario } = useAutenticacao();
    if (!usuario) return null;

    return (
        <LayoutConta>
            <div className='flex max-w-3xl flex-col gap-8 pb-8'>
                <PageHeader eyebrow='Sua conta' title={<>Dados da <strong>conta</strong></>} subtitle='Atualize seus dados, troque a senha ou exclua sua conta.' />
                <DadosConta usuario={usuario} />
                <NotificacoesNoCelular />
                <TrocaSenha />
                <ExclusaoConta />
            </div>
        </LayoutConta>
    );
}

export default Conta;
