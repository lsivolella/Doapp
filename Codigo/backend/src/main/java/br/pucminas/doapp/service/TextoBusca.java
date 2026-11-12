package br.pucminas.doapp.service;

import java.text.Normalizer;
import java.util.Locale;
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
