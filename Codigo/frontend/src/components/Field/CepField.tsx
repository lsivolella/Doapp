import { useEffect, useEffectEvent, useState } from 'react';

import { buscarCep, digitosCep, formatarCep, type BuscaCep, type EnderecoCep } from '@/services/cep';

import TextField from './TextField';

interface CepFieldProps {
    onEncontrar: (endereco: EnderecoCep) => void;
    hint?: string;
}

function mensagem(busca: BuscaCep | null) {
    if (!busca || busca.tipo === 'nao-encontrado') return undefined;
    if (busca.tipo === 'indisponivel') return 'Não conseguimos buscar o CEP agora. Preencha o bairro e a cidade abaixo.';
    const { bairro, cidade, uf } = busca.endereco;
    return bairro
        ? `Encontramos: ${bairro}, ${cidade} - ${uf}. Se precisar, corrija abaixo.`
        : `Encontramos: ${cidade} - ${uf}. Agora informe o seu bairro abaixo.`;
}

function CepField({ onEncontrar, hint = 'Digite o CEP para preencher o bairro e a cidade. Ele não aparece para ninguém.' }: CepFieldProps) {
    const [texto, setTexto] = useState('');
    const [resultado, setResultado] = useState<{ cep: string; busca: BuscaCep } | null>(null);
    const cep = digitosCep(texto);
    const completo = cep.length === 8;
    const busca = completo && resultado?.cep === cep ? resultado.busca : null;
    const buscando = completo && !busca;
    const avisarEncontrado = useEffectEvent((endereco: EnderecoCep) => onEncontrar(endereco));

    useEffect(() => {
        if (!completo) return;
        const controle = new AbortController();
        buscarCep(cep, controle.signal)
            .then((resposta) => {
                setResultado({ cep, busca: resposta });
                if (resposta.tipo === 'encontrado') avisarEncontrado(resposta.endereco);
            })
            .catch(() => undefined);
        return () => controle.abort();
    }, [cep, completo]);

    return (
        <TextField
            label='CEP'
            optional
            name='cep'
            inputMode='numeric'
            autoComplete='postal-code'
            placeholder='00000-000'
            value={formatarCep(texto)}
            onChange={(evento) => setTexto(evento.target.value)}
            error={busca?.tipo === 'nao-encontrado' ? 'Não encontramos esse CEP. Confira os números ou preencha o bairro e a cidade.' : undefined}
            hint={buscando ? 'Buscando o CEP…' : mensagem(busca) ?? hint}
        />
    );
}

export default CepField;
