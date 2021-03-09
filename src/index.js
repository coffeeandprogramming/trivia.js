'use strict';

const express = require('express');
const app = express();
const PORT = 3000;

const path = require('path');
const fs = require('fs');
const { debug } = require('console');


app.set('view engine', 'ejs');

app.use(express.static('public-static'));
app.use(express.static('public'));

app.set('views', __dirname + '/view');

app.get('/', (req, res) => {
    let data = {
        'public': []
    };
    let directory = [
        {'type':'public', 'path':'./public'}, 
    ];
    directory.forEach(dir => {
        fs.readdirSync(dir.path).forEach(file => {
            if (fs.lstatSync(path.resolve(dir.path, file)).isFile()) {
                data[dir.type].push({
                    'path': dir.path+'/'+file,
                    'name': file
                });
            }
        });
    })
    res.render('index', {
        year: '2021',
        data: data
    });
});


app.get('/cpi/:year/:month', (req, res) => {
    let rawdata = fs.readFileSync('data/bls.json');
    let blsData = JSON.parse(rawdata);

    let y = req.params.year;
    let m = req.params.month;

    res.json(blsData.find(bls => y == bls.year && m == bls.month) || {});
});



app.listen(PORT, () => {
    console.log('\x1b[7m%s\x1b[0m', ' El servidor de JS esta corriendo correctamente          '); 
    console.log('\x1b[7m%s\x1b[0m', ' Ultima actualización a las: '+ new Date().toLocaleTimeString()+'                 ');
    console.log("\x1b[34m%s\x1b[0m", 'Acceder desde [Ctrl + Clic ] ==>','\x1b[32m',` http://localhost:${PORT} `);
    }
);