import { LoaderCircle } from 'lucide-react';

import ChipGroup from '@/components/ChipGroup';
import TextArea from '@/components/Field/TextArea';
import TextField from '@/components/Field/TextField';
import FieldGroup from '@/components/Field/FieldGroup';
import OptionCard from '@/components/OptionCard';
import TagInput from '@/components/TagInput';
import Toggle from '@/components/Toggle';
import { DOACAO } from '@/config/doacao';
import { CONDICOES } from '@/types/doacao';

import { sugestoesDeTags } from '../sugestoesTags';
import { useCadastroDoacao } from '../useCadastroDoacao';
import { hojeLocal } from '../validacao';

function EtapaDetalhes() {
    const { estado, alterar, categorias, carregandoCategorias, categoriaEscolhida, ehAlimento } = useCadastroDoacao();
    const { formulario, erros } = estado;

    return (
        <div className='flex flex-col gap-8'>
            <TextField
                label='Nome do item'
                placeholder='Ex.: Cachecol vermelho'
                value={formulario.titulo}
                onChange={(evento) => alterar({ titulo: evento.target.value })}
                maxLength={DOACAO.tituloMaximo}
                showCounter
                autoComplete='off'
                error={erros.titulo}
            />

            {carregandoCategorias ? (
                <p role='status' className='flex items-center gap-2 text-body text-muted'>
                    <LoaderCircle size={18} className='animate-spin' aria-hidden />
                    Carregando categorias…
                </p>
            ) : (
                <ChipGroup
                    legend='Categoria'
                    hint='Escolha a categoria principal.'
                    name='categoria'
                    options={categorias.map((categoria) => ({ value: categoria.id, label: categoria.nome }))}
                    value={formulario.categoriaId}
                    onChange={(categoriaId) => alterar({ categoriaId })}
                    error={erros.categoriaId}
                />
            )}

            {ehAlimento && (
                <section aria-label='Validade' className='flex flex-col gap-4 rounded-card bg-highlight-soft p-4'>
                    <Toggle
                        label='Não perecível'
                        description='Ligue para itens que não estragam, como grãos e enlatados lacrados.'
                        checked={formulario.naoPerecivel}
                        onChange={(naoPerecivel) => alterar({ naoPerecivel, ...(naoPerecivel && { validade: '' }) })}
                    />
                    <TextField
                        type='date'
                        label='Data de validade'
                        hint={formulario.naoPerecivel ? 'Não é preciso informar para itens não perecíveis.' : 'Alimentos perecíveis precisam da validade.'}
                        min={hojeLocal()}
                        value={formulario.validade}
                        onChange={(evento) => alterar({ validade: evento.target.value })}
                        disabled={formulario.naoPerecivel}
                        error={erros.validade}
                    />
                </section>
            )}

            <FieldGroup legend='Condição' error={erros.condicao} className='grid gap-3 sm:grid-cols-2'>
                {CONDICOES.map((opcao) => (
                    <OptionCard
                        key={opcao.valor}
                        type='radio'
                        name='condicao'
                        value={opcao.valor}
                        title={opcao.rotulo}
                        description={opcao.descricao}
                        checked={formulario.condicao === opcao.valor}
                        onChange={() => alterar({ condicao: opcao.valor })}
                    />
                ))}
            </FieldGroup>

            <TextArea
                label='Descrição'
                placeholder='Conte como ele é, o tamanho e se tem algum detalhe ou defeito.'
                value={formulario.descricao}
                onChange={(evento) => alterar({ descricao: evento.target.value })}
                maxLength={DOACAO.descricaoMaximo}
                showCounter
                error={erros.descricao}
            />

            <TagInput
                label='Tags'
                hint='Palavras que descrevem o item. Aperte Enter para adicionar.'
                placeholder='Digite uma tag…'
                value={formulario.tags}
                onChange={(tags) => alterar({ tags })}
                max={DOACAO.tagsMaximo}
                minLength={DOACAO.tagMinimo}
                maxLength={DOACAO.tagMaximo}
                suggestions={sugestoesDeTags(categoriaEscolhida?.nome)}
                error={erros.tags}
            />
        </div>
    );
}

export default EtapaDetalhes;
