import { createServer } from "http";
import { readFile, writeFile } from "fs/promises";
import { join } from "path";

const productsPath = join(process.cwd(), 'products.json');
async function getProducts() {
    try {
        const products = await readFile(productsPath, 'utf-8');
        return JSON.parse(products);
    } catch (error) {
        console.error(`hato: ${error.message}`);
    }
}

async function writeProducts(data) {
    try {
        await writeFile(productsPath, JSON.stringify(data, null, 2));
    } catch (error) {
        console.error(`hato: ${error.message}`);
    }
}

const server = createServer(async (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    if (req.url === '/products' && req.method === 'GET') {
        const products = await getProducts();
        res.writeHead(200);
        return res.end(JSON.stringify(products));
    }
    else if (req.url.startsWith('/products/') && req.method === 'GET') {
        const id = req.url.split('/')[2];
        const products = await getProducts();
        const product = products.find(el => el.id == id);
        if (!product) {
            res.writeHead(404);
            return res.end(JSON.stringify({
                message: `Product not found by id ${id}`
            }));
        }
        res.writeHead(200);
        return res.end(JSON.stringify(product));
    }
    else if (req.url === '/products' && req.method === 'POST') {
        let body = '';
        req.on('data', (chunk) => {
            body += chunk;
        });
        req.on('end', async () => {
            const products = await getProducts();
            const newProduct = { id: products.at(-1)?.id + 1, ...JSON.parse(body) };
            products.push(newProduct);
            await writeProducts(products);
            res.writeHead(201);
            return res.end(JSON.stringify({
                message: 'success'
            }));
        });
    }
    else if (req.url.startsWith('/products/') && req.method === 'PUT') {
        const id = req.url.split('/')[2];
        let body = '';
        req.on('data', (chunk) => {
            body += chunk;
        });
        req.on('end', async () => {
            const products = await getProducts();
            const data = JSON.parse(body);
            const update = products.map(el =>
            el.id == id ? { ...el, ...data } : el);
            await writeProducts(update);
            res.writeHead(200);
            return res.end(JSON.stringify({
                message: 'successfull'
            }));
        })
    }
    else if (req.url.startsWith('/products/') && req.method === 'DELETE') {
        const id = req.url.split('/')[2];
        const products = await getProducts();
        const update = products.filter(el => el.id != id);
        await writeProducts(update);
        res.writeHead(200);
        return res.end(JSON.stringify({
            message: 'successful'
        }));
    }
    else {
        res.writeHead(404);
        res.end(JSON.stringify({
            message: 'page not found'
        }))
    }
})
server.listen(3000, () => console.log('srver listning on port 3000'));