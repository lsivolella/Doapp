package br.pucminas.doapp.service.push;

import java.net.URI;
import java.util.Map;

public interface CanalPush {

    int enviar(URI destino, Map<String, String> cabecalhos, byte[] corpo) throws Exception;
}
