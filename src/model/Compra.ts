import type { CompraDTO } from "../dto/CompraDTO.js";
import { DatabaseModel } from "./DatabaseModel.js";
const database = new DatabaseModel().pool; 

class Compra {

    
    private idCompra: number = 0;
    private idCliente: number;
    private idProduto: number;
    private dataCompra: Date;
    private valorCompra: number;
    private situacao: boolean = true;

    
    constructor(_idCliente: number, _idProduto :number, _dataCompra: Date, _valorCompra: number) {
        this.idCliente = _idCliente;
        this.idProduto = _idProduto;
        this.dataCompra = _dataCompra;
        this.valorCompra = _valorCompra;
    }

    
    public getIdCompra(): number {
        return this.idCompra;
    }

   
    public setIdCompra(idCompra: number): void {
        this.idCompra = idCompra;
    }

   
    public getIdCliente(): number {
        return this.idCliente;
    }

    
    public setIdCliente(idCliente: number): void {
        this.idCliente = idCliente;
    }

  
    public getIdProduto(): number {
        return this.idProduto;
    }

   
    public setIdProduto(idProduto: number): void {
        this.idProduto = idProduto;
    }

   
    public getDataCompra(): Date {
        return this.dataCompra;
    }

    
    public setDataCompra(dataCompra: Date): void {
        this.dataCompra = dataCompra;
    }

  
    public getValorCompra(): number {
        return this.valorCompra;
    }

    
    public setValorCompra(valorCompra: number): void {
        this.valorCompra = valorCompra;
    }

   
    public getSituacao(): boolean {
        return this.situacao;
    }

   
    public setSituacao(_situacao: boolean): void {
        this.situacao = _situacao;
    }

   
    static async listarCompras(): Promise<Array<CompraDTO> | null> {
        try {
            
            let listaDeCompras: Array<CompraDTO> = [];

            
            const querySelectCompras = `
                SELECT
                    c.id_compra,
                    c.id_cliente,
                    cl.nome AS nome_cliente,
                    c.id_produto,
                    p.marca AS marca_produto,
                    c.data_compra,
                    c.valor_compra,
                    c.situacao
                FROM compras c
                JOIN clientes cl ON c.id_cliente = cl.id_cliente
                JOIN produtos p ON c.id_produto = p.id_produto
                WHERE c.situacao = TRUE;
            `;

            
            const respostaBD = await database.query(querySelectCompras);

           
            respostaBD.rows.forEach((compraBD) => {
               
                const dto: CompraDTO = {
                    idCompra: compraBD.id_compra,             
                    idCliente: compraBD.id_cliente,           
                    nomeCliente: compraBD.nome_cliente,      
                    idProduto: compraBD.id_produto,               
                    marcaProduto: compraBD.marca_produto,         
                    dataCompra: compraBD.data_compra,         
                    valorCompra: compraBD.valor_compra,       
                    situacao: compraBD.situacao             
                };

                
                listaDeCompras.push(dto);
            });

           
            return listaDeCompras;
        } catch (error) {
          
            console.error(`Erro na consulta com o banco de dados.`, error);

            
            return null;
        }
    }

    
    static async listarPedido(idPedido: number): Promise<CompraDTO | null> {
        try {
           
            let pedidoVenda: CompraDTO | null = null;

            
            const querySelectPedidos = `
                SELECT
                    pv.id_compra,
                    pv.id_cliente,
                    c.nome AS nome_cliente,
                    pv.id_produto,
                    ca.marca AS marca_produto,
                    pv.data_compra,
                    pv.valor_compra,
                    pv.situacao
                FROM compras pv
                JOIN clientes c ON pv.id_cliente = c.id_cliente
                JOIN produtos ca ON pv.id_produto = ca.id_produto
                WHERE pv.id_compra = $1;
            `;

            
            const respostaBD = await database.query(querySelectPedidos, [idPedido]);

           
            respostaBD.rows.forEach((pedidoBD) => {
    
                const dto: CompraDTO = {
                    idCompra: pedidoBD.id_compra,            
                    idCliente: pedidoBD.id_cliente,           
                    nomeCliente: pedidoBD.nome_cliente,       
                    idProduto: pedidoBD.id_carro,              
                    marcaProduto: pedidoBD.marca_carro,           
                    dataCompra: pedidoBD.data_pedido,        
                    valorCompra: pedidoBD.valor_pedido,      
                    situacao: pedidoBD.situacao               
                };

               
                pedidoVenda = dto;
            });

            
            return pedidoVenda;
        } catch (error) {
           
            console.error(`Erro na consulta com o banco de dados. ${error}`);

           
            return null;
        }
    }

  
    static async cadastrarPedido(pedido: CompraDTO): Promise<boolean> {
        try {
           
            const queryInsertPedido = `INSERT INTO compras (id_cliente, id_produto, data_compra, valor_compra)
                                VALUES
                                ($1, $2, $3, $4)
                                RETURNING id_compra;`;

    
            const respostaBD = await database.query(queryInsertPedido, [
                pedido.idProduto,                       
                pedido.idCliente,                     
                new Date(pedido.dataCompra),         
                pedido.valorCompra                   
            ]);

          
            if (respostaBD.rows.length > 0) {
              
                console.info(`Compra cadastrada com sucesso. ID: ${respostaBD.rows[0].id_compra}`);

                
                return true;
            }

            return false;
        } catch (error) {
           
            console.error(`Erro na consulta ao banco de dados. ${error}`);

           
            return false;
        }
    }

    static async removerPedido(idPedido: number): Promise<boolean> {
        try {
           
            const queryRemovePedido = `UPDATE compras SET situacao=false WHERE id_compra=$1;`;

            
            const repostaBD = await database.query(queryRemovePedido, [
                idPedido    
            ]);

           
            if (repostaBD.rowCount != 0) {
                console.info(`Compra removida com sucesso.`);

               
                return true;
            }

            
            return false;
        } catch (error) {
           
            console.error(`Erro na consulta com o banco de dados. ${error}`);

          
            return false;
        }
    }
}

export default Compra;