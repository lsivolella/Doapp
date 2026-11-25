import { readdir, readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const API = (process.env.API_URL ?? 'http://localhost:8080').replace(/\/$/, '');
const SENHA = 'doapp1234';
const FOTOS = join(dirname(fileURLToPath(import.meta.url)), 'fotos');
const TIPOS_FOTO = { jpg: 'image/jpeg', webp: 'image/webp', png: 'image/png' };
const FORCAR = process.argv.includes('--forcar');

const PESSOAS = {
    maria: { tipo: 'PESSOA_FISICA', nome: 'Maria Souza', email: 'maria@doapp.dev', telefone: '31988887777', bairro: 'Savassi' },
    joao: { tipo: 'PESSOA_FISICA', nome: 'João Lima', email: 'joao@doapp.dev', telefone: '31977776666', bairro: 'Funcionários' },
    gabriela: { tipo: 'PESSOA_FISICA', nome: 'Gabriela Tido Silva', email: 'gabriela@doapp.dev', telefone: '31966665555', bairro: 'Lourdes' },
    pedro: { tipo: 'PESSOA_FISICA', nome: 'Pedro Felipe Vieira', email: 'pedro@doapp.dev', telefone: '31955554444', bairro: 'Funcionários' },
    sophia: { tipo: 'PESSOA_FISICA', nome: 'Sophia Duarte Alves', email: 'sophia@doapp.dev', telefone: '31944443333', bairro: 'Barreiro' },
    bazar: { tipo: 'INSTITUICAO', nome: 'Bazar da Paróquia São José', email: 'bazar@doapp.dev', telefone: '3133332222', bairro: 'Serra', tipoInstituicao: 'AMBAS', responsavel: 'Aparecida Moreira' },
    lar: { tipo: 'INSTITUICAO', nome: 'Lar Esperança', email: 'lar@doapp.dev', telefone: '3133221100', bairro: 'Serra', tipoInstituicao: 'RECEPTORA', responsavel: 'Irmã Teresa' },
};

const DOACOES = [
    { chave: 'berco', dono: 'maria', foto: 'berco', categoria: 'Bebê e gestante', titulo: 'Berço de madeira com colchão', descricao: 'Berço em bom estado, desmonta fácil. O colchão foi pouco usado e vai junto. Medidas: 1,30 m × 70 cm.', condicao: 'USADO_BOM', formas: ['RETIRADA_NO_LOCAL', 'PONTO_DE_ENCONTRO'], tags: ['berço', 'bebê'] },
    { chave: 'carrinho', dono: 'maria', foto: 'carrinho', categoria: 'Bebê e gestante', titulo: 'Carrinho de bebê dobrável', descricao: 'Carrinho leve, reclina em 3 posições. Tem capota e cestinho embaixo.', condicao: 'USADO_EXCELENTE', formas: ['PONTO_DE_ENCONTRO', 'A_COMBINAR'], tags: ['carrinho', 'passeio'] },
    { chave: 'casacos', dono: 'maria', foto: 'casacos', categoria: 'Roupas', titulo: 'Casacos infantis (5 peças)', descricao: 'Cinco casacos de 4 a 8 anos, lavados e sem manchas. Ótimos para o inverno.', condicao: 'USADO_EXCELENTE', formas: ['POSSO_ENTREGAR', 'A_COMBINAR'], tags: ['inverno', 'criança'] },
    { chave: 'sofa', dono: 'pedro', foto: 'sofa', categoria: 'Móveis', titulo: 'Sofá retrátil de 3 lugares', descricao: 'Sofá cinza retrátil. Tem um pequeno desgaste no braço esquerdo, mas está firme e limpo. Precisa de carro grande para buscar.', condicao: 'USADO_BOM', formas: ['RETIRADA_NO_LOCAL'], tags: ['sala', 'sofá'] },
    { chave: 'mesa', dono: 'pedro', foto: 'mesa', categoria: 'Móveis', titulo: 'Mesa de jantar com 4 cadeiras', descricao: 'Mesa branca com tampo laqueado e quatro cadeiras. Eu mesmo restaurei e está como nova.', condicao: 'RECONDICIONADO', formas: ['RETIRADA_NO_LOCAL', 'A_COMBINAR'], tags: ['cozinha', 'mesa'] },
    { chave: 'estante', dono: 'pedro', foto: 'estante', categoria: 'Móveis', titulo: 'Estante de livros com 5 prateleiras', descricao: 'Estante preta de 1,80 m com nichos. Vai desmontada, com os parafusos.', condicao: 'USADO_BOM', formas: ['RETIRADA_NO_LOCAL'], tags: ['estante', 'quarto'] },
    { chave: 'livros', dono: 'gabriela', foto: 'livros', categoria: 'Livros e material escolar', titulo: 'Livros didáticos do 5º ano', descricao: 'Coleção completa de português, matemática, ciências e história. Sem rabiscos.', condicao: 'USADO_EXCELENTE', formas: ['POSSO_ENTREGAR', 'PONTO_DE_ENCONTRO'], tags: ['escola', 'livros'] },
    { chave: 'liquidificador', dono: 'gabriela', foto: 'liquidificador', categoria: 'Eletrodomésticos', titulo: 'Liquidificador 110 V', descricao: 'Funciona perfeitamente, 3 velocidades. Troquei por um maior.', condicao: 'USADO_EXCELENTE', formas: ['PONTO_DE_ENCONTRO'], tags: ['cozinha'] },
    { chave: 'panelas', dono: 'gabriela', foto: 'panelas', categoria: 'Utensílios de cozinha', titulo: 'Kit com 5 panelas antiaderentes', descricao: 'Panelas com tampa de vidro. Uma delas tem um risquinho no fundo.', condicao: 'USADO_BOM', formas: ['A_COMBINAR'], tags: ['panelas', 'cozinha'] },
    { chave: 'bicicleta', dono: 'joao', foto: 'bicicleta', categoria: 'Esportes e lazer', titulo: 'Bicicleta infantil aro 16', descricao: 'Com rodinhas de apoio e buzina. Ideal para crianças de 4 a 6 anos.', condicao: 'USADO_BOM', formas: ['RETIRADA_NO_LOCAL', 'PONTO_DE_ENCONTRO'], tags: ['bicicleta', 'criança'] },
    { chave: 'cama', dono: 'gabriela', foto: 'jogo-de-cama', categoria: 'Cama, mesa e banho', titulo: 'Jogo de cama casal novo', descricao: 'Ganhei de presente e nunca usei. Lençol, fronhas e edredom, ainda na embalagem.', condicao: 'NOVO', formas: ['POSSO_ENTREGAR'], tags: ['cama', 'novo'] },
    { chave: 'cesta', dono: 'pedro', foto: 'cesta', categoria: 'Alimentos', titulo: 'Cesta com alimentos não perecíveis', descricao: 'Arroz, feijão, macarrão, óleo, açúcar e café. Tudo dentro da validade.', condicao: 'NOVO', formas: ['POSSO_ENTREGAR', 'A_COMBINAR'], tags: ['alimentos'], naoPerecivel: true },
];

const PEDIDOS = [
    { chave: 'roupas', dono: 'lar', categoria: 'Roupas', urgencia: 'ALTA', titulo: 'Roupas de frio para 24 crianças', descricao: 'Atendemos 24 crianças de 3 a 10 anos. Precisamos de casacos, gorros e meias para o inverno.' },
    { chave: 'enxoval', dono: 'sophia', categoria: 'Bebê e gestante', urgencia: 'ALTA', titulo: 'Enxoval para o meu bebê', descricao: 'Estou no oitavo mês e ainda não tenho berço nem carrinho. Qualquer ajuda é bem-vinda.' },
    { chave: 'moveis', dono: 'bazar', categoria: 'Móveis', urgencia: 'MEDIA', titulo: 'Móveis para famílias recomeçando', descricao: 'O bazar ajuda famílias que perderam tudo. Sofás, mesas e estantes fazem muita diferença.' },
    { chave: 'cestas', dono: 'lar', categoria: 'Alimentos', urgencia: 'ALTA', titulo: 'Cestas básicas para o mês', descricao: 'Montamos cestas para 15 famílias do bairro. Alimentos não perecíveis ajudam muito.' },
    { chave: 'material', dono: 'joao', categoria: 'Livros e material escolar', urgencia: 'MEDIA', titulo: 'Material escolar para o 5º ano', descricao: 'Meu filho começa o 5º ano e precisamos de livros e cadernos.' },
    { chave: 'fraldas', dono: 'sophia', categoria: 'Higiene e limpeza', urgencia: 'BAIXA', titulo: 'Fraldas tamanho P e M', descricao: 'Para os primeiros meses do bebê.' },
];

const esperar = (ms) => new Promise((resolver) => setTimeout(resolver, ms));

async function chamar(metodo, caminho, opcoes = {}, tentativa = 1) {
    try {
        return await chamarUmaVez(metodo, caminho, opcoes);
    } catch (erro) {
        if (erro.status !== 429 || tentativa >= 6) throw erro;
        process.stdout.write(`   (a API pediu uma pausa; tentando de novo em 20 s)\n`);
        await esperar(20_000);
        return chamar(metodo, caminho, opcoes, tentativa + 1);
    }
}

async function chamarUmaVez(metodo, caminho, { token, corpo, formulario } = {}) {
    const headers = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    let body;
    if (formulario) body = formulario;
    else if (corpo !== undefined) {
        headers['Content-Type'] = 'application/json';
        body = JSON.stringify(corpo);
    }
    const resposta = await fetch(`${API}${caminho}`, { method: metodo, headers, body });
    const texto = await resposta.text();
    const dados = texto ? JSON.parse(texto) : null;
    if (!resposta.ok) {
        const erro = new Error(`${metodo} ${caminho} → ${resposta.status}: ${dados?.mensagem ?? texto}`);
        erro.status = resposta.status;
        throw erro;
    }
    return dados;
}

async function entrar(pessoa) {
    try {
        const sessao = await chamar('POST', '/api/auth/cadastro', {
            corpo: { ...pessoa, cidade: 'Belo Horizonte', uf: 'MG', senha: SENHA },
        });
        return { ...pessoa, token: sessao.token, criada: true };
    } catch (erro) {
        if (erro.status !== 409) throw erro;
        const sessao = await chamar('POST', '/api/auth/login', { corpo: { email: pessoa.email, senha: SENHA } });
        return { ...pessoa, token: sessao.token, criada: false };
    }
}

async function publicarDoacao(conta, item, categorias) {
    const existente = await chamar('GET', '/api/doacoes/rascunho', { token: conta.token }).catch(() => null);
    if (existente?.id) await chamar('DELETE', `/api/doacoes/${existente.id}`, { token: conta.token });

    const dados = {
        titulo: item.titulo,
        descricao: item.descricao,
        categoriaId: categorias[item.categoria],
        tags: item.tags,
        condicao: item.condicao,
        formasEntrega: item.formas,
        naoPerecivel: item.naoPerecivel ?? null,
        localizacao: { bairro: conta.bairro, cidade: 'Belo Horizonte' },
    };
    const rascunho = await chamar('POST', '/api/doacoes', { token: conta.token, corpo: dados });
    const nome = (await readdir(FOTOS)).find((arquivo) => arquivo.replace(/\.\w+$/, '') === item.foto);
    const extensao = nome.split('.').pop();
    const arquivo = await readFile(join(FOTOS, nome));
    const formulario = new FormData();
    formulario.append('arquivo', new Blob([arquivo], { type: TIPOS_FOTO[extensao] }), nome);
    await chamar('POST', `/api/doacoes/${rascunho.id}/fotos`, { token: conta.token, formulario });
    return chamar('POST', `/api/doacoes/${rascunho.id}/publicar`, { token: conta.token });
}

async function conversar(contas, inicio, quemInicia, falas) {
    const conversa = await chamar('POST', '/api/conversas', { token: contas[quemInicia].token, corpo: inicio });
    for (const [quem, conteudo] of falas) {
        await chamar('POST', `/api/conversas/${conversa.id}/mensagens`, { token: contas[quem].token, corpo: { conteudo } });
    }
    return conversa;
}

async function principal() {
    console.log(`Doapp · dados de demonstração em ${API}\n`);
    await chamar('GET', '/api/categorias').catch(() => {
        throw new Error(`A API não respondeu em ${API}. Suba o projeto com "docker compose up -d" na pasta Codigo.`);
    });

    const vitrine = await chamar('GET', '/api/doacoes?limite=100');
    if (!FORCAR && vitrine.some((doacao) => doacao.titulo === 'Estante de livros com 5 prateleiras')) {
        console.log('Os dados de demonstração já existem. Nada foi criado.');
        console.log('Para começar do zero: "docker compose down -v" e "docker compose up -d" na pasta Codigo (apaga TODO o banco local).');
        return;
    }

    const categorias = Object.fromEntries((await chamar('GET', '/api/categorias')).map((c) => [c.nome, c.id]));

    console.log('1. Contas');
    const contas = {};
    for (const [chave, pessoa] of Object.entries(PESSOAS)) {
        contas[chave] = await entrar(pessoa);
        console.log(`   ${contas[chave].criada ? 'criada ' : 'já tinha'}  ${pessoa.nome.padEnd(28)} ${pessoa.email}`);
    }

    console.log('\n2. Pedidos de ajuda');
    const pedidos = {};
    for (const pedido of PEDIDOS) {
        const conta = contas[pedido.dono];
        pedidos[pedido.chave] = await chamar('POST', '/api/solicitacoes', {
            token: conta.token,
            corpo: {
                titulo: pedido.titulo,
                descricao: pedido.descricao,
                categoriaId: categorias[pedido.categoria],
                urgencia: pedido.urgencia,
                localizacao: { bairro: conta.bairro, cidade: 'Belo Horizonte' },
            },
        });
        console.log(`   ${pedido.urgencia.padEnd(5)}  ${pedido.titulo} (${conta.nome})`);
    }

    console.log('\n3. Doações com foto');
    const doacoes = {};
    for (const item of DOACOES) {
        doacoes[item.chave] = await publicarDoacao(contas[item.dono], item, categorias);
        console.log(`   ${item.titulo} (${contas[item.dono].nome})`);
    }

    console.log('\n4. Reservas');
    const pedir = (quem, doacao) => chamar('POST', `/api/doacoes/${doacoes[doacao].id}/reservas`, { token: contas[quem].token });

    const bercoSophia = await pedir('sophia', 'berco');
    await pedir('joao', 'berco');
    await chamar('POST', `/api/reservas/${bercoSophia.id}/confirmar`, { token: contas.maria.token });
    console.log('   Berço: Sophia e João pediram; Maria escolheu a Sophia (o pedido do João foi encerrado)');

    const sofaBazar = await pedir('bazar', 'sofa');
    await chamar('POST', `/api/reservas/${sofaBazar.id}/confirmar`, { token: contas.pedro.token });
    await chamar('POST', `/api/reservas/${sofaBazar.id}/receber`, { token: contas.bazar.token });
    console.log('   Sofá: entregue ao Bazar da Paróquia (doação concluída)');

    await pedir('lar', 'casacos');
    await pedir('sophia', 'carrinho');
    console.log('   Casacos e carrinho: pedidos aguardando a Maria decidir');

    const mesaBazar = await pedir('bazar', 'mesa');
    await chamar('POST', `/api/reservas/${mesaBazar.id}/confirmar`, { token: contas.pedro.token });
    console.log('   Mesa: reservada para o Bazar da Paróquia');

    console.log('\n5. Conversas');
    await conversar(contas, { reservaId: bercoSophia.id }, 'sophia', [
        ['sophia', 'Oi, Maria! Muito obrigada por escolher meu pedido. Estou no oitavo mês e o berço vai ajudar demais.'],
        ['maria', 'Que bom, Sophia! Fico feliz. Você consegue buscar no sábado de manhã?'],
        ['sophia', 'Consigo sim! Pode ser na praça da Savassi, perto da padaria, às 10h?'],
        ['maria', 'Combinado! Vou levar o colchão junto.'],
    ]);
    await conversar(contas, { doacaoId: doacoes.carrinho.id }, 'joao', [
        ['joao', 'Oi, Maria! O carrinho ainda está disponível? Ele fecha fácil para levar no ônibus?'],
    ]);
    await conversar(contas, { solicitacaoId: pedidos.roupas.id }, 'gabriela', [
        ['gabriela', 'Olá! Tenho algumas roupas de frio de criança aqui em casa. De que tamanhos vocês mais precisam?'],
        ['lar', 'Que bom, Gabriela! Os tamanhos 6 e 8 são os que mais faltam. Podemos buscar na quinta.'],
    ]);
    await conversar(contas, { reservaId: sofaBazar.id }, 'bazar', [
        ['bazar', 'Pedro, o sofá chegou e já foi para uma família que estava recomeçando. Muito obrigada!'],
        ['pedro', 'Que notícia boa! Fico feliz que ajudou.'],
    ]);
    console.log('   4 conversas criadas (a Maria tem mensagens não lidas)');

    const sugestoes = await chamar('GET', '/api/combinacoes', { token: contas.sophia.token }).catch(() => []);

    console.log('\nPronto! Abra http://localhost:5173 e entre com uma das contas (senha para todas: doapp1234):');
    console.log('   maria@doapp.dev     doadora: pedidos recebidos, reserva confirmada e mensagens novas');
    console.log('   sophia@doapp.dev    gestante: reserva do berço, conversa e sugestões do match');
    console.log('   pedro@doapp.dev     doa móveis: sofá entregue e mesa reservada');
    console.log('   bazar@doapp.dev     instituição: sofá recebido e pedido de móveis');
    console.log('   lar@doapp.dev       instituição: pedidos urgentes e conversa com a Gabriela');
    console.log('   gabriela@doapp.dev  doadora: livros, cozinha e cama');
    console.log('   joao@doapp.dev      pediu o berço (encerrado) e conversa sobre o carrinho');
    console.log(`\nSugestões do match para a Sophia agora: ${sugestoes.length}`);
}

principal().catch((erro) => {
    console.error(`\nNão foi possível terminar: ${erro.message}`);
    process.exitCode = 1;
});
