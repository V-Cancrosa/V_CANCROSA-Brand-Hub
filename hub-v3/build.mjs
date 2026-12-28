import fs from 'node:fs';
const css=fs.readFileSync('pages/style.css','utf8'),shared=fs.readFileSync('pages/shared.js','utf8'),logo=fs.readFileSync('pages/logo.svg','utf8').replace(/^<\?xml[^>]+\?>/,'');
const wrap=(name,title)=>'<!doctype html><html lang="pl"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+title+'</title><style>'+css+'</style><body>'+fs.readFileSync('pages/'+name+'.html','utf8').replaceAll('__LOGO__',logo).replace('__SHARED__',shared)+'</body></html>';
const studio=fs.readFileSync('../index.html','utf8');
fs.writeFileSync('src/generated.mjs', [['publicPage',wrap('public','V_CANCROSA · HUB')],['ownerPage',wrap('owner','Centrum kontroli')],['casePage',wrap('case','Commission')],['studioPage',studio]].map(([k,v])=>'export const '+k+'='+JSON.stringify(v)+';').join('\n'));
