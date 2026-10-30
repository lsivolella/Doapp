import { useState, type FormEvent } from 'react';

import Button from '@/components/Button/Button';
import ErroGeral from '@/features/autenticacao/ErroGeral';
import { useAutenticacao } from '@/features/autenticacao/useAutenticacao';
import { ApiError } from '@/services/api';
import * as contaService from '@/services/conta';

function Conta() {
    const { usuario, sair } = useAutenticacao();
    const [mensagem, setMensagem] = useState<string | null>(null);
    const [nome, setNome] = useState(usuario?.nome ?? '');
    const [telefone, setTelefone] = useState(usuario?.telefone ?? '');
    const [bairro, setBairro] = useState(usuario?.localizacao.bairro ?? '');
    const [cidade, setCidade] = useState(usuario?.localizacao.cidade ?? '');
    const [uf, setUf] = useState(usuario?.localizacao.uf ?? '');
    const [responsavel, setResponsavel] = useState(usuario?.instituicao?.responsavel ?? '');
    const [tipoInstituicao, setTipoInstituicao] = useState(usuario?.instituicao?.tipoInstituicao ?? 'AMBAS');
    const [cnpj, setCnpj] = useState(usuario?.instituicao?.cnpj ?? '');
    const [senhaAtual, setSenhaAtual] = useState('');
    const [novaSenha, setNovaSenha] = useState('');
    const [confirmacao, setConfirmacao] = useState('');

    if (!usuario) return null;
    const usuarioAtual = usuario;

    async function salvar(evento: FormEvent) {
        evento.preventDefault();
        setMensagem(null);
        try {
            await contaService.atualizar({
                nome, telefone, bairro, cidade, uf,
                ...(usuarioAtual.tipo === 'INSTITUICAO' ? { responsavel, tipoInstituicao, cnpj } : {}),
            });
            setMensagem('Dados atualizados com sucesso.');
        } catch (erro) {
            setMensagem(erro instanceof ApiError ? erro.message : 'Não foi possível atualizar sua conta.');
        }
    }

    async function trocarSenha(evento: FormEvent) {
        evento.preventDefault();
        try {
            await contaService.alterarSenha(senhaAtual, novaSenha);
            setSenhaAtual('');
            setNovaSenha('');
            setMensagem('Senha alterada. As outras sessões foram encerradas.');
        } catch (erro) {
            setMensagem(erro instanceof ApiError ? erro.message : 'Não foi possível alterar sua senha.');
        }
    }

    async function excluir() {
        if (confirmacao !== 'EXCLUIR') return;
        try {
            await contaService.excluir();
            await sair();
        } catch (erro) {
            setMensagem(erro instanceof ApiError ? erro.message : 'Não foi possível excluir sua conta.');
        }
    }

    return (
        <main className='container-pagina mx-auto max-w-2xl space-y-8 py-8'>
            <h1 className='text-title-1'>Minha conta</h1>
            {mensagem && <ErroGeral mensagem={mensagem} />}
            <form onSubmit={salvar} className='flex flex-col gap-4 rounded-2xl bg-surface p-6'>
                <h2 className='text-section'>Dados da conta</h2>
                <label>Nome<input value={nome} onChange={(e) => setNome(e.target.value)} required /></label>
                <label>Telefone<input value={telefone} onChange={(e) => setTelefone(e.target.value)} required /></label>
                <label>Bairro<input value={bairro} onChange={(e) => setBairro(e.target.value)} required /></label>
                <label>Cidade<input value={cidade} onChange={(e) => setCidade(e.target.value)} required /></label>
                <label>UF<input value={uf} onChange={(e) => setUf(e.target.value)} required /></label>
                {usuarioAtual.tipo === 'INSTITUICAO' && <>
                    <label>Responsável<input value={responsavel} onChange={(e) => setResponsavel(e.target.value)} required /></label>
                    <label>Tipo de instituição<select value={tipoInstituicao} onChange={(e) => setTipoInstituicao(e.target.value as typeof tipoInstituicao)}>
                        <option value='DOADORA'>Doadora</option><option value='RECEPTORA'>Receptora</option><option value='AMBAS'>Ambas</option>
                    </select></label>
                    <label>CNPJ (opcional)<input value={cnpj} onChange={(e) => setCnpj(e.target.value)} /></label>
                </>}
                <Button type='submit'>Salvar alterações</Button>
            </form>
            <form onSubmit={trocarSenha} className='flex flex-col gap-4 rounded-2xl bg-surface p-6'>
                <h2 className='text-section'>Alterar senha</h2>
                <input type='password' placeholder='Senha atual' value={senhaAtual} onChange={(e) => setSenhaAtual(e.target.value)} required />
                <input type='password' placeholder='Nova senha' value={novaSenha} onChange={(e) => setNovaSenha(e.target.value)} minLength={8} required />
                <Button type='submit'>Alterar senha</Button>
            </form>
            <section className='flex flex-col gap-4 rounded-2xl border border-red-300 bg-surface p-6'>
                <h2 className='text-section text-red-700'>Excluir conta</h2>
                <p>Essa ação desativa sua conta. Para confirmar, digite EXCLUIR.</p>
                <input value={confirmacao} onChange={(e) => setConfirmacao(e.target.value)} placeholder='EXCLUIR' />
                <Button type='button' onClick={excluir} disabled={confirmacao !== 'EXCLUIR'}>Excluir minha conta</Button>
            </section>
        </main>
    );
}

export default Conta;
