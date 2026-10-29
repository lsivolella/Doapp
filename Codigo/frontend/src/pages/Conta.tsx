import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router';
import { ApiError } from '@/services/api';
import { alterarSenha, atualizar, buscarAtual, cadastrar, entrar, excluir, sair, type Endereco, type Instituicao, type TipoInstituicao } from '@/services/instituicoes';

const vazio: Endereco = { logradouro: '', numero: '', complemento: '', bairro: '', cidade: '', estado: '', cep: '' };
const textoErro = (e: unknown) => e instanceof ApiError ? e.message : 'Não foi possível concluir a operação.';

function EnderecoForm({ endereco, mudar }: { endereco: Endereco; mudar: (campo: keyof Endereco, valor: string) => void }) {
  return <fieldset className="grid gap-3"><legend className="font-semibold">Endereço</legend>
    {(['logradouro', 'numero', 'complemento', 'bairro', 'cidade', 'estado', 'cep'] as const).map((campo) =>
      <label key={campo}>{campo[0].toUpperCase() + campo.slice(1)}<input required={campo !== 'complemento'} value={endereco[campo]} onChange={(e) => mudar(campo, e.target.value)} /></label>)}
  </fieldset>;
}

function Conta() {
  const [conta, setConta] = useState<Instituicao | null>(null);
  const [cadastro, setCadastro] = useState(false);
  const [codigo, setCodigo] = useState('');
  const [senha, setSenha] = useState('');
  const [responsavel, setResponsavel] = useState('');
  const [tipo, setTipo] = useState<TipoInstituicao>('AMBAS');
  const [cnpj, setCnpj] = useState('');
  const [endereco, setEndereco] = useState(vazio);
  const [mensagem, setMensagem] = useState('');
  const [senhaAtual, setSenhaAtual] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmacao, setConfirmacao] = useState('');

  useEffect(() => { buscarAtual().then(setConta).catch(() => undefined); }, []);
  const mudarEndereco = (campo: keyof Endereco, valor: string) => setEndereco((atual) => ({ ...atual, [campo]: valor }));

  async function autenticar(e: FormEvent) {
    e.preventDefault(); setMensagem('');
    try {
      if (cadastro) {
        const novaConta = await cadastrar({ tipo, responsavel, cnpj, endereco, senha });
        setConta(novaConta); setMensagem(`Cadastro concluído. Seu código de acesso é ${novaConta.codigo}.`);
      } else setConta(await entrar(Number(codigo), senha));
    } catch (erro) { setMensagem(textoErro(erro)); }
  }
  async function salvar(e: FormEvent) {
    e.preventDefault();
    try {
      setConta(await atualizar({ tipo, responsavel: responsavel || conta!.responsavel, cnpj, endereco: endereco.logradouro ? endereco : conta!.endereco }));
      setMensagem('Dados atualizados com sucesso.');
    } catch (erro) { setMensagem(textoErro(erro)); }
  }
  async function trocarSenha(e: FormEvent) {
    e.preventDefault();
    try { await alterarSenha(senhaAtual, novaSenha); setSenhaAtual(''); setNovaSenha(''); setMensagem('Senha alterada com sucesso.'); }
    catch (erro) { setMensagem(textoErro(erro)); }
  }
  async function remover() {
    if (confirmacao !== 'EXCLUIR') return;
    try { await excluir(); sair(); setConta(null); setMensagem('Conta excluída.'); }
    catch (erro) { setMensagem(textoErro(erro)); }
  }

  if (!conta) return <section className="mx-auto mt-10 max-w-2xl rounded-2xl bg-surface p-8 shadow-sm">
    <Link to="/" className="text-sm text-accent">← Voltar</Link>
    <h1 className="mt-4 text-3xl font-bold">{cadastro ? 'Cadastre sua instituição' : 'Acessar minha conta'}</h1>
    <form onSubmit={autenticar} className="mt-6 grid gap-4">
      {cadastro && <><label>Responsável<input required value={responsavel} onChange={(e) => setResponsavel(e.target.value)} /></label>
        <label>Tipo<select value={tipo} onChange={(e) => setTipo(e.target.value as TipoInstituicao)}><option value="DOADORA">Doadora</option><option value="RECEPTORA">Receptora</option><option value="AMBAS">Ambas</option></select></label>
        <label>CNPJ (opcional)<input value={cnpj} onChange={(e) => setCnpj(e.target.value)} /></label><EnderecoForm endereco={endereco} mudar={mudarEndereco} /></>}
      {!cadastro && <label>Código<input required type="number" value={codigo} onChange={(e) => setCodigo(e.target.value)} /></label>}
      <label>Senha<input required minLength={8} type="password" value={senha} onChange={(e) => setSenha(e.target.value)} /></label><button type="submit">{cadastro ? 'Criar conta' : 'Entrar'}</button>
    </form>
    {mensagem && <p className="mt-4 text-accent" role="alert">{mensagem}</p>}
    <button className="mt-5 text-sm text-accent" onClick={() => setCadastro(!cadastro)}>{cadastro ? 'Já tenho uma conta' : 'Quero me cadastrar'}</button>
  </section>;

  return <section className="mx-auto mt-10 max-w-2xl space-y-8">
    <div className="rounded-2xl bg-surface p-8 shadow-sm"><h1 className="text-3xl font-bold">Minha conta</h1><p className="mt-2 text-muted">Código de acesso: <strong>{conta.codigo}</strong></p>
      <form onSubmit={salvar} className="mt-6 grid gap-4"><label>Responsável<input required value={responsavel || conta.responsavel} onChange={(e) => setResponsavel(e.target.value)} /></label>
        <label>Tipo<select value={tipo || conta.tipo} onChange={(e) => setTipo(e.target.value as TipoInstituicao)}><option value="DOADORA">Doadora</option><option value="RECEPTORA">Receptora</option><option value="AMBAS">Ambas</option></select></label>
        <label>CNPJ (opcional)<input value={cnpj || conta.cnpj || ''} onChange={(e) => setCnpj(e.target.value)} /></label><EnderecoForm endereco={endereco.logradouro ? endereco : conta.endereco} mudar={mudarEndereco} /><button type="submit">Salvar alterações</button></form>
      {mensagem && <p className="mt-4 text-accent" role="alert">{mensagem}</p>}</div>
    <div className="rounded-2xl bg-surface p-8 shadow-sm"><h2 className="text-xl font-bold">Alterar senha</h2><form onSubmit={trocarSenha} className="mt-4 grid gap-4"><input required type="password" placeholder="Senha atual" value={senhaAtual} onChange={(e) => setSenhaAtual(e.target.value)} /><input required minLength={8} type="password" placeholder="Nova senha" value={novaSenha} onChange={(e) => setNovaSenha(e.target.value)} /><button type="submit">Alterar senha</button></form></div>
    <div className="rounded-2xl border border-red-300 bg-surface p-8"><h2 className="text-xl font-bold text-red-700">Excluir conta</h2><p className="mt-2">Essa ação remove seus dados e não pode ser desfeita.</p><input className="mt-4" placeholder="Digite EXCLUIR" value={confirmacao} onChange={(e) => setConfirmacao(e.target.value)} /><button className="mt-4 bg-red-700 text-white" disabled={confirmacao !== 'EXCLUIR'} onClick={remover}>Excluir minha conta</button></div>
  </section>;
}
export default Conta;
