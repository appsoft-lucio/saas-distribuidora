/**
 * ============================================================================
 * ARQUIVO DE UTILITÁRIOS: MÁSCARAS DE FORMATAÇÃO
 * ============================================================================
 * Para que serve:
 * Este arquivo guarda funções reaproveitáveis que formatam textos automaticamente
 * enquanto o usuário digita nos formulários (ex: colocar pontos e traços no CNPJ).
 */

/**
 * Formata uma sequência de números no padrão oficial de CNPJ: 00.000.000/0000-00
 *
 * @param valor - O texto bruto que o usuário acabou de digitar no campo
 * @returns O texto já formatado com pontos, barra e traço
 */
export function mascaraCNPJ(valor: string): string {
  return (
    valor
      // 1. \D significa "tudo que NÃO for número". O comando replace troca letras/símbolos por vazio ('').
      .replace(/\D/g, "")

      // 2. Corta o texto para garantir que tenha no máximo 14 números (tamanho real de um CNPJ).
      .slice(0, 14)

      // 3. Pega os 2 primeiros números ($1) e coloca um ponto logo depois deles.
      .replace(/^(\d{2})(\d)/, "$1.$2")

      // 4. Pega os 3 números seguintes ($2) e coloca o segundo ponto.
      .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")

      // 5. Pega os próximos 3 números ($1) e coloca a barra (/).
      .replace(/\.(\d{3})(\d)/, ".$1/$2")

      // 6. Pega os 4 números da filial ($1) e coloca o traço (-) antes dos 2 dígitos finais.
      .replace(/(\d{4})(\d)/, "$1-$2")
  );
}

/**
 * Formata um número de telefone fixo ou celular (WhatsApp): (00) 00000-0000
 *
 * @param valor - O número digitado pelo usuário
 * @returns O número formatado com parênteses no DDD e traço no meio
 */
export function mascaraTelefone(valor: string): string {
  // 1. Limpa tudo que não é número e limita a 11 dígitos (DDD + 9 dígitos do celular)
  const apenasNumeros = valor.replace(/\D/g, "").slice(0, 11);

  // 2. Se tiver até 10 dígitos, formata como telefone fixo: (31) 3333-4444
  if (apenasNumeros.length <= 10) {
    return apenasNumeros
      .replace(/^(\d{2})(\d)/, "($1) $2") // Coloca parênteses nos 2 primeiros dígitos (DDD)
      .replace(/(\d{4})(\d)/, "$1-$2"); // Coloca o traço após os 4 primeiros números
  }

  // 3. Se tiver 11 dígitos, formata como celular/WhatsApp: (31) 99999-8888
  return apenasNumeros
    .replace(/^(\d{2})(\d)/, "($1) $2") // Coloca parênteses no DDD
    .replace(/(\d{5})(\d)/, "$1-$2"); // Coloca o traço após os 5 primeiros números
}

export function mascaraCpfCnpj(valor: string): string {
  const nums = valor.replace(/\D/g, "").slice(0, 14);
  if (nums.length <= 11) {
    return nums
      .replace(/^(\d{3})(\d)/, "$1.$2")
      .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
      .replace(/\.(\d{3})(\d)/, ".$1-$2");
  }
  return nums
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1/$2")
    .replace(/(\d{4})(\d)/, "$1-$2");
}
