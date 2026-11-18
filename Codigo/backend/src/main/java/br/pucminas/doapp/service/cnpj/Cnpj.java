package br.pucminas.doapp.service.cnpj;

public final class Cnpj {

    private Cnpj() {
    }

    public static String somenteDigitos(String cnpj) {
        return cnpj == null ? null : cnpj.replaceAll("\\D", "");
    }

    public static boolean valido(String cnpj) {
        String digitos = somenteDigitos(cnpj);
        if (digitos == null || digitos.length() != 14 || digitos.chars().distinct().count() == 1) {
            return false;
        }
        return digito(digitos, 12) == digitos.charAt(12) - '0'
                && digito(digitos, 13) == digitos.charAt(13) - '0';
    }

    private static int digito(String digitos, int posicao) {
        int soma = 0;
        int peso = posicao - 7;
        for (int i = 0; i < posicao; i++) {
            soma += (digitos.charAt(i) - '0') * peso;
            peso = peso == 2 ? 9 : peso - 1;
        }
        int resto = soma % 11;
        return resto < 2 ? 0 : 11 - resto;
    }
}
