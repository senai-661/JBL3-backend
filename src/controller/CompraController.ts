import type { Request, Response } from "express";
import Compra from "../model/Compra.js";
import type { CompraDTO } from "../dto/CompraDTO.js";

class ComprasController {

    static async novo(req: Request, res: Response): Promise<Response> {
        try {
            const dadosRecebidosCompra: CompraDTO = req.body;

            if (!dadosRecebidosCompra) {
                return res.status(400).json({ mensagem: "Dados da compra não enviados." });
            }

            const respostaModelo = await Compra.cadastrarPedido(dadosRecebidosCompra);

            if (respostaModelo) {
                return res.status(201).json({ mensagem: "Compra cadastrada com sucesso." });
            } else {
                return res.status(400).json({ mensagem: "Erro ao cadastrar compra." });
            }

        } catch (error) {
            console.error(`Erro no modelo. ${error}`);
            return res.status(500).json({ mensagem: "Não foi possível inserir o novo compra." });
        }
    }

    static async remover(req: Request, res: Response): Promise<Response> {
        try {

            const idCompra: number = parseInt(req.params.idCompra as string);

            if (isNaN(idCompra) || idCompra <= 0) {
                return res.status(400).json({ mensagem: "ID incorreto" });
            }

            const respostaModelo = await Compra.removerPedido(idCompra);

            if (respostaModelo) {
                return res.status(200).json({ mensagem: "Compra removida com sucesso!" });
            } else {
                return res.status(400).json({ mensagem: "Não foi possível remover a compra, verifique os dados." });
            }

        } catch (error) {
            console.error(`Erro no modelo. ${error}`);
            return res.status(500).json({ mensagem: "Não foi possível remover a compra." });
        }
    }
}

export default ComprasController;