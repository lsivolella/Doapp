package br.pucminas.doapp.service.push;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Map;

import org.springframework.stereotype.Component;

@Component
public class HttpCanalPush implements CanalPush {

    private final HttpClient cliente = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build();

    @Override
    public int enviar(URI destino, Map<String, String> cabecalhos, byte[] corpo) throws Exception {
        var pedido = HttpRequest.newBuilder(destino)
                .timeout(Duration.ofSeconds(10))
                .POST(HttpRequest.BodyPublishers.ofByteArray(corpo));
        cabecalhos.forEach(pedido::header);
        return cliente.send(pedido.build(), HttpResponse.BodyHandlers.discarding()).statusCode();
    }
}
