import jwt from 'jsonwebtoken';
import { type Request, type Response, type NextFunction } from 'express';
import { DatabaseModel } from '../model/DatabaseModel.js';

const SECRET = 'Farmacia';
const database = new DatabaseModel().pool;

interface JwtPayload {
    id: number;
    nome: string;
    email: string;
    role: string;
    exp: number;
}


export class Auth {

   
   static async validacaoUsuario(req: Request, res: Response): Promise<any> {

    const email = typeof req.body.email === 'string'
        ? req.body.email.trim().toLowerCase()
        : '';

    const senha = typeof req.body.senha === 'string'
        ? req.body.senha.trim()
        : '';

    console.log("Email recebido:", email);
    console.log("Senha recebida:", senha);

    if (!email || !senha) {
        return res.status(400).json({
            auth: false,
            token: null,
            message: "Email e senha são obrigatórios"
        });
    }

    const querySelectUser = `
        SELECT id_usuario, nome, email, senha, role
        FROM usuarios
        WHERE LOWER(TRIM(email)) = $1
        AND senha = $2;
    `;

    try {
        const queryResult = await database.query(querySelectUser, [email, senha]);

        console.log("Usuários encontrados:", queryResult.rowCount);

        if (queryResult.rowCount && queryResult.rowCount > 0) {

            const usuario = {
                id_usuario: queryResult.rows[0].id_usuario,
                nome: queryResult.rows[0].nome,
                email: queryResult.rows[0].email,
                role: queryResult.rows[0].role
            };

            const tokenUsuario = Auth.generateToken(
                Number(usuario.id_usuario),
                usuario.nome,
                usuario.email,
                usuario.role
            );

            return res.status(200).json({
                auth: true,
                token: tokenUsuario,
                usuario
            });

        } else {
            return res.status(401).json({
                auth: false,
                token: null,
                message: "Usuário e/ou senha incorretos"
            });
        }

    } catch (error) {
        console.error("Erro:", error);

        return res.status(500).json({
            auth: false,
            message: "Erro interno do servidor"
        });
    }
}

   static generateToken(id: number, nome: string, email: string, role: string): string {
        const payload: JwtPayload = {
            id,
            nome,
            email,
            role,
            exp: Math.floor(Date.now() / 1000) + (60 * 60 * 24) // 24 hours
        };
        return jwt.sign(payload, SECRET) as string;
   }
}