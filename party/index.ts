import type * as Party from "partykit/server";
import type { PartyRequestMessage } from "./types";

/**
 * リアルタイムアップデート用
 */
export default class Server implements Party.Server {
  constructor(readonly room: Party.Room) {}

  // ハイバネートを有効にする。
  // https://docs.partykit.io/guides/scaling-partykit-servers-with-hibernation/
  options: Party.ServerOptions = {
    hibernate: true,
  };

  // 新規接続
  onConnect(conn: Party.Connection, ctx: Party.ConnectionContext) {
    // A websocket just connected!
    // 接続ログの出力
    console.info(
      `Connected: id: ${conn.id} room: ${this.room.id} url: ${new URL(ctx.request.url).pathname}`,
    );
  }

  // アップデートの送信
  async onRequest(req: Party.Request) {
    if (req.method === "POST") {
      const message = (await req.json()) as PartyRequestMessage;
      // 通知する。
      this.room.broadcast(JSON.stringify(message.data));
    }
    return new Response("OK", {
      status: 200,
    });
  }
}

Server satisfies Party.Worker;
