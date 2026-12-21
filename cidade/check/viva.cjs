const bundle=require('../montar.cjs'),fs=require('node:fs');
new Function('require',bundle(process.argv[2]==='2D',false)+fs.readFileSync(__dirname+'/viva-body.js','utf8'))(require)
