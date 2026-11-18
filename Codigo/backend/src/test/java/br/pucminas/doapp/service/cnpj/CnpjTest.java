package br.pucminas.doapp.service.cnpj;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullAndEmptySource;
import org.junit.jupiter.params.provider.ValueSource;

class CnpjTest {

    @ParameterizedTest
    @ValueSource(strings = { "11222333000181", "11.222.333/0001-81", "33.000.167/0001-01" })
    void aceitaCnpjComDigitosCertos(String cnpj) {
        assertThat(Cnpj.valido(cnpj)).isTrue();
    }

    @ParameterizedTest
    @NullAndEmptySource
    @ValueSource(strings = { "11222333000182", "11111111111111", "1122233300018", "abc" })
    void recusaCnpjInvalido(String cnpj) {
        assertThat(Cnpj.valido(cnpj)).isFalse();
    }

    @ParameterizedTest
    @ValueSource(strings = { "11.222.333/0001-81", " 11222333000181 " })
    void guardaSoOsNumeros(String cnpj) {
        assertThat(Cnpj.somenteDigitos(cnpj)).isEqualTo("11222333000181");
    }
}
