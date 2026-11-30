/* =========================================
   LUMA — SERVICE WORKER
   NOTIFICAÇÕES PUSH V2
   ========================================= */

self.addEventListener("push", function (event) {

    event.waitUntil((async function () {

        let dados = {};

        try {

            dados = event.data
                ? event.data.json()
                : {};

        } catch (erro) {

            console.error("Erro ao interpretar push:", erro);

        }

        const titulo =
            dados.title || "LUMA | Comunidade";

        const opcoes = {
            body: dados.body ||
                "Você tem uma nova notificação.",

            icon: new URL(
                "./icons/icon-192.png",
                self.registration.scope
            ).href,

            badge: new URL(
                "./icons/icon-192.png",
                self.registration.scope
            ).href,

            tag: dados.tag ||
                "luma-" + crypto.randomUUID(),

            data: {
                url: new URL(
                    "./feed.html",
                    self.registration.scope
                ).href
            }
        };

        try {

            await self.registration.showNotification(
                titulo,
                opcoes
            );

            console.log("LUMA: notificação exibida.");

        } catch (erro) {

            console.error(
                "LUMA: falha ao exibir notificação:",
                erro
            );

            throw erro;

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
