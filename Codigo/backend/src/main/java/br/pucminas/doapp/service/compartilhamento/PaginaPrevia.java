package br.pucminas.doapp.service.compartilhamento;

import org.springframework.web.util.HtmlUtils;

final class PaginaPrevia {

    private PaginaPrevia() {
    }

    private static String escapar(String texto) {
        return HtmlUtils.htmlEscape(texto, "UTF-8");
    }

    static String html(Previa previa) {
        String titulo = escapar(previa.titulo());
        String descricao = escapar(previa.descricao());
        String destino = escapar(previa.destino());
        String imagem = previa.imagem() == null ? "" : """
                  <meta property="og:image" content="%s">
                  <meta name="twitter:card" content="summary_large_image">
                """.formatted(escapar(previa.imagem()));
        return """
                <!doctype html>
                <html lang="pt-BR">
                <head>
                  <meta charset="utf-8">
                  <title>%1$s</title>
                  <meta name="description" content="%2$s">
                  <meta property="og:site_name" content="Doapp">
                  <meta property="og:type" content="website">
                  <meta property="og:locale" content="pt_BR">
                  <meta property="og:title" content="%1$s">
                  <meta property="og:description" content="%2$s">
                  <meta property="og:url" content="%3$s">
                %4$s  <meta http-equiv="refresh" content="0; url=%3$s">
                  <link rel="canonical" href="%3$s">
                </head>
                <body>
                  <p><a href="%3$s">Abrir no Doapp</a></p>
                </body>
                </html>
                """.formatted(titulo, descricao, destino, imagem);
    }
}
