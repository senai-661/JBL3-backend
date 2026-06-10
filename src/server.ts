import express from "express";
import cors from "cors";
import {router} from "./routes.js";

const server = express ();
// Log incoming requests to help debugging route reachability
server.use((req, _res, next) => {
	console.log(new Date().toISOString(), req.method, req.url);
	next();
});

server.use(express.json());
server.use(cors());
server.use(router);

export {server}