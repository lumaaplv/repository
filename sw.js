/* =========================================
   LUMA — SERVICE WORKER
   NOTIFICAÇÕES PUSH V2
   ========================================= */

/* =========================================
   LUMA — RECEBIMENTO DE NOTIFICAÇÕES PUSH
   ========================================= */

function obterDestinoNotificacao(url) {

    const feed = new URL(
        "./feed.html",
        self.registration.scope
    ).href;

    const advertencias = new URL(
        "./advertencias.html",
        self.registration.scope
    ).href;

    try {

        const destino = new URL(
            url || "./feed.html",
            self.registration.scope
        ).href;

        if ([feed, advertencias].includes(destino)) {
            return destino;
        }

    } catch {
        return feed;
    }

    return feed;

}

self.addEventListener("push", function (event) {

    event.waitUntil((async function () {

        let dados = {};

        try {

            dados = event.data?.json() || {};

        } catch {

            dados = {};

        }

        const destino =
            obterDestinoNotificacao(dados.url);

        const advertenciasUrl = new URL(
            "./advertencias.html",
            self.registration.scope
        ).href;

        const advertencia =
            destino === advertenciasUrl;

        const tagValida =
            typeof dados.tag === "string" &&
            /^moderation-\d+$/.test(dados.tag);

        const tag =
            advertencia && tagValida
                ? dados.tag
                : "luma-" + crypto.randomUUID();

        try {

            await self.registration.showNotification(

                advertencia
                    ? "LUMA | Novo comunicado individual"
                    : dados.title || "LUMA | Comunidade",

                {

                    body: advertencia
                        ? "Você possui uma nova mensagem. Acesse sua conta LUMA para consultá-la."
                        : dados.body || "Você recebeu uma nova notificação.",

                    icon: new URL(
                        "./icons/icon-192.png",
                        self.registration.scope
                    ).href,

                    badge: new URL(
                        "./icons/icon-192.png",
                        self.registration.scope
                    ).href,

                    tag: tag,

                    renotify: false,

                    data: {
                        url: destino
                    }

                }

            );

        } catch (erro) {

            console.error(
                "LUMA: falha ao exibir notificação.",
                erro
            );

        }

    })());

});
/* ABRIR LUMA AO CLICAR NA NOTIFICAÇÃO */

self.addEventListener(
    "notificationclick",
    function (event) {

        event.notification.close();

        const destino = new URL(
            "./feed.html",
            self.registration.scope
        ).href;

        event.waitUntil(
            (async function () {

                const janelas =
                    await clients.matchAll({
                        type: "window",
                        includeUncontrolled: true
                    });

                for (const janela of janelas) {
                    if (janela.url === destino) {
                        await janela.focus();
                        return;
                    }
                }

                await clients.openWindow(destino);

            })()
        );
    }
);
/* =========================================
   LUMA — ABRIR NOTIFICAÇÕES
   ========================================= */

self.addEventListener("notificationclick", function (event) {

    event.notification.close();

    const destino = obterDestinoNotificacao(
        event.notification.data?.url
    );

    event.waitUntil((async function () {

        const janelas = await self.clients.matchAll({
            type: "window",
            includeUncontrolled: true
        });

        for (const janela of janelas) {

            if (
                janela.url === destino &&
                "focus" in janela
            ) {
                return janela.focus();
            }

        }

        if (self.clients.openWindow) {
            return self.clients.openWindow(destino);
        }

    })());

});
