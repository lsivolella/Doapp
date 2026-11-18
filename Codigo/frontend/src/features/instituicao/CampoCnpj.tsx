import { useEffect, useState } from 'react';

import TextField from '@/components/Field/TextField';

import { CNPJ_INVALIDO, cnpjValido, consultarCnpj, digitosCnpj, formatarCnpj, type ConsultaCnpj } from './cnpj';

interface CampoCnpjProps {
    value: string;
    onChange: (valor: string) => void;
    error?: string;
    name?: string;
}

function mensagemDaConsulta(consulta: ConsultaCnpj | null) {
    if (!consulta) return undefined;
    if (consulta.tipo === 'indisponivel') return 'Não conseguimos conferir agora. Pode seguir: tentamos de novo depois.';
    if (consulta.tipo === 'nao-encontrado') return undefined;
    return consulta.ativa
        ? `Encontramos: ${consulta.razaoSocial}. Sua instituição vai ganhar o selo de verificada.`
        : `Encontramos: ${consulta.razaoSocial}, mas o CNPJ não está ativo na Receita. A conta funciona, só sem o selo.`;
}

function CampoCnpj({ value, onChange, error, name = 'cnpj' }: CampoCnpjProps) {
    const [resultado, setResultado] = useState<{ cnpj: string; consulta: ConsultaCnpj } | null>(null);
    const digitos = digitosCnpj(value);
    const completo = digitos.length === 14;
    const valido = completo && cnpjValido(digitos);
    const consulta = valido && resultado?.cnpj === digitos ? resultado.consulta : null;
    const conferindo = valido && !consulta;

    useEffect(() => {
        if (!valido) return;
        const controle = new AbortController();
        consultarCnpj(digitos, controle.signal)
            .then((resposta) => setResultado({ cnpj: digitos, consulta: resposta }))
            .catch(() => undefined);
        return () => controle.abort();
    }, [digitos, valido]);

    const erroLocal = completo && !valido
        ? CNPJ_INVALIDO
        : consulta?.tipo === 'nao-encontrado'
            ? 'Não encontramos esse CNPJ na Receita Federal. Confira os números.'
            : undefined;

    return (
        <TextField
            label='CNPJ'
            optional
            name={name}
            inputMode='numeric'
            placeholder='00.000.000/0000-00'
            value={formatarCnpj(value)}
            onChange={(evento) => onChange(digitosCnpj(evento.target.value))}
            error={error ?? erroLocal}
            hint={conferindo ? 'Conferindo na Receita Federal…' : mensagemDaConsulta(consulta) ?? 'Com o CNPJ ativo, sua instituição ganha o selo de verificada.'}
        />
    );
}

export default CampoCnpj;
