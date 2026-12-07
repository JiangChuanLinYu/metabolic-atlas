// Explicit object IDs from the supplied PPT. No spatial/keyword auto-classification.
const fs = require('node:fs');
const crypto = require('node:crypto');
const muscle=process.argv.includes('--muscle');
const plant=process.argv.includes('--plant');
const folder=plant?'plant':muscle?'muscle':'atlas';
const dir = 'dist/assets/'+folder+'/';
const data = JSON.parse(fs.readFileSync(dir+'objects.json','utf8').replace(/^\uFEFF/,''));
const mapping=JSON.parse(fs.readFileSync('scripts/'+folder+'-memberships.json','utf8'));
data.objects.push(...(mapping.addedObjects||[]));
const backgroundSource=data.objects.find(o=>o.id===mapping.backgroundId);
const backgroundBounds=Object.fromEntries(['x','y','width','height'].map(key=>[key,backgroundSource[key]]));
for(const o of data.objects){
 o.pathways=mapping.memberships[o.id];
 if(!o.pathways)throw new Error('Unreviewed source object '+o.id);
 const svg=fs.readFileSync(dir+`shape-${o.id}.svg`,'utf8');
 const size=svg.match(/<svg width="([\d.]+)" height="([\d.]+)"/);
 const translate=svg.match(/<g[^>]*transform="translate\((-?[\d.]+)[ ,](-?[\d.]+)\)"/);
 // Office exports include arrowhead/rotated bounds; use export coordinates.
 if(o.type===13){
  // Imported pictures may retain their original SVG coordinate system.
  // Use the current PowerPoint placement, including rotation, not embedded translations.
  const radians=o.rotation*Math.PI/180;
  const width=Math.abs(o.width*Math.cos(radians))+Math.abs(o.height*Math.sin(radians));
  const height=Math.abs(o.width*Math.sin(radians))+Math.abs(o.height*Math.cos(radians));
  o.x+=(o.width-width)/2;o.y+=(o.height-height)/2;o.width=width;o.height=height;
 }else if(translate){o.x=-Number(translate[1])*.75;o.y=-Number(translate[2])*.75;o.width=Number(size[1])*.75;o.height=Number(size[2])*.75;}
 o.background=o.id===mapping.backgroundId||mapping.backgroundIds?.includes(o.id);
 const visiblePath=mapping.showOnlyForPathway?.[o.id];
 if(visiblePath)o.showOnlyForPathway=visiblePath;
 o.decorative=plant||muscle?false:o.id===266;
 o.referenceLink=mapping.referenceLinks?.[o.id]||null;
 o.referenceHighlightPathways=o.referenceLink?(mapping.referenceHighlightPathways?.[o.id]||[]):[];
 // Office wraps this raster background in enormous clip rectangles and nested
 // transforms. Render the embedded original directly to avoid SVG clipping
 // differences between browsers and zoom levels; retain the source bounds.
 let assetBytes=Buffer.from(svg);
 if(o.background&&!plant){
  const embedded=svg.match(/xlink:href="data:image\/(jpeg|png);base64,([^"]+)"/);
  if(!embedded)throw new Error('Missing original cell background image');
  assetBytes=Buffer.from(embedded[2],'base64');
  const filename='cell-background.'+(embedded[1]==='jpeg'?'jpg':'png');
  fs.writeFileSync(dir+filename,assetBytes);
  o.asset='assets/'+folder+'/'+filename;
  // Source metadata is read afresh on every build, before SVG bounds conversion.
  Object.assign(o,backgroundBounds);
 }
 if(plant&&o.background&&o.type===13){
  const embedded=svg.match(/xlink:href="data:image\/png;base64,([^"]+)"/);
  if(!embedded)throw new Error('Missing plant background pixels '+o.id);
  const bytes=Buffer.from(embedded[1],'base64'),w=bytes.readUInt32BE(16),h=bytes.readUInt32BE(20);
  const crops=JSON.parse(fs.readFileSync('scripts/plant-backgrounds.json','utf8').replace(/^\uFEFF/,'')),crop=crops[o.id]||{l:0,t:0,r:0,b:0};
  const x=w*crop.l/100000,y=h*crop.t/100000,cw=w*(1-(crop.l+crop.r)/100000),ch=h*(1-(crop.t+crop.b)/100000);
  assetBytes=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+o.width+'" height="'+o.height+'" viewBox="'+[x,y,cw,ch].join(' ')+'" preserveAspectRatio="none"><image width="'+w+'" height="'+h+'" href="data:image/png;base64,'+embedded[1]+'"/></svg>');
  o.asset='assets/plant/background-'+o.id+'.svg';fs.writeFileSync('dist/'+o.asset,assetBytes);
 }
 if(plant&&Object.hasOwn(require('./plant-picture-crops.json'),o.id)){
  const raw=JSON.parse(fs.readFileSync(dir+'objects.json','utf8')).objects.find(item=>item.id===o.id);
  const embedded=svg.match(/xlink:href="data:image\/png;base64,([^"]+)"/);
  if(!embedded)throw new Error('Missing transparent plant picture '+o.id);
  const bytes=Buffer.from(embedded[1],'base64'),pw=bytes.readUInt32BE(16),ph=bytes.readUInt32BE(20);
  const crop=require('./plant-picture-crops.json')[o.id],l=crop.l||0,t=crop.t||0,r=crop.r||0,b=crop.b||0;
  const view=[pw*l/100000,ph*t/100000,pw*(1-(l+r)/100000),ph*(1-(t+b)/100000)];
  assetBytes=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+o.width+'" height="'+o.height+'" viewBox="0 0 '+o.width+' '+o.height+'"><g transform="translate('+o.width/2+' '+o.height/2+') rotate('+raw.rotation+')"><svg x="'+(-raw.width/2)+'" y="'+(-raw.height/2)+'" width="'+raw.width+'" height="'+raw.height+'" viewBox="'+view.join(' ')+'" preserveAspectRatio="'+(o.id===267?'xMidYMid meet':'none')+'"><image width="'+pw+'" height="'+ph+'" href="data:image/png;base64,'+embedded[1]+'"/></svg></g></svg>');
  o.asset='assets/plant/picture-'+o.id+'.svg';fs.writeFileSync('dist/'+o.asset,assetBytes);
 }
 o.assetVersion=crypto.createHash('sha256').update(assetBytes).digest('hex').slice(0,12);
}
data.coverage={
 'Amino Acid Biosynthesis':'The PEP-to-aromatic-amino-acid branch is a plant/microbial reference shown for comparison.',
 'Citrate Shuttle':'Mitochondrial citrate export supplies cytosolic acetyl-CoA through ATP citrate lyase.',
 'Glycolysis':'Source diagram',
 'Urea Cycle':'Source diagram',
 'NADH Shuttles':'Source diagram',
 'Gluconeogenesis':'Source diagram',
 'Glycogen Metabolism':'Source diagram',
 'Ketone Body Metabolism':'Ketogenesis in the supplied drawing; ketolysis is not drawn.',
 'Cori Cycle':'Hepatic branch from blood lactate to glucose release.',
 'Glucose–Alanine Cycle':'Hepatic branch from muscle-derived alanine to glucose release.'
};
data.source=mapping.source;
data.referenceAsset='assets/'+folder+'/reference.png';
if(muscle||plant){data.coverage={};for(const o of data.objects){o.sourceId=o.id;o.id+=plant?1000000:10000;}data.bindings=mapping.bindings;data.availablePathways=mapping.availablePathways;}
if(plant){
 data.coverage['Urea Cycle']='Plant arginine breakdown and urea nitrogen recycling. Ornithine return to the plastid is proposed.';
 data.coverage['Aromatic Amino Acid Biosynthesis']='PEP and erythrose 4-phosphate feed the plastid shikimate pathway, which supplies chorismate for aromatic amino acid biosynthesis.';
}
data.referenceVersion=crypto.createHash('sha256').update(fs.readFileSync(dir+'reference.png')).digest('hex').slice(0,12);
fs.writeFileSync(plant?'dist/plant-data.js':muscle?'dist/muscle-data.js':'dist/atlas-data.js',(plant?'const plantAtlasData = ':muscle?'const muscleAtlasData = ':'let atlasData = ')+JSON.stringify(data)+';\n');
console.log(`Mapped ${data.objects.length} source objects`);
