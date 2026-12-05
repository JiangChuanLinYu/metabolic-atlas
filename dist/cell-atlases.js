// Each diagram keeps its own source IDs, geometry and selection state.
const liverAtlasData=atlasData;
function atlasForCell(cell=state.cell){return cell==='C₃ Photosynthetic Cell'?plantAtlasData:cell==='Skeletal Muscle Cell'?muscleAtlasData:liverAtlasData;}
function syncAtlasContext(){
 const next=atlasForCell();if(next===atlasData)return;
 atlasData=next;atlasReady=false;atlasSelectionKey=null;
 document.getElementById('atlas-map').replaceChildren();
 document.getElementById('course-dialog').close();
 if(typeof resetRouteSearch==='function')resetRouteSearch();
}
function currentObjectIds(){return new Set(atlasData.objects.map(o=>o.id));}
function activeReactionObjects(reaction){const ids=currentObjectIds();return reaction.objects.filter(id=>ids.has(id));}
function reactionInCurrentCell(reaction){
 if(reaction.cells&&!reaction.cells.includes(state.cell))return false;
 if(state.cell==='Skeletal Muscle Cell'||state.group==='Plant')return activeReactionObjects(reaction).length>0;
 return !['gs','rubisco','calvin-redox'].includes(reaction.id);
}
