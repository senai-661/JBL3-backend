export interface CompraDTO {
    idCompra?: number,      
    idCliente: number,      
    idProduto: number,      
    dataCompra: Date,      
    valorCompra: number, 
    nomeCliente?: string,  
    marcaProduto?: string,   
    situacao?: boolean     
}