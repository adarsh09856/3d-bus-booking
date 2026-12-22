import {mkdir, copyFile, readdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

const root=path.dirname(fileURLToPath(import.meta.url));
const output=path.join(root,'dist');
const files=['index.html','aurel.css','coach.js','creator.js','geo.js','network.js','planner.js','booking.js','social-preview.jpg'];
await mkdir(output,{recursive:true});
for(const entry of await readdir(output)){
  if(!files.includes(entry))throw new Error('Unexpected file in website output '+entry);
}
for(const file of files)await copyFile(path.join(root,'Source',file),path.join(output,file));
console.log('Built booking website with '+files.length+' public files.');
