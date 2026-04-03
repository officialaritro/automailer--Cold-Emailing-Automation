import { Router, Request as ExpressRequest, Response as ExpressResponse } from "express";
import { auth } from "../config/auth.js";

const router = Router();

router.all("/api/auth/*", async (req: ExpressRequest, res: ExpressResponse) => {
  const url = `${req.protocol}://${req.get("host")}${req.originalUrl}`;
  const headers = new Headers();

  for (const [key, value] of Object.entries(req.headers)) {
    if (value !== undefined) {
      if (Array.isArray(value)) {
        value.forEach((v) => headers.append(key, v));
      } else {
        headers.set(key, value);
      }
    }
  }

  const init: RequestInit = {
    method: req.method,
    headers,
  };

  if (req.method !== "GET" && req.method !== "HEAD" && req.body) {
    init.body = JSON.stringify(req.body);
    headers.set("content-type", "application/json");
  }

  const webReq = new Request(url, init);
  const webRes = await auth.handler(webReq);

  res.status(webRes.status);

  for (const [key, value] of webRes.headers.entries()) {
    res.setHeader(key, value);
  }

  const body = await webRes.arrayBuffer();
  res.send(Buffer.from(body));
});

export default router;
