import type { Categoria } from '@/services/categorias';

/**
 * Exemplos de itens de cada categoria, mostrados abaixo da lista. No teste de
 * usabilidade, ninguém associou "cobertor" a "Cama, mesa e banho", e a
 * bicicleta ficou entre "Brinquedos" e "Outros".
 */
const EXEMPLOS: Record<string, string> = {
  'Acessórios': 'bolsas, cachecóis, bonés, cintos, bijuterias',
  'Alimentos': 'cestas básicas, grãos, enlatados, leite em pó',
  'Bebê e gestante': 'carrinhos, berços, enxoval, roupas de bebê, banheiras',
  'Brinquedos': 'bonecas, carrinhos de brinquedo, jogos, pelúcias, blocos de montar',
  'Calçados': 'tênis, sandálias, botas, chinelos',
  'Cama, mesa e banho': 'lençóis, cobertores, edredons, travesseiros, toalhas',
  'Eletrodomésticos': 'geladeiras, fogões, micro-ondas, máquinas de lavar, ventiladores',
  'Eletrônicos': 'celulares, computadores, televisões, carregadores, fones',
  'Esportes e lazer': 'bicicletas, bolas, patins, skates, barracas de camping',
  'Higiene e limpeza': 'fraldas, sabonetes, absorventes, produtos de limpeza',
  'Livros e material escolar': 'livros, cadernos, mochilas, estojos, apostilas',
  'Móveis': 'sofás, mesas, cadeiras, camas, guarda-roupas, estantes',
  'Outros': 'o que não se encaixa nas outras categorias',
  'Roupas': 'casacos, calças, camisetas, vestidos, uniformes',
  'Utensílios de cozinha': 'panelas, pratos, copos, talheres, potes',
};

/** Palavras do nome do item que indicam a categoria (sem acento, no singular). */
const PALAVRAS: Record<string, string[]> = {
  'Alimentos': ['arroz', 'feijao', 'cesta basica', 'macarrao', 'leite', 'alimento', 'comida'],
  'Bebê e gestante': ['berco', 'carrinho de bebe', 'enxoval', 'bebe', 'gestante', 'mamadeira', 'banheira'],
  'Brinquedos': ['boneca', 'brinquedo', 'pelucia', 'quebra-cabeca', 'lego', 'jogo de tabuleiro'],
  'Calçados': ['tenis', 'sandalia', 'bota', 'chinelo', 'sapato'],
  'Cama, mesa e banho': ['jogo de cama', 'cobertor', 'coberta', 'lencol', 'lencois', 'edredom', 'travesseiro', 'toalha', 'colcha', 'manta'],
  'Eletrodomésticos': ['geladeira', 'fogao', 'micro-onda', 'microondas', 'maquina de lavar', 'ventilador', 'liquidificador'],
  'Eletrônicos': ['celular', 'computador', 'notebook', 'televis', 'tv', 'tablet', 'carregador', 'fone'],
  'Esportes e lazer': ['bicicleta', 'bike', 'bola', 'patins', 'patinete', 'skate', 'barraca', 'raquete', 'haltere'],
  'Higiene e limpeza': ['fralda', 'sabonete', 'absorvente', 'shampoo', 'detergente', 'escova de dente'],
  'Livros e material escolar': ['livro', 'caderno', 'mochila', 'estojo', 'apostila', 'lapis'],
  'Móveis': ['sofa', 'mesa', 'cadeira', 'cama', 'guarda-roupa', 'armario', 'estante', 'rack', 'colchao'],
  'Roupas': ['casaco', 'calca', 'camiseta', 'camisa', 'vestido', 'blusa', 'jaqueta', 'uniforme', 'roupa'],
  'Utensílios de cozinha': ['panela', 'prato', 'copo', 'talher', 'pote', 'frigideira', 'louca'],
};

function semAcento(texto: string) {
  return texto.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('pt-BR');
}

export function exemplosDaCategoria(nome: string | undefined) {
  return nome ? EXEMPLOS[nome] : undefined;
}

/**
 * Categoria provável a partir do nome do item. Expressões mais longas ganham
 * das curtas, para "carrinho de bebê" cair em "Bebê e gestante" e não em
 * "Brinquedos".
 */
export function sugerirCategoria(titulo: string, categorias: Categoria[]) {
  const texto = ` ${semAcento(titulo).replace(/[^\p{L}\p{N}-]+/gu, ' ')} `;
  let melhor: { nome: string; tamanho: number } | null = null;
  for (const [nome, palavras] of Object.entries(PALAVRAS)) {
    for (const palavra of palavras) {
      if (texto.includes(` ${palavra}`) && (!melhor || palavra.length > melhor.tamanho)) {
        melhor = { nome, tamanho: palavra.length };
      }
    }
  }
  const escolhida = melhor?.nome;
  return escolhida ? categorias.find((categoria) => categoria.nome === escolhida) : undefined;
}
