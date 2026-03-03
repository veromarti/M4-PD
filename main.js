import express from 'express';
import mysqlConnect from './config/mysql.config.js';
import cors from 'cors';

const app = express();

app.use(cors());

app.use(express.json());

//JSON server
// Apuntabamos a UL, con nombre, puerto y endopoint con metodo asociado
// url / path / method

// localhost:1115


app.get('/products', (request, response) => {
    
    mysqlConnect.query('SELECT * FROM products',
        (error, result) =>{
        response.json(result)
    })
})

app.get('/suppliers', (request, response) => {
    
    mysqlConnect.query('SELECT * FROM suppliers',
        (error, result) =>{
        response.json(result)
    })
})

app.get('/suppliers/:id', (request, response) => {
    const {id} = request.params;
    const {name} = request.params;

    mysqlConnect.query('SELECT id FROM suppliers WHERE name = ?;',
        [name], (error, result) =>{
        response.json(result)
    })
})

app.get('/suppliers/:name', (request, response) => {
    const {name} = request.params;

    mysqlConnect.query('SELECT id FROM suppliers WHERE name = ?;',
        [name], (error, result) =>{
        response.json(result)
    })
})

app.post('/products', (req,res) => {
    const {name,category,unitPrice, sku, supplierId, stock} = req.body;
    mysqlConnect.query('INSERT INTO products (name, category, unit_price, product_sku, supplier_id, stock) VALUES (?,?,?,?,?,?);',
        [name, category, unitPrice, sku, supplierId, stock],
        (error, result) => {
            if(error) console.log(error);
            res.json(result)
            
        }
    )
})

app.patch('/products/:id', (req,res) => {
    const {id} = req.params;
    const {unitPrice,stock} = req.body;
    mysqlConnect.query('UPDATE products SET unit_price = ?, stock = ? WHERE id = ?;',
        [unitPrice, stock, id],
        (error, result) => {
            if(error) console.log(error);
            res.json(result)
            
        }
    )
})

app.delete('/products/:id', (req,res) => {
    const {id} = req.params;
    mysqlConnect.query('DELETE FROM products WHERE id = ?;',
        [id],
        (error, result) => {
            if(error) console.log(error);
            res.json(result)
            
        }
    )
})

app.listen(process.env.PORT, (error) => {
    if (error) throw error  
    console.log("App nice in port 1115")
    
});