package br.pucminas.doapp.service;

import java.text.Normalizer;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Pattern;

/**
 * Normalização de texto para busca e comparação, sem diferenciar acento nem
 * maiúsculas. Centraliza a regra usada tanto no match (mesma cidade) quanto na
 * busca por texto das doações e solicitações.
 */
public final class TextoBusca {

    private TextoBusca() {
    }

    /** Remove acentos, espaços nas pontas e passa para minúsculas. */
    public static String normalizar(String texto) {
        if (texto == null) {
            return null;
        }
        return Normalizer.normalize(texto.strip(), Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .toLowerCase(Locale.ROOT);
    }

    /** Verifica se dois textos são iguais ignorando acento e maiúsculas. */
    public static boolean iguais(String a, String b) {
        if (a == null || b == null) {
            return false;
        }
        return normalizar(a).equals(normalizar(b));
    }

    /**
     * Monta uma expressão regular que casa, ignorando acento e maiúsculas, com
     * qualquer campo que contenha o termo. Os caracteres do termo são escapados
     * para que a busca seja literal, e cada letra com acento aceita suas
     * variantes acentuadas.
     */
    public static Pattern comoRegex(String termo) {
        StringBuilder expressao = new StringBuilder();
        for (char caractere : normalizar(termo).toCharArray()) {
            expressao.append(classeComAcentos(caractere));
        }
        return Pattern.compile(expressao.toString(), Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);
    }

    /**
     * Quebra o termo digitado na busca em palavras e devolve uma expressão
     * regular para cada uma, casando com o radical da palavra. Assim "carrinhos"
     * encontra "Carrinho de bebê", "coberta" encontra "Cobertores" e "roupa de
     * frio" encontra "Roupas de frio", porque cada palavra é procurada sozinha.
     * Palavras curtas e de ligação ("de", "para", "com") são ignoradas; se só
     * sobrarem elas, o termo inteiro é usado.
     */
    public static List<Pattern> palavrasDaBusca(String termo) {
        String normalizado = normalizar(termo);
        if (normalizado == null || normalizado.isBlank()) {
            return List.of();
        }
        List<Pattern> padroes = new ArrayList<>();
        for (String palavra : normalizado.split("[^\\p{L}\\p{N}]+")) {
            if (palavra.length() >= 2 && !PALAVRAS_DE_LIGACAO.contains(palavra)) {
                padroes.add(comoRegex(radical(palavra)));
            }
        }
        return padroes.isEmpty() ? List.of(comoRegex(normalizado)) : List.copyOf(padroes);
    }

    /**
     * Radical simples de uma palavra já normalizada: tira o plural e, em
     * palavras longas, a vogal final, para casar singular, plural e palavras da
     * mesma família ("coberta", "cobertor", "cobertores").
     */
    static String radical(String palavra) {
        String radical = semPlural(palavra);
        if (radical.length() >= 6 && VOGAIS.indexOf(radical.charAt(radical.length() - 1)) >= 0) {
            radical = radical.substring(0, radical.length() - 1);
        }
        return radical;
    }

    private static String semPlural(String palavra) {
        if (palavra.length() <= 3) {
            return palavra;
        }
        for (String sufixo : List.of("oes", "aes", "ais", "eis", "ois")) {
            if (palavra.endsWith(sufixo) && palavra.length() - sufixo.length() >= 3) {
                return palavra.substring(0, palavra.length() - sufixo.length());
            }
        }
        if (palavra.endsWith("ao") && palavra.length() >= 5) {
            return palavra.substring(0, palavra.length() - 2);
        }
        for (String sufixo : List.of("res", "zes", "ses")) {
            if (palavra.endsWith(sufixo) && palavra.length() > 4) {
                return palavra.substring(0, palavra.length() - 2);
            }
        }
        if (palavra.endsWith("s")) {
            return palavra.substring(0, palavra.length() - 1);
        }
        return palavra;
    }

    private static final String VOGAIS = "aeiou";

    private static final Set<String> PALAVRAS_DE_LIGACAO = Set.of(
            "de", "da", "do", "das", "dos", "e", "o", "a", "os", "as", "um", "uma", "uns", "umas",
            "em", "no", "na", "nos", "nas", "para", "pra", "pro", "com", "sem", "por", "ou");

    private static String classeComAcentos(char caractere) {
        return switch (caractere) {
            case 'a' -> "[aàáâãä]";
            case 'e' -> "[eèéêë]";
            case 'i' -> "[iìíîï]";
            case 'o' -> "[oòóôõö]";
            case 'u' -> "[uùúûü]";
            case 'c' -> "[cç]";
            case 'n' -> "[nñ]";
            default -> Pattern.quote(String.valueOf(caractere));
        };
    }
}
