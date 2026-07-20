/**
 * Rótulo de exibição do produto.
 *
 * A identidade de um produto é `nome + variação`: "Porta / Marrom" e
 * "Porta / Azul" são dois produtos distintos. Por isso, toda lista, select ou
 * tabela que mostre produtos precisa usar este helper — caso contrário o
 * usuário vê várias linhas "Porta" idênticas e não consegue distinguir qual é
 * qual.
 *
 * Aceita um formato estrutural (em vez do tipo do service) para poder ser
 * usado também em Client Components.
 */
export function formatProduto(produto: {
  nome: string;
  variacao: string | null;
}): string {
  return produto.variacao ? `${produto.nome} — ${produto.variacao}` : produto.nome;
}
