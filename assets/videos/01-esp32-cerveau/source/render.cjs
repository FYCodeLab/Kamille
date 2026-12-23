const {scene}=require('./scene.cjs');const fs=require('fs');fs.mkdirSync('frames',{recursive:true});for(let i=0;i<630;i++)fs.writeFileSync(`frames/${String(i).padStart(4,'0')}.svg`,scene(i/30));
