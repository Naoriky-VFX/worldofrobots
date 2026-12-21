const bundle=require('../montar.cjs'),fs=require('node:fs');
new Function('require',bundle(false,false)+fs.readFileSync(__dirname+'/vias-body.js','utf8'))(require)
