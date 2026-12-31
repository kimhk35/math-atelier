const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {execFileSync}=require('node:child_process');
fs.mkdirSync('public',{recursive:true});
execFileSync('tar',['-xzf','site-source.tar.gz','-C','public']);
const manifest=JSON.parse(fs.readFileSync('source-manifest.json','utf8'));
for(const [relative,expected] of Object.entries(manifest)) {
 const actual=crypto.createHash('sha256').update(fs.readFileSync(path.join('public',relative))).digest('hex');
 if(actual!==expected)throw new Error('Source checksum mismatch: '+relative);
}
console.log('Verified '+Object.keys(manifest).length+' source files. Advanced Mathematics: 50 experiments.');
require('./integrate-paper.cjs');

require('./integrate-design.cjs');
require('./integrate-menu.cjs');
require('./integrate-expansion.cjs');

require("./integrate-explore.cjs");

require('./integrate-pythagoras.cjs');
require('./integrate-inquiry-rooms.cjs');

require('./integrate-euclid.cjs');

require('./integrate-rooms.cjs');

require('./integrate-origami.cjs');
require('./integrate-elem-en.cjs');
require('./integrate-adv-en.cjs');

require('./integrate-contrast.cjs');

require('./integrate-inquiry-news.cjs');

require('./integrate-gallery.cjs');

require('./integrate-lens.cjs');

require('./integrate-depth.cjs');

require('./integrate-workshop.cjs');
